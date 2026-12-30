<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Page;
use App\Services\SectionBuilderService;
use App\Services\SectionTypes\SectionType;
use App\Services\SectionTypes\SectionTypeRegistry;
use App\Services\SettingsService;
use App\Support\ArticleBody;
use App\Support\SectionMotion;
use Database\Seeders\EkdantaSiteSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Collection;
use Tests\TestCase;

/** The Ekdanta section pack: every type draws with its design defaults and its motion survives the sanitiser. */
class EkdantaSectionsTest extends TestCase
{
    use RefreshDatabase;

    /** @return Collection<string, SectionType> */
    private function types(): Collection
    {
        return app(SectionTypeRegistry::class)->all()->filter(fn (SectionType $type) => $type->group() === 'Ekdanta')->keyBy(fn (SectionType $type) => $type->key());
    }

    private function page(string $slug, array $types): Page
    {
        $page = Page::create(['title' => ucfirst($slug), 'slug' => $slug, 'status' => Page::STATUS_PUBLISHED]);
        foreach ($types as $type) {
            app(SectionBuilderService::class)->addSection($page, 'page', $type);
        }

        return $page;
    }

    public function test_phones_can_word_one_process_step_differently_and_keep_the_rest(): void
    {
        $this->seed(\Database\Seeders\RoleSeeder::class);
        $admin = \App\Models\User::factory()->create(['is_active' => true]);
        $admin->assignRole(config('gsm.roles.super_admin'));
        $page = $this->page('services', ['ekdanta-process-path']);
        $section = $page->sections()->sole();

        // The Mobile tab posts every row; only the field that was filled is kept.
        $rows = array_fill(0, 5, ['title' => '', 'text' => '']);
        $rows[1]['text'] = 'Shorter on phones.';
        $this->actingAs($admin)->putJson("/cms/sections/{$section->id}", ['device' => 'mobile', 'data' => ['steps' => $rows]])->assertOk();

        $section->refresh();
        $this->assertSame([[], ['text' => 'Shorter on phones.'], [], [], []], $section->data_mobile['steps']);
        $phone = $section->dataFor('mobile')['steps'];
        $this->assertSame(['title' => 'Audit and strategy', 'text' => 'Shorter on phones.'], $phone[1], 'the title stays the desktop one');
        $this->assertSame($section->dataFor('desktop')['steps'][0], $phone[0]);
        $this->assertSame($phone, $section->dataFor('tablet')['steps'], 'tablets follow the phone');

        // The Mobile tab shows the same rows, the desktop words in grey.
        $html = $this->actingAs($admin)->get("/cms/pages/{$page->id}/edit")->assertOk()->getContent();
        $this->assertStringContainsString('placeholder="Same as Desktop: Audit and strategy"', $html);
        $this->assertStringContainsString('name="data[steps][1][text]"', $html);

        // Empty everything again: phones use the desktop steps.
        $this->actingAs($admin)->putJson("/cms/sections/{$section->id}", ['device' => 'mobile', 'data' => ['steps' => array_fill(0, 5, ['title' => '', 'text' => ''])]])->assertOk();
        $this->assertArrayNotHasKey('steps', (array) $section->fresh()->data_mobile);
    }

    public function test_every_motion_default_is_valid_as_written(): void
    {
        $presets = SectionMotion::presets();

        foreach ($this->types() as $key => $type) {
            $defaults = $type->motionDefaults();
            $this->assertNotSame([], $defaults, "{$key} has no motion defaults");
            // Anything the sanitiser drops or changes is a typo in resources/motion/ekdanta.
            $this->assertEquals($defaults, SectionMotion::sanitiseStored($defaults), "{$key}: motion defaults change when sanitised");

            foreach ($defaults as $device) {
                foreach ((array) ($device['tracks'] ?? []) as $id => $track) {
                    if (isset($track['preset'])) {
                        $this->assertArrayHasKey($track['preset'], $presets, "{$key}.{$id}: unknown preset");
                    }
                }
            }
        }
    }

