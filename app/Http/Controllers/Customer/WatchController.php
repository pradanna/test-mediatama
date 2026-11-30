<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Video;
use App\Services\VideoAccessService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class WatchController extends Controller
{
    public function __invoke(Request $request, Video $video, VideoAccessService $accessService): Response|RedirectResponse
    {
        $user = $request->user();

        if (! $accessService->canWatch($user, $video)) {
            return redirect()
                ->route('dashboard')
                ->with('error', 'Akses video ini tidak aktif. Silakan ajukan permintaan.');
        }

        $status = $accessService->statusFor($user, $video);

        return Inertia::render('Customer/Watch', [
            'video' => [
                'id' => $video->id,
                'title' => $video->title,
                'description' => $video->description,
                'thumbnail_url' => $video->thumbnailUrl(),
            ],
            'stream_url' => route('videos.stream', $video),
            'ends_at' => $status['ends_at']?->toIso8601String(),
            'server_now' => now()->toIso8601String(),
        ]);
    }
}
