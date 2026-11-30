<?php

namespace App\Http\Controllers\Admin;

use App\Enums\VideoRequestStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\GrantAccessRequest;
use App\Models\User;
use App\Models\Video;
use App\Models\VideoAccess;
use App\Models\VideoRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class VideoAccessController extends Controller
{
    public function index(Request $request): Response
    {
        $filteredCustomer = null;
        $customerId = $request->integer('customer');

        if ($customerId > 0) {
            $customer = User::withTrashed()->customers()->find($customerId);

            if ($customer !== null) {
                $filteredCustomer = [
                    'id' => $customer->id,
                    'name' => $customer->name,
                    'deleted' => (bool) $customer->trashed(),
                ];
            }
        }

        $query = VideoAccess::query()
            ->with(['user', 'video'])
            ->latest('id');

        if ($filteredCustomer !== null) {
            $query->where('user_id', $filteredCustomer['id']);
        }

        $accesses = $query
            ->paginate(10)
            ->withQueryString()
            ->through(fn (VideoAccess $access): array => [
                'id' => $access->id,
                'customer' => [
                    'id' => $access->user?->id,
                    'name' => $access->user?->name,
                    'deleted' => (bool) $access->user?->trashed(),
                ],
                'video' => [
                    'id' => $access->video?->id,
                    'title' => $access->video?->title,
                    'deleted' => (bool) $access->video?->trashed(),
                ],
                'starts_at' => $access->starts_at?->toIso8601String(),
                'ends_at' => $access->ends_at?->toIso8601String(),
                'revoked_at' => $access->revoked_at?->toIso8601String(),
                'status' => $access->status(),
            ]);

        $customers = User::customers()
            ->orderBy('name')
            ->get(['id', 'name']);

        $videos = Video::query()
            ->orderBy('title')
            ->get(['id', 'title']);

        return Inertia::render('Admin/Accesses/Index', [
            'accesses' => $accesses,
            'customers' => $customers,
            'videos' => $videos,
            'filters' => [
                'customer' => $filteredCustomer['id'] ?? null,
            ],
            'filtered_customer' => $filteredCustomer,
        ]);
    }

    public function store(GrantAccessRequest $request): RedirectResponse
    {
        $userId = (int) $request->validated('user_id');
        $videoId = (int) $request->validated('video_id');
        $timezone = config('app.timezone');
        $startsAt = Carbon::parse($request->validated('starts_at'), $timezone);
        $endsAt = Carbon::parse($request->validated('ends_at'), $timezone);
        $adminId = $request->user()->id;

        $granted = DB::transaction(function () use ($userId, $videoId, $startsAt, $endsAt, $adminId): bool {
            User::query()->whereKey($userId)->lockForUpdate()->first();

            $hasOpenAccess = VideoAccess::query()
                ->where('user_id', $userId)
                ->where('video_id', $videoId)
                ->whereNull('revoked_at')
                ->where('ends_at', '>', now())
                ->exists();

            if ($hasOpenAccess) {
                return false;
            }

            $pendingRequest = VideoRequest::query()
                ->where('user_id', $userId)
                ->where('video_id', $videoId)
                ->where('status', VideoRequestStatus::Pending)
                ->latest('id')
                ->first();

            if ($pendingRequest !== null) {
                $pendingRequest->update([
                    'status' => VideoRequestStatus::Approved,
                    'reviewed_by' => $adminId,
                    'reviewed_at' => now(),
                ]);
            }

            VideoAccess::create([
                'user_id' => $userId,
                'video_id' => $videoId,
                'video_request_id' => $pendingRequest?->id,
                'starts_at' => $startsAt,
                'ends_at' => $endsAt,
                'granted_by' => $adminId,
            ]);

            return true;
        });

        if (! $granted) {
            return back()->with('error', 'Customer sudah memiliki akses aktif atau terjadwal untuk video ini.');
        }

        return back()->with('success', 'Akses video berhasil diberikan.');
    }

    public function revoke(VideoAccess $access): RedirectResponse
    {
        if ($access->revoked_at !== null || $access->ends_at->lte(now())) {
            return back()->with('error', 'Akses sudah dicabut atau kedaluwarsa.');
        }

        $access->update(['revoked_at' => now()]);

        return back()->with('success', 'Akses video berhasil dicabut.');
    }
}
