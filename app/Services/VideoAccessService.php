<?php

namespace App\Services;

use App\Enums\VideoRequestStatus;
use App\Models\User;
use App\Models\Video;
use App\Models\VideoAccess;
use App\Models\VideoRequest;
use Illuminate\Support\Collection;

class VideoAccessService
{
    /**
     * Hitung status akses satu customer untuk satu video.
     *
     * @return array{status: string, starts_at: ?\Illuminate\Support\Carbon, ends_at: ?\Illuminate\Support\Carbon}
     */
    public function statusFor(User $user, Video $video): array
    {
        $statuses = $this->statusesFor($user, new Collection([$video]));

        return $statuses[$video->id];
    }

    /**
     * Hitung status akses satu customer untuk banyak video tanpa N+1 (maksimal 2 query).
     *
     * @param  Collection<int, Video>  $videos
     * @return array<int, array{status: string, starts_at: ?\Illuminate\Support\Carbon, ends_at: ?\Illuminate\Support\Carbon}>
     */
    public function statusesFor(User $user, Collection $videos): array
    {
        if ($videos->isEmpty()) {
            return [];
        }

        $videoIds = $videos->pluck('id')->all();

        $accessesByVideo = VideoAccess::query()
            ->where('user_id', $user->id)
            ->whereIn('video_id', $videoIds)
            ->orderByDesc('id')
            ->get()
            ->groupBy('video_id');

        $requestsByVideo = VideoRequest::query()
            ->where('user_id', $user->id)
            ->whereIn('video_id', $videoIds)
            ->orderByDesc('id')
            ->get()
            ->groupBy('video_id');

        $result = [];

        foreach ($videos as $video) {
            $result[$video->id] = $this->resolveStatus(
                $accessesByVideo->get($video->id, collect()),
                $requestsByVideo->get($video->id, collect()),
            );
        }

        return $result;
    }

    public function canWatch(User $user, Video $video): bool
    {
        if ($user->isAdmin()) {
            return true;
        }

        return $this->statusFor($user, $video)['status'] === 'active';
    }

    public function canRequest(User $user, Video $video): bool
    {
        return in_array($this->statusFor($user, $video)['status'], ['none', 'rejected', 'expired'], true);
    }

    /**
     * Cabut akses scheduled/active dan tolak request pending saat customer atau video dihapus.
     * Harus dipanggil di dalam DB::transaction().
     */
    public function closeOpenAccessFor(User|Video $subject, string $note): void
    {
        $now = now();

        $accessQuery = $subject instanceof User
            ? $subject->videoAccesses()
            : $subject->accesses();

        $accessQuery
            ->whereNull('revoked_at')
            ->where('ends_at', '>', $now)
            ->update(['revoked_at' => $now]);

        $requestQuery = $subject instanceof User
            ? $subject->videoRequests()
            : $subject->requests();

        $requestQuery
            ->where('status', VideoRequestStatus::Pending->value)
            ->update([
                'status' => VideoRequestStatus::Rejected->value,
                'admin_note' => $note,
                'reviewed_at' => $now,
                'reviewed_by' => auth()->id(),
            ]);
    }

    /**
     * @param  Collection<int, VideoAccess>  $accesses
     * @param  Collection<int, VideoRequest>  $requests
     * @return array{status: string, starts_at: ?\Illuminate\Support\Carbon, ends_at: ?\Illuminate\Support\Carbon}
     */
    private function resolveStatus(Collection $accesses, Collection $requests): array
    {
        $now = now();

        $activeAccess = $accesses->first(function (VideoAccess $access) use ($now): bool {
            return $access->revoked_at === null
                && $access->starts_at->lte($now)
                && $now->lt($access->ends_at);
        });

        if ($activeAccess !== null) {
            return [
                'status' => 'active',
                'starts_at' => $activeAccess->starts_at,
                'ends_at' => $activeAccess->ends_at,
            ];
        }

        $scheduledAccess = $accesses
            ->filter(fn (VideoAccess $access): bool => $access->revoked_at === null && $now->lt($access->starts_at))
            ->sortBy('starts_at')
            ->first();

        if ($scheduledAccess !== null) {
            return [
                'status' => 'scheduled',
                'starts_at' => $scheduledAccess->starts_at,
                'ends_at' => $scheduledAccess->ends_at,
            ];
        }

        $hasPending = $requests->contains(
            fn (VideoRequest $request): bool => $request->status === VideoRequestStatus::Pending
        );

        if ($hasPending) {
            return [
                'status' => 'pending',
                'starts_at' => null,
                'ends_at' => null,
            ];
        }

        $latestAccess = $accesses->first();
        $latestRequest = $requests->first();
        $latestRejected = $latestRequest && $latestRequest->status === VideoRequestStatus::Rejected
            ? $latestRequest
            : null;

        if ($latestAccess !== null && $latestRejected !== null) {
            $accessTime = $latestAccess->revoked_at ?? $latestAccess->created_at;
            $requestTime = $latestRejected->reviewed_at ?? $latestRejected->created_at;

            if ($requestTime->gt($accessTime)) {
                return [
                    'status' => 'rejected',
                    'starts_at' => null,
                    'ends_at' => null,
                ];
            }

            return [
                'status' => 'expired',
                'starts_at' => $latestAccess->starts_at,
                'ends_at' => $latestAccess->ends_at,
            ];
        }

        if ($latestAccess !== null) {
            return [
                'status' => 'expired',
                'starts_at' => $latestAccess->starts_at,
                'ends_at' => $latestAccess->ends_at,
            ];
        }

        if ($latestRejected !== null) {
            return [
                'status' => 'rejected',
                'starts_at' => null,
                'ends_at' => null,
            ];
        }

        return [
            'status' => 'none',
            'starts_at' => null,
            'ends_at' => null,
        ];
    }
}
