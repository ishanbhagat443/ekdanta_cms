<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Services\SectionTypes\Ekdanta\BrandShelvesSection as Shelves;
use Tests\TestCase;

/**
 * Brand Shelves sizes itself from the real client counts, so that adding
 * brands in Collections → Clients can never push logos into the stats row,
 * a shelf label or the next shelf. Pure arithmetic: no database.
 */
class BrandShelvesLayoutTest extends TestCase
{
    /** Manufacturing, Food and beverage, Retail, Services, as of Dec 2026. */
    private const TODAY = [16, 8, 8, 12];

    /** What Ishan is about to add: 67 brands, most of them Manufacturing. */
    private const SOON = [30, 9, 13, 15];

    /** The lowest a shelf may end before it reaches the stats row. */
    private function budget(bool $mobile): float
    {
        $b = Shelves::BOX[$mobile ? 'mobile' : 'desktop'];

        return $b['statsTop'] - $b['statsGap'];
    }

    public function test_todays_counts_still_draw_the_approved_desktop_composition(): void
    {
        $l = Shelves::layout(self::TODAY, false);

        $this->assertSame(2, $l['cols'], 'two logos per row, as drawn');
        $this->assertEqualsWithDelta(135, $l['tile'], 0.01, 'logos keep their drawn size');
        $this->assertEqualsWithDelta(58, $l['pitch'], 0.01, 'and their drawn row pitch');
        $this->assertEqualsWithDelta(147, $l['step'], 0.01, 'and their drawn slot');
        $this->assertEqualsWithDelta(784, $l['statsTop'], 0.01, 'the stats row lands where it is drawn');

        foreach ($l['shelves'] as $s => $shelf) {
            $this->assertEqualsWithDelta(236, $shelf['top'], 0.01, "shelf {$s} stays on the drawn line");
            $this->assertSame([96, 418, 740, 1062][$s], $shelf['x'], "shelf {$s} keeps its drawn column");
        }
    }

    public function test_todays_counts_still_draw_the_approved_phone_composition(): void
    {
        $l = Shelves::layout(self::TODAY, true);

        $this->assertSame(2, $l['cols']);
        $this->assertEqualsWithDelta(74, $l['tile'], 0.01, 'logos keep their drawn size');
        $this->assertEqualsWithDelta(29, $l['pitch'], 0.01, 'and their drawn row pitch');

        // The artboard draws the four shelves at 236, 236, 506 and 392; the
        // last is 390 here because its two stack gaps are drawn 12 and 14 and
        // this uses 12 throughout — under a fifth of a pixel on any phone.
        $this->assertEqualsWithDelta([236, 236, 506, 390], array_column($l['shelves'], 'top'), 0.01);
        $this->assertSame([0, 1, 0, 1], array_column($l['shelves'], 'lane'), 'left, right, left, right');
    }

    public function test_a_shelf_is_as_tall_as_its_own_count(): void
    {
        $l = Shelves::layout([16, 8, 8, 12], false);

        $this->assertSame([8, 4, 4, 6], array_column($l['shelves'], 'rows'), 'rows = ceil(logos / columns)');

        // An odd count still gets the row its last logo needs.
        $this->assertSame(5, Shelves::layout([9, 1, 1, 1], false)['shelves'][0]['rows']);
    }

    public static function growth(): array
    {
        return [
            'today'            => [self::TODAY],
            'the 67 to come'   => [self::SOON],
            'all Manufacturing' => [[30, 1, 1, 1]],
            'one shelf only'   => [[25]],
            'evenly spread'    => [[18, 18, 18, 18]],
        ];
    }

    /**
     * @dataProvider growth
     */
    public function test_every_shelf_clears_the_stats_row_on_both_compositions(array $counts): void
    {
        foreach ([false, true] as $mobile) {
            $where = $mobile ? 'phones and tablets' : 'desktop';
            $l = Shelves::layout($counts, $mobile);

            $this->assertLessThanOrEqual(
                $this->budget($mobile) + 1,
                $l['bottom'],
                "{$where}: the lowest shelf runs into the stats row"
            );
            $this->assertGreaterThan($l['bottom'], $l['statsTop'], "{$where}: the stats row follows the shelves");
        }
    }

    /**
     * @dataProvider growth
     */
    public function test_no_logo_is_ever_drawn_past_its_own_shelf(array $counts): void
    {
        foreach ([false, true] as $mobile) {
            $l = Shelves::layout($counts, $mobile);
            $right = ($l['cols'] - 1) * $l['step'] + $l['tile'];

            $this->assertEqualsWithDelta(
                $l['w'],
                $right,
                0.01,
                ($mobile ? 'phone' : 'desktop').': the last logo in a row ends on the shelf edge'
            );
        }
    }

