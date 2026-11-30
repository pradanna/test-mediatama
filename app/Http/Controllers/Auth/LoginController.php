<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class LoginController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Auth/Login');
    }

    public function store(LoginRequest $request): RedirectResponse
    {
        $request->ensureIsNotRateLimited();

        if (! Auth::attempt($request->only('email', 'password'), $request->boolean('remember'))) {
            RateLimiter::hit($request->throttleKey(), 60);

            throw ValidationException::withMessages([
                'email' => 'Email atau password salah.',
            ]);
        }

        RateLimiter::clear($request->throttleKey());

        $request->session()->regenerate();

        $isAdmin = $request->user()->isAdmin();
        $intended = $request->session()->pull('url.intended');

        if ($intended !== null) {
            $path = parse_url($intended, PHP_URL_PATH) ?? '';
            $matchesRole = $isAdmin
                ? str_starts_with($path, '/admin')
                : ! str_starts_with($path, '/admin');

            if ($matchesRole) {
                return redirect()->to($intended);
            }
        }

        return redirect()->route($isAdmin ? 'admin.dashboard' : 'dashboard');
    }

    public function destroy(Request $request): RedirectResponse
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login');
    }
}
