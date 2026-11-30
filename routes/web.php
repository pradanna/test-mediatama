<?php

use App\Http\Controllers\Auth\LoginController;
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

Route::prefix('admin')
    ->name('admin.')
    ->middleware(['auth', 'role:admin'])
    ->group(function () {
        Route::get('/', function () {
            return Inertia::render('Admin/Dashboard', [
                'stats' => [
                    'customers' => 0,
                    'videos' => 0,
                    'pending_requests' => 0,
                    'active_accesses' => 0,
                ],
            ]);
        })->name('dashboard');

        Route::get('/customers', fn () => Inertia::render('Admin/Customers/Index', [
            'customers' => ['data' => [], 'links' => []],
            'filters' => ['search' => ''],
        ]))->name('customers.index');
        Route::get('/customers/create', fn () => Inertia::render('Admin/Customers/Form', ['customer' => null]))->name('customers.create');
        Route::post('/customers', fn () => back())->name('customers.store');
        Route::get('/customers/{customer}/edit', fn () => Inertia::render('Admin/Customers/Form', ['customer' => null]))->name('customers.edit');
        Route::put('/customers/{customer}', fn () => back())->name('customers.update');
        Route::delete('/customers/{customer}', fn () => back())->name('customers.destroy');

        Route::get('/videos', fn () => Inertia::render('Admin/Videos/Index', [
            'videos' => ['data' => [], 'links' => []],
        ]))->name('videos.index');
        Route::get('/videos/create', fn () => Inertia::render('Admin/Videos/Form', [
            'video' => null,
            'max_size_mb' => config('video.max_size_mb'),
        ]))->name('videos.create');
        Route::post('/videos', fn () => back())->name('videos.store');
        Route::get('/videos/{video}/edit', fn () => Inertia::render('Admin/Videos/Form', [
            'video' => null,
            'max_size_mb' => config('video.max_size_mb'),
        ]))->name('videos.edit');
        Route::put('/videos/{video}', fn () => back())->name('videos.update');
        Route::delete('/videos/{video}', fn () => back())->name('videos.destroy');

        Route::get('/requests', fn () => Inertia::render('Admin/Requests/Index', [
            'requests' => ['data' => [], 'links' => []],
            'filters' => ['status' => 'pending'],
        ]))->name('requests.index');
        Route::post('/requests/{videoRequest}/approve', fn () => back())->name('requests.approve');
        Route::post('/requests/{videoRequest}/reject', fn () => back())->name('requests.reject');

        Route::get('/accesses', fn () => Inertia::render('Admin/Accesses/Index', [
            'accesses' => ['data' => [], 'links' => []],
            'customers' => [],
            'videos' => [],
        ]))->name('accesses.index');
        Route::post('/accesses', fn () => back())->name('accesses.store');
        Route::post('/accesses/{access}/revoke', fn () => back())->name('accesses.revoke');
    });

Route::middleware(['auth', 'role:customer'])->group(function () {
    Route::get('/dashboard', fn () => Inertia::render('Customer/Dashboard', [
        'videos' => [],
    ]))->name('dashboard');
    Route::post('/videos/{video}/request', fn () => back())->name('videos.request');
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

Route::get('/videos/{video}/stream', fn () => abort(404))
    ->middleware('auth')
    ->name('videos.stream');

if (app()->environment('local')) {
    Route::get('/dev/components', function () {
        return Inertia::render('Dev/Components');
    })->name('dev.components');
}
