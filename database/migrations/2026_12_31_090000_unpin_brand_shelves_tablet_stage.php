<?php

declare(strict_types=1);

use App\Models\Section;
use Illuminate\Database\Migrations\Migration;

/**
 * Round 18: Brand Shelves is no longer pinned on tablets, because its shelves
 * can be taller than one screen and a pinned stage only ever shows one screen
 * of itself.
 *
 * The design default in resources/motion/ekdanta/brand-shelves.json says so,
 * but the Motion tab saved a patch over it when the section was last edited
 * ("pin" is a switch the form always posts), and a patch wins. So the stale
 * stage has to come out of the saved patch too. Nothing else in the patch is
 * touched: its track ranges still drive the head and the stats.
 */
return new class extends Migration
{
    public function up(): void
    {
        foreach (Section::where('type', 'ekdanta-brand-shelves')->get() as $section) {
            $style = (array) $section->style;
            if (! isset($style['motion']['tablet']['stage']) && ! isset($style['motion']['desktop']['stage'])) {
                continue;
            }

            unset($style['motion']['tablet']['stage'], $style['motion']['desktop']['stage']);
            $section->forceFill(['style' => $style])->save();
        }
    }

    public function down(): void
    {
        // The pinned stage cannot come back without the one-screen layout it
        // belonged to, so there is nothing to restore.
    }
};
