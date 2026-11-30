<?php

use App\Http\Controllers\Admin\CustomerController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\VideoController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\TourController;
use App\Http\Controllers\VideoStreamController;
use App\Http\Controllers\VideoThumbnailController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function (Request $request) {
    $user = $request->user();

    if (! $user) {
        return redirect()->route('login');
    }

    return redirect()->route($user->isAdmin() ? 'admin.dashboard' : 'dashboard');
});

Route::middleware('guest')->group(function () {
    Route::get('/login', [LoginController::class, 'create'])->name('login');
    Route::post('/login', [LoginController::class, 'store'])->name('login.store');
});

Route::post('/logout', [LoginController::class, 'destroy'])
    ->middleware('auth')
    ->name('logout');

Route::post('/tour/complete', [TourController::class, 'complete'])
    ->middleware('auth')
    ->name('tour.complete');

Route::prefix('admin')
    ->name('admin.')
    ->middleware(['auth', 'role:admin'])
    ->group(function () {
        Route::get('/', DashboardController::class)->name('dashboard');

        Route::resource('customers', CustomerController::class)->except(['show']);
        Route::post('/customers/{customer}/restore', [CustomerController::class, 'restore'])
            ->withTrashed()
            ->name('customers.restore');

        Route::resource('videos', VideoController::class)->except(['show']);
    });

Route::get('/videos/{video}/stream', VideoStreamController::class)
    ->middleware('auth')
    ->name('videos.stream');

Route::get('/videos/{video}/thumbnail', VideoThumbnailController::class)
    ->middleware('auth')
    ->name('videos.thumbnail');

require __DIR__.'/access.php';
