<?php
// auth-service/app/Http/Requests/UserRequest.php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $rules = [
            'name' => 'required|string|max:150',
            'email' => 'required|email|max:150|unique:users,email',
            'role' => ['required', Rule::in([
                'superadmin', 'admin_hrd', 'admin_cabang',
                'karyawan', 'admin_purchasing', 'staff_purchasing'
            ])],
            'branch_id' => 'nullable|integer',
            'is_active' => 'boolean',
        ];

        if ($this->isMethod('put') || $this->isMethod('patch')) {
            $userId = $this->route('id');
            $rules['email'] = 'required|email|max:150|unique:users,email,' . $userId;
            $rules['password'] = 'nullable|string|min:6';
        } else {
            $rules['password'] = 'required|string|min:6';
        }

        return $rules;
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Nama wajib diisi',
            'email.required' => 'Email wajib diisi',
            'email.email' => 'Format email tidak valid',
            'email.unique' => 'Email sudah terdaftar',
            'password.required' => 'Password wajib diisi',
            'password.min' => 'Password minimal 6 karakter',
            'role.required' => 'Role wajib dipilih',
            'role.in' => 'Role tidak valid',
        ];
    }
}
