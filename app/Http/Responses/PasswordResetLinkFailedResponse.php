<?php

namespace App\Http\Responses;

use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;
use Laravel\Fortify\Contracts\FailedPasswordResetLinkRequestResponse;

/**
 * Says plainly when no Member or Admin account uses the email, instead of Laravel's generic wording.
 */
class PasswordResetLinkFailedResponse implements FailedPasswordResetLinkRequestResponse
{
    public const NOT_FOUND = 'No Member or Admin account was found with this email address.';

    public function __construct(protected string $status = '') {}

    public function toResponse($request)
    {
        $message = $this->status === Password::RESET_THROTTLED
            ? trans('passwords.throttled')
            : self::NOT_FOUND;

        if ($request->wantsJson()) {
            throw ValidationException::withMessages(['email' => [$message]]);
        }

        return back()->withInput($request->only('email'))->withErrors(['email' => $message]);
    }
}
