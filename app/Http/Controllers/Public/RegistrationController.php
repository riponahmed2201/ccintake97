<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Member;
use App\Models\MemberPrivacySetting;
use App\Models\MemberProfile;
use App\Models\SystemSetting;
use App\Models\User;
use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class RegistrationController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('auth/register-alumni');
    }

    private const ALREADY_REGISTERED = 'Already registered. Please sign in.';

    /**
     * Lets the signup form say "Already registered" as soon as an email is entered.
     */
    public function checkEmail(Request $request): JsonResponse
    {
        $validated = $request->validate(['email' => 'required|email|max:255']);

        return response()->json(['registered' => $this->isRegistered($validated['email'])]);
    }

    public function store(Request $request): RedirectResponse
    {
        if (SystemSetting::get('registration_open', true) === false) {
            return back()->withErrors(['email' => 'Registration is currently closed.']);
        }

        // Registration collects only the essentials; professional details,
        // location and references are completed later from the member profile.
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => ['required', 'email', 'max:255', function (string $attribute, mixed $value, Closure $fail) {
                if ($this->isRegistered((string) $value)) {
                    $fail(self::ALREADY_REGISTERED);
                }
            }],
            'password' => ['required', 'string', Password::defaults(), 'confirmed'],
        ]);

        DB::transaction(function () use ($validated) {
            // 1. User
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'phone' => null,
                'password' => Hash::make($validated['password']),
                'account_status' => 'active',
                'is_demo' => false,
                'last_activity_at' => now(),
            ]);
            $user->syncRoles(['regular_member']);

            // 2. Member
            $member = Member::create([
                'user_id' => $user->id,
                'college_id' => null,
                'college_cadet_no' => null,
                'intake_year' => 1997,
                'membership_status' => 'pending',
                'verification_status' => 'unverified',
            ]);

            // 3. Member Profile
            MemberProfile::create([
                'member_id' => $member->id,
                'country_code' => 'BD',
                'profile_completion' => 10,
            ]);

            // 4. Default privacy settings
            $privacyKeys = ['photo', 'organization', 'designation', 'country', 'city', 'linkedin', 'date_of_birth'];
            foreach ($privacyKeys as $key) {
                MemberPrivacySetting::create([
                    'member_id' => $member->id,
                    'field_key' => $key,
                    'visibility' => in_array($key, ['date_of_birth', 'city']) ? 'connections' : 'verified_members',
                ]);
            }

        });

        // New members sign in themselves; the login page shows "status".
        return redirect()->route('login')->with('status', 'Your account is ready. Sign in to complete your profile and submit your membership application.');
    }

    /**
     * Soft-deleted accounts count too: their email is still taken in the database.
     */
    private function isRegistered(string $email): bool
    {
        return User::withTrashed()->whereRaw('lower(email) = ?', [Str::lower($email)])->exists();
    }
}
