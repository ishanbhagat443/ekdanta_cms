{{--
    Ekdanta · Brand Shelves. Logos: Collections → Clients, grouped by industry
    in the order of the Clients industry list.

    Every device now draws the same thing: industry tabs over a wall of logo
    cards, a page at a time. The four shelves this replaces had to share one
    screen between every brand, so with 67 logos a card was 102 x 36 px on a
    laptop and the logo inside it 82 x 19 px — and more brands could only make
    it smaller. A wall pages instead of shrinking: a card is about 215 x 95 px
    at 1520 x 700 whether there are 40 brands or 400.

    Desktop and tablets keep the pinned stage. The cards arrive scattered,
    fly into the grid over the first half of the pin, and flip page by page
    after that. Phones (round 15) have no pin and start on the flip.

    parts/brand-wall.blade.php draws the tabs, the wall and the pager for all
    three; ekdanta/_brand-shelves.scss sizes them and
    sections/ekdanta/flip-wall.js runs them.

    This view draws a tablet composition of its own, which no other Ekdanta
    section needs: tablets draw the phone composition unless one exists, and
    the tablet wall is 4 x 3 against the phone's 3 x 3. Section::comps() adds
    one only when the tablet's CONTENT differs from the phone's, so the three
    are built here.
--}}
@php
    $d = $section->viewData('desktop');
    $clients = \App\Models\CollectionItem::pick('clients', $d['clients'] ?? null);
    $shelves = collect(array_keys(\App\Collections\Clients::INDUSTRIES))
        ->map(fn ($industry) => ['name' => $industry, 'items' => $clients->filter(fn ($c) => $c->get('industry') === $industry)->values()])
        ->filter(fn ($shelf) => $shelf['items']->isNotEmpty())
        ->values();
    $stats = array_values(array_filter((array) ($d['stats'] ?? []), fn ($s) => ($s['value'] ?? '') !== ''));
    $stem = 'bw-'.$section->id;
    $comps = ['desktop' => $d, 'tablet' => $section->viewData('tablet'), 'mobile' => $section->viewData('mobile')];
