<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Video;
use App\Services\VideoAccessService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request, VideoAccessService $accessService): Response
    {
        $videos = Video::query()
            ->latest('id')
            ->get(['id', 'title', 'description', 'thumbnail_path', 'updated_at']);

        $statuses = $accessService->statusesFor($request->user(), $videos);

        $items = $videos->map(function (Video $video) use ($statuses): array {
            $status = $statuses[$video->id];

            return [
                'id' => $video->id,
                'title' => $video->title,
                'description' => $video->description,
                'thumbnail_url' => $video->thumbnailUrl(),
                'access_status' => $status['status'],
                'starts_at' => $status['starts_at']?->toIso8601String(),
                'ends_at' => $status['ends_at']?->toIso8601String(),
            ];
        })->values();

        return Inertia::render('Customer/Dashboard', [
            'videos' => $items,
        ]);
    }
}
