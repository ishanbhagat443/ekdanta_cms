<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\GlobalBlock;
use App\Models\Layout;
use App\Models\Menu;
use App\Models\Page;
use App\Models\ThemePreset;
use App\Services\ThemeService;
use App\Support\PageRoles;
use App\Services\SettingsService;
use Database\Seeders\EkdantaSiteSeeder;
use Database\Seeders\HeaderSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/** `php artisan ekdanta:seed` sets up the site once and never overwrites what the admin changed. */
class EkdantaSeederTest extends TestCase
{
    use RefreshDatabase;

    private function seedSite(): void
    {
        $seeder = new EkdantaSiteSeeder;
        $seeder->business();
        $seeder->menus();
        $seeder->header();
    }

    public function test_it_replaces_the_starter_header_and_runs_again_without_duplicates(): void
    {
        $this->seed(HeaderSeeder::class);

        $this->seedSite();
        $this->seedSite();

        $header = Layout::query()->where('area', Layout::AREA_HEADER)->first();
        $this->assertSame(['logo', 'nav-menu', 'cta-button'], $header->sections()->orderBy('sort_order')->pluck('type')->all());
        $this->assertSame('pill', $header->headerVariant());
        $this->assertSame('overlay', $header->navStyle('mobile'));
        $this->assertSame(27, $header->sections()->where('type', 'logo')->first()->dataFor('mobile')['max_height']);
        $this->assertSame(['Home', 'Services', 'Work', 'About', 'Blog', 'Contact'], Menu::query()->where('slug', 'ekdanta-main-menu')->first()->items()->orderBy('sort_order')->pluck('label')->all());
        $this->assertSame(1, Menu::query()->where('slug', 'like', 'ekdanta-%')->count(), 'one menu everywhere');
        $this->assertCount(3, business_phones());

        $this->get('/')->assertSee('gsm-header-pill', false)->assertSee('Become a big brand');
    }

    public function test_it_leaves_a_customised_header_and_filled_settings_alone(): void
    {
        $header = Layout::query()->create(['area' => Layout::AREA_HEADER, 'settings' => ['variant' => 'normal']]);
        $header->sections()->create(['type' => 'cta-button', 'name' => 'Call', 'sort_order' => 0, 'is_active' => true, 'data_desktop' => ['label' => 'Call us', 'url' => '/contact']]);
        app(SettingsService::class)->updateGroup('business', ['email' => 'owner@example.com']);

        $this->seedSite();

        $this->assertSame(['cta-button'], $header->sections()->pluck('type')->all());
        $this->assertSame('normal', $header->fresh()->headerVariant());
        $this->assertSame('owner@example.com', setting('business.email'));
        $this->assertSame('91', setting('business.country_code'));
    }

    public function test_office_hours_still_holding_the_placeholder_get_the_real_ones_and_typed_ones_stay(): void
    {
        $office = ['name' => 'Surat', 'address' => 'Bhatar', 'directions_url' => '', 'latitude' => '', 'longitude' => ''];
        app(SettingsService::class)->updateGroup('business', ['offices' => [$office + ['hours' => '[Add office hours]']]]);
        (new EkdantaSiteSeeder)->business();
        $this->assertSame('Mon–Sat, 10 am – 6:30 pm', business_offices()[0]['hours']);
        $this->assertSame('Bhatar', business_offices()[0]['address'], 'the rest of the office is kept');

        app(SettingsService::class)->updateGroup('business', ['offices' => [$office + ['hours' => 'Mon–Fri, 9–5']]]);
        (new EkdantaSiteSeeder)->business();
        $this->assertSame('Mon–Fri, 9–5', business_offices()[0]['hours']);
    }

    public function test_the_brief_gains_consent_and_required_details_once_and_keeps_edits(): void
    {
        $seeder = new EkdantaSiteSeeder;
        $seeder->briefForm();
        $form = \App\Models\Form::query()->where('slug', 'ekdanta-brief')->sole();
        // As built before the consent work, and with one label the admin changed.
        $form->fields()->where('type', 'consent')->delete();
        $form->fields()->whereIn('name', ['your_name', 'phone_number'])->update(['is_required' => false]);
        $form->fields()->where('name', 'company_or_brand')->update(['label' => 'Your brand']);

        $seeder->briefForm();
        $seeder->briefForm();

        $fields = $form->fields()->get()->keyBy('name');
        $this->assertTrue($fields['your_name']->is_required && $fields['phone_number']->is_required);
        $this->assertFalse($fields['company_or_brand']->is_required);
        $this->assertSame('Your brand', $fields['company_or_brand']->label, 'a label the admin changed stays');
        $consent = $form->fields()->where('type', 'consent')->sole();
        $this->assertTrue($consent->is_required);
        $this->assertSame(4, $consent->step(), 'on the last step');
        $this->assertSame('I agree that Ekdanta can contact me about this brief.', $consent->setting('short_label'));
    }

