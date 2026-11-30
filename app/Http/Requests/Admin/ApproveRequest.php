<?php

namespace App\Http\Requests\Admin;

use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Carbon;

class ApproveRequest extends FormRequest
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
            'admin_note' => ['nullable', 'string', 'max:500'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'starts_at.required' => ':attribute wajib diisi.',
            'starts_at.date' => ':attribute harus berupa tanggal dan waktu yang valid.',
            'ends_at.required' => ':attribute wajib diisi.',
            'ends_at.date' => ':attribute harus berupa tanggal dan waktu yang valid.',
            'ends_at.after' => 'Waktu selesai harus setelah waktu mulai.',
            'admin_note.string' => ':attribute harus berupa teks.',
            'admin_note.max' => ':attribute maksimal :max karakter.',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'starts_at' => 'Waktu mulai',
            'ends_at' => 'Waktu selesai',
            'admin_note' => 'Catatan admin',
        ];
    }
}
