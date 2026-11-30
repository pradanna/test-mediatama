<?php

use App\Http\Controllers\Admin\VideoAccessController as AdminVideoAccessController;
use App\Http\Controllers\Admin\VideoRequestController as AdminVideoRequestController;
use App\Http\Controllers\Customer\VideoRequestController as CustomerVideoRequestController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::prefix('admin')
    ->name('admin.')
    ->middleware(['auth', 'role:admin'])
    ->group(function () {
        Route::get('/requests', [AdminVideoRequestController::class, 'index'])->name('requests.index');
        Route::post('/requests/{videoRequest}/approve', [AdminVideoRequestController::class, 'approve'])->name('requests.approve');
        Route::post('/requests/{videoRequest}/reject', [AdminVideoRequestController::class, 'reject'])->name('requests.reject');

        Route::get('/accesses', [AdminVideoAccessController::class, 'index'])->name('accesses.index');
        Route::post('/accesses', [AdminVideoAccessController::class, 'store'])->name('accesses.store');
        Route::post('/accesses/{access}/revoke', [AdminVideoAccessController::class, 'revoke'])->name('accesses.revoke');
    });

Route::middleware(['auth', 'role:customer'])->group(function () {
    Route::get('/dashboard', fn () => Inertia::render('Customer/Dashboard', [
        'videos' => [],
    ]))->name('dashboard');
    Route::post('/videos/{video}/request', [CustomerVideoRequestController::class, 'store'])->name('videos.request');
    Route::get('/videos/{video}/watch', fn () => Inertia::render('Customer/Watch', [
        'video' => null,
        'stream_url' => '',
        'ends_at' => null,
        'server_now' => now()->toIso8601String(),
    ]))->name('videos.watch');
    Route::get('/my-requests', fn () => Inertia::render('Customer/Requests', [
        'requests' => ['data' => [], 'links' => []],
    ]))->name('requests.mine');
});