    public function test_new_fields_reach_sections_built_before_them_and_nothing_set_changes(): void
    {
        $page = Page::create(['title' => 'Blog', 'slug' => 'blog', 'status' => Page::STATUS_PUBLISHED]);
        // As built before the small print had a link; the editor's note, and an empty button label on purpose.
        $section = $page->sections()->create(['type' => 'ekdanta-whatsapp-tips', 'name' => 'Tips', 'sort_order' => 0, 'is_active' => true,
            'data_desktop' => ['note' => 'You join by sending us the message yourself. Leave any time by replying STOP.', 'button_label' => '']]);

        (new EkdantaSiteSeeder)->newFields();
        (new EkdantaSiteSeeder)->newFields();

        $data = $section->fresh()->data_desktop;
        $this->assertSame('You join by sending us the message yourself. Leave any time by replying STOP.', $data['note']);
        $this->assertSame('', $data['button_label'], 'a value that is there, even empty, stays');
        $this->assertSame('Privacy Policy', $data['note_link_label']);
        $this->assertSame('/privacy-policy', $data['note_link']);
        $this->assertSame('Ek tip,', $data['heading']);

        $this->get('/blog')->assertOk()->assertSee('Leave any time by replying STOP. <a href="/privacy-policy" style="color: var(--tk-mint)">Privacy Policy</a>', false);
    }

    public function test_it_fills_the_legal_entity_footer_menu_and_share_image_only_where_empty(): void
    {
        \Illuminate\Support\Facades\Storage::fake('public');
        app(SettingsService::class)->updateGroup('business', ['trade_name' => 'My trade name']);
        $seeder = new EkdantaSiteSeeder;
        foreach (['media', 'business', 'shareImage', 'menus', 'finale', 'business', 'shareImage', 'finale'] as $step) {
            $seeder->{$step}();
        }

        $this->assertSame('My trade name', setting('business.trade_name'), 'a value someone typed stays');
        $this->assertSame('Bhagat Dishant Dipesh', setting('business.legal_name'));
        $this->assertSame('Proprietorship', setting('business.constitution'));
        $this->assertSame('24GHNPD1228K1ZC', setting('business.gst'));
        $this->assertStringStartsWith('Shop No. 403, 4th Floor', setting('business.registered_address'));

        $finale = GlobalBlock::query()->where('slug', 'big-brand-finale')->sole();
        $this->assertSame(Menu::query()->where('slug', 'ekdanta-main-menu')->value('id'), $finale->data_desktop['menu_id']);

        $og = \App\Models\Media::query()->where('key', 'ekdanta/og-default')->sole();
        $this->assertSame('Ekdanta — Aapki branding & marketing ke विघ्नहर्ता', $og->alt);
        $this->assertSame('Vaishali Hirpara, founder of Ekdanta', \App\Models\Media::query()->where('key', 'ekdanta/founder-vaishali-hirpara')->value('alt'));
        $path = setting('seo.og_image');
        $this->assertNotSame($og->path, $path, 'the setting has its own copy');
        \Illuminate\Support\Facades\Storage::disk('public')->assertExists($path);
        $seeder->shareImage();
        $this->assertSame($path, setting('seo.og_image'), 'set once');
    }