    public function test_every_section_draws_with_its_defaults(): void
    {
        (new EkdantaSiteSeeder)->briefForm(); // the Brief Builder draws a Forms module form
        (new EkdantaSiteSeeder)->collections(); // case studies, services and articles: a section with nothing to show leaves itself out
        $this->page('service-template', [])->forceFill(['settings' => ['template_for' => 'service']])->save(); // service pages link through it
        foreach (['First article', 'Second article'] as $i => $title) {
            \App\Models\Post::create(['title' => $title, 'slug' => \Illuminate\Support\Str::slug($title), 'status' => 'published', 'published_at' => now()->subDays($i + 1), 'body' => '<h2>One</h2><p>Text.</p>']);
        }
        $types = $this->types()->keys()->all();
        $this->assertGreaterThanOrEqual(8, count($types));
        $page = $this->page('ek-all', $types);

        $html = $this->get('/ek-all')->assertOk()->getContent();

        foreach ($page->sections as $section) {
            $this->assertNotNull(SectionMotion::render($section), "{$section->type} renders no motion");
        }
        $this->assertSame(count($types), substr_count($html, 'data-ek-config'));
    }

    public function test_an_edited_field_shows_and_a_phone_value_shows_on_phones_only(): void
    {
        $seeder = new EkdantaSiteSeeder;
        $seeder->collections();
        $seeder->briefForm();
        $seeder->samplePosts(true);
        $this->page('service-template', [])->forceFill(['settings' => ['template_for' => 'service']])->save();
        $missed = [];

        foreach ($this->types() as $key => $type) {
            $phoneFields = collect($type->fields())->filter(fn ($f) => ($f['type'] ?? '') === 'text' && ! empty($f['device']));
            $page = $this->page('t-'.$key, [$key]);
            $section = $page->sections()->first();
            $shown = false;
            foreach ($phoneFields as $field) {
                $section->update([
                    'data_desktop' => array_replace($section->data_desktop, [$field['key'] => 'Deskmark'.$field['key']]),
                    'data_mobile' => [$field['key'] => 'Phonemark'.$field['key']],
                ]);
                app(\App\Services\PageRenderService::class)->flushCache($page);
                $html = $this->get('/t-'.$key)->assertOk()->getContent();
                // A section may draw a tablet composition between the two
                // (Brand Shelves does), and that one carries the phone text,
                // so the desktop slice ends at the next composition.
                $after = explode('data-ek-comp="desktop"', $html, 2)[1] ?? '';
                $desktop = explode('data-ek-comp="', $after, 2)[0];
                $phone = explode('data-ek-comp="mobile"', $after, 2)[1] ?? '';
                if (str_contains($desktop, 'Deskmark'.$field['key']) && str_contains($phone, 'Phonemark'.$field['key'])
                    && ! str_contains($phone, 'Deskmark'.$field['key']) && ! str_contains($desktop, 'Phonemark'.$field['key'])) {
                    $shown = true;
                    break;
                }
            }
            if ($phoneFields->isNotEmpty() && ! $shown) {
                $missed[] = $key;
            }
        }

        $this->assertSame([], $missed, 'sections where no phone-overridable text showed per layout');
    }

    public function test_the_finale_reads_the_business_settings_and_replaces_the_footer(): void
    {
        app(SettingsService::class)->updateGroup('business', [
            'email' => 'info@ekdanta.in',
            'country_code' => '91',
            'phones' => [
                ['label' => 'All services', 'number' => '90994 17987', 'whatsapp' => true],
                ['label' => 'Sales', 'number' => '63544 33194'],
            ],
            'offices' => [['name' => 'Surat', 'address' => 'Bhatar Trade Center, Surat']],
            'gst' => '24GHNPD1228K1ZC', 'trade_name' => 'Vedanta Advisor', 'constitution' => 'Proprietorship',
        ]);
        (new EkdantaSiteSeeder)->menus();
        $page = $this->page('closing', ['ekdanta-finale']);
        $section = $page->sections()->sole();
        $section->update(['data_desktop' => ['menu_id' => \App\Models\Menu::query()->where('slug', 'ekdanta-main-menu')->value('id')] + $section->data_desktop]);

        $html = $this->get('/closing')->assertOk()
            ->assertSee('id="contact"', false)
            ->assertSee('href="tel:+916354433194"', false)
            ->assertSee('Sales')
            ->assertSee('mailto:info@ekdanta.in', false)
            ->assertSee('Bhatar Trade Center, Surat')
            ->assertSee('href="https://wa.me/919099417987"', false)
            ->assertSee('data-ek-pause', false)
            ->assertDontSee('<footer class="gsm-footer', false)
            ->getContent();

        // The site footer: page links (wide screens), the legal links and "Cookie settings", the legal line from Settings → Business.
        [$wide, $phone] = explode('data-ek-comp="mobile"', preg_replace('/\s+/', ' ', $html), 2);
        $this->assertStringContainsString('<nav aria-label="Footer" class="ek-fin-links"> <a href="/" >Home</a>', $wide);
        $this->assertStringNotContainsString('aria-label="Footer"', $phone);
        foreach ([$wide, $phone] as $layout) {
            $this->assertStringContainsString('<a href="/privacy-policy">Privacy Policy</a> <a href="/terms-of-service">Terms of Service</a> <button type="button" data-cookie-settings>Cookie settings</button>', $layout);
        }
        $legal = '© '.now()->format('Y').' Ekdanta Branding and Marketing, a brand of Vedanta Advisor (proprietorship). GSTIN 24GHNPD1228K1ZC.';
        $this->assertStringContainsString("<span>{$legal} Surat and Ahmedabad.</span>", $wide);
        $this->assertStringContainsString("<span>{$legal}</span> <span>Surat and Ahmedabad · Aapki branding &amp; marketing ke", $phone);
    }

