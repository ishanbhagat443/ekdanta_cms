{{--
    Ekdanta · Brand Shelves. Logos: Collections → Clients, grouped by industry
    in the order of the Clients industry list.

    Desktop and tablets: the scatter-to-slots scene pops the logos up and flies
    them onto their industry shelf; shelf counts and bars follow. Nothing there
    is sized for today's counts — BrandShelvesSection::layout() works the
    shelves out from the real numbers and reproduces the approved artboards
    exactly while the counts are small. See ekdanta/_brand-shelves.scss and
    sections/ekdanta/scatter-to-slots.js, which read the same lengths back.

    Phones: industry tabs over a 3 x 3 flip wall (round 15). The shelves drew a
    logo about 58 x 21 px on a phone, too small to read; a card is about
    115 x 64 px. sections/ekdanta/flip-wall.js runs it.

    This view draws a tablet composition of its own, which no other Ekdanta
    section needs: tablets draw the phone composition unless one exists, and
    the wall is for phones only. Section::comps() adds one only when the
    tablet's CONTENT differs from the phone's, so the three are built here.
--}}
@php
    $d = $section->viewData('desktop');
    $m = $section->viewData('mobile');
    $clients = \App\Models\CollectionItem::pick('clients', $d['clients'] ?? null);
    $shelves = collect(array_keys(\App\Collections\Clients::INDUSTRIES))
        ->map(fn ($industry) => ['name' => $industry, 'items' => $clients->filter(fn ($c) => $c->get('industry') === $industry)->values()])
        ->filter(fn ($shelf) => $shelf['items']->isNotEmpty())
        ->values();
    $stats = array_values(array_filter((array) ($d['stats'] ?? []), fn ($s) => ($s['value'] ?? '') !== ''));
    $counts = $shelves->map(fn ($shelf) => $shelf['items']->count())->all();
    $ratio = \App\Services\SectionTypes\Ekdanta\BrandShelvesSection::RATIO;
    $perPage = \App\Services\SectionTypes\Ekdanta\BrandShelvesSection::PER_PAGE;
    $wall = 'bw-'.$section->id;
    $comps = ['desktop' => $d, 'tablet' => $section->viewData('tablet'), 'mobile' => $m];
