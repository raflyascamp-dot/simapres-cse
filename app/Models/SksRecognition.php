<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SksRecognition extends Model
{
    protected $table = 'sks_recognitions';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'achievement_id',
        'student_id',
        'target_course',
        'sks_credits',
        'semester',
        'relevance_note',
        'supporting_file',
        'status',
        'advisor_note',
        'admin_note',
    ];

    protected $casts = [
        'sks_credits' => 'integer',
    ];

    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'achievementId' => $this->achievement_id,
            'studentId' => $this->student_id,
            'targetCourse' => $this->target_course,
            'sksCredits' => (int) $this->sks_credits,
            'semester' => $this->semester,
            'relevanceNote' => $this->relevance_note,
            'supportingFile' => $this->supporting_file,
            'status' => $this->status,
            'advisorNote' => $this->advisor_note ?: null,
            'adminNote' => $this->admin_note ?: null,
            'createdAt' => optional($this->created_at)->toIso8601String() ?? now()->toIso8601String(),
            'updatedAt' => optional($this->updated_at)->toIso8601String() ?? now()->toIso8601String(),
        ];
    }
}
