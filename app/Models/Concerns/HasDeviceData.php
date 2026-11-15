<?php

declare(strict_types=1);

namespace App\Models\Concerns;

/**
 * Per-device content (data_desktop / data_tablet / data_mobile), shared by
 * Section and GlobalBlock: desktop holds every value, the other two only
 * what differs. An empty tablet value falls back to the phone's, then the
 * desktop's; an empty phone value to the desktop's. A repeater's rows
 * overlay the inherited rows field by field, so a phone can change one
 * step's text and keep the rest.
 */
trait HasDeviceData
{
    public function dataFor(string $device): array
    {
        $data = (array) ($this->data_desktop ?? []);

        if ($device === 'desktop') {
            return $data;
        }

        foreach ($device === 'tablet' ? ['mobile', 'tablet'] : [$device] as $d) {
            foreach (self::filled((array) ($this->{'data_'.$d} ?? [])) as $key => $value) {
                if (self::isRows($value) && is_array($data[$key] ?? null)) {
                    foreach ($value as $i => $row) {
                        $data[$key][$i] = array_replace((array) ($data[$key][$i] ?? []), $row);
                    }
                } else {
                    $data[$key] = $value;
                }
            }
        }

        return $data;
    }

    /**
     * A device tab's own values (desktop: all of them) and the values its
     * empty fields use instead.
     *
     * @return array{0: array<string, mixed>, 1: array<string, mixed>}
     */
    public function ownAndInherited(string $device): array
    {
        return [(array) ($this->{'data_'.$device} ?? []), $device === 'desktop' ? [] : $this->dataFor($device === 'tablet' ? 'mobile' : 'desktop')];
    }

    /**
     * What a device tab really sets: empty fields left out; a repeater keeps
     * its rows in place (so row 2 stays row 2) with only their filled fields,
     * and is left out when nothing in it is filled.
     */
    public static function filled(array $values): array
    {
        $out = [];
        foreach ($values as $key => $value) {
            if (self::isRows($value)) {
                $rows = array_map(fn (array $row) => array_filter($row, fn ($v) => $v !== null && $v !== ''), $value);
                if (array_filter($rows) !== []) {
                    $out[$key] = $rows;
                }
            } elseif ($value !== null && $value !== '' && $value !== []) {
                $out[$key] = $value;
            }
        }

        return $out;
    }

    /** A repeater's value: a non-empty list of rows (arrays). */
    private static function isRows(mixed $value): bool
    {
        return is_array($value) && $value !== [] && array_is_list($value) && count(array_filter($value, 'is_array')) === count($value);
    }
}
