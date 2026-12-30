<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\CollectionItem;
use App\Models\Section;
use App\Services\SectionTypes\Ekdanta\BrandShelvesSection as Shelves;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Brand Shelves on phones draws a flip wall of logo cards (round 15). The
 * wall is built from Collections → Clients with nothing hard-coded, so adding
 * a brand in the CMS has to show up on its own: a card in the right industry,
 * a higher tab count, and another page once nine are full.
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
        $wall = explode('data-m="wall"', $html)[1] ?? '';
        preg_match_all('/data-industry="(\d+)"(\s+hidden)?[^>]*>\s*<img[^>]*alt="([^"]*)"/', $wall, $m, PREG_SET_ORDER);

        return array_map(fn ($c) => ['tab' => (int) $c[1], 'hidden' => $c[2] !== '', 'name' => $c[3]], $m);
    }

    public function test_it_draws_a_tab_and_a_card_for_every_published_client(): void
    {
        $html = $this->render(['Manufacturing' => 16, 'Food and beverage' => 8, 'Retail' => 8, 'Services' => 12]);

        $this->assertSame(4, substr_count($html, 'data-m="wall-tab"'), 'one tab per industry');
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
        $this->assertStringContainsString('>1 / 2</span>', $this->render(['Manufacturing' => 10]),
            'ten brands need a second page');
        $this->assertStringContainsString('>1 / 1</span>', $this->render(['Manufacturing' => 9]),
            'nine fit on one');
        $this->assertStringContainsString('>1 / 4</span>', $this->render(['Manufacturing' => 30]),
            'and the counts Ishan is about to add make four');
    }

    public function test_an_industry_with_no_brands_gets_no_tab(): void
    {
        $html = $this->render(['Manufacturing' => 3, 'Retail' => 2]);

        $this->assertSame(2, substr_count($html, 'data-m="wall-tab"'), 'only the industries that have brands');
        $this->assertStringNotContainsString('Food and beverage', $html);
        // Retail is the second tab, not the third, so its cards point at tab 1.
        $this->assertSame([0, 0, 0, 1, 1], array_column($this->cards($html), 'tab'));
    }

    public function test_it_draws_three_compositions_so_tablets_keep_the_shelves(): void
    {
        $html = $this->render(['Manufacturing' => 4]);

        foreach (['desktop', 'tablet', 'mobile'] as $comp) {
            $this->assertStringContainsString('data-ek-comp="'.$comp.'"', $html, "the {$comp} composition is drawn");
        }
        $this->assertSame(1, substr_count($html, 'data-m="wall"'), 'the wall is the phone composition only');
        $this->assertSame(2, substr_count($html, 'data-m="tiles"'), 'the shelves stay on tablets and desktop');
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
}
