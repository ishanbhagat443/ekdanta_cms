<?php

declare(strict_types=1);

namespace App\Services\SectionTypes\Ekdanta;

/**
 * Home: industry tabs over a wall of client logo cards, which flies together
 * out of a scatter and then flips page by page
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
     * The drawn wall, per device, in design px, read off the approved
     * artboards (J-Home / M-Home .dc.html) and kept for the head and the
     * stats, which are unchanged.
     *
     *   frame     the artboard this composition is drawn on
     *   left      the content edge the head and the block sit on
     *   top       the top of the heading, where the column starts
     *   foot      the gap the block leaves under itself: nearly nothing, so a
     *             short screen spends its height on logos, not on empty paper
     *   tabs      the tab row's drawn height
     *   gap       between the tabs, the wall, the pager and the stats
     *   cardGap   between two cards
     */
    public const BOX = [
        'desktop' => ['frame' => [1440, 900], 'left' => 96, 'top' => 112, 'foot' => 4, 'tabs' => 48, 'gap' => 16, 'cardGap' => 14],
        // Tablets draw the phone's artboard, as they always have.
        'tablet' => ['frame' => [390, 844], 'left' => 24, 'top' => 86, 'foot' => 4, 'tabs' => 44, 'gap' => 12, 'cardGap' => 12],
    ];

    /** Logos to a page of the phone flip wall: a 3 x 3 grid of cards. */
    public const PER_PAGE = 9;

    /**
     * The card shape the logo boxes below are solved against: a card is capped
     * at half its width tall, and comes out near this on every screen the
     * design is checked at. A real card is a little taller on a short screen,
     * where the height left over binds instead; that gives every logo on it
     * the same bit more room, so they stay equal to each other.
     */
    private const CARD_ASPECT = 2.26;

    /**
     * The share of a card one logo's artwork should cover. Set so a wide
     * wordmark lands on the drawn 80 % of the width and 46 % of the height.
     */
    private const LOGO_AREA = 0.8 * 0.46;

    /** How much of a card's height a logo may ever take, and its width. */
    private const LOGO_TALLEST = 0.66;

    private const LOGO_WIDEST = 0.80;

    /**
     * How large one logo is drawn on its card, as [width, height], each a
     * share of the card.
     *
     * object-fit: contain alone sizes a logo by whichever of its sides is
     * relatively longer, so a square or circular mark comes out far smaller to
     * the eye than a wide wordmark beside it. This gives each one the same
     * area instead, capped so a square mark does not fill its card and a long
     * wordmark does not run to the edges. The logo keeps its own shape: both
     * numbers describe the same box, which contain then fills exactly.
     *
     * @param  float  $aspect  the TRIMMED logo's width over its height
     */
    public static function logoBox(float $aspect): array
    {
        $aspect = max(0.05, min(20.0, $aspect));

        $h = min(self::LOGO_TALLEST, sqrt(self::LOGO_AREA * self::CARD_ASPECT / $aspect));
        $w = $h * $aspect / self::CARD_ASPECT;

        if ($w > self::LOGO_WIDEST) {
            $w = self::LOGO_WIDEST;
            $h = $w * self::CARD_ASPECT / $aspect;
        }

        return [$w, $h];
    }

    /**
     * Screen fit: the wall uses the screen's content edges, like every other
     * section, instead of staying inside the centred artboard. Left to the
     * automatic rule the stats row is wider than two thirds of the frame, which
     * centres the whole section and leaves 150 px empty down each side on a
     * laptop. See motion/fit.js.
     */
    public function fitParts(): array
    {
        // The heading, the tabs, the wall and the stats are one block now, so
        // one part covers them: it spans the screen's content edges like every
        // other section's, and the Instagram link rides its right edge.
        return ['.ek-bw--d' => 'W'];
    }

    public function deviceDefaults(): array
    {
        return ['mobile' => ['link_label' => 'See their stories on Instagram']];
    }
}
