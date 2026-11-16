{{--
    Ekdanta · Service Pages. A card for every service with a page of its own
    (Has its own page), in the collection's order, to /services/{slug}: a new
    service page shows by itself. Leaves itself out while there are none, or
    while the Service template page is a draft (the links would 404). A card:
    the service's icon on its hero colours, its name, its one-liner (else its
    promise) and the link line. Desktop: three across; tablets two, phones
    one, compact (icon on the left, an arrow on the right). The text and the
    cards rise as they come into view.
--}}
@php
    $d = $section->viewData('desktop');
    $m = $section->viewData('mobile');
    $pages = \App\Support\Templates::page('service')
        ? \App\Models\CollectionItem::pick('services')->filter(fn ($s) => $s->get('has_page'))->values()
        : collect();
@endphp
@if ($pages->isNotEmpty())
<div class="ek ek-service-pages" id="{{ $d['anchor'] ?: 's-pages' }}">
    @foreach ($section->comps($d, $m) as $comp => $t)
        @php
            $mob = $comp !== 'desktop';
            $v = fn (array $pair) => $mob ? $pair[1] : $pair[0];
        @endphp
        <div class="ek-comp ek-comp--{{ $comp[0] }}" data-ek-comp="{{ $comp }}">
            <div style="padding: {{ ek_u($v([96, 64])) }} {{ ek_x($v([96, 24])) }} {{ ek_u($v([50, 24])) }}; background: #FFFFFF; color: var(--tk-ink)">
                <div data-m="sp-head" style="max-width: {{ ek_x($v([760, 342])) }}">
                    @if (($t['eyebrow'] ?? '') !== '')
                        <span style="font-family: 'Poppins', sans-serif; font-weight: 600; font-size: max({{ ek_u($v([14, 12])) }}, {{ $v(['0.8125rem', '0.75rem']) }}); letter-spacing: 0.12em; color: var(--tk-green-text-sm)">{{ $t['eyebrow'] }}</span>
                    @endif
                    <h2 style="margin: {{ ek_u($v([8, 4])) }} 0 0; font-family: 'Poppins', sans-serif; font-weight: 800; font-size: max({{ ek_u($v([48, 30])) }}, 0.8125rem); line-height: 1.04; letter-spacing: -0.045em">{{ $t['heading'] }}</h2>
                    @if (($t['text'] ?? '') !== '')
                        <p style="margin: {{ ek_u($v([12, 8])) }} 0 0; font-size: max({{ ek_u($v([19, 15])) }}, 0.8125rem); line-height: 1.5; color: var(--tk-muted)">{{ $t['text'] }}</p>
                    @endif
                </div>
                <nav aria-label="{{ $d['nav_label'] }}" style="margin-top: {{ ek_u($v([40, 24])) }}">
                    <ul class="ek-sp-grid">
                        @foreach ($pages as $page)
                            <li data-m="sp-card">
                                <a class="ek-sp-card" href="{{ $page->url() }}">
                                    <span class="ek-sp-card__icon" style="background: {{ $page->get('hero_bg') ?: 'var(--tk-ink)' }}; color: {{ $page->get('hero_accent') ?: 'var(--tk-green)' }}">@include('frontend.sections.ekdanta.partials.service-icon', ['service' => $page])</span>
                                    <span class="ek-sp-card__body">
                                        <span class="ek-sp-card__title">{{ $page->title }}</span>
                                        @if (($line = $page->get('one_liner') ?: $page->get('promise')) !== null && $line !== '')
                                            <span class="ek-sp-card__text">{{ $line }}</span>
                                        @endif
                                    </span>
                                    <span class="ek-sp-card__more"><span>{{ $t['more'] ?? '' }}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></span>
                                </a>
                            </li>
                        @endforeach
                    </ul>
                </nav>
            </div>
        </div>
    @endforeach
</div>
@endif
