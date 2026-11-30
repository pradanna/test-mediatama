<?php

namespace App\Services;

use App\Enums\VideoRequestStatus;
use App\Models\User;
use App\Models\Video;
use App\Models\VideoAccess;
use App\Models\VideoRequest;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class AdminDashboardService
{
    /**
     * @return array{
     *     stats: array{customers: int, videos: int, pending_requests: int, active_accesses: int},
     *     pending_list: array<int, array<string, mixed>>,
     *     expiring_accesses: array<int, array<string, mixed>>,
     *     recent_activities: array<int, array<string, mixed>>,
     *     popular_videos: array<int, array<string, mixed>>
     * }
     */
    public function getDashboardData(): array
    {
        $now = now();

        $stats = [
            'customers' => User::customers()->count(),
            'videos' => Video::count(),
            'pending_requests' => VideoRequest::where('status', VideoRequestStatus::Pending)->count(),
            'active_accesses' => VideoAccess::active()->count(),
        ];

        $pendingRows = VideoRequest::query()
            ->where('status', VideoRequestStatus::Pending)
            ->orderBy('created_at')
            ->orderBy('id')
            ->limit(5)
            ->get(['id', 'user_id', 'video_id', 'message', 'created_at']);

        $expiringRows = VideoAccess::query()
            ->active()
            ->where('ends_at', '<=', $now->copy()->addHours(24))
            ->orderBy('ends_at')
            ->orderBy('id')
            ->limit(5)
            ->get(['id', 'user_id', 'video_id', 'starts_at', 'ends_at']);

        $activityRows = $this->fetchRecentActivityRows();

        $userIds = collect()
            ->merge($pendingRows->pluck('user_id'))
            ->merge($expiringRows->pluck('user_id'))
            ->merge($activityRows->pluck('user_id'))
            ->filter()
            ->unique()
            ->values();

        $videoIds = collect()
            ->merge($pendingRows->pluck('video_id'))
            ->merge($expiringRows->pluck('video_id'))
            ->merge($activityRows->pluck('video_id'))
            ->filter()
            ->unique()
            ->values();

        $users = $userIds->isEmpty()
            ? collect()
            : User::withTrashed()
                ->whereIn('id', $userIds)
                ->get(['id', 'name', 'deleted_at'])
                ->keyBy('id');

        $videos = $videoIds->isEmpty()
            ? collect()
            : Video::withTrashed()
                ->whereIn('id', $videoIds)
                ->get(['id', 'title', 'deleted_at'])
                ->keyBy('id');

        $pendingList = $pendingRows->map(fn (VideoRequest $req): array => [
            'id' => $req->id,
            'customer' => $this->formatCustomer($users->get($req->user_id)),
            'video' => $this->formatVideo($videos->get($req->video_id)),
            'message' => $req->message,
            'created_at' => $req->created_at?->toIso8601String(),
        ])->values()->all();

        $expiringAccesses = $expiringRows->map(fn (VideoAccess $access): array => [
            'id' => $access->id,
            'customer' => $this->formatCustomer($users->get($access->user_id)),
            'video' => $this->formatVideo($videos->get($access->video_id)),
            'starts_at' => $access->starts_at?->toIso8601String(),
            'ends_at' => $access->ends_at?->toIso8601String(),
        ])->values()->all();

        $recentActivities = $activityRows->map(fn (object $row): array => [
            'type' => $row->type,
            'at' => Carbon::parse($row->at, config('app.timezone'))->toIso8601String(),
            'customer' => $this->formatCustomer($users->get($row->user_id)),
            'video' => $this->formatVideo($videos->get($row->video_id)),
        ])->values()->all();

        $popularVideos = Video::query()
            ->select(['id', 'title', 'thumbnail_path', 'updated_at'])
            ->withCount([
                'requests',
                'accesses as active_accesses_count' => fn ($q) => $q->active(),
            ])
            ->whereHas('requests')
            ->orderByDesc('requests_count')
            ->orderBy('title')
            ->limit(5)
            ->get()
            ->map(fn (Video $video): array => [
                'id' => $video->id,
                'title' => $video->title,
                'thumbnail_url' => $video->thumbnailUrl(),
                'requests_count' => (int) $video->requests_count,
                'active_accesses_count' => (int) $video->active_accesses_count,
            ])
            ->values()
            ->all();

        return [
            'stats' => $stats,
            'pending_list' => $pendingList,
            'expiring_accesses' => $expiringAccesses,
            'recent_activities' => $recentActivities,
            'popular_videos' => $popularVideos,
        ];
    }

    /**
     * @return Collection<int, object>
     */
    private function fetchRecentActivityRows(): Collection
    {
        $requestCreated = DB::table('video_requests')
            ->selectRaw("'request_created' as type, created_at as at, user_id, video_id")
            ->orderByDesc('created_at')
            ->limit(8);

        $requestApproved = DB::table('video_requests')
            ->selectRaw("'request_approved' as type, reviewed_at as at, user_id, video_id")
            ->where('status', VideoRequestStatus::Approved->value)
            ->whereNotNull('reviewed_at')
            ->orderByDesc('reviewed_at')
            ->limit(8);

        $requestRejected = DB::table('video_requests')
            ->selectRaw("'request_rejected' as type, reviewed_at as at, user_id, video_id")
            ->where('status', VideoRequestStatus::Rejected->value)
            ->whereNotNull('reviewed_at')
            ->orderByDesc('reviewed_at')
            ->limit(8);

        $accessGranted = DB::table('video_accesses')
            ->selectRaw("'access_granted' as type, created_at as at, user_id, video_id")
            ->whereNull('video_request_id')
            ->orderByDesc('created_at')
            ->limit(8);

        $accessRevoked = DB::table('video_accesses')
            ->selectRaw("'access_revoked' as type, revoked_at as at, user_id, video_id")
            ->whereNotNull('revoked_at')
            ->orderByDesc('revoked_at')
            ->limit(8);

        $union = DB::query()->fromSub($requestCreated, 'rc')
            ->unionAll(DB::query()->fromSub($requestApproved, 'ra'))
            ->unionAll(DB::query()->fromSub($requestRejected, 'rr'))
            ->unionAll(DB::query()->fromSub($accessGranted, 'ag'))
            ->unionAll(DB::query()->fromSub($accessRevoked, 'ar'));

        return DB::query()
            ->fromSub($union, 'activities')
            ->orderByDesc('at')
            ->limit(8)
            ->get();
    }

    /**
     * @return array{id: ?int, name: ?string, deleted: bool}
     */
    private function formatCustomer(?User $customer): array
    {
        return [
            'id' => $customer?->id,
            'name' => $customer?->name,
            'deleted' => (bool) $customer?->trashed(),
        ];
    }

    /**
     * @return array{id: ?int, title: ?string, deleted: bool}
     */
    private function formatVideo(?Video $video): array
    {
        return [
            'id' => $video?->id,
            'title' => $video?->title,
            'deleted' => (bool) $video?->trashed(),
        ];
    }
}
