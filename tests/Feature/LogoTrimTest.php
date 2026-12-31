<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Media;
use App\Services\MediaService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Brand Shelves draws each logo at the same visual area as its neighbours, and
 * it can only do that if it knows the shape of the ARTWORK — not of the file,
 * which on a pre-padded card is mostly blank. MediaService trims the blank
 * border off into a `logo` variant and records what came out; logo_box() turns
 * that into the box the card draws it in.
 */
class LogoTrimTest extends TestCase
{
    use RefreshDatabase;

    /** A picture of `$w` x `$h` artwork centred on a white card of `$cw` x `$ch`. */
    private function padded(int $cw, int $ch, int $w, int $h): Media
    {
        $gd = imagecreatetruecolor($cw, $ch);
        imagefill($gd, 0, 0, imagecolorallocate($gd, 255, 255, 255));
        imagefilledrectangle($gd, intdiv($cw - $w, 2), intdiv($ch - $h, 2),
            intdiv($cw - $w, 2) + $w - 1, intdiv($ch - $h, 2) + $h - 1, imagecolorallocate($gd, 20, 90, 40));

        ob_start();
        imagepng($gd);
        $bytes = (string) ob_get_clean();
        imagedestroy($gd);

        Storage::disk('public')->put('media/2026/12/card.png', $bytes);

        return Media::create([
            'disk' => 'public', 'path' => 'media/2026/12/card.png', 'filename' => 'card.png',
            'mime' => 'image/png', 'type' => 'image', 'size' => strlen($bytes),
            'width' => $cw, 'height' => $ch, 'variants' => [],
        ]);
    }

    public function test_it_trims_the_blank_border_and_records_the_shape(): void
    {
        Storage::fake('public');
        $picture = $this->padded(270, 96, 180, 40);

        $this->assertTrue(app(MediaService::class)->refreshLogo($picture));

        $picture->refresh();
        $this->assertSame(180, $picture->variants['logo_w'], 'the artwork is what is measured, not the card');
        $this->assertSame(40, $picture->variants['logo_h']);
        $this->assertStringEndsWith('logo.png', $picture->variants['logo']);
        $this->assertTrue(Storage::disk('public')->exists($picture->variants['logo']));
    }

    public function test_running_it_again_replaces_the_variant_it_already_had(): void
    {
        Storage::fake('public');
        $picture = $this->padded(270, 96, 180, 40);
        // As an older run would have left it: the file, but not its shape.
        $picture->update(['variants' => ['logo' => 'media/conversions/stale/logo.png']]);

        $this->assertTrue(app(MediaService::class)->refreshLogo($picture));

        $picture->refresh();
        $this->assertNotSame('media/conversions/stale/logo.png', $picture->variants['logo'],
            'the command re-trims a logo trimmed by an older rule');
        $this->assertSame(180, $picture->variants['logo_w'], 'and records the shape it did not have');
    }

    public function test_the_command_covers_every_client_logo(): void
    {
        Storage::fake('public');
        $picture = $this->padded(270, 96, 200, 50);
        \App\Models\CollectionItem::create([
            'collection' => 'clients', 'title' => 'Padded Brand', 'slug' => 'padded-brand',
            'status' => 'published', 'data' => ['industry' => 'Retail', 'logo' => $picture->id],
        ]);

        $this->artisan('ekdanta:trim-logos')->assertExitCode(0);

        $this->assertSame(200, $picture->refresh()->variants['logo_w']);
    }

    public function test_a_vector_logo_is_left_alone(): void
    {
        Storage::fake('public');
        $svg = Media::create([
            'disk' => 'public', 'path' => 'media/2026/12/mark.svg', 'filename' => 'mark.svg',
            'mime' => 'image/svg+xml', 'type' => 'image', 'size' => 100,
            'width' => 100, 'height' => 100, 'variants' => [],
        ]);

        // An SVG has no pixels to scan and nothing to trim.
        $this->assertFalse(app(MediaService::class)->refreshLogo($svg));
        $this->assertArrayNotHasKey('logo', (array) $svg->refresh()->variants);

        // Its own size is on record though, so the card still sizes it by area
        // — a square vector mark gets the same two thirds of the card's height
        // as a square photograph of one.
        $this->assertStringContainsString('--lh: 66%', logo_box($svg->id));
    }

    public function test_a_picture_of_unknown_size_falls_back_to_the_drawn_box(): void
    {
        Storage::fake('public');
        $unknown = Media::create([
            'disk' => 'public', 'path' => 'media/2026/12/odd.png', 'filename' => 'odd.png',
            'mime' => 'image/png', 'type' => 'image', 'size' => 10,
            'width' => null, 'height' => null, 'variants' => [],
        ]);

        // Nothing to go on, so the stylesheet's own 80 % / 64 % clear space
        // applies and the card still draws something sensible.
        $this->assertSame('', logo_box($unknown->id));
        $this->assertSame('', logo_box(null), 'and an item with no logo at all is not a crash');
    }
}