    public function test_it_fills_the_legal_pages_only_while_empty_and_keeps_every_placeholder(): void
    {
        $seeder = new EkdantaSiteSeeder;
        $seeder->finale();
        // Terms already built by hand: left alone.
        $terms = Page::create(['title' => 'Terms', 'slug' => 'terms-of-service', 'status' => Page::STATUS_DRAFT]);
        $terms->sections()->create(['type' => 'text-block', 'name' => 'Mine', 'sort_order' => 0, 'is_active' => true, 'data_desktop' => ['heading' => 'Mine']]);

        $seeder->legalPages();
        $seeder->legalPages();

        $privacy = Page::query()->where('slug', 'privacy-policy')->sole();
        $this->assertSame(Page::STATUS_DRAFT, $privacy->status);
        $this->assertSame(['ekdanta-legal-hero', 'ekdanta-legal-short', 'ekdanta-legal-body', 'ekdanta-legal-questions', 'ekdanta-finale'],
            $privacy->sections()->orderBy('sort_order')->pluck('type')->all());
        $this->assertSame(['Mine'], $terms->sections()->pluck('name')->all());
        $this->assertSame('Privacy Policy | Ekdanta Branding and Marketing', $privacy->seoMeta->meta_title);
        $this->assertStringStartsWith('What we collect when you contact us', $privacy->seoMeta->meta_description);

        // Every "[…]" placeholder of the legal text comes through exactly.
        $data = json_encode($privacy->sections()->pluck('data_desktop')->all(), JSON_UNESCAPED_UNICODE);
        preg_match_all('/\[Add[^\]]*\]/u', (string) file_get_contents(base_path('docs/ekdanta-content/legal/privacy-policy.json')), $wanted);
        foreach (array_unique($wanted[0]) as $placeholder) {
            $this->assertStringContainsString($placeholder, $data);
        }

        // The page: numbered headings with a contents list, the hero's reading time, no raw markup from the text.
        $privacy->update(['status' => Page::STATUS_PUBLISHED]);
        $html = $this->get('/privacy-policy')->assertOk()->getContent();
        $this->assertStringContainsString('<h2 id="l-full-1" tabindex="-1" data-m="lb-rise"><span class="ek-lb-num">01</span>Who we are</h2>', $html);
        $this->assertStringContainsString('<a href="#l-full-11"><span class="ek-ab__num">11</span>Changes to this policy</a>', $html);
        $this->assertStringContainsString('Last updated [Add date] · 4 min read', $html);
        $this->assertStringContainsString('<dt>When you send a brief</dt>', $html);
        $this->assertStringContainsString('We do not sell or rent your personal data to anyone.', $html);
        $this->assertSame(2, substr_count($html, '<h1'), 'one per layout (desktop, phone), no title banner');
        $this->assertStringNotContainsString('gsm-page-banner', $html);
    }

    public function test_founder_photos_fill_only_empty_fields_and_media_get_descriptions(): void
    {
        \Illuminate\Support\Facades\Storage::fake('public');
        $seeder = new EkdantaSiteSeeder;
        $seeder->media();
        $seeder->collections();
        $about = Page::create(['title' => 'About', 'slug' => 'about', 'status' => Page::STATUS_PUBLISHED]);
        $defaults = fn (string $type) => app(\App\Services\SectionTypes\SectionTypeRegistry::class)->find($type)->defaults();
        $story = $about->sections()->create(['type' => 'ekdanta-our-story', 'name' => 'Story', 'sort_order' => 0, 'is_active' => true,
            'data_desktop' => ['founder_1_photo' => null, 'founder_2_photo' => 'ekdanta/e-mark'] + $defaults('ekdanta-our-story')]); // the second one chosen by hand
        $founders = $about->sections()->create(['type' => 'ekdanta-founders-story', 'name' => 'Founders', 'sort_order' => 1, 'is_active' => true,
            'data_desktop' => ['photos' => [['image' => null, 'name' => '[Photo: Vaishali Hirpara]'], ['image' => '', 'name' => '[Photo: Dishant Bhagat]']]] + $defaults('ekdanta-founders-story')]);
        \App\Models\Media::query()->where('key', 'ekdanta/reel-2')->update(['alt' => 'Written by hand']);

        $seeder->founderPhotos();
        $seeder->mediaDescriptions();
        $seeder->founderPhotos();

        $this->assertSame('ekdanta/founder-vaishali-hirpara', $story->fresh()->data_desktop['founder_1_photo']);
        $this->assertSame('ekdanta/e-mark', $story->fresh()->data_desktop['founder_2_photo'], 'a photo someone chose stays');
        $this->assertSame(['ekdanta/founder-vaishali-hirpara', 'ekdanta/founder-dishant-bhagat'], array_column($founders->fresh()->data_desktop['photos'], 'image'));

        $alt = \App\Models\Media::query()->where('key', 'like', 'ekdanta/reel-%')->orderBy('key')->pluck('alt', 'key');
        $this->assertSame('Reel by Ekdanta for Cruisemax Sports: First impression matters', $alt['ekdanta/reel-1']);
        $this->assertSame('Written by hand', $alt['ekdanta/reel-2']);
        $this->assertSame(3, \App\Models\Media::query()->where('is_decorative', true)->count());

        // On the page: the photo with its description, cropped as drawn.
        $this->get('/about')->assertOk()
            ->assertSee('alt="Vaishali Hirpara, founder of Ekdanta" loading="lazy" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 22%', false)
            ->assertSee('alt="Dishant Bhagat, founder of Ekdanta"', false);
    }

    public function test_it_applies_the_theme_once_and_keeps_the_old_one_as_a_backup(): void
    {
        $seeder = new EkdantaSiteSeeder;
        $seeder->theme();

        $this->assertStringContainsString('--tk-ink: #0D1410', (string) app(ThemeService::class)->get('custom_code.css_variables'));
        $this->assertTrue(ThemePreset::query()->where('slug', 'ekdanta')->exists());
        $this->assertTrue(ThemePreset::query()->where('name', 'Before Ekdanta')->exists());

        // Edited afterwards: a second run keeps the edit.
        app(ThemeService::class)->updateGroup('colors', ['primary' => '#123456']);
        $seeder->theme();
        $this->assertSame('#123456', app(ThemeService::class)->get('colors.primary'));
        $this->assertSame(1, ThemePreset::query()->where('name', 'Before Ekdanta')->count());
    }

