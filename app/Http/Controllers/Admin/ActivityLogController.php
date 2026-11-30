<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Video;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class ActivityLogController extends Controller
{
    public function index(Request $request, ActivityLogService $activityLogService): Response
    {
        $customers = User::withTrashed()
            ->customers()
            ->orderBy('name')
            ->get(['id', 'name', 'deleted_at'])
            ->map(fn (User $user): array => $user->toSummary())
            ->values();

        $videos = Video::withTrashed()
            ->orderBy('title')
            ->get(['id', 'title', 'deleted_at'])
            ->map(fn (Video $video): array => $video->toSummary())
            ->values();

        $customerId = $request->integer('customer');
        $customerFilter = ($customerId > 0 && $customers->contains('id', $customerId)) ? $customerId : null;

        $videoId = $request->integer('video');
        $videoFilter = ($videoId > 0 && $videos->contains('id', $videoId)) ? $videoId : null;

        $type = (string) $request->query('type', '');
        $typeFilter = array_key_exists($type, ActivityLogService::TYPES) ? $type : null;

        $fromFilter = $this->parseDateFilter($request->query('from'));
        $toFilter = $this->parseDateFilter($request->query('to'));

        $filters = [
            'customer' => $customerFilter,
            'video' => $videoFilter,
            'type' => $typeFilter,
            'from' => $fromFilter,
            'to' => $toFilter,
        ];

        return Inertia::render('Admin/Logs/Index', [
            'logs' => $activityLogService->paginate($filters),
            'filters' => $filters,
            'customers' => $customers,
            'videos' => $videos,
            'types' => ActivityLogService::typeOptions(),
        ]);
    }

    private function parseDateFilter(mixed $value): ?string
    {
        if (! is_string($value) || $value === '') {
            return null;
        }

        try {
            $date = Carbon::createFromFormat('Y-m-d', $value, config('app.timezone'));
        } catch (\Throwable) {
            return null;
        }

        return $date && $date->format('Y-m-d') === $value ? $value : null;
    }
}