    public function test_contact_details_follow_the_business_settings_everywhere(): void
    {
        $settings = fn (array $phones) => app(SettingsService::class)->updateGroup('business', [
            'email' => 'hello@example.in', 'country_code' => '91', 'phones' => $phones,
            'offices' => [['name' => 'Surat', 'address' => 'Bhatar', 'directions_url' => 'https://maps.example/surat', 'hours' => 'Mon–Sat, 10 am – 6:30 pm']],
        ]);
        $settings([['label' => 'All', 'number' => '90994 17987', 'whatsapp' => true], ['label' => 'All', 'number' => '90994 17949'], ['label' => 'Sales', 'number' => '63544 33194']]);
        $this->page('contact', ['ekdanta-contact-hero', 'ekdanta-contact-channels', 'ekdanta-visit-us']);

        $this->get('/contact')->assertOk()
            ->assertSee('Call sales: 63544 33194')
            ->assertSee('href="tel:+919099417949"', false) // the second number ("Or …")
            ->assertSee('href="mailto:hello@example.in"', false)
            ->assertSee('href="https://maps.example/surat"', false)
            ->assertSee('Office hours: Mon–Sat, 10 am – 6:30 pm') // Visit Us, from the office's hours
            ->assertSee('<div class="ek-noscript">', false) // every channel, readable without JavaScript
            ->assertDontSee('{phone:', false);

        // One change in Settings → Business, and every section follows.
        $settings([['label' => 'All', 'number' => '90000 00001', 'whatsapp' => true], ['label' => 'All', 'number' => '90000 00002'], ['label' => 'Sales', 'number' => '90000 00003']]);
        $this->get('/contact')->assertOk()
            ->assertSee('Call sales: 90000 00003')
            ->assertSee('href="tel:+919000000002"', false)
            ->assertDontSee('63544');

        app(SettingsService::class)->updateGroup('business', ['reply_time' => 'Within 2 working hours']);
        $this->assertSame('We call you: Within 2 working hours', business_text('We call you: {reply_time}'));

        // The legal entity, typed once in Settings → Business.
        app(SettingsService::class)->updateGroup('business', ['gst' => '24GHNPD1228K1ZC', 'trade_name' => 'Vedanta Advisor', 'constitution' => 'Proprietorship', 'registered_address' => 'Shop No. 403, Surat']);
        $this->assertSame('© Ekdanta, a brand of Vedanta Advisor (proprietorship). GSTIN 24GHNPD1228K1ZC. Registered: Shop No. 403, Surat. GST: 24GHNPD1228K1ZC',
            business_text('© Ekdanta, {legal_line} Registered: {registered_address}. GST: {gstin}'));
        app(SettingsService::class)->updateGroup('business', ['trade_name' => '']);
        $this->assertSame('GSTIN 24GHNPD1228K1ZC.', business_legal_line(), 'parts left empty drop out');

        $this->assertFalse(\App\Support\Link::valid('phone:0'));
        $this->assertSame('#', \App\Support\Link::href('office:5'), 'an office the settings lack');
    }

    public function test_the_admin_guide_lists_every_page_section_field_and_track(): void
    {
        \Spatie\Permission\Models\Role::findOrCreate(config('gsm.roles.super_admin'), 'web');
        \Spatie\Permission\Models\Permission::findOrCreate('pages.manage', 'web');
        $admin = \App\Models\User::factory()->create(['is_active' => true]);
        $admin->assignRole(config('gsm.roles.super_admin'));

        $html = $this->actingAs($admin)->get('/cms/help/ekdanta')->assertOk()
            ->assertSee('Change an animation')
            ->assertSee('Pages, in order')
            ->assertSee('Use this page as: Thank-you page', false)
            ->getContent();
        foreach ($this->types() as $key => $type) {
            $this->assertStringContainsString('id="'.$key.'"', $html, $type->label());
        }
        $this->assertStringContainsString('<code>ah-swoosh</code>', $html, 'motion parts are listed');

        $this->actingAs(\App\Models\User::factory()->create(['is_active' => true]))->get('/cms/help/ekdanta')->assertForbidden();
    }

