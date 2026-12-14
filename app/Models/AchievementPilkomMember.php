<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AchievementPilkomMember extends Model
{
    protected $table = 'achievement_pilkom_members';
    public $timestamps = false;

    protected $fillable = [
        'achievement_id',
        'student_id',
        'role_in_team',
        'confirmation_status',
        'confirmed_at',
    ];
}
