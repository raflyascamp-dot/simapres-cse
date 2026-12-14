<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DelegationExternalMember extends Model
{
    protected $table = 'delegation_external_members';
    public $timestamps = false;

    protected $fillable = [
        'ext_id',
        'delegation_id',
        'name',
        'nim',
        'department',
        'role_in_team',
    ];
}
