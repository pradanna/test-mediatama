<?php

namespace App\Http\Controllers\Admin;

use App\Enums\VideoRequestStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\GrantAccessRequest;
use App\Http\Requests\Admin\UpdateAccessRequest;
use App\Models\User;
use App\Models\Video;
use App\Models\VideoAccess;
use App\Models\VideoAccessChange;
use App\Models\VideoRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class VideoAccessController extends Controller
{
    public function index(Request $request): Response
    {
        $filteredCustomer = null;
        $customerId = $request->integer('customer');

        if ($customerId > 0) {
            $customer = User::withTrashed()->customers()->find($customerId);

            if ($customer !== null) {
                $filteredCustomer = $customer->toSummary();
            }
        }

        $query = VideoAccess::query()
            ->with(['user', 'video'])
            ->latest('id');

        if ($filteredCustomer !== null) {
            $query->where('user_id', $filteredCustomer['id']);
        }

        $accesses = $query
            ->paginate(10)
            ->withQueryString()
            ->through(function (VideoAccess $access): array {
                $status = $access->status();

                return [
                    'id' => $access->id,
                    'customer' => User::summaryFor($access->user),
                    'video' => Video::summaryFor($access->video),
                    'starts_at' => $access->starts_at?->toIso8601String(),
                    'ends_at' => $access->ends_at?->toIso8601String(),
                    'revoked_at' => $access->revoked_at?->toIso8601String(),
                    'status' => $status,
                    'editable' => in_array($status, ['scheduled', 'active'], true),
                ];
            });

        $customers = User::customers()
            ->orderBy('name')
            ->get(['id', 'name']);

        $videos = Video::query()
            ->orderBy('title')
            ->get(['id', 'title']);

        return Inertia::render('Admin/Accesses/Index', [
            'accesses' => $accesses,
            'customers' => $customers,
            'videos' => $videos,
            'filters' => [
                'customer' => $filteredCustomer['id'] ?? null,
            ],
            'filtered_customer' => $filteredCustomer,
        ]);
    }

    public function store(GrantAccessRequest $request): RedirectResponse
    {
        $userId = (int) $request->validated('user_id');
        $videoId = (int) $request->validated('video_id');
        [$startsAt, $endsAt] = $request->accessPeriod();
        $adminId = $request->user()->id;

        $granted = DB::transaction(function () use ($userId, $videoId, $startsAt, $endsAt, $adminId): bool {
            User::query()->whereKey($userId)->lockForUpdate()->first();

            $hasOpenAccess = VideoAccess::query()
                ->where('user_id', $userId)
                ->where('video_id', $videoId)
                ->whereNull('revoked_at')
                ->where('ends_at', '>', now())
                ->exists();

            if ($hasOpenAccess) {
                return false;
            }

            $pendingRequest = VideoRequest::query()
                ->where('user_id', $userId)
                ->where('video_id', $videoId)
                ->where('status', VideoRequestStatus::Pending)
                ->latest('id')
                ->first();

            if ($pendingRequest !== null) {
                $pendingRequest->update([
                    'status' => VideoRequestStatus::Approved,
                    'reviewed_by' => $adminId,
                    'reviewed_at' => now(),
                ]);
            }

            VideoAccess::create([
                'user_id' => $userId,
                'video_id' => $videoId,
                'video_request_id' => $pendingRequest?->id,
                'starts_at' => $startsAt,
                'ends_at' => $endsAt,
                'granted_by' => $adminId,
            ]);

            return true;
        });

        if (! $granted) {
            return back()->with('error', 'Customer sudah memiliki akses aktif atau terjadwal untuk video ini.');
        }

        return back()->with('success', 'Akses video berhasil diberikan.');
    }

    public function revoke(Request $request, VideoAccess $access): RedirectResponse
    {
        if ($access->revoked_at !== null || $access->ends_at->lte(now())) {
            return back()->with('error', 'Akses sudah dicabut atau kedaluwarsa.');
        }

        $access->update([
            'revoked_at' => now(),
            'revoked_by' => $request->user()->id,
        ]);

        return back()->with('success', 'Akses video berhasil dicabut.');
    }

    public function update(UpdateAccessRequest $request, VideoAccess $access): RedirectResponse
    {
        if (! in_array($access->status(), ['scheduled', 'active'], true)) {
            return back()->with('error', 'Akses ini sudah berakhir atau dibatalkan.');
        }

        [$newStartsAt, $newEndsAt] = $request->accessPeriod();
        $adminId = $request->user()->id;

        $result = DB::transaction(function () use ($access, $newStartsAt, $newEndsAt, $adminId): string {
            $locked = VideoAccess::query()->whereKey($access->id)->lockForUpdate()->first();

            if (! $locked || ! in_array($locked->status(), ['scheduled', 'active'], true)) {
                return 'not_editable';
            }

            $hasConflict = VideoAccess::query()
                ->where('user_id', $locked->user_id)
                ->where('video_id', $locked->video_id)
                ->whereKeyNot($locked->id)
                ->whereNull('revoked_at')
                ->where('ends_at', '>', now())
                ->exists();

            if ($hasConflict) {
                return 'conflict';
            }

            if ($locked->starts_at->equalTo($newStartsAt) && $locked->ends_at->equalTo($newEndsAt)) {
                return 'unchanged';
            }

            VideoAccessChange::create([
                'video_access_id' => $locked->id,
                'changed_by' => $adminId,
                'old_starts_at' => $locked->starts_at,
                'old_ends_at' => $locked->ends_at,
                'new_starts_at' => $newStartsAt,
                'new_ends_at' => $newEndsAt,
                'created_at' => now(),
            ]);

            $locked->update([
                'starts_at' => $newStartsAt,
                'ends_at' => $newEndsAt,
            ]);

            return 'updated';
        });

        return match ($result) {
            'not_editable' => back()->with('error', 'Akses ini sudah berakhir atau dibatalkan.'),
            'conflict' => back()->with('error', 'Periode bentrok dengan akses lain untuk customer dan video ini.'),
            'unchanged' => back()->with('success', 'Periode akses tidak berubah.'),
            default => back()->with('success', 'Periode akses berhasil diperbarui.'),
        };
    }
}
