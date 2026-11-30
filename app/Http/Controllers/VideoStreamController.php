<?php

namespace App\Http\Controllers;

use App\Models\Video;
use App\Services\VideoAccessService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class VideoStreamController extends Controller
{
    public function __invoke(Request $request, Video $video, VideoAccessService $videoAccessService): BinaryFileResponse
    {
        if (! $videoAccessService->canWatch($request->user(), $video)) {
            abort(403);
        }

        $disk = Storage::disk(config('video.disk'));

        if (! $disk->exists($video->file_path)) {
            abort(404);
        }

        return response()->file($disk->path($video->file_path), [
            'Content-Type' => $video->mime_type,
            'Cache-Control' => 'private, no-store',
        ])->setPrivate();
    }
}
