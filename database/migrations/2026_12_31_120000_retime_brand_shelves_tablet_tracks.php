<?php

declare(strict_types=1);

use App\Models\Section;
use Illuminate\Database\Migrations\Migration;

/**
 * Round 19: Brand Shelves is pinned to one screen again and its pin is now
 * 844 design px long on a tablet, not 1557.
 *
 * The Motion tab had saved the old timings over the design default — the stats
 * row at 900 to 1100 and the stats counters at 950 to 1400 — and a saved patch
 * wins. Against the shorter pin those ranges never finish, so the stats would
 * never arrive. The stale timings come out and the design default takes over
 * again; the phone patch, which drives the flip wall, is left alone.
 *
 * (2026_12_31_090000 already took the stale pinned stage out of the same
 * patch. This is the other half of it, found when the pin came back.)
 */
return new class extends Migration
{
    public function up(): void
    {
        foreach (Section::where('type', 'ekdanta-brand-shelves')->get() as $section) {
            $style = (array) $section->style;
            if (! isset($style['motion']['tablet']['tracks'])) {
                continue;
            }

            unset($style['motion']['tablet']['tracks']);
            $section->forceFill(['style' => $style])->save();
        }
    }

    public function down(): void
    {
        // The old ranges belonged to a pin almost twice as long, so putting
        // them back would only break the section again.
    }
};
