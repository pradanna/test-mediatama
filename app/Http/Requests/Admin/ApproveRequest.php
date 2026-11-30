<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Concerns\ValidatesAccessPeriod;
use Illuminate\Foundation\Http\FormRequest;

class ApproveRequest extends FormRequest
{
    use ValidatesAccessPeriod;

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
            ...$this->accessPeriodRules(),
            'admin_note' => ['nullable', 'string', 'max:500'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            ...$this->accessPeriodMessages(),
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
            ...$this->accessPeriodAttributes(),
            'admin_note' => 'Catatan admin',
        ];
    }
}
