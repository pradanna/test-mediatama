<?php

namespace App\Services;

use App\Enums\VideoRequestStatus;
use App\Models\User;
use App\Models\Video;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class ActivityLogService
{
    public const TYPES = [
        'request_created' => 'Permintaan Dibuat',
        'request_approved' => 'Permintaan Disetujui',
        'request_rejected' => 'Permintaan Ditolak',
        'access_granted' => 'Akses Diberikan',
        'access_revoked' => 'Akses Dibatalkan',
        'access_expired' => 'Akses Kedaluwarsa',
        'access_updated' => 'Periode Akses Diubah',
    ];

    /**
     * @return array<int, array{value: string, label: string}>
     */
    public static function typeOptions(): array
    {
        return collect(self::TYPES)
            ->map(fn (string $label, string $value): array => [
                'value' => $value,
                'label' => $label,
            ])
            ->values()
            ->all();
    }

    /**
     * @param  array{customer?: ?int, video?: ?int, type?: ?string, from?: ?string, to?: ?string}  $filters
     */
    public function query(array $filters = [], ?User $forCustomer = null): Builder
    {
        $now = now();
        $timezone = config('app.timezone');

        $requestCreated = DB::table('video_requests')
            ->selectRaw("'request_created' as type, created_at as at, id as source_id, user_id, video_id, user_id as actor_id, message as note, NULL as starts_at, NULL as ends_at, NULL as previous_starts_at, NULL as previous_ends_at");

        $requestApproved = DB::table('video_requests')
            ->leftJoin('video_accesses as va', 'va.video_request_id', '=', 'video_requests.id')
            ->selectRaw("'request_approved' as type, video_requests.reviewed_at as at, video_requests.id as source_id, video_requests.user_id, video_requests.video_id, video_requests.reviewed_by as actor_id, video_requests.admin_note as note, va.starts_at, va.ends_at, NULL as previous_starts_at, NULL as previous_ends_at")
            ->where('video_requests.status', VideoRequestStatus::Approved->value)
            ->whereNotNull('video_requests.reviewed_at');

        $requestRejected = DB::table('video_requests')
            ->selectRaw("'request_rejected' as type, reviewed_at as at, id as source_id, user_id, video_id, reviewed_by as actor_id, admin_note as note, NULL as starts_at, NULL as ends_at, NULL as previous_starts_at, NULL as previous_ends_at")
            ->where('status', VideoRequestStatus::Rejected->value)
            ->whereNotNull('reviewed_at');

        $accessGranted = DB::table('video_accesses')
            ->selectRaw("'access_granted' as type, created_at as at, id as source_id, user_id, video_id, granted_by as actor_id, NULL as note, starts_at, ends_at, NULL as previous_starts_at, NULL as previous_ends_at")
            ->whereNull('video_request_id');

        $accessRevoked = DB::table('video_accesses')
            ->selectRaw("'access_revoked' as type, revoked_at as at, id as source_id, user_id, video_id, revoked_by as actor_id, NULL as note, starts_at, ends_at, NULL as previous_starts_at, NULL as previous_ends_at")
            ->whereNotNull('revoked_at');

        $accessExpired = DB::table('video_accesses')
            ->selectRaw("'access_expired' as type, ends_at as at, id as source_id, user_id, video_id, NULL as actor_id, NULL as note, starts_at, ends_at, NULL as previous_starts_at, NULL as previous_ends_at")
            ->whereNull('revoked_at')
            ->where('ends_at', '<=', $now);

        $accessUpdated = DB::table('video_access_changes as vac')
            ->join('video_accesses as va', 'va.id', '=', 'vac.video_access_id')
            ->selectRaw("'access_updated' as type, vac.created_at as at, vac.id as source_id, va.user_id, va.video_id, vac.changed_by as actor_id, NULL as note, vac.new_starts_at as starts_at, vac.new_ends_at as ends_at, vac.old_starts_at as previous_starts_at, vac.old_ends_at as previous_ends_at");

        $union = $requestCreated
            ->unionAll($requestApproved)
            ->unionAll($requestRejected)
            ->unionAll($accessGranted)
            ->unionAll($accessRevoked)
            ->unionAll($accessExpired)
            ->unionAll($accessUpdated);

        $query = DB::query()->fromSub($union, 'logs');

        if ($forCustomer !== null) {
            $query->where('user_id', $forCustomer->id);
        } elseif (! empty($filters['customer'])) {
            $query->where('user_id', (int) $filters['customer']);
        }

        if (! empty($filters['video'])) {
            $query->where('video_id', (int) $filters['video']);
        }

        if (! empty($filters['type']) && array_key_exists($filters['type'], self::TYPES)) {
            $query->where('type', $filters['type']);
        }

        if (! empty($filters['from'])) {
            $query->where('at', '>=', Carbon::parse($filters['from'], $timezone)->startOfDay());
        }

        if (! empty($filters['to'])) {
            $query->where('at', '<=', Carbon::parse($filters['to'], $timezone)->endOfDay());
        }

        return $query
            ->orderByDesc('at')
            ->orderByDesc('source_id');
    }

    /**
     * @param  array{customer?: ?int, video?: ?int, type?: ?string, from?: ?string, to?: ?string}  $filters
     */
    public function paginate(array $filters = [], ?User $forCustomer = null, int $perPage = 15): LengthAwarePaginator
    {
        $paginator = $this->query($filters, $forCustomer)
            ->paginate($perPage)
            ->withQueryString();

        $rows = collect($paginator->items());

        if ($rows->isEmpty()) {
            return $paginator;
        }

        $userIds = $rows->pluck('user_id')
            ->merge($rows->pluck('actor_id'))
            ->filter()
            ->unique()
            ->values();

        $videoIds = $rows->pluck('video_id')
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

        $timezone = config('app.timezone');

        return $paginator->through(function (object $row) use ($users, $videos, $forCustomer, $timezone): array {
            $customer = $users->get($row->user_id);
            $video = $videos->get($row->video_id);
            $actor = $this->resolveActor($row, $users->get($row->actor_id), $forCustomer !== null);

            return [
                'key' => $row->type.'-'.$row->source_id,
                'type' => $row->type,
                'at' => Carbon::parse($row->at, $timezone)->toIso8601String(),
                'customer' => User::summaryFor($customer),
                'video' => Video::summaryFor($video),
                'actor' => $actor,
                'note' => $row->note,
                'period' => ($row->starts_at !== null && $row->ends_at !== null)
                    ? [
                        'starts_at' => Carbon::parse($row->starts_at, $timezone)->toIso8601String(),
                        'ends_at' => Carbon::parse($row->ends_at, $timezone)->toIso8601String(),
                    ]
                    : null,
                'previous_period' => ($row->previous_starts_at !== null && $row->previous_ends_at !== null)
                    ? [
                        'starts_at' => Carbon::parse($row->previous_starts_at, $timezone)->toIso8601String(),
                        'ends_at' => Carbon::parse($row->previous_ends_at, $timezone)->toIso8601String(),
                    ]
                    : null,
            ];
        });
    }

    /**
     * @return array<int, array{type: string, at: string, customer: array<string, mixed>, video: array<string, mixed>}>
     */
    public function latest(int $limit = 8): array
    {
        $rows = $this->query([])->limit($limit)->get();

        if ($rows->isEmpty()) {
            return [];
        }

        $userIds = $rows->pluck('user_id')->filter()->unique()->values();
        $videoIds = $rows->pluck('video_id')->filter()->unique()->values();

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

        $timezone = config('app.timezone');

        return $rows->map(fn (object $row): array => [
            'type' => $row->type,
            'at' => Carbon::parse($row->at, $timezone)->toIso8601String(),
            'customer' => User::summaryFor($users->get($row->user_id)),
            'video' => Video::summaryFor($videos->get($row->video_id)),
        ])->values()->all();
    }

    /**
     * @return array{id: ?int, name: string}|null
     */
    private function resolveActor(object $row, ?User $actorUser, bool $maskAdmin): ?array
    {
        if ($row->type === 'access_expired') {
            return null;
        }

        if ($row->type === 'request_created') {
            return $actorUser !== null
                ? ['id' => $actorUser->id, 'name' => $actorUser->name]
                : null;
        }

        if ($maskAdmin) {
            return ['id' => null, 'name' => 'Admin'];
        }

        if (in_array($row->type, ['access_revoked', 'access_updated'], true)) {
            return $actorUser !== null
                ? ['id' => $actorUser->id, 'name' => $actorUser->name]
                : ['id' => null, 'name' => 'Admin'];
        }

        return $actorUser !== null
            ? ['id' => $actorUser->id, 'name' => $actorUser->name]
            : null;
    }
}
