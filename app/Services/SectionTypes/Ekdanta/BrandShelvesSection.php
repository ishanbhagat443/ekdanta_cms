<?php

declare(strict_types=1);

namespace App\Services\SectionTypes\Ekdanta;

/**
 * Home: client logos pop up, then fly onto their industry shelf
 * (design: j-brands / m-brands). Logos and industries: Collections → Clients.
 */
class BrandShelvesSection extends EkdantaSection
{
    protected function slug(): string
    {
        return 'brand-shelves';
    }

    protected function anchor(): string
    {
        return 'j-brands';
    }

    public function label(): string
    {
        return 'Ekdanta · Brand Shelves';
    }

    protected function content(): array
    {
        return [
            $this->text('heading', 'Heading', '45+ brands we empower', 120),
            $this->lines('text', 'Text', 'Sorted by industry. Keep scrolling and watch each one find its place.', 300),
            $this->text('link_label', 'Link', 'See their stories on Instagram @ekdanta.in', 80),
            $this->link('link', 'Link address', 'https://www.instagram.com/ekdanta.in/'),
            $this->rows('stats', 'Numbers', [
                $this->text('value', 'Number (e.g. 10,000+)', null, 20),
                $this->text('label', 'What it counts', null, 80),
                $this->text('mobile_label', 'Shorter label on phones (optional)', null, 80),
                $this->toggle('count', 'Count up'),
            ], [
                ['value' => '10+', 'label' => 'years in sales and marketing', 'mobile_label' => '', 'count' => true],
                ['value' => '10,000+', 'label' => 'business owners guided', 'mobile_label' => 'owners guided', 'count' => true],
                ['value' => '45+', 'label' => 'brands empowered', 'mobile_label' => '', 'count' => true],
                ['value' => '2', 'label' => 'cities, Surat and Ahmedabad', 'mobile_label' => '', 'count' => false],
            ], 4),
            $this->text('clients', 'Clients to show (slugs, comma separated; empty = all, in their order)', null, 2000, false),
        ];
    }


    /**
     * The drawn composition, per device, in design px. Every number here is
     * read off the approved artboards (J-Home / M-Home .dc.html); the layout
     * below reproduces them exactly for today's counts, then grows from them.
     *
     *   w, x      one shelf's width, and the desktop row of shelf lefts
     *   top       the first shelf's top
     *   head      shelf top to its first logo row (name, count and bar live here)
     *   tile      one logo's drawn width; logos keep the 135 x 48 ratio
     *   gapx/gapy between logos across and down
     *   stack     between two shelves in one column (phones and tablets)
     *   statsTop  the drawn stats row: also the budget the shelves must clear
     *   floor     the smallest a logo may be SHRUNK to. It does not limit the
     *             width a row of logos has to share: three across a drawn
     *             shelf is narrower than this, and allowed, because phones
     *             draw their shelves half as wide again and
     *             ekdanta/_brand-shelves.scss hands the row that real width.
     *             70 units is 52 px on the shortest phone the design supports
     *             (360 x 640, --u 0.74), which is the readable minimum.
     */
    public const BOX = [
        'desktop' => [
            'x' => [96, 418, 740, 1062], 'w' => 282, 'top' => 236, 'head' => 64,
            'tile' => 135, 'gapx' => 12, 'gapy' => 10, 'gapyTight' => 4, 'stack' => 0,
            'statsGap' => 20, 'statsTop' => 784, 'floor' => 84,
        ],
        'mobile' => [
            'w' => 160, 'top' => 236, 'head' => 26,
            'tile' => 74, 'gapx' => 6, 'gapy' => 29 - 74 * (48 / 135), 'gapyTight' => 1, 'stack' => 12,
            'statsGap' => 28, 'statsTop' => 676, 'floor' => 70,
        ],
    ];

    /** A logo's height over its width, as drawn. */
    public const RATIO = 48 / 135;

    /** Logos to a page of the phone flip wall: a 3 x 3 grid of cards. */
    public const PER_PAGE = 9;

    /**
     * Where every shelf and logo goes, from the real counts alone.
     *
     * Desktop keeps the four shelves side by side, one per column. Phones and
     * tablets stack them in two columns, each shelf under whichever column is
     * shorter once all four are placed — the four-shelf split is searched in
     * full (16 ways) rather than greedily, because greedy puts Services under
     * the tallest column and ends 60 units lower than the approved drawing.
     *
     * A shelf is as tall as its own count needs: rows = ceil(logos / columns).
     * When the tallest column would run into the stats row, the steps are, in
     * order: tighten the row gap, shrink the logos (never past `floor`), then
     * give every shelf a third logo column.
     *
     * shortcut: three columns of logos no smaller than `floor` hold about 39
     * brands in one industry on desktop (13 rows) and far more on phones. Past
     * that the shelves run into the stats row, because the desktop stage is
     * pinned and cannot grow. Upgrade when one industry nears 39: either allow
     * a fourth column here, or let the phone stage grow (.ek-finale in
     * ekdanta.scss does that already) and give desktop its own taller artboard.
     *
     * Lengths come back in design px, and as `a`/`b` counts so the view can
     * write a shelf's top as `a` row pitches plus `b` fixed units — the pitch
     * is a CSS length on phones, where the shelves are wider than drawn and
     * the logos keep their full size. See ekdanta/_brand-shelves.scss.
     */
    public static function layout(array $counts, bool $mobile): array
    {
        $b = self::BOX[$mobile ? 'mobile' : 'desktop'];
        $budget = $b['statsTop'] - $b['statsGap'];
        $attempts = [[2, $b['gapy'], false], [2, $b['gapyTight'], false], [2, $b['gapyTight'], true],
                     [3, $b['gapy'], false], [3, $b['gapyTight'], true]];

        $plan = null;
        foreach ($attempts as [$cols, $gapy, $shrink]) {
            $plan = self::place($counts, $cols, $gapy, $shrink, $b, $mobile, $budget);
            if ($plan['bottom'] <= $budget + 1) {
                break;
            }
        }

        return $plan;
    }