@endphp
<div class="ek ek-brand-shelves" id="{{ $d['anchor'] ?: 'j-brands' }}">
    @foreach ($comps as $comp => $t)
        @php
            $mob = $comp === 'mobile';
            $B = $mob ? null : \App\Services\SectionTypes\Ekdanta\BrandShelvesSection::BOX[$comp === 'tablet' ? 'tablet' : 'desktop'];
            // A phone shows a 3 x 3 page with no script; the wider walls show
            // their first row, which is what fits under the tabs either way.
            $perPage = $mob ? \App\Services\SectionTypes\Ekdanta\BrandShelvesSection::PER_PAGE : 6;
            $v = fn (array $pair) => $comp === 'tablet' ? $pair[1] : $pair[0];
            // Each composition draws its own tabs and wall, so each needs its
            // own ids: aria-controls and aria-labelledby resolve to the first
            // element with the id, which would be a composition not on screen.
            $wall = $stem.'-'.$comp[0];
        @endphp
        <div class="ek-comp ek-comp--{{ $comp[0] }}" data-ek-comp="{{ $comp }}">
            @if ($mob)
                <div class="ek-stage ek-bw" data-ek-stage>
                    <div data-m="brand-head" class="ek-bw__head">
                        <h2>{{ $t['heading'] }}</h2>
                        <p>{{ $t['text'] }}</p>
                        <a href="{{ link_href($t['link']) }}" target="_blank" rel="noopener">{{ $t['link_label'] }}</a>
                    </div>

                    @include('frontend.sections.ekdanta.parts.brand-wall')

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
                <div class="ek-stage" data-ek-stage style="background: var(--tk-paper)">
                    <div class="ek-art">
                        {{-- The heading, the tabs, the wall, the pager and the
                             stats are one column from the heading's drawn top
                             to the foot of the artboard. They used to be drawn
                             at their own coordinates, but the heading's height
                             is not proportional — its type has a readable floor
                             — so on a short laptop it grew into the tabs. In
                             one flow it cannot, and the wall still takes
                             whatever the other four leave. --}}
                        <div class="ek-bw--d" style="position: absolute; left: {{ ek_u($B['left']) }}; top: {{ ek_u($B['top']) }}; width: {{ ek_u($B['frame'][0] - 2 * $B['left']) }}; height: {{ ek_u($B['frame'][1] - $B['top'] - $B['foot']) }}; --bw-tabs: {{ $B['tabs'] }}; --bw-gap-row: {{ $B['gap'] }}; --bw-cgap: {{ $B['cardGap'] }}">
                            <div class="ek-bw__head" data-m="brand-head" style="max-width: {{ ek_u($comp === 'tablet' ? 342 : 760) }}">
                                <h2 style="margin: 0; font-family: 'Poppins', sans-serif; font-weight: 800; font-size: {{ ek_u($v([64, 34])) }}; line-height: {{ $v([1, 1.02]) }}; letter-spacing: -0.045em">{{ $t['heading'] }}</h2>
                                <p style="margin: {{ ek_u($v([12, 8])) }} 0 0; font-size: max({{ ek_u($v([19, 15])) }}, 0.8125rem); line-height: {{ $v([1.5, 1.45]) }}; color: var(--tk-muted)">{{ $t['text'] }}</p>
                                @if ($comp === 'tablet')
                                    {{-- Styled with the phone's, in _brand-shelves.scss: the same line, and the same 44 px tap target around it. --}}
                                    <a href="{{ link_href($t['link']) }}" target="_blank" rel="noopener">{{ $t['link_label'] }}</a>
                                @endif
                            </div>
                            @if ($comp === 'desktop')
                                {{-- Drawn on the right content edge, level with
                                     the heading, which is the block's own right. --}}
                                <a class="ek-bw__link" href="{{ link_href($t['link']) }}" target="_blank" rel="noopener" data-m="brand-head" style="top: {{ ek_u(16) }}; font-size: max({{ ek_u(16) }}, 0.8125rem)">{{ $t['link_label'] }}</a>
                            @endif

                            @include('frontend.sections.ekdanta.parts.brand-wall')

                            <dl class="ek-bw__stats" data-m="brand-stats" style="padding-top: {{ ek_u($v([16, 10])) }}; border-top: {{ ek_u(1) }} solid #DCE3DA; {{ $comp === 'tablet' ? 'grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: repeat(2, auto); grid-auto-flow: column; gap: '.ek_u(6).' '.ek_u(12) : 'grid-template-columns: repeat(4, minmax(0, 1fr)); gap: '.ek_u(40) }}">
                                @foreach ($stats as $stat)
                                    <div style="display: flex; align-items: baseline; gap: {{ ek_u($v([12, 6])) }}">
                                        <dt style="order: 2; font-weight: 400; font-size: max({{ ek_u($v([15, 11])) }}, {{ $comp === 'tablet' ? '0.6875rem' : '0.8125rem' }}); line-height: {{ $v([1.3, 1.2]) }}; color: var(--tk-muted); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden">{{ $comp === 'tablet' && ($stat['mobile_label'] ?? '') !== '' ? $stat['mobile_label'] : $stat['label'] }}</dt>
                                        <dd @if (! empty($stat['count'])) data-m="brand-count" @endif style="order: 1; margin: 0; font-family: 'Poppins', sans-serif; font-weight: 800; font-size: max({{ ek_u($v([40, 20])) }}, {{ $comp === 'tablet' ? '1rem' : '0.8125rem' }}); line-height: 1; letter-spacing: -0.04em">{{ $stat['value'] }}</dd>
                                    </div>
                                @endforeach
                            </dl>
                        </div>
                    </div>
                </div>
            @endif
        </div>
    @endforeach
</div>
