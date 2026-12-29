<?php

namespace App\Http\Controllers\Member;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    public function index(Request $request): Response
    {
        $notifications = DB::table('notifications')
            ->where('notifiable_id', $request->user()->id)
            ->latest('created_at')
            ->paginate(15)
            // Raw rows carry no timezone; send one so the browser shows the viewer's local time.
            ->through(function (\stdClass $row): \stdClass {
                $row->created_at = Carbon::parse($row->created_at)->toIso8601String();

                return $row;
            });

        // The same list serves both panels, each in its own layout.
        return Inertia::render($request->is('admin/*') ? 'admin/notifications/index' : 'member/notifications/index', [
            'notifications' => $notifications,
        ]);
    }

    /** Marks one as read and goes to what it is about. */
    public function open(Request $request, string $id): RedirectResponse
    {
        $mine = DB::table('notifications')->where('id', $id)->where('notifiable_id', $request->user()->id);
        $notification = $mine->first();
        abort_if($notification === null, 404);
        $mine->update(['read_at' => $notification->read_at ?? now()]);

        $url = json_decode($notification->data, true)['url'] ?? null;

        // Only paths on this site.
        return is_string($url) && preg_match('#^/[^/\\\\]#', $url) ? redirect($url) : back();
    }

    public function markAsRead(Request $request, string $id): RedirectResponse
    {
        DB::table('notifications')
            ->where('id', $id)
            ->where('notifiable_id', $request->user()->id)
            ->update(['read_at' => now()]);

        return back()->with('success', 'Marked as read.');
    }

    public function markAllAsRead(Request $request): RedirectResponse
    {
        DB::table('notifications')
            ->where('notifiable_id', $request->user()->id)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        return back()->with('success', 'All notifications marked as read.');
    }
}
