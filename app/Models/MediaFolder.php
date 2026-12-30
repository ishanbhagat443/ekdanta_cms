<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MediaFolder extends Model
{
    protected $fillable = [
        'name',
        'parent_id',
    ];

    public function parent(): BelongsTo
    {
        return $this->belongsTo(self::class, 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(self::class, 'parent_id')->orderBy('name');
    }

    public function media(): HasMany
    {
        return $this->hasMany(Media::class, 'folder_id');
    }

    /**
     * A folder id as the browser sends it. FormData has no types, so a chosen
     * folder arrives as "7"; the library uses "", "root" and "all" for the top
     * level, and anything that is not a whole number means the top level too.
     */
    public static function idFrom(mixed $value): ?int
    {
        return filter_var($value, FILTER_VALIDATE_INT) ?: null;   // 0 is not an id
    }

    /** Breadcrumb trail: root … this folder. */
    public function trail(): array
    {
        $trail = [$this];
        $node = $this;

        while ($node->parent !== null) {
            $node = $node->parent;
            array_unshift($trail, $node);
        }

        return $trail;
    }
}
