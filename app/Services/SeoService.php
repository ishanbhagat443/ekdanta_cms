<?php

declare(strict_types=1);

namespace App\Services;

use App\Collections\CollectionRegistry;
use App\Models\Media;
use App\Models\Page;
use App\Models\Post;
use App\Models\SeoMeta;
use App\Support\Templates;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;

class SeoService
{
    /** Schema types that describe the business (Settings → SEO → Organization Schema). */
    private const BUSINESS_TYPES = ['Organization', 'Corporation', 'LocalBusiness', 'ProfessionalService'];

    /**
     * Resolve the head payload for an entity: per-entity seo_meta first,
     * then the caller's contextual defaults, then site-wide SEO settings.
     * Output feeds frontend.partials.seo-head.
     *
     * The share image: the one chosen in the SEO tab, else the caller's (a post's
     * featured image, a case study's picture), else Settings → SEO's default.
     *
     * @param array{title?: ?string, description?: ?string, canonical?: ?string, og_type?: string, image?: ?Media} $context
     */
    public function resolve(?SeoMeta $meta, array $context = []): array
    {
        $contextTitle = $context['title'] ?? null;
        $defaultTitle = setting('seo.meta_title');

        $title = $meta?->meta_title
            ?: ($defaultTitle && $contextTitle
                ? str_replace('{page}', $contextTitle, $defaultTitle)
                : ($contextTitle ?: $defaultTitle));

        $description = $meta?->meta_description ?: ($context['description'] ?? setting('seo.meta_description'));
        $image = $meta?->ogMedia ?? ($context['image'] ?? null);
        $default = (string) setting('seo.og_image');
        [$width, $height] = $image ? [$image->width, $image->height]
            : ($default !== '' ? (@getimagesize(Storage::disk('public')->path($default)) ?: [null, null]) : [null, null]);

        return [
            'title' => $title,
            'description' => $description,
            'keywords' => $meta?->meta_keywords ?: setting('seo.meta_keywords'),
            'canonical' => $meta?->canonical_url ?: ($context['canonical'] ?? $this->canonicalFor(request()->path())),
            'robots' => $meta?->robots,
            'og_type' => $context['og_type'] ?? 'website',
            'og_title' => $meta?->og_title ?: (setting('seo.og_title') && ! $meta?->meta_title ? setting('seo.og_title') : null),
            'og_description' => $meta?->og_description ?: setting('seo.og_description'),
            'og_image' => $image?->url ?? setting_image('seo.og_image'),
            'og_image_width' => $width,
            'og_image_height' => $height,
            'og_image_alt' => $image?->alt,
            'twitter_card' => $meta?->twitter_card,
            'twitter_title' => $meta?->twitter_title,
            'twitter_description' => $meta?->twitter_description,
            'twitter_image' => $meta?->twitterMedia?->url,
            'twitter_image_alt' => $meta?->twitterMedia?->alt,
            'schema' => $meta?->schema_json,
        ];
    }

    /**
     * Settings → SEO → Organization Schema, for every page: null when empty or
     * not valid JSON. A business the page's own schema already describes (same
     * @id, url or name: Home's ProfessionalService) is left out; the page's wins.
     */
    public function siteSchema(mixed $pageSchema): ?array
    {
        $site = json_decode((string) setting('seo.schema_json'), true);
        $business = fn (mixed $e) => is_array($e) && array_intersect((array) ($e['@type'] ?? []), self::BUSINESS_TYPES)
            ? array_map(fn ($v) => mb_strtolower(rtrim((string) $v, '/')), array_filter([$e['@id'] ?? null, $e['url'] ?? null, $e['name'] ?? null]))
            : [];
        foreach (is_array($pageSchema) && array_is_list($pageSchema) ? $pageSchema : [$pageSchema] as $own) {
            if (array_intersect($business($site), $business($own))) {
                return null;
            }
        }

        return is_array($site) && $site !== [] ? $site : null;
    }

    /** BlogPosting JSON-LD for a post, from the post and its resolved head ($seo). */
    public function articleSchema(Post $post, array $seo): array
    {
        $company = (string) setting('business.company_name', '');
        $author = $post->displayAuthor();
        $logo = setting_image('branding.logo_dark');

        return array_filter([
            '@context' => 'https://schema.org',
            '@type' => 'BlogPosting',
            'headline' => $post->title,
            'description' => $seo['description'] ?? null,
            'image' => $seo['og_image'] ?? null,
            'datePublished' => $post->published_at?->toIso8601String(),
            'dateModified' => $post->updated_at?->toIso8601String(),
            // "the Ekdanta team" (or no author): the business itself
            'author' => preg_match('/\bteam$/i', $author) || $author === $company
                ? ['@type' => 'Organization', 'name' => $company, 'url' => $this->canonicalFor('/')]
                : ['@type' => 'Person', 'name' => $author],
            'publisher' => array_filter(['@type' => 'Organization', 'name' => $company, 'logo' => $logo ? ['@type' => 'ImageObject', 'url' => $logo] : null]),
            'mainEntityOfPage' => ['@type' => 'WebPage', '@id' => $seo['canonical'] ?? $this->canonicalFor("blog/{$post->slug}")],
        ]);
    }

    /** Canonical URL from the configured base (falls back to app URL). */
    public function canonicalFor(string $path): string
    {
        $base = rtrim(setting('seo.canonical') ?: config('app.url'), '/');
        $path = trim($path, '/');

        return $path === '' || $path === 'home' ? $base : "{$base}/{$path}";
    }