    public function test_the_404_page_finds_real_pages_and_reports_the_missing_address(): void
    {
        app(SettingsService::class)->updateGroup('business', ['country_code' => '91', 'phones' => [['label' => 'All services', 'number' => '90994 17987', 'whatsapp' => true]]]);
        $lost = $this->page('lost', ['ekdanta-not-found-hero', 'ekdanta-page-finder', 'ekdanta-report-link']);
        \App\Support\PageRoles::assign($lost, 'not_found');
        $this->page('about-us', []);
        Page::create(['title' => 'Secret draft', 'slug' => 'secret', 'status' => Page::STATUS_DRAFT]);

        $html = $this->get('/no-such-page')->assertNotFound()->getContent();
        preg_match('/<script type="application\/json" data-finder-index>(.*?)<\/script>/s', $html, $m);
        $titles = array_column(json_decode($m[1], true), 't');

        $this->assertContains('About-us', $titles);
        $this->assertNotContains('Secret draft', $titles, 'drafts stay out');
        $this->assertNotContains('Lost', $titles, 'the 404 page itself is not a destination');
        $this->assertStringContainsString(rawurlencode(' '.url('/no-such-page')).'"', $html, 'the WhatsApp report names the address that failed');

        // An editor's preview of the 404 page searches the draft pages too.
        \Spatie\Permission\Models\Permission::findOrCreate('pages.manage', 'web');
        $editor = \App\Models\User::factory()->create(['is_active' => true]);
        $editor->givePermissionTo('pages.manage');
        $html = $this->actingAs($editor)->get('/lost?preview=1')->assertOk()->getContent();
        preg_match('/<script type="application\/json" data-finder-index>(.*?)<\/script>/s', $html, $m);
        $this->assertContains('Secret draft', array_column(json_decode($m[1], true), 't'));
    }

    public function test_the_case_study_template_shows_its_case_and_links_to_the_next(): void
    {
        (new EkdantaSiteSeeder)->collections();
        $page = $this->page('case-template', ['ekdanta-case-hero', 'ekdanta-case-overview', 'ekdanta-next-case']);
        $page->forceFill(['settings' => ['template_for' => 'case_study']])->save();

        $this->get('/work/yantra-design')->assertOk()
            ->assertSee('<h1', false)
            ->assertSee('Yantra Design')
            ->assertSee('INDUSTRIAL MACHINERY')
            ->assertSee('Case study 02 of 06')
            ->assertSee('href="'.url('/work/heaven-solar').'"', false) // next case
            ->assertSee('href="'.url('/work/trilok-infratech').'"', false); // previous case
        $this->get('/work/no-such-case')->assertNotFound();

        // The profile card opens the case's Instagram when it has the link; without one it is the drawing only.
        $this->get('/work/yantra-design')->assertDontSee('on Instagram"', false);
        $case = \App\Models\CollectionItem::query()->where('collection', 'case-studies')->where('slug', 'yantra-design')->first();
        $case->update(['data' => ['instagram_url' => 'https://www.instagram.com/yantradesign/'] + (array) $case->data]);
        $this->get('/work/yantra-design')
            ->assertSee('href="https://www.instagram.com/yantradesign/" target="_blank" rel="noopener" aria-label="Follow Yantra Design on Instagram"', false);
    }

