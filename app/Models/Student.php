<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Student extends Model
{
    protected $table = 'students';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'username',
        'name',
        'nim',
        'angkatan',
        'email',
        'bio',
        'interests',
        'avatar_gradient',
        'photo_url',
        'password',
    ];

    protected $hidden = ['password'];

    protected $casts = [
        'interests' => 'array',
    ];

    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'username' => $this->username,
            'name' => $this->name,
            'nim' => $this->nim,
            'angkatan' => $this->angkatan,
            'email' => $this->email,
            'bio' => $this->bio,
            'interests' => $this->interests ?? [],
            'avatarGradient' => $this->avatar_gradient,
            'photoUrl' => $this->photo_url ?: null,
            'password' => '',
        ];
    }
}
