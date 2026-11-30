<?php

use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\VideoController;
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
        Route::get('/', DashboardController::class)->name('dashboard');

        Route::get('/customers', fn () => Inertia::render('Admin/Customers/Index', [
            'customers' => ['data' => [], 'links' => []],
            'filters' => ['search' => ''],
        ]))->name('customers.index');
        Route::get('/customers/create', fn () => Inertia::render('Admin/Customers/Form', ['customer' => null]))->name('customers.create');
        Route::post('/customers', fn () => back())->name('customers.store');
        Route::get('/customers/{customer}/edit', fn () => Inertia::render('Admin/Customers/Form', ['customer' => null]))->name('customers.edit');
        Route::put('/customers/{customer}', fn () => back())->name('customers.update');
        Route::delete('/customers/{customer}', fn () => back())->name('customers.destroy');

        Route::resource('videos', VideoController::class)->except(['show']);
    });

Route::get('/videos/{video}/stream', fn () => abort(404))
    ->middleware('auth')
    ->name('videos.stream');

require __DIR__.'/access.php';

if (app()->environment('local')) {
    Route::get('/dev/components', function () {
        return Inertia::render('Dev/Components');
    })->name('dev.components');
}
