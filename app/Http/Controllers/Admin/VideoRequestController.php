<?php

namespace App\Http\Controllers\Admin;

use App\Enums\VideoRequestStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ApproveRequest;
use App\Http\Requests\Admin\RejectRequest;
use App\Models\VideoAccess;
use App\Models\VideoRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class VideoRequestController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->query('status', 'pending');

        if (! in_array($status, ['pending', 'approved', 'rejected', 'all'], true)) {
            $status = 'pending';
        }

        $query = VideoRequest::query()
            ->with(['user', 'video'])
            ->latest('id');

        if ($status !== 'all') {
            $query->where('status', $status);
        }

        $requests = $query->paginate(10)
            ->withQueryString()
            ->through(fn (VideoRequest $videoRequest): array => [
                'id' => $videoRequest->id,
                'customer' => [
                    'id' => $videoRequest->user?->id,
                    'name' => $videoRequest->user?->name,
                    'deleted' => (bool) $videoRequest->user?->trashed(),
                ],
                'video' => [
                    'id' => $videoRequest->video?->id,
                    'title' => $videoRequest->video?->title,
                    'deleted' => (bool) $videoRequest->video?->trashed(),
                ],
                'status' => $videoRequest->status->value,
                'message' => $videoRequest->message,
                'admin_note' => $videoRequest->admin_note,
                'created_at' => $videoRequest->created_at?->toIso8601String(),
                'reviewed_at' => $videoRequest->reviewed_at?->toIso8601String(),
            ]);

        return Inertia::render('Admin/Requests/Index', [
            'requests' => $requests,
            'filters' => [
                'status' => $status,
            ],
        ]);
    }

    public function approve(ApproveRequest $request, VideoRequest $videoRequest): RedirectResponse
    {
        if ($videoRequest->status !== VideoRequestStatus::Pending) {
            return back()->with('error', 'Permintaan ini sudah diproses.');
        }

        if (! $videoRequest->user || $videoRequest->user->trashed() || ! $videoRequest->video || $videoRequest->video->trashed()) {
            return back()->with('error', 'Customer atau video sudah dihapus.');
        }

        $timezone = config('app.timezone');
        $startsAt = Carbon::parse($request->validated('starts_at'), $timezone);
        $endsAt = Carbon::parse($request->validated('ends_at'), $timezone);
        $adminNote = $request->validated('admin_note');
        $adminId = $request->user()->id;

        $processed = DB::transaction(function () use ($videoRequest, $startsAt, $endsAt, $adminNote, $adminId): bool {
            $locked = VideoRequest::query()->whereKey($videoRequest->id)->lockForUpdate()->first();

            if (! $locked || $locked->status !== VideoRequestStatus::Pending) {
                return false;
            }

            $locked->update([
                'status' => VideoRequestStatus::Approved,
                'reviewed_by' => $adminId,
                'reviewed_at' => now(),
                'admin_note' => $adminNote,
            ]);

            VideoAccess::create([
                'user_id' => $locked->user_id,
                'video_id' => $locked->video_id,
                'video_request_id' => $locked->id,
                'starts_at' => $startsAt,
                'ends_at' => $endsAt,
                'granted_by' => $adminId,
            ]);

            return true;
        });

        if (! $processed) {
            return back()->with('error', 'Permintaan ini sudah diproses.');
        }

        return back()->with('success', 'Permintaan disetujui.');
    }

    public function reject(RejectRequest $request, VideoRequest $videoRequest): RedirectResponse
    {
        if ($videoRequest->status !== VideoRequestStatus::Pending) {
            return back()->with('error', 'Permintaan ini sudah diproses.');
        }

        $videoRequest->update([
            'status' => VideoRequestStatus::Rejected,
            'reviewed_by' => $request->user()->id,
            'reviewed_at' => now(),
            'admin_note' => $request->validated('admin_note'),
        ]);

        return back()->with('success', 'Permintaan ditolak.');
    }
}
