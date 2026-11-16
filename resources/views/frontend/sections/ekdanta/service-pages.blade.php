{{--
    Ekdanta · Service Pages. A pill for every service with a page of its own
    (Has its own page), in the collection's order, to /services/{slug}: a new
    service page shows by itself. Leaves itself out while there are none, or
    while the Service template page is a draft (the links would 404). The
    text and the pills rise as they come into view. Phones: short names, the
    pills wrap.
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
            <div style="padding: {{ ek_u($v([96, 64])) }} {{ ek_x($v([96, 24])) }}; background: #FFFFFF; color: var(--tk-ink)">
                <div data-m="sp-head" style="max-width: {{ ek_x($v([760, 342])) }}">
                    @if (($t['eyebrow'] ?? '') !== '')
                        <span style="font-family: 'Poppins', sans-serif; font-weight: 600; font-size: max({{ ek_u($v([14, 12])) }}, {{ $v(['0.8125rem', '0.75rem']) }}); letter-spacing: 0.12em; color: var(--tk-green-text-sm)">{{ $t['eyebrow'] }}</span>
                    @endif
                    <h2 style="margin: {{ ek_u($v([8, 4])) }} 0 0; font-family: 'Poppins', sans-serif; font-weight: 800; font-size: max({{ ek_u($v([48, 30])) }}, 0.8125rem); line-height: 1.04; letter-spacing: -0.045em">{{ $t['heading'] }}</h2>
                    @if (($t['text'] ?? '') !== '')
                        <p style="margin: {{ ek_u($v([12, 8])) }} 0 0; font-size: max({{ ek_u($v([19, 15])) }}, 0.8125rem); line-height: 1.5; color: var(--tk-muted)">{{ $t['text'] }}</p>
                    @endif
                </div>
                <nav aria-label="{{ $d['nav_label'] }}" style="margin-top: {{ ek_u($v([28, 20])) }}">
                    <ul class="ek-pills" style="--pill-h: {{ $v([44, 38]) }}; --pill-x: {{ $v([20, 14]) }}; --pill-fs: {{ $v([15, 14]) }}; gap: {{ ek_u($v([10, 8])) }}">
                        @foreach ($pages as $page)
                            <li data-m="sp-pill"><a class="ek-press" href="{{ $page->url() }}">{{ $mob ? ($page->get('short_name') ?: $page->title) : $page->title }}</a></li>
                        @endforeach
                    </ul>
                </nav>
            </div>
        </div>
    @endforeach
</div>
@endif