    /** One attempt: a column count, a row gap, and whether logos may shrink. */
    private static function place(array $counts, int $cols, float $gapy, bool $shrink, array $b, bool $mobile, float $budget): array
    {
        $rows = array_map(fn ($n) => (int) ceil($n / $cols), $counts);
        // `cap` is how big a logo may be before the shelf's width is counted;
        // `tile` is what that leaves at the width the shelf is drawn. Phones
        // draw it wider, so the view hands the cap and the real width to CSS
        // and the logos there come out bigger than `tile`.
        $cap = (float) $b['tile'];
        $share = ($b['w'] - ($cols - 1) * $b['gapx']) / $cols;
        $tile = min($cap, $share);
        $lanes = $mobile ? self::split($rows, $tile * self::RATIO + $gapy, $b) : array_keys($rows);

        if ($shrink) {
            $pitch = INF;
            foreach (array_count_values($lanes) as $lane => $n) {
                $of = array_keys($lanes, $lane);
                $room = $budget - $b['top'] - $n * $b['head'] - ($n - 1) * $b['stack'];
                $pitch = min($pitch, $room / max(1, array_sum(array_map(fn ($s) => $rows[$s], $of))));
            }
            $cap = min($cap, max($b['floor'], ($pitch - $gapy) / self::RATIO));
            $tile = min($cap, $share);
        }

        $pitch = $tile * self::RATIO + $gapy;
        $shelves = [];
        $height = array_fill_keys(array_unique($lanes), 0.0);
        $before = array_fill_keys(array_unique($lanes), 0);
        $above = array_fill_keys(array_unique($lanes), 0);

        foreach ($rows as $s => $n) {
            $lane = $lanes[$s];
            $shelves[$s] = [
                'lane' => $lane, 'rows' => $n, 'cols' => $cols,
                'a' => $before[$lane], 'b' => $above[$lane] * ($b['head'] + $b['stack']),
                'x' => $mobile ? null : ($b['x'][$s] ?? 0),
                'top' => $b['top'] + $before[$lane] * $pitch + $above[$lane] * ($b['head'] + $b['stack']),
            ];
            $before[$lane] += $n;
            $above[$lane]++;
            $height[$lane] = $shelves[$s]['top'] + $b['head'] + $n * $pitch;
        }

        // Where each column of shelves ends, as `a` row pitches below a fixed
        // number of units. The view needs these, not just `bottom`: phones draw
        // the shelves wider than the artboard and so fit bigger logos, which
        // makes their row pitch — and with it the whole stack — taller than it
        // is here. The last shelf in a column is its lowest.
        $ends = [];
        foreach ($shelves as $sh) {
            $ends[$sh['lane']] = ['a' => $sh['a'] + $sh['rows'], 'b' => $b['top'] + $sh['b'] + $b['head']];
        }

        $bottom = $height ? max($height) : (float) $b['top'];

        return [
            'cols' => $cols, 'tile' => $tile, 'cap' => $cap, 'pitch' => $pitch, 'gapy' => $gapy,
            'w' => $b['w'], 'gapx' => $b['gapx'],
            'step' => $cols > 1 ? ($b['w'] - $tile) / ($cols - 1) : 0.0,
            'head' => $b['head'], 'top' => $b['top'], 'stack' => $b['stack'],
            'shelves' => $shelves, 'ends' => $ends, 'bottom' => $bottom,
            'statsTop' => $bottom + $b['statsGap'],
        ];
    }

    /**
     * Which of the two phone columns each shelf goes in: the split whose taller
     * column is shortest. Four shelves is 16 combinations, so this is exact.
     *
     * Columns are interchangeable, so the first shelf always takes the left one.
     * Splits often tie — today's four counts tie four ways — and the tie goes to
     * the one that reads left, right, left, right down the page, which is both
     * the approved drawing and the order a reader expects.
     */
    private static function split(array $rows, float $pitch, array $b): array
    {
        $n = count($rows);
        $best = null;
        $bestAt = array_fill(0, $n, 0);

        for ($mask = 0; $mask < (1 << $n); $mask += 2) {
            $at = [];
            $reads = 0;
            for ($s = 0; $s < $n; $s++) {
                $at[$s] = ($mask >> $s) & 1;
                $reads += $at[$s] === $s % 2 ? 1 : 0;
            }
            $tall = 0.0;
            foreach ([0, 1] as $lane) {
                $of = array_keys($at, $lane);
                if (! $of) {
                    continue;
                }
                $h = count($of) * $b['head'] + (count($of) - 1) * $b['stack'];
                foreach ($of as $s) {
                    $h += $rows[$s] * $pitch;
                }
                $tall = max($tall, $h);
            }
            if ($best === null || $tall < $best[0] - 0.01 || (abs($tall - $best[0]) <= 0.01 && $reads > $best[1])) {
                [$best, $bestAt] = [[$tall, $reads], $at];
            }
        }

        return $bestAt;
    }

    public function deviceDefaults(): array
    {
        return ['mobile' => ['link_label' => 'See their stories on Instagram']];
    }
}