    /**
     * @dataProvider growth
     */
    public function test_logos_never_shrink_below_the_readable_floor(array $counts): void
    {
        foreach ([false, true] as $mobile) {
            $b = Shelves::BOX[$mobile ? 'mobile' : 'desktop'];
            $l = Shelves::layout($counts, $mobile);
            // Shrinking stops at the floor. Sharing a shelf between three
            // logos may still go under it, and the stylesheet makes that back
            // up on phones, where the shelf is wider than it is drawn.
            $share = ($b['w'] - ($l['cols'] - 1) * $b['gapx']) / $l['cols'];

            $this->assertGreaterThanOrEqual(min($share, $b['floor']) - 0.01, $l['tile']);
        }
    }

    public function test_a_third_logo_column_appears_only_once_it_is_needed(): void
    {
        $this->assertSame(2, Shelves::layout(self::TODAY, false)['cols'], 'today needs no third column');
        $this->assertSame(2, Shelves::layout(self::TODAY, true)['cols']);

        $this->assertSame(3, Shelves::layout(self::SOON, false)['cols'], '67 brands need one');
        $this->assertSame(3, Shelves::layout(self::SOON, true)['cols']);
    }

    public function test_phone_shelves_stack_in_two_columns_in_order(): void
    {
        foreach ([self::TODAY, self::SOON, [18, 18, 18, 18]] as $counts) {
            $l = Shelves::layout($counts, true);
            $lanes = array_column($l['shelves'], 'lane');

            $this->assertSame([0, 1], array_values(array_unique(array_merge([0, 1], $lanes))), 'only two columns');
            $this->assertSame(0, $lanes[0], 'the first shelf takes the left column');

            // Within a column the shelves keep the industry order, top to bottom.
            foreach ([0, 1] as $lane) {
                $tops = [];
                foreach ($l['shelves'] as $s => $shelf) {
                    if ($shelf['lane'] === $lane) {
                        $tops[$s] = $shelf['top'];
                    }
                }
                $sorted = $tops;
                asort($sorted);
                $this->assertSame(array_keys($tops), array_keys($sorted), 'shelves keep their order down a column');
            }
        }
    }

    public function test_the_two_phone_columns_are_balanced(): void
    {
        // Greedy "put it under the shorter one" would drop Services under the
        // tallest column and end 60 units lower than the approved drawing.
        $l = Shelves::layout(self::TODAY, true);
        $ends = [];
        foreach ($l['shelves'] as $shelf) {
            $ends[$shelf['lane']] = $shelf['top'] + $l['head'] + $shelf['rows'] * $l['pitch'];
        }

        $this->assertLessThan(120, abs($ends[0] - $ends[1]), 'neither column runs far past the other');
    }

    /**
     * The view writes the stats row's top as a max() over these, because on
     * phones the row pitch is a CSS length and the stack is taller there than
     * it is here. If `ends` ever stopped agreeing with `bottom`, the stats row
     * would sit under the logos on phones.
     *
     * @dataProvider growth
     */
    public function test_each_column_reports_where_it_ends(array $counts): void
    {
        foreach ([false, true] as $mobile) {
            $l = Shelves::layout($counts, $mobile);
            $where = $mobile ? 'phones and tablets' : 'desktop';

            $this->assertNotEmpty($l['ends'], "{$where}: a section with shelves must say where its columns end");

            $lowest = max(array_map(fn ($e) => $e['b'] + $e['a'] * $l['pitch'], $l['ends']));
            $this->assertEqualsWithDelta($l['bottom'], $lowest, 0.01, "{$where}: the columns disagree with the stack");
        }
    }

    public function test_one_industry_on_its_own_still_reports_its_column(): void
    {
        // Three columns of logos, one shelf: the case where the old view fell
        // back to a fixed stats top and put 40 logos over the numbers.
        $l = Shelves::layout([40], true);

        $this->assertSame(3, $l['cols']);
        $this->assertCount(1, $l['ends'], 'one column, and the view still follows it');

        // A phone fits bigger logos than the drawn width does, so its pitch is
        // taller and the fixed figure would be far too high.
        $phone = $l['cap'] * Shelves::RATIO + $l['gapy'];
        $e = reset($l['ends']);
        $this->assertGreaterThan(
            $l['statsTop'],
            $e['b'] + $e['a'] * $phone,
            'the fixed stats top is not safe on phones, which is why the view uses the column'
        );
    }

    public function test_the_shelves_hold_what_the_shortcut_note_in_layout_claims(): void
    {
        // Three columns of logos no smaller than the floor: 13 rows on desktop.
        $this->assertLessThanOrEqual(
            $this->budget(false) + 1,
            Shelves::layout([39, 1, 1, 1], false)['bottom'],
            '39 brands in one industry still fit desktop'
        );
        // Past that the desktop stage, which is pinned and cannot grow, runs
        // out of room. Documented in layout()'s shortcut note, not a surprise.
        $this->assertGreaterThan(
            $this->budget(false),
            Shelves::layout([42, 1, 1, 1], false)['bottom'],
            'and beyond it the shelves do run long, as the note says'
        );
    }

    public function test_an_empty_section_does_not_divide_by_zero(): void
    {
        $l = Shelves::layout([], false);

        $this->assertSame([], $l['shelves']);
        $this->assertEqualsWithDelta(236, $l['bottom'], 0.01);
    }
}
