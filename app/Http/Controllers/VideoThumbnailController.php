<?php

namespace App\Http\Controllers;

use App\Models\Video;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class VideoThumbnailController extends Controller
{
    public function __invoke(Request $request, Video $video): BinaryFileResponse
    {
        $disk = Storage::disk(config('video.disk'));

        if (! $video->thumbnail_path || ! $disk->exists($video->thumbnail_path)) {
            abort(404);
        }

        $fullPath = $disk->path($video->thumbnail_path);
        $mimeType = $disk->mimeType($video->thumbnail_path) ?: 'image/jpeg';

        $response = response()->file($fullPath, [
            'Content-Type' => $mimeType,
        ]);

        $response->setPrivate();
        $response->setMaxAge(86400);
        $response->setAutoEtag();
        $response->setAutoLastModified();
        $response->isNotModified($request);

        return $response;
    }
}
