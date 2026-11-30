<?php

namespace App\Http\Requests\Admin;

use App\Enums\UserRole;
use App\Http\Requests\Concerns\ValidatesAccessPeriod;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class GrantAccessRequest extends FormRequest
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
            ...$this->accessPeriodRules(),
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
            ...$this->accessPeriodMessages(),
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
            ...$this->accessPeriodAttributes(),
        ];
    }
}
