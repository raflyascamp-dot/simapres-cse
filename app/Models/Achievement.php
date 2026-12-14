<?php

namespace App\Models;

use App\Models\Concerns\FormatsTeamPayload;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Achievement extends Model
{
    use FormatsTeamPayload;

    protected $table = 'achievements';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'delegation_id',
        'title',
        'competition_title',
        'branch',
        'organizer',
        'category',
        'level',
        'rank',
        'year',
        'achieved_at',
        'participation_type',
        'team_name',
        'submitter_student_id',
        'advisor_type',
        'advisor_lecturer_id',
        'advisor_name',
        'advisor_institution',
        'certificate_file',
        'certificate_preview',
        'charter_file',
        'photo_file',
        'photo_preview',
        'summary',
        'status',
        'revision_note',
        'verified_by',
    ];

    protected $casts = [
        'year' => 'integer',
    ];

    public function pilkomMembers(): HasMany
    {
        return $this->hasMany(AchievementPilkomMember::class, 'achievement_id');
    }

    public function externalMembers(): HasMany
    {
        return $this->hasMany(AchievementExternalMember::class, 'achievement_id');
    }

    public function toFrontendArray(): array
    {
        return array_merge([
            'id' => $this->id,
            'delegationId' => $this->delegation_id ?: null,
            'title' => $this->title ?: null,
            'competitionTitle' => $this->competition_title,
            'branch' => $this->branch ?: null,
            'organizer' => $this->organizer,
            'category' => $this->category,
            'level' => $this->level,
            'rank' => $this->rank,
            'year' => (int) $this->year,
            'achievedAt' => $this->achieved_at,
            'participationType' => $this->participation_type,
            'teamName' => $this->team_name ?: null,
            'submitterStudentId' => $this->submitter_student_id,
            'certificateFile' => $this->certificate_file,
            'certificatePreview' => $this->certificate_preview ?: null,
            'charterFile' => $this->charter_file ?? '',
            'photoFile' => $this->photo_file ?? '',
            'photoPreview' => $this->photo_preview ?: null,
            'summary' => $this->summary,
            'status' => $this->status,
            'revisionNote' => $this->revision_note ?: null,
            'verifiedBy' => $this->verified_by ?: null,
            'createdAt' => optional($this->created_at)->toIso8601String() ?? now()->toIso8601String(),
        ], $this->formatTeamAndAdvisor());
    }
}
