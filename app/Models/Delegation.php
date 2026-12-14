<?php

namespace App\Models;

use App\Models\Concerns\FormatsTeamPayload;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Delegation extends Model
{
    use FormatsTeamPayload;

    protected $table = 'delegations';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'competition_id',
        'competition_title',
        'branch',
        'organizer',
        'category',
        'level',
        'participation_type',
        'team_name',
        'submitter_student_id',
        'advisor_type',
        'advisor_lecturer_id',
        'advisor_name',
        'advisor_institution',
        'registration_proof_name',
        'registration_proof_data',
        'notes',
        'status',
        'revision_note',
        'verified_by',
    ];

    public function pilkomMembers(): HasMany
    {
        return $this->hasMany(DelegationPilkomMember::class, 'delegation_id');
    }

    public function externalMembers(): HasMany
    {
        return $this->hasMany(DelegationExternalMember::class, 'delegation_id');
    }

    public function toFrontendArray(): array
    {
        return array_merge([
            'id' => $this->id,
            'competitionId' => $this->competition_id ?: null,
            'competitionTitle' => $this->competition_title,
            'branch' => $this->branch ?: null,
            'organizer' => $this->organizer,
            'category' => $this->category,
            'level' => $this->level,
            'participationType' => $this->participation_type,
            'teamName' => $this->team_name ?: null,
            'submitterStudentId' => $this->submitter_student_id,
            'registrationProofName' => $this->registration_proof_name,
            'registrationProofData' => $this->registration_proof_data ?: null,
            'notes' => $this->notes ?? '',
            'status' => $this->status,
            'revisionNote' => $this->revision_note ?: null,
            'verifiedBy' => $this->verified_by ?: null,
            'createdAt' => optional($this->created_at)->toIso8601String() ?? now()->toIso8601String(),
            'updatedAt' => optional($this->updated_at)->toIso8601String() ?? now()->toIso8601String(),
        ], $this->formatTeamAndAdvisor());
    }
}
