<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\CollectionItem;
use App\Models\Section;
use App\Services\SectionTypes\Ekdanta\BrandShelvesSection as Shelves;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Brand Shelves draws a flip wall of logo cards on every device: industry tabs
 * over a page of cards (round 19 widened it to desktop and tablets). The wall
 * is built from Collections → Clients with nothing hard-coded, so adding a
 * brand in the CMS has to show up on its own: a card in the right industry, a
 * higher tab count, and another page once one is full.
 */
class BrandShelvesWallTest extends TestCase
{
    use RefreshDatabase;

    /** Slugs stay unique across several renders in one test. */
    private int $n = 0;

    /** @param  array<string, int>  $counts  industry => how many brands */
    private function render(array $counts): string
    {
        CollectionItem::query()->where('collection', 'clients')->delete();
        foreach ($counts as $industry => $many) {
            for ($i = 1; $i <= $many; $i++) {
                CollectionItem::create([
                    'collection' => 'clients',
                    'title' => "{$industry} {$i}",
                    'slug' => 'c-'.(++$this->n),
                    'status' => 'published',
                    'sort_order' => $this->n,
                    'data' => ['industry' => $industry],
                ]);
            }
        }

        $section = new Section([
            'type' => 'ekdanta-brand-shelves',
            'data_desktop' => [
                'anchor' => '', 'clients' => null,
                'heading' => '45+ brands we empower', 'text' => 'Sorted by industry, every one of them.',
                'link' => 'https://instagram.com/ekdanta', 'link_label' => 'See their stories on Instagram',
                'stats' => [['value' => '10+', 'label' => 'Industries served', 'mobile_label' => 'Industries']],
            ],
            'data_mobile' => ['text' => 'Sorted by industry.'],
        ]);

        return view('frontend.sections.ekdanta.brand-shelves', ['section' => $section])->render();
    }

    /** The cards of the mobile composition, in the order they are written. */
    private function cards(string $html): array
    {
        $wall = explode('data-m="wall"', $this->phone($html))[1] ?? '';
        preg_match_all('/data-industry="(\d+)"(\s+hidden)?[^>]*>\s*<img[^>]*alt="([^"]*)"/', $wall, $m, PREG_SET_ORDER);

        return array_map(fn ($c) => ['tab' => (int) $c[1], 'hidden' => $c[2] !== '', 'name' => $c[3]], $m);
    }

    /** Just the phone composition: all three draw a wall of their own. */
    private function phone(string $html): string
    {
        return explode('data-ek-comp="mobile"', $html)[1] ?? '';
    }

    public function test_it_draws_a_tab_and_a_card_for_every_published_client(): void
    {
        $html = $this->render(['Manufacturing' => 16, 'Food and beverage' => 8, 'Retail' => 8, 'Services' => 12]);

        $this->assertSame(4, substr_count($this->phone($html), 'data-m="wall-tab"'), 'one tab per industry');
        foreach (['Manufacturing' => 16, 'Food and beverage' => 8, 'Retail' => 8, 'Services' => 12] as $name => $many) {
            $this->assertMatchesRegularExpression(
                '/'.preg_quote($name, '/').'\s*<b data-m="wall-tab-count">'.$many.'</',
                $html, "the {$name} tab shows its own live count",
            );
        }

        $cards = $this->cards($html);
        $this->assertCount(44, $cards, 'every brand is in the page, so it reads without JavaScript');
        $this->assertSame([0, 1, 2, 3], array_values(array_unique(array_column($cards, 'tab'))), 'in industry order');
    }

    public function test_only_the_first_nine_of_the_first_industry_are_shown(): void
    {
        $cards = $this->cards($this->render(['Manufacturing' => 16, 'Retail' => 8]));

        $open = array_values(array_filter($cards, fn ($c) => ! $c['hidden']));
        $this->assertCount(Shelves::PER_PAGE, $open, 'a page holds nine cards');
        $this->assertSame(array_map(fn ($i) => "Manufacturing {$i}", range(1, 9)), array_column($open, 'name'),
            'the first nine of the open industry, in collection order');
    }

    public function test_the_pager_counts_the_open_industrys_pages(): void
    {
        $this->assertStringContainsString('>1 / 2</span>', $this->phone($this->render(['Manufacturing' => 10])),
            'ten brands need a second page');
        $this->assertStringContainsString('>1 / 1</span>', $this->phone($this->render(['Manufacturing' => 9])),
            'nine fit on one');
        $this->assertStringContainsString('>1 / 4</span>', $this->phone($this->render(['Manufacturing' => 30])),
            'and the counts Ishan is about to add make four');
    }

    public function test_an_industry_with_no_brands_gets_no_tab(): void
    {
        $html = $this->render(['Manufacturing' => 3, 'Retail' => 2]);

        $this->assertSame(2, substr_count($this->phone($html), 'data-m="wall-tab"'), 'only the industries that have brands');
        $this->assertStringNotContainsString('Food and beverage', $html);
        // Retail is the second tab, not the third, so its cards point at tab 1.
        $this->assertSame([0, 0, 0, 1, 1], array_column($this->cards($html), 'tab'));
    }