    public function test_with_pages_it_builds_every_page_once_around_one_synced_finale(): void
    {
        $kept = Page::create(['title' => 'Work', 'slug' => 'work', 'status' => Page::STATUS_PUBLISHED]);
        $kept->sections()->create(['type' => 'text-block', 'name' => 'Mine', 'sort_order' => 0, 'is_active' => true, 'data_desktop' => ['heading' => 'Mine']]);

        $seeder = new EkdantaSiteSeeder;
        $seeder->withPages = true;
        foreach (['collections', 'menus', 'finale', 'briefForm', 'pages', 'pages'] as $step) {
            $seeder->{$step}();
        }

        $finale = GlobalBlock::query()->where('slug', 'big-brand-finale')->sole();
        $home = Page::query()->where('slug', 'home')->sole();
        $this->assertSame(['ekdanta-home-hero', 'ekdanta-obstacles', 'ekdanta-work-showcase', 'ekdanta-reels-carousel', 'ekdanta-brand-shelves', 'ekdanta-services-panels', 'ekdanta-founders-story', 'ekdanta-finale'],
            $home->sections()->orderBy('sort_order')->pluck('type')->all());
        $this->assertSame(10, $finale->instances()->where('is_synced', true)->count(), 'every page but the one kept');
        $this->assertSame(['Mine'], $kept->sections()->pluck('name')->all(), 'a page with sections is left alone');
        $this->assertTrue($home->is(PageRoles::page('home')));
        $this->assertSame('page-not-found', PageRoles::page('not_found')->slug);
        $this->assertSame('post', Page::query()->where('slug', 'article-template')->sole()->setting('template_for'));
        $this->assertSame([], Page::query()->whereIn('slug', array_keys(EkdantaSiteSeeder::PAGES))->get()->filter(fn ($p) => $p->setting('header.menu_id'))->pluck('slug')->all(), 'every page uses the header\'s menu');

        $this->get('/')->assertOk()->assertSee('j-top', false);
        $this->get('/contact')->assertOk()->assertSee('c-brief', false);
        $this->get('/no-such-page')->assertNotFound()->assertSee('n-routes', false);
    }

    public function test_services_wording_fills_only_beside_the_designs_own_text(): void
    {
        $seeder = new EkdantaSiteSeeder;
        $seeder->collections();
        $branding = \App\Models\CollectionItem::query()->where('collection', 'service-groups')->where('slug', 'branding')->sole();
        $branding->update(['data' => ['short_description' => 'Our own words.'] + $branding->data]);

        $seeder->servicesWording();

        $group = fn (string $slug) => \App\Models\CollectionItem::query()->where('collection', 'service-groups')->where('slug', $slug)->sole();
        $this->assertSame('Data-driven digital strategies that attract the right audience, bring quality leads and speed up growth.', $group('digital')->get('deep_description'));
        $this->assertSame('Reach the right audience, bring quality leads.', $group('digital')->get('short_description_mobile'));
        $this->assertNull($group('branding')->get('short_description_mobile'), 'an edited card text gets no phone version over it');
        $this->assertSame('Website development', \App\Models\CollectionItem::query()->where('slug', 'website-development')->sole()->get('card_label'));
    }

    public function test_running_the_command_again_changes_nothing(): void
    {
        Storage::fake('public');
        $this->artisan('ekdanta:seed', ['--with-pages' => true])->assertSuccessful();
        $rows = $this->everyRow();
        $files = Storage::disk('public')->allFiles();

        $this->artisan('ekdanta:seed', ['--with-pages' => true])->assertSuccessful();

        $this->assertNotEmpty($rows['sections']);
        $this->assertNotEmpty($rows['media']);
        $this->assertNotEmpty($files);
        $this->assertEquals($rows, $this->everyRow(), 'no row added, changed or removed');
        $this->assertSame($files, Storage::disk('public')->allFiles(), 'no file added');
    }

    /** Every table's rows, without their timestamps. */
    private function everyRow(): array
    {
        $tables = collect(DB::select("select name from sqlite_master where type = 'table' and name not like 'sqlite_%'"))->pluck('name');

        return $tables->mapWithKeys(fn ($t) => [$t => DB::table($t)->get()->map(fn ($r) => Arr::except((array) $r, ['created_at', 'updated_at']))->all()])->all();
    }
}
