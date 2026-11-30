<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Video;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ActivityController extends Controller
{
    public function index(Request $request, ActivityLogService $activityLogService): Response
    {
        $customer = $request->user();

        $videos = Video::withTrashed()
            ->where(function ($query) use ($customer): void {
                $query->whereHas('requests', fn ($q) => $q->where('user_id', $customer->id))
                    ->orWhereHas('accesses', fn ($q) => $q->where('user_id', $customer->id));
            })
            ->orderBy('title')
            ->get(['id', 'title', 'deleted_at'])
            ->map(fn (Video $video): array => $video->toSummary())
            ->values();

        $videoId = $request->integer('video');
        $videoFilter = ($videoId > 0 && $videos->contains('id', $videoId)) ? $videoId : null;

        $type = (string) $request->query('type', '');
        $typeFilter = array_key_exists($type, ActivityLogService::TYPES) ? $type : null;

        $filters = [
            'video' => $videoFilter,
            'type' => $typeFilter,
        ];

        return Inertia::render('Customer/Activity', [
            'logs' => $activityLogService->paginate($filters, $customer),
            'filters' => $filters,
            'videos' => $videos,
            'types' => ActivityLogService::typeOptions(),
        ]);
    }
}
