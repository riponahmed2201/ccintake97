<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/** Signs out suspended and archived accounts, however they signed in. */
class EnsureAccountActive
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! in_array($request->user()?->account_status, ['suspended', 'archived'], true)) {
            return $next($request);
        }

        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login')->with('status', 'This account has been suspended. Please contact the association.');
    }
}
