<?php

namespace App\Support;

class Csv
{
    /**
     * Stops spreadsheet programs running a typed value as a formula.
     *
     * @param  list<mixed>  $row
     * @return list<mixed>
     */
    public static function safe(array $row): array
    {
        return array_map(
            fn ($value) => is_string($value) && preg_match('/^[=+\-@\t\r]/', $value) ? "'".$value : $value,
            $row,
        );
    }
}
