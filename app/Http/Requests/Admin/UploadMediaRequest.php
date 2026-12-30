<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\Models\MediaFolder;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UploadMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('media.manage') ?? false;
    }

    /**
     * MediaService::upload() takes ?int. The `integer` rule only checks the
     * value, it does not cast it, and an upload is multipart, so without this
     * a chosen folder reaches the service as the string "7".
     */
    protected function prepareForValidation(): void
    {
        $this->merge(['folder_id' => MediaFolder::idFrom($this->input('folder_id'))]);
    }

    public function rules(): array
    {
        $allowed = collect((array) config('gsm.media.allowed'))->flatten()->implode(',');

        return [
            'files' => ['required', 'array', 'min:1', 'max:20'],
            'files.*' => [
                'required',
                'file',
                'mimes:'.$allowed,
                'max:'.config('gsm.media.max_upload_kb'),
            ],
            'folder_id' => ['nullable', 'integer', Rule::exists('media_folders', 'id')],
        ];
    }
}