    public function test_each_composition_draws_its_own_wall_with_its_own_ids(): void
    {
        $html = $this->render(['Manufacturing' => 4]);

        foreach (['desktop', 'tablet', 'mobile'] as $comp) {
            $this->assertStringContainsString('data-ek-comp="'.$comp.'"', $html, "the {$comp} composition is drawn");
        }
        $this->assertSame(3, substr_count($html, 'data-m="wall"'), 'each composition has a wall of its own');
        $this->assertStringNotContainsString('data-m="tiles"', $html, 'and the shelves are gone');

        // aria-controls and aria-labelledby resolve to the FIRST element with
        // the id, so three walls sharing one id would point a screen reader at
        // a composition that is not on the screen.
        preg_match_all('/ id="(bw-[^"]+)"/', $html, $m);
        $this->assertSame($m[1], array_unique($m[1]), 'every tab and wall id is unique');
        $this->assertSame(6, count($m[1]), 'three compositions, one tab and one wall each');
    }

    public function test_every_card_carries_the_logos_own_box(): void
    {
        $html = $this->render(['Manufacturing' => 2]);

        // logo_box() sizes each logo by its area, so a round mark is not drawn
        // half the size of the wordmark beside it. With no picture on the item
        // there is nothing to measure and the card falls back to the drawn box.
        $this->assertSame(6, substr_count($html, '<img loading="lazy"'), 'two brands, three compositions');
        $this->assertStringContainsString('style=""', $html, 'a logo with no shape on record gets the drawn clear space');
    }

    public function test_a_logo_is_sized_by_its_area_whatever_its_shape(): void
    {
        // A wide wordmark lands on the drawn 80 % of the card's width, a round
        // mark on two thirds of its height, and a middling one between them.
        [$ww, $wh] = Shelves::logoBox(4.0);
        $this->assertEqualsWithDelta(0.80, $ww, 0.01, 'a wordmark takes 80 % of the width');
        $this->assertEqualsWithDelta(0.45, $wh, 0.02, 'and under half the height');

        [$sw, $sh] = Shelves::logoBox(1.0);
        $this->assertEqualsWithDelta(0.66, $sh, 0.01, 'a square mark takes two thirds of the height');
        $this->assertLessThan($ww, $sw, 'and much less of the width');

        [, $mh] = Shelves::logoBox(2.5);
        $this->assertGreaterThan($wh, $mh, 'a middling logo sits between the two');
        $this->assertLessThan($sh, $mh);

        foreach ([0.2, 0.6, 1.0, 2.0, 4.0, 6.5, 12.0] as $aspect) {
            [$w, $h] = Shelves::logoBox($aspect);
            $this->assertLessThanOrEqual(0.801, $w, "a logo of {$aspect}:1 keeps clear of the sides");
            $this->assertLessThanOrEqual(0.661, $h, "and of the top and bottom ({$aspect}:1)");
            $this->assertGreaterThan(0, $w * $h, "and is drawn at all ({$aspect}:1)");
        }

        // A broken picture must not divide by zero or hand CSS a nonsense box.
        foreach ([0.0, -3.0, 1e9] as $silly) {
            [$w, $h] = Shelves::logoBox($silly);
            $this->assertTrue($w > 0 && $w <= 0.801 && $h > 0 && $h <= 0.661, "a logo of {$silly}:1 is still drawn");
        }
    }

    public function test_the_wide_wall_spans_the_content_edges(): void
    {
        $html = $this->render(['Manufacturing' => 4]);

        // One block holds the heading, the tabs, the wall and the stats, and
        // motion/fit.js widens it to the screen's own content edges.
        $this->assertSame(2, substr_count($html, 'class="ek-bw--d"'), 'desktop and tablets draw the wide block');
        $this->assertSame(['.ek-bw--d' => 'W'], (new Shelves())->fitParts(), 'and it is the only part that is fitted');
    }

    public function test_the_phone_stats_use_the_mobile_label_when_one_is_set(): void
    {
        $html = $this->render(['Manufacturing' => 2]);

        $phone = explode('data-ek-comp="mobile"', $html)[1];
        $this->assertStringContainsString('>Industries</dt>', $phone, 'the phone band uses the short label');
        $this->assertStringNotContainsString('>Industries served</dt>', $phone);
        $this->assertStringContainsString('>Industries served</dt>', explode('data-ek-comp="tablet"', $html)[0],
            'desktop keeps the full one');
    }

    public function test_a_section_with_no_published_clients_still_renders(): void
    {
        // The pager read $shelves[0] for its "1 / 3", so a site with every
        // client unpublished -- or a fresh one -- fatalled on the home page.
        $html = $this->render([]);

        $this->assertStringContainsString('45+ brands we empower', $html, 'the heading still reads');
        $this->assertStringNotContainsString('role="tablist"', $html, 'and no empty tablist is drawn');
        $this->assertStringNotContainsString('ek-bw__card', $html);
    }
}
