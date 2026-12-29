<?php

namespace App\Http\Responses;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Laravel\Fortify\Contracts\SuccessfulPasswordResetLinkRequestResponse;

/**
 * Tells the person whether the reset link went to an Admin or a Member account.
 */
class PasswordResetLinkSentResponse implements SuccessfulPasswordResetLinkRequestResponse
{
    public function __construct(protected string $status = '') {}

    public static function messageFor(?User $user): string
    {
        $kind = $user && ($user->hasAnyRole(['super_admin', 'college_admin']) || $user->can('admin.access')) ? 'Admin' : 'Member';

        return "We have sent a password reset link to your {$kind} account email. Please check your inbox and spam folder.";
    }

    public function toResponse($request)
    {
        $user = User::where('email', mb_strtolower(trim((string) $request->input('email'))))->first();
        $message = self::messageFor($user);

        if ($request->wantsJson()) {
            return new JsonResponse(['message' => $message], 200);
        }

        return back()->with('status', $message);
    }
}
