<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\VideoRequest;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MyRequestController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $requests = VideoRequest::query()
            ->with('video')
            ->where('user_id', $request->user()->id)
            ->latest('id')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (VideoRequest $videoRequest): array => [
                'id' => $videoRequest->id,
                'video' => [
                    'id' => $videoRequest->video?->id,
                    'title' => $videoRequest->video?->title,
                    'deleted' => (bool) $videoRequest->video?->trashed(),
                ],
                'status' => $videoRequest->status->value,
                'message' => $videoRequest->message,
                'admin_note' => $videoRequest->admin_note,
                'created_at' => $videoRequest->created_at?->toIso8601String(),
                'reviewed_at' => $videoRequest->reviewed_at?->toIso8601String(),
            ]);

        return Inertia::render('Customer/Requests', [
            'requests' => $requests,
        ]);
    }
}
