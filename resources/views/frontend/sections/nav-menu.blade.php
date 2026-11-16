@php
    $data = $section->dataFor('desktop');
    $classes = $section->visibilityClasses();
    $align = $data['alignment'] ?? 'center';
    $alignClass = ['start' => 'me-auto', 'center' => 'mx-auto', 'end' => 'ms-auto'][$align] ?? 'mx-auto';
@endphp

{{-- The inline list only. partials/header decides where and on which
     devices it shows (Header Builder → Navigation style). --}}
@if ($menu)
        <ul class="navbar-nav {{ $alignClass }} gsm-nav {{ $classes }}">
            @foreach ($menu->rootItems as $item)
                @continue(! $item->isVisibleToCurrentUser())
                @php $itemClasses = trim('nav-item '.$item->deviceVisibilityClasses()); @endphp

                @php $subs = $item->is_mega ? $item->children : $item->subItems()->filter(fn ($c) => $c->isVisibleToCurrentUser()); @endphp
                @if ($subs->isEmpty())
                    <li class="{{ $itemClasses }}">
                        @include('frontend.partials.menu-item-link', ['item' => $item, 'linkClass' => 'nav-link'])
                    </li>
                @elseif ($item->is_mega)
                    {{-- Mega menu: children = columns (links/image/featured/html/cta) --}}
                    <li class="{{ $itemClasses }} dropdown gsm-mega position-static">
                        <a class="nav-link dropdown-toggle" href="{{ $item->resolvedUrl() }}"
                           data-bs-toggle="dropdown" role="button">
                            @if ($item->icon)<i class="{{ $item->icon }} me-1"></i>@endif{{ $item->displayLabel() }}
                            @if ($item->badge_text)<span class="{{ $item->badgeClass() }} ms-1">{{ $item->badge_text }}</span>@endif
                        </a>
                        <div class="dropdown-menu w-100 mt-0 border-0 shadow p-4">
                            <div class="container">
                                <div class="row row-cols-{{ min($item->mega_columns ?: 4, $item->children->count()) ?: 1 }}">
                                    @foreach ($item->children as $column)
                                        @include('frontend.partials.mega-menu-column', ['column' => $column])
                                    @endforeach
                                </div>
                            </div>
                        </div>
                    </li>
                @else
                    {{-- Dropdown: the item still goes to its page; hover (mouse) or its caret
                         button opens the list (app.js). Esc, leaving or a tap outside closes it. --}}
                    <li class="{{ $itemClasses }} gsm-dd" data-gsm-dd>
                        @include('frontend.partials.menu-item-link', ['item' => $item, 'linkClass' => 'nav-link'])
                        <button type="button" class="gsm-dd__caret" aria-expanded="false" aria-controls="gsm-dd-{{ $section->id }}-{{ $item->id }}" aria-label="{{ $item->displayLabel() }}: more pages">
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"></path></svg>
                        </button>
                        <ul class="gsm-dd__panel" id="gsm-dd-{{ $section->id }}-{{ $item->id }}">
                            @foreach ($subs as $child)
                                <li>@include('frontend.partials.menu-item-link', ['item' => $child, 'linkClass' => 'gsm-dd__link', 'exact' => true])</li>
                                @foreach ($child->children as $grandchild)
                                    @continue(! $grandchild->isVisibleToCurrentUser())
                                    <li>@include('frontend.partials.menu-item-link', ['item' => $grandchild, 'linkClass' => 'gsm-dd__link gsm-dd__link--sub', 'exact' => true])</li>
                                @endforeach
                            @endforeach
                        </ul>
                    </li>
                @endif
            @endforeach
        </ul>
@endif
