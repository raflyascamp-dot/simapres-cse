<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DelegationPilkomMember extends Model
{
    protected $table = 'delegation_pilkom_members';
    public $timestamps = false;

    protected $fillable = [
        'delegation_id',
        'student_id',
        'role_in_team',
        'confirmation_status',
        'confirmed_at',
    ];
}
