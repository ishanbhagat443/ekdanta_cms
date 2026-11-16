{{--
    Ekdanta · Service Deep Dive. One panel per service group, stacked; the
    scene (service-deep-dive.js) wipes each open and builds its tiles
    (tiles/<artwork>.blade.php, filled by service-tiles.js). Drawn finished,
    first group showing. Desktop: the tiles keep to the right content edge
    (the panels fill the screen). The steps are
    the panels, so the tabs (and the
    Expertise Cards) jump to a group. Under each group's text, a link to
    every service of the group with its own page (Has its own page), while
    the Service template page is published.
--}}
@php
    $d = $section->viewData('desktop');
    $m = $section->viewData('mobile');
    $groups = \App\Models\CollectionItem::pick('service-groups', $d['groups'] ?? null)->values();
    $all = \App\Models\CollectionItem::pick('services');
    $services = $all->filter(fn ($s) => $s->get('in_grid'));
    $paged = \App\Support\Templates::page('service') ? $all->filter(fn ($s) => $s->get('has_page')) : collect();
    $total = $groups->count();
@endphp
<div class="ek ek-service-deep-dive" id="{{ $d['anchor'] ?: 's-deep' }}">
    @foreach ($section->comps($d, $m) as $comp => $t)
        @php
            $mob = $comp !== 'desktop';
            $v = fn (array $pair) => $mob ? $pair[1] : $pair[0];
            $wipe = $v([[1078, 440], [195, 420]]);
        @endphp
        <div class="ek-comp ek-comp--{{ $comp[0] }}" data-ek-comp="{{ $comp }}">
            <div class="ek-stage" data-ek-stage style="background: {{ $groups->first()?->get('colour') ?: 'var(--tk-green)' }}">
                <div class="ek-art">
                    <div data-m="deep-groups" style="position: absolute; inset: 0">
                        @foreach ($groups as $gi => $group)
                            @php
                                $items = $services->filter(fn ($s) => $s->get('group') === $group->slug)->values();
                                $ink = $group->get('text_colour') ?: '#0D1410';
                                $dark = strtoupper($ink) === '#FFFFFF';
                                $bg = $group->get('colour') ?: '#2EB45D';
                                $badge = $group->get('badge') ?: '#2EB45D';
                                $capBadge = strtoupper($badge) === '#0D1410' ? '#2EB45D' : $badge; // tile numbers stay light on the tiles
                                $tileBg = $dark ? (strtoupper($bg) === '#0D1410' ? '#18231E' : 'var(--tk-ink)') : '#FFFFFF';
                                $tileShadow = $dark
                                    ? (strtoupper($bg) === '#0D1410' ? 'inset 0 0 0 '.ek_u(1).' rgba(255,255,255,0.07)' : '0 '.ek_u(22).' '.ek_u(40).' '.ek_u(-26).' rgba(0,0,0,0.6)')
                                    : '0 '.ek_u(22).' '.ek_u(40).' '.ek_u(-26).' rgba(13,20,16,'.(strtoupper($bg) === '#F4F6F1' ? '0.35' : '0.55').')';
                                $line = $group->get('deep_line') ?: $ink;
                                if ($mob && strtoupper($line) === '#1E8E47') { $line = '#1B8141'; } // small text: the approved shade
                            @endphp
                            <section data-group="{{ $gi }}" data-badge="{{ $badge }}" data-badge-text="{{ $group->get('badge_text') ?: '#FFFFFF' }}" data-ink="{{ $ink }}" aria-labelledby="{{ $section->id }}-{{ $comp[0] }}-{{ $group->slug }}"
                                     style="position: absolute; inset: 0; overflow: hidden; background: {{ $bg }}; color: {{ $ink }}; {{ $gi > 0 ? 'clip-path: circle(0px at '.ek_u($wipe[0]).' '.ek_u($wipe[1]).');' : '' }}">
                                <span aria-hidden="true" data-deep="word" style="position: absolute; right: {{ ek_u($v([-40, -20])) }}; bottom: {{ ek_u($v([-70, -30])) }}; font-family: 'Poppins', sans-serif; font-weight: 800; font-size: {{ ek_u($v([300, 120])) }}; line-height: 1; letter-spacing: -0.06em; color: transparent; -webkit-text-stroke: {{ ek_u($v([2, 1.5])) }} {{ $dark ? 'rgba(255,255,255,0.10)' : 'rgba(13,20,16,0.14)' }}; white-space: nowrap; opacity: 0.5">{{ $group->get('word') }}</span>
                                <div data-deep="head" style="position: absolute; left: {{ ek_u($v([96, 24])) }}; top: {{ ek_u($v([128, 82])) }}; width: {{ ek_u($v([660, 342])) }}; {{ $mob ? 'line-height: '.ek_u(20) : '' }}">
                                    <span style="{{ $mob ? 'display: block;' : '' }} font-family: 'Poppins', sans-serif; font-weight: 600; font-size: max({{ ek_u($v([14, 12])) }}, 0.75rem); letter-spacing: 0.12em; color: {{ $group->get('deep_kicker') ?: $ink }}">{{ str_replace(['{n}', '{total}', '{word}'], [sprintf('%02d', $gi + 1), sprintf('%02d', $total), $group->get('word')], $t['kicker']) }}</span>
                                    <h2 id="{{ $section->id }}-{{ $comp[0] }}-{{ $group->slug }}" style="margin: {{ ek_u($v([6, 2])) }} 0 0; font-family: 'Poppins', sans-serif; font-weight: 800; font-size: {{ ek_u($v([80, 44])) }}; line-height: 1; letter-spacing: -0.05em">{{ $group->title }}</h2>
                                </div>
                                {{-- Desktop: the text, its page buttons and the services list are one column, so the
                                     list follows the buttons; it widens on short screens (13 px text wraps onto fewer
                                     lines) and stops short of the tiles. --}}
                                {{-- Phones and tablets: the text, its buttons and the tiles are one column down to the
                                     dots, so the tiles follow the buttons and share what height is left. --}}
                                @if ($mob)
                                    <div class="ek-deep-mcol" style="position: absolute; left: {{ ek_u(24) }}; top: {{ ek_u(152) }}; width: {{ ek_u(342) }}; height: {{ ek_u(510) }}; display: flex; flex-direction: column">
                                @else
                                    <div class="ek-deep-col" style="position: absolute; left: {{ ek_u(96) }}; top: {{ ek_u(262) }}; width: min(max({{ ek_u(660) }}, 640px), calc(100% - {{ ek_u(764) }}))">
                                @endif
                                <div data-deep="text">
                                    <p style="margin: 0; font-family: 'Poppins', sans-serif; font-weight: 700; font-size: max({{ ek_u($v([30, 17])) }}, 0.8125rem); letter-spacing: {{ $v([-0.03, -0.02]) }}em; color: {{ $line }}">{{ $group->get('hinglish') }}</p>
                                    <p style="margin: {{ ek_u($v([10, 4])) }} 0 0; {{ $mob ? '' : 'width: max('.ek_u(600).', 100% - '.ek_u(60).');' }} font-size: max({{ ek_u($v([19, 13.5])) }}, 0.8125rem); line-height: {{ $v([1.5, 1.42]) }}; color: {{ $group->get('deep_text') ?: $ink }}">{{ ($group->get('deep_description') ?: $group->get('description')) }}</p>
                                    @if (($pages = $paged->filter(fn ($s) => $s->get('group') === $group->slug))->isNotEmpty())
                                        {{-- Buttons: solid, ink on light and green panels, white on dark ones; the full
                                             title when the group has one page, short names when several share the row. --}}
                                        <p class="ek-deep-pages {{ $dark ? 'is-on-dark' : '' }} {{ strtoupper($bg) === '#2EB45D' ? 'is-on-green' : '' }}" style="margin-top: max({{ $v(['20px', '14px']) }}, {{ ek_u($v([20, 14])) }})">
                                            @foreach ($pages as $page)<a href="{{ $page->url() }}">{{ ! $mob && $pages->count() === 1 ? $page->title : ($page->get('short_name') ?: $page->title) }}@unless ($mob)<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>@endunless</a>@endforeach
                                        </p>
                                    @endif
                                </div>

                                @unless ($mob)
                                    <ol style="margin: {{ $pages->isNotEmpty() ? 'max(24px, '.ek_u(24).')' : ek_u(46) }} 0 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: {{ ek_u(22) }} {{ ek_u(28) }}">
                                        @foreach ($items as $k => $item)
                                            <li data-deep="item" style="display: flex; gap: {{ ek_u(12) }}"><span aria-hidden="true" style="width: {{ ek_u(30) }}; height: {{ ek_u(30) }}; flex-shrink: 0; border-radius: 50%; box-shadow: inset 0 0 0 {{ ek_u(1.5) }} {{ $ink }}; background: {{ $badge }}; color: {{ $group->get('badge_text') ?: '#FFFFFF' }}; font-family: 'Poppins', sans-serif; font-weight: 700; font-size: max({{ ek_u(12.5) }}, 0.78125rem); display: flex; align-items: center; justify-content: center">{{ sprintf('%02d', $k + 1) }}</span><span style="display: flex; flex-direction: column; gap: {{ ek_u(4) }}"><span style="font-family: 'Poppins', sans-serif; font-weight: 700; font-size: max({{ ek_u(18) }}, 0.8125rem); line-height: 1.25; letter-spacing: -0.02em">{{ $item->title }}</span><span style="font-size: max({{ ek_u(15) }}, 0.8125rem); line-height: 1.42; color: {{ $group->get('deep_text') ?: $ink }}">{{ $item->get('one_liner') }}</span></span></li>
                                        @endforeach
                                    </ol>
                                @endunless
                                @if ($mob)
                                    <div class="ek-deep-tiles" style="flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: repeat(3, minmax(0, 1fr)); gap: var(--tgap) {{ ek_u(12) }}; margin-top: max(16px, {{ ek_u(16) }})">
                                @else
                                    </div>
                                @endif

                                @foreach ($items as $k => $item)
                                    @php [$x, $y] = [812 + ($k % 2) * 274, 130 + intdiv($k, 2) * 212]; @endphp
                                    <div aria-hidden="true" data-deep="tile" data-tile="{{ $item->get('tile') }}" style="position: {{ $mob ? 'relative' : 'absolute; right: '.ek_u(1440 - 258 - $x).'; top: '.ek_u($y).'; width: '.ek_u(258).'; height: '.ek_u(196) }}; border-radius: {{ ek_u($v([20, 16])) }}; overflow: hidden; background: {{ $tileBg }}; box-shadow: {{ $tileShadow }}">
                                        {{-- Phones: the art (drawn 258 x 150) scales to the tile (--ts), centred above its caption. --}}
                                        <div style="position: absolute; {{ $mob ? 'left: 50%; top: max(0px, (100% - (32 + 150 * var(--ts)) * var(--u)) / 2); transform-origin: 50% 0; transform: translateX(-50%) scale(var(--ts));' : 'left: 0; top: 0;' }} width: {{ ek_u(258) }}; height: {{ ek_u(150) }}">
                                            @includeIf('frontend.sections.ekdanta.tiles.'.$item->get('tile'))
                                        </div>
                                        <div style="position: absolute; left: {{ ek_u($v([16, 10])) }}; right: {{ ek_u($v([12, 8])) }}; bottom: {{ ek_u($v([14, 9])) }}; display: flex; align-items: center; gap: {{ ek_u($v([8, 6])) }}; font-family: 'Poppins', sans-serif; font-weight: 600; font-size: {{ ek_u($v([13.5, 11])) }}; {{ $mob ? 'line-height: 1.15;' : 'letter-spacing: -0.01em;' }} color: {{ $dark ? 'var(--tk-line-3)' : 'var(--tk-ink)' }}"><span style="width: {{ ek_u($v([22, 17])) }}; height: {{ ek_u($v([22, 17])) }}; flex-shrink: 0; border-radius: 50%; background: {{ $capBadge }}; color: var(--tk-ink); font-size: {{ ek_u($v([10.5, 8.5])) }}; font-weight: 700; display: flex; align-items: center; justify-content: center">{{ sprintf('%02d', $k + 1) }}</span>{{ $item->get('short_name') ?: $item->title }}</div>
                                    </div>
                                @endforeach
                                @if ($mob)
                                    </div></div>
                                @endif

                                @if ($mob)
                                    <div aria-hidden="true" style="position: absolute; left: {{ ek_u(24) }}; top: {{ ek_u(674) }}; display: flex; gap: {{ ek_u(4) }}">
                                        @foreach ($items as $k => $item)
                                            <span data-deep="dot" style="width: {{ ek_u($k === $items->count() - 1 ? 18 : 6) }}; height: {{ ek_u(4) }}; border-radius: {{ ek_u(2) }}; background: {{ $badge }}; transition: width 250ms ease-out"></span>
                                        @endforeach
                                    </div>
                                    <ol style="position: absolute; left: {{ ek_u(24) }}; top: {{ ek_u(690) }}; width: {{ ek_u(342) }}; height: {{ ek_u(90) }}; margin: 0; padding: 0; list-style: none">
                                        @foreach ($items as $k => $item)
                                            <li data-deep="caption" style="position: absolute; left: 0; top: 0; width: {{ ek_u(342) }}; display: flex; gap: {{ ek_u(10) }}; {{ $k === $items->count() - 1 ? '' : 'opacity: 0;' }}"><span aria-hidden="true" style="width: {{ ek_u(26) }}; height: {{ ek_u(26) }}; flex-shrink: 0; border-radius: 50%; background: {{ $badge }}; color: {{ $group->get('badge_text') ?: '#FFFFFF' }}; font-family: 'Poppins', sans-serif; font-weight: 700; font-size: {{ ek_u(11) }}; display: flex; align-items: center; justify-content: center">{{ sprintf('%02d', $k + 1) }}</span><span style="display: flex; flex-direction: column; gap: {{ ek_u(2) }}"><span style="font-family: 'Poppins', sans-serif; font-weight: 700; font-size: max({{ ek_u(16) }}, 0.8125rem); line-height: 1.2; letter-spacing: -0.02em">{{ $item->title }}</span><span style="font-size: max({{ ek_u(13.5) }}, 0.8125rem); line-height: 1.4; color: {{ $group->get('deep_text') ?: $ink }}">{{ $item->get('one_liner') }}</span></span></li>
                                        @endforeach
                                    </ol>
                                @endif
                            </section>
                        @endforeach
                    </div>

                    <nav aria-label="{{ $d['nav_label'] }}" class="ek-deep-nav" style="position: absolute; {{ $mob ? 'left: '.ek_u(12).'; right: '.ek_u(12).'; top: '.ek_u(784).'; gap: '.ek_u(2).'; padding: '.ek_u(4).'; box-shadow: 0 '.ek_u(14).' '.ek_u(26).' '.ek_u(-16).' rgba(0,0,0,0.7); overflow: hidden' : 'left: '.ek_u(96).'; top: '.ek_u(808).'; gap: '.ek_u(4).'; padding: '.ek_u(5).'; box-shadow: 0 '.ek_u(16).' '.ek_u(30).' '.ek_u(-18).' rgba(0,0,0,0.7)' }}; display: flex; align-items: center; border-radius: 999px; background: rgba(13,20,16,0.9)">
                        @foreach ($groups as $gi => $group)
                            <button type="button" class="ek-press ek-deep-tab {{ $gi === 0 ? 'is-current' : '' }}" data-deep="tab" data-ek-step="{{ $gi }}" @if ($gi === 0) aria-current="true" @endif style="{{ $mob ? 'flex: 1; padding: 0;' : 'padding: 0 '.ek_u(18).';' }} height: {{ ek_u(38) }}; min-height: 38px; border: 0; border-radius: 999px; font-family: 'Poppins', sans-serif; font-weight: 600; font-size: max({{ ek_u($v([14, 13])) }}, 0.8125rem); cursor: pointer">{{ $group->title }}</button>
                        @endforeach
                        <span aria-hidden="true" style="{{ $mob ? 'position: absolute; left: '.ek_u(18).'; right: '.ek_u(18).'; bottom: '.ek_u(1).'; height: '.ek_u(2) : 'width: '.ek_u(120).'; height: '.ek_u(4).'; margin: 0 '.ek_u(14).' 0 '.ek_u(12) }}; border-radius: {{ ek_u(2) }}; background: rgba(255,255,255,{{ $v([0.18, 0.12]) }})"><span data-deep="bar" style="display: block; height: 100%; border-radius: {{ ek_u(2) }}; background: var(--tk-orange); transform-origin: 0 50%; transform: scaleX(0)"></span></span>
                    </nav>
                </div>
            </div>
        </div>
    @endforeach
</div>
