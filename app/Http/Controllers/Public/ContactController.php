<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Mail\ContactInquiryReceived;
use App\Models\ContactInquiry;
use App\Support\SiteContact;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class ContactController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        // Hidden field that real visitors never fill in; bots usually do. Pretend it worked, store nothing.
        if (filled($request->input('website'))) {
            return back()->with('contactSent', true);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:120',
            'email' => 'required|email|max:255',
            'subject' => 'required|string|max:255',
            'message' => 'required|string|max:5000',
        ]);

        $inquiry = ContactInquiry::create([
            ...$validated,
            'status' => 'new',
            'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 500),
        ]);

        Mail::to(SiteContact::email())->send(new ContactInquiryReceived($inquiry));

        return back()->with('contactSent', true);
    }
}
