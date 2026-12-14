<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AchievementExternalMember extends Model
{
    protected $table = 'achievement_external_members';
    public $timestamps = false;

    protected $fillable = [
        'ext_id',
        'achievement_id',
        'name',
        'nim',
        'department',
        'role_in_team',
    ];
}
