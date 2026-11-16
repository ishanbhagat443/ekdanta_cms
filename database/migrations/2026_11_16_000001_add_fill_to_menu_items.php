<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Menus → an item's "Fill with": sub-items built from the content (service pages, blog topics). */
return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('menu_items', 'fill')) {
            Schema::table('menu_items', function (Blueprint $table): void {
                $table->string('fill', 30)->nullable()->after('is_mega');
            });
        }
    }

    public function down(): void
    {
        Schema::table('menu_items', fn (Blueprint $table) => $table->dropColumn('fill'));
    }
};
