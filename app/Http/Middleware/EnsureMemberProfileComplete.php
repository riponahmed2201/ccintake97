<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Keeps new members on their profile until the details the Secretariat needs are filled in.
 */
class EnsureMemberProfileComplete
{
    /**
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user()->missingProfileDetails() === []) {
            return $next($request);
        }

        abort_if($request->expectsJson(), 403, 'Complete your profile first.');

        return redirect()->route('member.profile.edit')
            ->with('warning', 'Complete your profile first to open this page.');
    }
}