    public function test_case_results_and_the_work_lists_show_only_what_a_case_has_filled_in(): void
    {
        (new EkdantaSiteSeeder)->collections();
        $this->page('case-template', ['ekdanta-case-results'])->forceFill(['settings' => ['template_for' => 'case_study']])->save();
        $this->page('work', ['ekdanta-work-showcase', 'ekdanta-case-studies-scroller']);
        $case = fn (string $slug) => \App\Models\CollectionItem::query()->where('collection', 'case-studies')->where('slug', $slug)->first();
        $set = fn (string $slug, array $data) => $case($slug)->update(['data' => $data + (array) $case($slug)->data]);
        $empty = ['home_result' => null, 'result_line' => null, 'quote' => null, 'quote_name' => null, 'quote_role' => null, 'results' => [['label' => 'Reach', 'value' => null, 'note' => null]]];
        \App\Models\CollectionItem::query()->where('collection', 'case-studies')->get()->each(fn ($c) => $c->update(['data' => $empty + (array) $c->data]));

        // Nothing filled in: the section leaves itself out, wrapper, motion and pin length too,
        // and the lists have no RESULT row.
        $this->get('/work/yantra-design')->assertOk()->assertDontSee('ek-case-results', false)
            ->assertDontSee('gsm-section-ekdanta-case-results', false)->assertDontSee('data-ek-motion', false);
        $this->get('/work')->assertOk()->assertDontSee('>RESULT<', false)->assertDontSee('[Add one number');

        // A line and one number: those show (the section is back by itself); the card without a number and the quote do not.
        $set('yantra-design', ['home_result' => '3x enquiries', 'result_line' => 'Enquiries doubled.', 'results' => [['label' => 'Reach', 'value' => '2.4L', 'note' => 'a month'], ['label' => 'Enquiries', 'value' => '', 'note' => 'Add the real number']]]);
        $html = $this->get('/work/yantra-design')->assertSee('gsm-section-ekdanta-case-results', false)->assertSee('data-ek-motion', false)
            ->assertSee('Enquiries doubled.')->assertSee('2.4L')
            ->assertDontSee('Add the real number')->assertDontSee('data-m="cr-quote"', false)->getContent();
        $this->assertSame(substr_count($html, 'data-ek-comp="'), substr_count($html, 'data-m="cr-card"'), 'one card in each composition');
        $this->get('/work')->assertSee('>RESULT<', false)->assertSee('3x enquiries');

        // A quote without a name: the quote, the role and the brand.
        $set('yantra-design', ['quote' => 'They made our machines look good.', 'quote_role' => 'Owner']);
        $this->get('/work/yantra-design')->assertSee('They made our machines look good.')->assertSee('Owner, Yantra Design');
    }

    public function test_related_work_with_no_cards_leaves_no_wrapper_and_comes_back_with_them(): void
    {
        (new EkdantaSiteSeeder)->collections();
        $this->page('service-template', ['ekdanta-related-work'])->forceFill(['settings' => ['template_for' => 'service']])->save();
        $service = \App\Models\CollectionItem::query()->where('collection', 'services')->where('slug', 'meta-ads')->first();
        $service->update(['data' => ['proof_cases' => '', 'proof_placeholders' => []] + (array) $service->data]);

        $this->get('/services/meta-ads')->assertOk()->assertDontSee('gsm-section-ekdanta-related-work', false)->assertDontSee('data-ek-motion', false);

        $service->update(['data' => ['proof_cases' => 'yantra-design'] + (array) $service->data]);
        $this->get('/services/meta-ads')->assertSee('gsm-section-ekdanta-related-work', false)->assertSee('Yantra Design');
    }

    public function test_the_deep_dive_links_each_service_with_its_own_page_while_their_template_is_published(): void
    {
        (new EkdantaSiteSeeder)->collections();
        $this->page('services', ['ekdanta-service-deep-dive']);
        $template = $this->page('service-template', []);
        $template->forceFill(['settings' => ['template_for' => 'service']])->save();

        $html = $this->get('/services')->assertOk()->getContent();
        $paged = \App\Models\CollectionItem::query()->where('collection', 'services')->where('data->has_page', true)->pluck('slug');
        $this->assertCount(6, $paged);
        foreach ($paged as $slug) { // every one, also those not in a group's grid (Branding and packaging)
            $this->assertStringContainsString('<a href="'.url('/services/'.$slug).'">', $html);
        }
        $this->assertStringNotContainsString('href="'.url('/services/brand-strategy').'"', $html, 'a service without a page');

        $template->update(['status' => Page::STATUS_DRAFT]);
        $this->get('/services')->assertDontSee('ek-deep-pages', false); // its links would 404
    }