    /**
     * BreadcrumbList JSON-LD.
     *
     * @param list<array{name: string, url?: string}> $crumbs (Home is prepended)
     */
    public function breadcrumbSchema(array $crumbs): array
    {
        $items = [['name' => 'Home', 'url' => $this->canonicalFor('/')], ...$crumbs];

        return [
            '@context' => 'https://schema.org',
            '@type' => 'BreadcrumbList',
            'itemListElement' => collect($items)->values()->map(fn ($crumb, $i) => array_filter([
                '@type' => 'ListItem',
                'position' => $i + 1,
                'name' => $crumb['name'],
                'item' => $crumb['url'] ?? null,
            ]))->all(),
        ];
    }

    /* ── XML sitemap ───────────────────────────────────────────── */

    public function sitemapXml(): string
    {
        return Cache::remember('seo.sitemap', now()->addHour(), function (): string {
            $urls = '';

            foreach ($this->sitemapEntries() as $entry) {
                $urls .= "  <url>\n    <loc>".e($entry['loc'])."</loc>\n";
                if (! empty($entry['lastmod'])) {
                    $urls .= '    <lastmod>'.$entry['lastmod']->toAtomString()."</lastmod>\n";
                }
                if (! empty($entry['changefreq'])) {
                    $urls .= '    <changefreq>'.e($entry['changefreq'])."</changefreq>\n";
                }
                if (! empty($entry['priority'])) {
                    $urls .= '    <priority>'.e($entry['priority'])."</priority>\n";
                }
                $urls .= "  </url>\n";
            }

            return "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n"
                ."<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n{$urls}</urlset>\n";
        });
    }

    public function flushSitemap(): void
    {
        Cache::forget('seo.sitemap');
    }

    /** @return list<array{loc: string, lastmod: ?\Illuminate\Support\Carbon, changefreq: ?string, priority: ?string}> */
    private function sitemapEntries(): array
    {
        $entries = [];

        $pages = Page::query()
            ->where('status', Page::STATUS_PUBLISHED)
            ->with('seoMeta')
            ->orderBy('id')
            ->get();

        $hidden = \App\Support\PageRoles::hiddenFromSitemap();

        foreach ($pages as $page) {
            // Not real destinations: the 404 and thank-you pages, and
            // template pages (shown only through their collection items).
            if ($this->excludedFromSitemap($page->seoMeta) || in_array($page->id, $hidden, true) || $page->setting('template_for')) {
                continue;
            }

            $isHome = $page->isHomePage();
            $entries[] = [
                'loc' => $this->canonicalFor($isHome ? '/' : $page->slug),
                'lastmod' => $page->updated_at,
                'changefreq' => $page->seoMeta?->sitemap_changefreq ?: ($isHome ? 'weekly' : 'monthly'),
                'priority' => $page->seoMeta?->sitemap_priority ?: ($isHome ? '1.0' : '0.8'),
            ];
        }

        $posts = Post::query()
            ->where('status', Post::STATUS_PUBLISHED)
            ->where('published_at', '<=', now())
            ->with('seoMeta')
            ->orderBy('id')
            ->get();

        // The listing at /blog, unless a page with that slug already stands there (listed above).
        if ($posts->isNotEmpty() && ! $pages->contains('slug', 'blog')) {
            $entries[] = [
                'loc' => $this->canonicalFor('blog'),
                'lastmod' => $posts->max('updated_at'),
                'changefreq' => 'weekly',
                'priority' => '0.7',
            ];
        }

        foreach ($posts as $post) {
            if ($this->excludedFromSitemap($post->seoMeta)) {
                continue;
            }

            $entries[] = [
                'loc' => $this->canonicalFor("blog/{$post->slug}"),
                'lastmod' => $post->updated_at,
                'changefreq' => $post->seoMeta?->sitemap_changefreq ?: 'monthly',
                'priority' => $post->seoMeta?->sitemap_priority ?: '0.6',
            ];
        }

        // Case studies (/work/…) and services with a page (/services/…), while the page
        // marked as their template is published.
        foreach (['case_study' => '0.7', 'service' => '0.8'] as $template => $priority) {
            if (! Templates::page($template)) {
                continue;
            }
            foreach (Templates::items($template)->with('seoMeta')->get() as $item) {
                if (! $this->excludedFromSitemap($item->seoMeta)) {
                    $entries[] = [
                        'loc' => $this->canonicalFor(app(CollectionRegistry::class)->find($item->collection)->pagePrefix($item).'/'.$item->slug),
                        'lastmod' => $item->updated_at,
                        'changefreq' => $item->seoMeta?->sitemap_changefreq ?: 'monthly',
                        'priority' => $item->seoMeta?->sitemap_priority ?: $priority,
                    ];
                }
            }
        }

        return $entries;
    }

    private function excludedFromSitemap(?SeoMeta $meta): bool
    {
        if ($meta === null) {
            return false;
        }

        return ! $meta->sitemap_include
            || str_contains((string) $meta->robots, 'noindex');
    }

    /* ── robots.txt ────────────────────────────────────────────── */

    public function robotsTxt(): string
    {
        $content = trim((string) setting('seo.robots'))
            ?: "User-agent: *\nDisallow: /cms\nAllow: /";

        // The CMS value may already carry its own Sitemap directive — appending
        // a second one would emit a duplicate. Only add ours when absent.
        if (! preg_match('/^\s*sitemap\s*:/mi', $content)) {
            $content .= "\n\nSitemap: ".$this->canonicalFor('sitemap.xml');
        }

        return $content."\n";
    }
}
