<?php

namespace App\Http\Requests\Admin;

use App\Enums\UserRole;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;

class GrantAccessRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'user_id' => [
                'required',
                Rule::exists('users', 'id')
                    ->where('role', UserRole::Customer->value)
                    ->whereNull('deleted_at'),
            ],
            'video_id' => [
                'required',
                Rule::exists('videos', 'id')
                    ->whereNull('deleted_at'),
            ],
            'starts_at' => ['required', 'date'],
            'ends_at' => [
                'required',
                'date',
                'after:starts_at',
                function (string $attribute, mixed $value, Closure $fail): void {
                    try {
                        $endsAt = Carbon::parse($value, config('app.timezone'));
                    } catch (\Throwable) {
                        return;
                    }

                    if ($endsAt->lte(now())) {
                        $fail('Waktu selesai harus setelah waktu sekarang.');
                    }
                },
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'user_id.required' => ':attribute wajib dipilih.',
            'user_id.exists' => ':attribute tidak valid atau sudah dihapus.',
            'video_id.required' => ':attribute wajib dipilih.',
            'video_id.exists' => ':attribute tidak valid atau sudah dihapus.',
            'starts_at.required' => ':attribute wajib diisi.',
            'starts_at.date' => ':attribute harus berupa tanggal dan waktu yang valid.',
            'ends_at.required' => ':attribute wajib diisi.',
            'ends_at.date' => ':attribute harus berupa tanggal dan waktu yang valid.',
            'ends_at.after' => 'Waktu selesai harus setelah waktu mulai.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'user_id' => 'Customer',
            'video_id' => 'Video',
            'starts_at' => 'Waktu mulai',
            'ends_at' => 'Waktu selesai',
        ];
    }
}
