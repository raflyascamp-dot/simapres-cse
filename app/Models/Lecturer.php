<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Lecturer extends Model
{
    protected $table = 'lecturers';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'name',
        'nip',
        'email',
        'expertise',
    ];

    protected $casts = [
        'expertise' => 'array',
    ];

    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'nip' => $this->nip ?? '',
            'email' => $this->email ?? '',
            'expertise' => $this->expertise ?? [],
        ];
    }
}
