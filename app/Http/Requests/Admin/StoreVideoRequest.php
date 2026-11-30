<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class StoreVideoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        $mimes = implode(',', config('video.mimes'));
        $maxKb = config('video.max_size_mb') * 1024;
        $thumbMimes = implode(',', config('video.thumbnail_mimes'));
        $thumbMaxKb = config('video.thumbnail_max_size_mb') * 1024;

        return [
            'title' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:2000'],
            'file' => ['required', 'file', "mimes:{$mimes}", "max:{$maxKb}"],
            'thumbnail' => ['nullable', 'image', "mimes:{$thumbMimes}", "max:{$thumbMaxKb}"],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        $mimes = implode(', ', config('video.mimes'));
        $maxMb = config('video.max_size_mb');
        $thumbMimes = implode(', ', config('video.thumbnail_mimes'));
        $thumbMaxMb = config('video.thumbnail_max_size_mb');

        return [
            'title.required' => 'Judul video wajib diisi.',
            'title.max' => 'Judul video maksimal 150 karakter.',
            'description.max' => 'Deskripsi maksimal 2000 karakter.',
            'file.required' => 'File video wajib diunggah.',
            'file.file' => 'Input harus berupa file yang valid.',
            'file.mimes' => "Format video harus berupa {$mimes}.",
            'file.max' => "Ukuran video maksimal {$maxMb} MB.",
            'thumbnail.image' => 'Thumbnail harus berupa file gambar.',
            'thumbnail.mimes' => "Format thumbnail harus berupa {$thumbMimes}.",
            'thumbnail.max' => "Ukuran thumbnail maksimal {$thumbMaxMb} MB.",
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'title' => 'judul',
            'description' => 'deskripsi',
            'file' => 'file video',
            'thumbnail' => 'thumbnail',
        ];
    }
}