    public function test_a_shared_article_or_case_brings_its_own_picture_and_an_article_its_schema(): void
    {
        (new EkdantaSiteSeeder)->collections();
        app(SettingsService::class)->updateGroup('business', ['company_name' => 'Ekdanta Branding and Marketing']);
        $this->page('case-template', [])->forceFill(['settings' => ['template_for' => 'case_study']])->save();
        $this->page('article-template', [])->forceFill(['settings' => ['template_for' => 'post']])->save();
        $photo = \App\Models\Media::create(['disk' => 'public', 'path' => 'media/shoot.jpg', 'filename' => 'shoot.jpg', 'mime' => 'image/jpeg', 'type' => 'image', 'size' => 1, 'width' => 1200, 'height' => 800, 'alt' => 'A product shoot']);
        $post = \App\Models\Post::create(['title' => 'How we plan a shoot', 'slug' => 'plan-a-shoot', 'status' => 'published', 'published_at' => now()->subDay(), 'body' => '<p>Shot lists and light.</p>', 'author_name' => 'the Ekdanta team', 'featured_media_id' => $photo->id]);

        $html = $this->get('/blog/plan-a-shoot')->assertOk()
            ->assertSee('<meta property="og:type" content="article">', false)
            ->assertSee('<meta property="og:image" content="'.$photo->url.'">', false)
            ->assertSee('<meta property="og:image:width" content="1200">', false)
            ->assertSee('<meta property="og:image:height" content="800">', false)
            ->assertSee('<meta property="og:image:alt" content="A product shoot">', false)
            ->assertSee('<meta name="twitter:image:alt" content="A product shoot">', false)
            ->getContent();
        preg_match_all('#<script type="application/ld\+json">(.*?)</script>#s', $html, $m);
        $article = collect($m[1])->flatMap(fn ($j) => array_is_list($d = json_decode($j, true)) ? $d : [$d])->firstWhere('@type', 'BlogPosting');
        $this->assertSame('How we plan a shoot', $article['headline']);
        $this->assertSame('Shot lists and light.', $article['description']);
        $this->assertSame($photo->url, $article['image']);
        $this->assertSame($post->published_at->toIso8601String(), $article['datePublished']);
        $this->assertSame(['@type' => 'Organization', 'name' => 'Ekdanta Branding and Marketing', 'url' => url('/')], $article['author']);
        $this->assertSame('Ekdanta Branding and Marketing', $article['publisher']['name']);
        $this->assertSame(url('/blog/plan-a-shoot'), $article['mainEntityOfPage']['@id']);
        $post->update(['author_name' => 'Vaishali Hirpara']);
        $this->get('/blog/plan-a-shoot')->assertSee('"author":{"@type":"Person","name":"Vaishali Hirpara"}', false);

        // A case study: its Instagram grid picture.
        $case = \App\Models\CollectionItem::query()->where('collection', 'case-studies')->where('slug', 'yantra-design')->first();
        $grid = \App\Models\Media::create(['disk' => 'public', 'path' => 'media/grid.jpg', 'filename' => 'grid.jpg', 'mime' => 'image/jpeg', 'type' => 'image', 'size' => 1, 'width' => 857, 'height' => 940]);
        $case->update(['data' => ['image' => $grid->id] + (array) $case->data]);
        $this->get('/work/yantra-design')->assertSee('<meta property="og:image" content="'.$grid->url.'">', false);
    }

    public function test_a_record_that_is_not_there_shows_the_designed_404_and_is_logged(): void
    {
        $lost = $this->page('lost', ['ekdanta-not-found-hero']);
        \App\Support\PageRoles::assign($lost, 'not_found');
        \Spatie\Permission\Models\Permission::findOrCreate('pages.manage', 'web');
        $editor = \App\Models\User::factory()->create(['is_active' => true]);
        $editor->givePermissionTo('pages.manage');

        // An editor's preview of an address with no page: firstOrFail, a ModelNotFoundException.
        $this->actingAs($editor)->get('/no-such-page?preview=1')->assertNotFound()->assertSee('ek-not-found-hero', false);
        $this->assertDatabaseHas('not_found_logs', ['path' => '/no-such-page']);
    }

    public function test_the_service_template_shows_its_service_questions_and_partners(): void
    {
        (new EkdantaSiteSeeder)->collections();
        $page = $this->page('service-template', ['ekdanta-service-hero', 'ekdanta-whats-included', 'ekdanta-service-pricing-faq', 'ekdanta-works-well-with']);
        $page->forceFill(['settings' => ['template_for' => 'service']])->save();

        $this->get('/services/meta-ads')->assertOk()
            ->assertSee('<h1', false)
            ->assertSee('Pixel and tracking setup')
            ->assertSee('Is the ad budget part of your fee?') // its own FAQ group
            ->assertDontSee('Do you shoot the content too?') // another service's FAQ
            ->assertSee('<details', false)
            ->assertSee('aria-current="page"', false)
            ->assertSee('href="'.url('/services/social-media-management').'"', false); // works well with
        $this->get('/services/brand-strategy')->assertNotFound(); // a real service without its own page
    }

