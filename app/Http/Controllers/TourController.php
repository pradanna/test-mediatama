<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class TourController extends Controller
{
    public function complete(Request $request): RedirectResponse
    {
        $user = $request->user();

        if ($user->tour_completed_at === null) {
            $user->tour_completed_at = now();
            $user->save();
        }

        return back();
    }
}
