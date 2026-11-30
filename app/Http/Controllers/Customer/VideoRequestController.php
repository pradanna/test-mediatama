<?php

namespace App\Http\Controllers\Customer;

use App\Enums\VideoRequestStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\StoreVideoRequest;
use App\Models\User;
use App\Models\Video;
use App\Models\VideoRequest;
use App\Services\VideoAccessService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

class VideoRequestController extends Controller
{
    public function store(StoreVideoRequest $request, Video $video, VideoAccessService $accessService): RedirectResponse
    {
        $user = $request->user();

        $created = DB::transaction(function () use ($user, $video, $request, $accessService): bool {
            User::query()->whereKey($user->id)->lockForUpdate()->first();

            if (! $accessService->canRequest($user, $video)) {
                return false;
            }

            VideoRequest::create([
                'user_id' => $user->id,
                'video_id' => $video->id,
                'status' => VideoRequestStatus::Pending,
                'message' => $request->validated('message'),
            ]);

            return true;
        });

        if (! $created) {
            return back()->with('error', 'Anda sudah memiliki permintaan atau akses aktif untuk video ini.');
        }

        return back()->with('success', 'Permintaan akses terkirim.');
    }
}
