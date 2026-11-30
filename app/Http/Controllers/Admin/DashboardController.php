<?php

namespace App\Http\Controllers\Admin;

use App\Enums\VideoRequestStatus;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Video;
use App\Models\VideoAccess;
use App\Models\VideoRequest;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'customers' => User::customers()->count(),
                'videos' => Video::count(),
                'pending_requests' => VideoRequest::where('status', VideoRequestStatus::Pending)->count(),
                'active_accesses' => VideoAccess::active()->count(),
            ],
        ]);
    }
}
