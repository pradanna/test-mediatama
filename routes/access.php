<?php

use App\Http\Controllers\Admin\ActivityLogController as AdminActivityLogController;
use App\Http\Controllers\Admin\VideoAccessController as AdminVideoAccessController;
use App\Http\Controllers\Admin\VideoRequestController as AdminVideoRequestController;
use App\Http\Controllers\Customer\ActivityController as CustomerActivityController;
use App\Http\Controllers\Customer\DashboardController as CustomerDashboardController;
use App\Http\Controllers\Customer\MyRequestController as CustomerMyRequestController;
use App\Http\Controllers\Customer\VideoRequestController as CustomerVideoRequestController;
use App\Http\Controllers\Customer\WatchController as CustomerWatchController;
use Illuminate\Support\Facades\Route;

Route::prefix('admin')
    ->name('admin.')
    ->middleware(['auth', 'role:admin'])
    ->group(function () {
        Route::get('/requests', [AdminVideoRequestController::class, 'index'])->name('requests.index');
        Route::post('/requests/{videoRequest}/approve', [AdminVideoRequestController::class, 'approve'])->name('requests.approve');
        Route::post('/requests/{videoRequest}/reject', [AdminVideoRequestController::class, 'reject'])->name('requests.reject');

        Route::get('/accesses', [AdminVideoAccessController::class, 'index'])->name('accesses.index');
        Route::post('/accesses', [AdminVideoAccessController::class, 'store'])->name('accesses.store');
        Route::put('/accesses/{access}', [AdminVideoAccessController::class, 'update'])->name('accesses.update');
        Route::post('/accesses/{access}/revoke', [AdminVideoAccessController::class, 'revoke'])->name('accesses.revoke');

        Route::get('/logs', [AdminActivityLogController::class, 'index'])->name('logs.index');
    });

Route::middleware(['auth', 'role:customer'])->group(function () {
    Route::get('/dashboard', CustomerDashboardController::class)->name('dashboard');
    Route::post('/videos/{video}/request', [CustomerVideoRequestController::class, 'store'])->name('videos.request');
    Route::get('/videos/{video}/watch', CustomerWatchController::class)->name('videos.watch');
    Route::get('/my-requests', CustomerMyRequestController::class)->name('requests.mine');
    Route::get('/my-activity', [CustomerActivityController::class, 'index'])->name('activity.mine');
});
