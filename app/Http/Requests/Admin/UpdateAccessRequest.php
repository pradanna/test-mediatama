<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Concerns\ValidatesAccessPeriod;
use Illuminate\Foundation\Http\FormRequest;

class UpdateAccessRequest extends FormRequest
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
        return $this->accessPeriodRules();
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return $this->accessPeriodMessages();
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return $this->accessPeriodAttributes();
    }
}
