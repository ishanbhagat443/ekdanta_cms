<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Models\CollectionItem;
use App\Models\Media;
use App\Services\MediaService;
use Illuminate\Console\Command;

/**
 * Gives every Client logo its trimmed `logo` variant. Uploads make one
 * themselves now; this brings the logos already in the library up to date.
 * Brand Shelves draws the variant through logo_src().
 */
class TrimLogos extends Command
{
    protected $signature = 'ekdanta:trim-logos {--all : Every image in the library, not only Client logos}';

    protected $description = 'Cut the blank border off each Client logo, so every one shows at the same size on its card.';

    public function handle(MediaService $media): int
    {
        $ids = $this->option('all')
            ? Media::where('type', 'image')->pluck('id')
            : CollectionItem::query()->where('collection', 'clients')->get()
                ->map(fn ($client) => media_ref($client->get('logo'))?->id)
                ->filter()
                ->unique()
                ->values();

        if ($ids->isEmpty()) {
            $this->warn('No logos found.');

            return self::SUCCESS;
        }

        $done = 0;
        $skipped = 0;

        foreach (Media::whereIn('id', $ids)->cursor() as $picture) {
            if ($media->refreshLogo($picture)) {
                $this->line("  #{$picture->id} {$picture->filename}");
                $done++;
            } else {
                $this->line("  #{$picture->id} {$picture->filename} — skipped");
                $skipped++;
            }
        }

        $this->info("Trimmed {$done} logo(s)".($skipped > 0 ? ", skipped {$skipped}" : '').'.');

        return self::SUCCESS;
    }
}