@endphp
<div class="ek ek-brand-shelves" id="{{ $d['anchor'] ?: 'j-brands' }}">
    @foreach ($comps as $comp => $t)
        <div class="ek-comp ek-comp--{{ $comp[0] }}" data-ek-comp="{{ $comp }}">
            @if ($comp === 'mobile')
                <div class="ek-stage ek-bw" data-ek-stage>
                    <div data-m="brand-head" class="ek-bw__head">
                        <h2>{{ $t['heading'] }}</h2>
                        <p>{{ $t['text'] }}</p>
                        <a href="{{ link_href($t['link']) }}" target="_blank" rel="noopener">{{ $t['link_label'] }}</a>
                    </div>

                    <div class="ek-bw__tabs" role="tablist" aria-label="Industries">
                        @foreach ($shelves as $s => $shelf)
                            <button type="button" role="tab" class="ek-bw__tab" data-m="wall-tab"
                                id="{{ $wall }}-tab-{{ $s }}" aria-controls="{{ $wall }}-wall"
                                aria-selected="{{ $s === 0 ? 'true' : 'false' }}" tabindex="{{ $s === 0 ? '0' : '-1' }}">
                                {{ $shelf['name'] }}
                                <b data-m="wall-tab-count">{{ $shelf['items']->count() }}</b>
                            </button>
                        @endforeach
                    </div>

                    {{-- Every brand is here, so the wall reads and the logos
                         load with no JavaScript; the script hides all but the
                         open page. Cards past the first page carry `hidden`,
                         which _brand-shelves.scss undoes when there is no JS. --}}
                    <div class="ek-bw__wall" id="{{ $wall }}-wall" role="tabpanel" data-m="wall"
                        aria-labelledby="{{ $wall }}-tab-0">
                        @foreach ($shelves as $s => $shelf)
                            @foreach ($shelf['items'] as $j => $client)
                                <div class="ek-bw__card" data-industry="{{ $s }}" @if ($s > 0 || $j >= $perPage) hidden @endif>
                                    <img loading="lazy" decoding="async" src="{{ media_ref($client->get('logo'))?->web_url }}" alt="{{ $client->title }}">
                                </div>
                            @endforeach
                        @endforeach
                    </div>

                    <div class="ek-bw__pager">
                        <div class="ek-bw__dots" data-m="wall-dots"></div>
                        <span class="ek-bw__page" data-m="wall-page">1 / {{ max(1, (int) ceil(($counts[0] ?? 0) / $perPage)) }}</span>
                    </div>

                    <dl data-m="brand-stats" class="ek-bw__stats">
                        @foreach ($stats as $stat)
                            <div>
                                <dd @if (! empty($stat['count'])) data-m="brand-count" @endif>{{ $stat['value'] }}</dd>
                                <dt>{{ ($stat['mobile_label'] ?? '') !== '' ? $stat['mobile_label'] : $stat['label'] }}</dt>
                            </div>
                        @endforeach
                    </dl>
                </div>
            @else
                @php
                    // Tablets draw the phone composition's figures, as they always have.
                    $mob = $comp === 'tablet';
                    $v = fn (array $pair) => $mob ? $pair[1] : $pair[0];
                    $L = \App\Services\SectionTypes\Ekdanta\BrandShelvesSection::layout($counts, $mob);
                    $cols = $L['cols'];
                    $tileCss = $mob
                        ? 'min('.ek_u($L['cap']).', (var(--ek-bs-w) - '.ek_u(($cols - 1) * $L['gapx']).') / '.$cols.')'
                        : ek_u($L['tile']);
                    $rowCss = $mob ? 'var(--ek-bs-row)' : ek_u($L['pitch']);
                    $stepCss = $mob ? 'var(--ek-bs-step)' : ek_u($L['step']);
                    // A shelf's top, and a logo row's top: `a` row pitches down
                    // from a fixed number of units.
                    $down = fn (float $a, float $units) => $mob
                        ? 'calc('.$a.' * '.$rowCss.' + '.ek_u($units).')'
                        : ek_u($a * $L['pitch'] + $units);
                    $statsTop = $mob && $L['ends']
                        ? 'calc(max('.implode(', ', array_map(fn ($e) => 'calc('.$e['a'].' * '.$rowCss.' + '.ek_u($e['b']).')', $L['ends'])).') + '.ek_u($L['statsTop'] - $L['bottom']).')'
                        : ek_u($L['statsTop']);
                    $slots = [
                        'cols' => $cols, 'top' => $L['top'], 'head' => $L['head'],
                        'step' => $L['step'], 'row' => $L['pitch'],
                        'shelves' => array_map(fn ($sh) => ['x' => $sh['x'], 'lane' => $sh['lane'], 'a' => $sh['a'], 'b' => $sh['b']], $L['shelves']),
                    ];
                @endphp
                <div class="ek-stage" data-ek-stage style="background: var(--tk-paper)">
                    <div class="ek-art"@if ($mob) style="--ek-bs-gap: {{ ek_u(22) }}; --ek-bs-tile: {{ $tileCss }}; --ek-bs-step: calc((var(--ek-bs-w) - var(--ek-bs-tile)){{ $cols > 2 ? ' / '.($cols - 1) : '' }}); --ek-bs-row: calc(var(--ek-bs-tile) * {{ round($ratio, 5) }} + {{ ek_u($L['gapy']) }})"@endif>
                        <div data-m="brand-head" style="position: absolute; left: {{ $mob ? 'var(--ek-bs-x0)' : ek_u(96) }}; top: {{ ek_u($v([112, 86])) }}; width: {{ $mob ? 'var(--ek-bs-span)' : ek_u(760) }}">
                            <h2 style="margin: 0; font-family: 'Poppins', sans-serif; font-weight: 800; font-size: {{ ek_u($v([64, 34])) }}; line-height: {{ $v([1, 1.02]) }}; letter-spacing: -0.045em">{{ $t['heading'] }}</h2>
                            <p style="margin: {{ ek_u($v([12, 8])) }} 0 0; font-size: max({{ ek_u($v([19, 15])) }}, 0.8125rem); line-height: {{ $v([1.5, 1.45]) }}; color: var(--tk-muted)">{{ $t['text'] }}</p>
                            @if ($mob)
                                <a href="{{ link_href($t['link']) }}" target="_blank" rel="noopener" style="display: inline-block; margin-top: {{ ek_u(6) }}; font-family: 'Poppins', sans-serif; font-weight: 600; font-size: max({{ ek_u(13) }}, 0.8125rem); color: var(--tk-green-deep)">{{ $t['link_label'] }}</a>
                            @endif
                        </div>
                        @unless ($mob)
                            <a href="{{ link_href($t['link']) }}" target="_blank" rel="noopener" data-m="brand-head" style="position: absolute; right: {{ ek_u(96) }}; top: {{ ek_u(128) }}; font-family: 'Poppins', sans-serif; font-weight: 600; font-size: max({{ ek_u(16) }}, 0.8125rem); color: var(--tk-green-deep)">{{ $t['link_label'] }}</a>
                        @endunless

                        @foreach ($shelves as $s => $shelf)
                            <div data-m="shelf" style="position: absolute; left: {{ $mob ? 'var(--ek-bs-x'.$L['shelves'][$s]['lane'].')' : ek_u($L['shelves'][$s]['x']) }}; top: {{ $down($L['shelves'][$s]['a'], $L['top'] + $L['shelves'][$s]['b']) }}; width: {{ $mob ? 'var(--ek-bs-w)' : ek_u($L['w']) }}">
                                <div style="display: flex; justify-content: space-between; align-items: baseline">
                                    <span style="font-family: 'Poppins', sans-serif; font-weight: 700; font-size: max({{ ek_u($v([18, 13])) }}, 0.8125rem)">{{ $shelf['name'] }}</span>
                                    <span aria-hidden="true" data-m="shelf-count" style="font-family: 'Poppins', sans-serif; font-weight: 800; font-size: max({{ ek_u($v([34, 20])) }}, 0.8125rem); letter-spacing: -0.03em; color: var(--tk-green-text)">{{ $shelf['items']->count() }}</span>
                                </div>
                                <div aria-hidden="true" style="margin-top: {{ ek_u($v([8, 4])) }}; height: {{ ek_u($v([4, 3])) }}; border-radius: {{ ek_u(2) }}; background: #DCE3DA; overflow: hidden"><div data-m="shelf-fill" style="height: 100%; border-radius: {{ ek_u(2) }}; background: var(--tk-green); transform-origin: 0 50%"></div></div>
                            </div>
                        @endforeach

                        <ul data-m="tiles" data-ek-slots="{{ json_encode($slots) }}" style="margin: 0; padding: 0; list-style: none">
                            @foreach ($shelves as $s => $shelf)
                                @php $sh = $L['shelves'][$s]; @endphp
                                @foreach ($shelf['items'] as $j => $client)
                                    <li data-shelf="{{ $s }}" style="position: absolute; left: 0; top: 0; width: {{ $tileCss }}; height: calc({{ $tileCss }} * {{ round($ratio, 5) }}); border-radius: {{ ek_u(10) }}; overflow: hidden; background: #FFFFFF; transform-origin: 0 0; transform: translate({{ $mob ? 'calc(var(--ek-bs-x'.$sh['lane'].') + '.($j % $cols).' * '.$stepCss.')' : ek_u($sh['x'] + ($j % $cols) * $L['step']) }}, {{ $down($sh['a'] + intdiv($j, $cols), $L['top'] + $sh['b'] + $L['head']) }})">
                                        <img loading="lazy" decoding="async" src="{{ media_ref($client->get('logo'))?->web_url }}" alt="{{ $client->title }}" style="width: 100%; height: 100%; object-fit: cover; display: block">
                                    </li>
                                @endforeach
                            @endforeach
                        </ul>

                        <dl data-m="brand-stats" style="position: absolute; left: {{ $mob ? 'var(--ek-bs-x0)' : ek_u(96) }}; right: {{ $mob ? 'var(--ek-bs-end)' : ek_u(96) }}; top: {{ $statsTop }}; margin: 0; padding-top: {{ ek_u($v([16, 10])) }}; border-top: {{ ek_u(1) }} solid #DCE3DA; display: grid; {{ $mob ? 'grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: repeat(2, auto); grid-auto-flow: column; gap: '.ek_u(6).' '.ek_u(12) : 'grid-template-columns: repeat(4, minmax(0, 1fr)); gap: '.ek_u(40) }}">
                            @foreach ($stats as $stat)
                                <div style="display: flex; align-items: baseline; gap: {{ ek_u($v([12, 6])) }}">
                                    <dt style="order: 2; font-weight: 400; font-size: max({{ ek_u($v([15, 11])) }}, {{ $mob ? '0.6875rem' : '0.8125rem' }}); line-height: {{ $v([1.3, 1.2]) }}; color: var(--tk-muted); {{ $mob ? 'display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;' : '' }}">{{ $mob && ($stat['mobile_label'] ?? '') !== '' ? $stat['mobile_label'] : $stat['label'] }}</dt>
                                    <dd @if (! empty($stat['count'])) data-m="brand-count" @endif style="order: 1; margin: 0; font-family: 'Poppins', sans-serif; font-weight: 800; font-size: max({{ ek_u($v([40, 20])) }}, {{ $mob ? '1rem' : '0.8125rem' }}); line-height: 1; letter-spacing: -0.04em">{{ $stat['value'] }}</dd>
                                </div>
                            @endforeach
                        </dl>
                    </div>
                </div>
            @endif
        </div>
    @endforeach
</div>