    public function test_the_blog_grid_filters_by_topic_and_search_without_js(): void
    {
        (new EkdantaSiteSeeder)->samplePosts();
        $drafts = \App\Models\Post::query()->where('status', \App\Models\Post::STATUS_DRAFT)->pluck('title');
        $this->assertCount(10, $drafts, 'a real site gets drafts');
        $this->assertTrue($drafts->every(fn ($title) => str_starts_with($title, 'SAMPLE – ')));

        \App\Models\Post::query()->forceDelete();
        (new EkdantaSiteSeeder)->samplePosts(true);
        $this->page('notes', ['ekdanta-featured-article', 'ekdanta-article-grid']);
        $cards = function (string $url): array {
            preg_match_all('/<li data-m="ag-card"([^>]*)>/', $this->get($url)->assertOk()->getContent(), $m);

            return [count($m[1]), count(array_filter($m[1], fn ($attrs) => ! preg_match('/"\s+hidden\s+style=/', $attrs)))];
        };

        $this->assertSame([18, 18], $cards('/notes'), 'nine cards in each layout: the featured article stays above');
        $this->assertSame([18, 2], $cards('/notes?topic=ads'), 'only the Ads article is shown');
        $this->assertSame([18, 2], $cards('/notes?category=ads'), 'menu items of type Blog Category link ?category=');
        $this->get('/notes?search=leads')->assertOk()->assertSee('Results for “leads”');
    }

    public function test_service_pages_lists_every_service_with_a_page_by_itself(): void
    {
        (new EkdantaSiteSeeder)->collections();
        $this->page('services', ['ekdanta-service-pages']);
        $template = $this->page('service-template', []);
        $template->forceFill(['settings' => ['template_for' => 'service']])->save();

        $html = $this->get('/services')->assertOk()->assertSee('Every service, page by page.')->getContent();
        $paged = \App\Models\CollectionItem::pick('services')->filter(fn ($s) => $s->get('has_page'));
        preg_match_all('#<li data-m="sp-card">\s*<a class="ek-sp-card" href="([^"]+)">#', explode('data-ek-comp="mobile"', $html)[0], $m);
        $this->assertSame($paged->map(fn ($s) => $s->url())->values()->all(), $m[1], 'one card per service with a page, in the collection order');
        $this->assertStringContainsString('<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>', $html); // no icon set: Social media's matches its hero scene (chat)
        $this->assertStringContainsString('A name, logo, look and packaging that people remember and trust.', $html); // no one-liner: the promise
        $this->assertStringContainsString('Explore</span>', $html);

        $meta = \App\Models\CollectionItem::query()->where('collection', 'services')->where('slug', 'meta-ads')->first();
        $meta->update(['data' => ['icon' => 'megaphone'] + (array) $meta->data]);
        $this->get('/services')->assertSee('<path d="m3 11 18-5v12L3 14v-3z"/>', false); // the icon picked in Services

        $seo = \App\Models\CollectionItem::query()->where('collection', 'services')->where('slug', 'seo')->first();
        $seo->update(['data' => ['has_page' => true] + (array) $seo->data]);
        $this->get('/services')->assertSee('href="'.url('/services/seo').'"', false); // a new service page shows by itself

        $template->update(['status' => Page::STATUS_DRAFT]);
        $this->get('/services')->assertDontSee('gsm-section-ekdanta-service-pages', false); // its links would 404: it leaves itself out
    }

    public function test_the_article_template_types_its_title_lists_its_headings_and_reads_on(): void
    {
        (new EkdantaSiteSeeder)->samplePosts(true);
        $page = $this->page('article-template', ['ekdanta-article-hero', 'ekdanta-article-body', 'ekdanta-keep-reading']);
        $page->forceFill(['settings' => ['template_for' => 'post']])->save();

        $html = $this->get('/blog/why-your-factory-needs-reels-not-just-brochures')->assertOk()
            ->assertSee('<h1 aria-label="Why your factory needs reels, not just brochures"', false)
            ->assertSee('data-m="ah-swoosh"', false) // under the green word
            ->assertSee('aria-label="A printed company brochure listing generic claims"', false) // the drawing, not the cover image
            ->assertSee('<a href="#h-1">Buyers check you out first</a>', false) // the heading's short contents label
            ->assertSee('<h2 data-toc="Buyers check you out first" id="h-1"', false)
            ->assertSee('<a href="#h-5">Start small, then build</a>', false)
            ->assertSee('role="columnheader"', false)
            ->assertSee('?search=B2B%20marketing', false)
            ->assertSee('A brochure tells buyers what you make. A reel shows them.') // the lede, longer than the cards' excerpt
            ->getContent();

        $post = \App\Models\Post::query()->where('slug', 'why-your-factory-needs-reels-not-just-brochures')->sole();
        $post->update(['lede' => null]);
        $this->get('/blog/why-your-factory-needs-reels-not-just-brochures')->assertSee(e($post->autoExcerpt(40)), false); // no lede: the excerpt

        // Keep reading: the article's related ones, in their order.
        $more = substr($html, (int) strpos($html, 'ek-keep-reading'));
        $at = fn (string $title) => strpos($more, $title);
        $this->assertTrue($at('Festival posts that bring') < $at('How we plan a product shoot') && $at('How we plan a product shoot') < $at('Reels or posts: what to make first'));
        $this->assertStringNotContainsString('Why your factory needs reels', strip_tags($more));
    }

