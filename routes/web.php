<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return redirect('/login');
});

Route::get('/login', function () {
    return Inertia::render('Auth/Login');
})->name('login');

if (app()->environment('local')) {
    Route::get('/dev/components', function () {
        return Inertia::render('Dev/Components');
    })->name('dev.components');
}
