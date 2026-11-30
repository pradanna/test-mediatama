<?php

namespace App\Http\Requests\Concerns;

use Closure;
use Illuminate\Support\Carbon;

trait ValidatesAccessPeriod
{
    /**
     * @return array<string, array<int, mixed>>
     */
    protected function accessPeriodRules(): array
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
        ];
    }

    /**
     * @return array<string, string>
     */
    protected function accessPeriodMessages(): array
    {
        return [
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
    protected function accessPeriodAttributes(): array
    {
        return [
            'starts_at' => 'Waktu mulai',
            'ends_at' => 'Waktu selesai',
        ];
    }

    /**
     * @return array{0: Carbon, 1: Carbon}
     */
    public function accessPeriod(): array
    {
        $timezone = config('app.timezone');

        return [
            Carbon::parse($this->validated('starts_at'), $timezone),
            Carbon::parse($this->validated('ends_at'), $timezone),
        ];
    }
}