    public function test_an_article_body_gets_heading_ids_and_reveal_marks_and_loses_scripts(): void
    {
        $out = ArticleBody::prepare('<p onclick="steal()">Hi</p><script>alert(1)</script><h2>One</h2><h2 id="h-1">Two</h2>'
            .'<ul class="ek-b-check"><li>a</li><li>b</li></ul><p><a href="  JavaScript:alert(1)">x</a></p>');

        $this->assertSame([['id' => 'h-1', 'label' => 'One'], ['id' => 'h-2', 'label' => 'Two']], $out['toc'], 'a repeated id is replaced');
        $this->assertStringContainsString('<p data-m="ab-rise">Hi</p>', $out['html']);
        $this->assertSame(2, substr_count($out['html'], '<li data-m="ab-rise">'), 'a checklist rises item by item');
        foreach (['<script', 'onclick', 'javascript:', 'JavaScript:'] as $gone) {
            $this->assertStringNotContainsString($gone, $out['html']);
        }
        $this->assertSame(['html' => '', 'toc' => []], ArticleBody::prepare(''));
    }

    public function test_the_brief_builder_walks_the_ekdanta_brief_form(): void
    {
        (new EkdantaSiteSeeder)->briefForm();
        $this->page('contact', ['ekdanta-brief-builder']);

        $html = $this->get('/contact')->assertOk()
            ->assertSee('action="'.route('front.form.submit', 'ekdanta-brief').'"', false)
            ->assertSee('What do you need help with?')
            ->assertSee('data-wa="I would like help with: {value}."', false)
            ->assertSee('data-autofill="utm_source"', false)
            ->assertSee('Sent it? See what happens next')
            ->getContent();

        // Four steps per composition; chips are real inputs with labels.
        $this->assertSame(8, substr_count($html, 'data-brief-step='));
        $this->assertStringContainsString('<input class="ek-brief-check" type="checkbox" name="services[]" value="Branding"', $html);

        // The last step: a real, unticked, required consent box; the long wording on wide
        // screens, the short one on phones (which also skip the summary); Send waits with a hint.
        [$wide, $phone] = explode('data-ek-comp="mobile"', preg_replace('/\s+/', ' ', $html), 2);
        $this->assertStringContainsString('<input class="ek-consent-input" type="checkbox" name="consent" value="wide" id="b-consent-d" required aria-describedby="b-consent-d-note" >', $wide);
        $this->assertStringContainsString('I agree that Ekdanta can contact me on WhatsApp or by phone about this brief.', $wide);
        $this->assertStringContainsString('We use these details only to reply to you. <a href="/privacy-policy"', $wide);
        $this->assertStringContainsString('name="consent" value="short"', $phone);
        $this->assertStringContainsString('I agree that Ekdanta can contact me about this brief.', $phone);
        $this->assertStringContainsString('We only use them to reply.', $phone);
        $this->assertStringContainsString('data-brief-summary', $wide);
        $this->assertStringNotContainsString('data-brief-summary', $phone);
        $this->assertStringContainsString('aria-live="polite" data-brief-hint data-details="Add your name and phone number to send." data-phone="Add a 10-digit mobile number, or + and your country code." data-consent="Tick the box above to send."', $html);
        $this->assertStringContainsString('Company or brand <span style="font-weight: 500; color: var(--tk-muted)">(optional)</span>', $html);
        $this->assertSame(2, preg_match_all('/name="(your_name|phone_number)" id="b-\1-d" placeholder="" required/', $wide));
    }
}
