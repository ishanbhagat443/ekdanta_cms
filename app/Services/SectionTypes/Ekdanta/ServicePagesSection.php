<?php

declare(strict_types=1);

namespace App\Services\SectionTypes\Ekdanta;

/**
 * Services page: a short line and a card for every service with a page of
 * its own (Has its own page), so new service pages show by themselves.
 * Leaves itself out while there are none.
 */
class ServicePagesSection extends EkdantaSection
{
    protected function slug(): string
    {
        return 'service-pages';
    }

    protected function anchor(): string
    {
        return 's-pages';
    }

    public function label(): string
    {
        return 'Ekdanta · Service Pages';
    }

    protected function content(): array
    {
        return [
            $this->text('eyebrow', 'Small line above the heading', 'IN DETAIL', 40),
            $this->text('heading', 'Heading', 'Every service, page by page.', 80),
            $this->text('text', 'One short line', 'What each one includes, how it works and what it costs.', 160),
            $this->text('more', 'Link line on each card', 'Explore', 30),
            $this->text('nav_label', 'The cards (for screen readers)', 'Service pages', 60, false),
        ];
    }
}
