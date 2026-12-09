<?php

namespace App\Support;

/**
 * URLs for files served from /public (including the public storage symlink).
 *
 * Laravel's asset() builds an absolute URL from the incoming request host. Behind a
 * reverse proxy that host is often the internal one (http://127.0.0.1:8000), so images
 * load locally but break for real visitors. Returning the path only (/storage/...)
 * always resolves against whatever domain and scheme the visitor is on.
 */
class PublicUrl
{
    public static function asset(string $path): string
    {
        if (preg_match('#^(https?:)?//#i', $path) || str_starts_with($path, 'data:')) {
            return $path;
        }

        $resolved = parse_url(asset(ltrim($path, '/')), PHP_URL_PATH);

        return is_string($resolved) && $resolved !== '' ? $resolved : '/'.ltrim($path, '/');
    }

    public static function storage(?string $path): ?string
    {
        return $path ? self::asset('storage/'.ltrim($path, '/')) : null;
    }
}
