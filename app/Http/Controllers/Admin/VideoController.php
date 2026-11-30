<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreVideoRequest;
use App\Http\Requests\Admin\UpdateVideoRequest;
use App\Models\Video;
use App\Services\VideoAccessService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class VideoController extends Controller
{
    public function index(): Response
    {
        $videos = Video::query()
            ->latest('id')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Video $video): array => [
                'id' => $video->id,
                'title' => $video->title,
                'size' => $video->size,
                'created_at' => $video->created_at?->toIso8601String(),
                'stream_url' => route('videos.stream', $video),
                'thumbnail_url' => $video->thumbnailUrl(),
            ]);

        return Inertia::render('Admin/Videos/Index', [
            'videos' => $videos,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Videos/Form', [
            'video' => null,
            'max_size_mb' => config('video.max_size_mb'),
        ]);
    }

    public function store(StoreVideoRequest $request): RedirectResponse
    {
        $file = $request->file('file');
        $path = $file->store(config('video.directory'), config('video.disk'));
        $thumbnailPath = $request->hasFile('thumbnail')
            ? $request->file('thumbnail')->store(config('video.thumbnail_directory'), config('video.disk'))
            : null;

        Video::create([
            'title' => $request->validated('title'),
            'description' => $request->validated('description'),
            'file_path' => $path,
            'original_name' => $file->getClientOriginalName(),
            'mime_type' => $file->getMimeType() ?? $file->getClientMimeType(),
            'size' => $file->getSize(),
            'thumbnail_path' => $thumbnailPath,
            'uploaded_by' => $request->user()->id,
        ]);

        return redirect()->route('admin.videos.index')
            ->with('success', 'Video berhasil diunggah.');
    }

    public function edit(Video $video): Response
    {
        return Inertia::render('Admin/Videos/Form', [
            'video' => [
                'id' => $video->id,
                'title' => $video->title,
                'description' => $video->description,
                'original_name' => $video->original_name,
                'size' => $video->size,
                'stream_url' => route('videos.stream', $video),
                'thumbnail_url' => $video->thumbnailUrl(),
            ],
            'max_size_mb' => config('video.max_size_mb'),
        ]);
    }

    public function update(UpdateVideoRequest $request, Video $video): RedirectResponse
    {
        $data = [
            'title' => $request->validated('title'),
            'description' => $request->validated('description'),
        ];

        $oldPath = null;
        $oldThumbnailPath = null;

        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $newPath = $file->store(config('video.directory'), config('video.disk'));
            $oldPath = $video->file_path;

            $data['file_path'] = $newPath;
            $data['original_name'] = $file->getClientOriginalName();
            $data['mime_type'] = $file->getMimeType() ?? $file->getClientMimeType();
            $data['size'] = $file->getSize();
        }

        if ($request->hasFile('thumbnail')) {
            $newThumbPath = $request->file('thumbnail')->store(config('video.thumbnail_directory'), config('video.disk'));
            $oldThumbnailPath = $video->thumbnail_path;
            $data['thumbnail_path'] = $newThumbPath;
        } elseif ($request->boolean('remove_thumbnail')) {
            $oldThumbnailPath = $video->thumbnail_path;
            $data['thumbnail_path'] = null;
        }

        $video->update($data);

        if ($oldPath !== null && $oldPath !== $video->file_path) {
            Storage::disk(config('video.disk'))->delete($oldPath);
        }

        if ($oldThumbnailPath !== null && $oldThumbnailPath !== $video->thumbnail_path) {
            Storage::disk(config('video.disk'))->delete($oldThumbnailPath);
        }

        return redirect()->route('admin.videos.index')
            ->with('success', 'Video berhasil diperbarui.');
    }

    public function destroy(Video $video, VideoAccessService $videoAccessService): RedirectResponse
    {
        DB::transaction(function () use ($video, $videoAccessService): void {
            $videoAccessService->closeOpenAccessFor($video, 'Video dihapus oleh admin.');
            $video->delete();
        });

        return redirect()->route('admin.videos.index')
            ->with('success', 'Video berhasil dihapus.');
    }
}
