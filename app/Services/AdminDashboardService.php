<?php

namespace App\Services;

use App\Enums\VideoRequestStatus;
use App\Models\User;
use App\Models\Video;
use App\Models\VideoAccess;
use App\Models\VideoRequest;

class AdminDashboardService
{
    public function __construct(
        private readonly ActivityLogService $activityLogService,
    ) {}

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

        $userIds = collect()
            ->merge($pendingRows->pluck('user_id'))
            ->merge($expiringRows->pluck('user_id'))
            ->filter()
            ->unique()
            ->values();

        $videoIds = collect()
            ->merge($pendingRows->pluck('video_id'))
            ->merge($expiringRows->pluck('video_id'))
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
            'customer' => User::summaryFor($users->get($req->user_id)),
            'video' => Video::summaryFor($videos->get($req->video_id)),
            'message' => $req->message,
            'created_at' => $req->created_at?->toIso8601String(),
        ])->values()->all();

        $expiringAccesses = $expiringRows->map(fn (VideoAccess $access): array => [
            'id' => $access->id,
            'customer' => User::summaryFor($users->get($access->user_id)),
            'video' => Video::summaryFor($videos->get($access->video_id)),
            'starts_at' => $access->starts_at?->toIso8601String(),
            'ends_at' => $access->ends_at?->toIso8601String(),
        ])->values()->all();

        $recentActivities = $this->activityLogService->latest(8);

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
}
