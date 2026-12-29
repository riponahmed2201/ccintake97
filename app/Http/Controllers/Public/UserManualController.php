<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Support\UserManual;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class UserManualController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('user-manual', [
            'sections' => UserManual::sectionsFor($request->user()),
        ]);
    }

    /** A screenshot is only served to someone who can read the chapter it belongs to. */
    public function shot(Request $request, string $file): BinaryFileResponse
    {
        $allowed = collect(UserManual::sectionsFor($request->user()))
            ->flatMap(fn (array $section): array => $section['blocks'])
            ->contains(fn (array $block): bool => ($block['shot']['file'] ?? null) === $file);
        $path = resource_path('manual/shots/'.$file);

        abort_unless($allowed && is_file($path), 404);

        return response()->file($path, ['Cache-Control' => 'private, max-age=3600']);
    }
}
