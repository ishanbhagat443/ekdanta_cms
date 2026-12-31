{{--
    Brand Shelves: the industry tabs, the wall of logo cards, and the pager
    under it. The same markup on a phone, a tablet and a desktop — only the
    grid and the sizes differ, and those are in _brand-shelves.scss. One wall
    means one engine: sections/ekdanta/flip-wall.js runs all three.

    $shelves  industries that have clients, each ['name', 'items']
    $wall     an id stem unique to this section
    $perPage  cards the FIRST page shows with no JavaScript. The real number
              is the grid's own columns x rows, which only the browser knows,
              so the script works it out and re-pages on resize.

    Nothing is drawn without a client: an empty tablist and an empty tabpanel
    are not valid ARIA, and the pager below read $shelves[0].
--}}
@if (count($shelves))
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

{{-- Every brand is here, so the wall reads and the logos load with no
     JavaScript; the script hides all but the open page. Cards past the first
     page carry `hidden`, which _brand-shelves.scss undoes when there is no JS. --}}
<div class="ek-bw__wall" id="{{ $wall }}-wall" role="tabpanel" data-m="wall"
    aria-labelledby="{{ $wall }}-tab-0">
    @foreach ($shelves as $s => $shelf)
        @foreach ($shelf['items'] as $j => $client)
            <div class="ek-bw__card" data-industry="{{ $s }}" @if ($s > 0 || $j >= $perPage) hidden @endif>
                <img loading="lazy" decoding="async" style="{{ logo_box($client->get('logo')) }}"
                    src="{{ logo_src($client->get('logo')) }}" alt="{{ $client->title }}">
            </div>
        @endforeach
    @endforeach
</div>

<div class="ek-bw__pager">
    <div class="ek-bw__dots" data-m="wall-dots"></div>
    <span class="ek-bw__page" data-m="wall-page">1 / {{ max(1, (int) ceil($shelves[0]['items']->count() / $perPage)) }}</span>
</div>
@endif
