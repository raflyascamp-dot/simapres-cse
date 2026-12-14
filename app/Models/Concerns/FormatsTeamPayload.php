<?php

namespace App\Models\Concerns;

trait FormatsTeamPayload
{
    /**
     * Format Pilkom & external team members alongside advisor metadata
     * into the camelCase contract expected by the React frontend.
     *
     * @return array<string, mixed>
     */
    protected function formatTeamAndAdvisor(): array
    {
        return [
            'pilkomMembers' => $this->pilkomMembers->map(function ($member) {
                return [
                    'studentId' => $member->student_id,
                    'roleInTeam' => $member->role_in_team,
                    'confirmationStatus' => $member->confirmation_status,
                    'confirmedAt' => $member->confirmed_at,
                ];
            })->values()->all(),
            'externalMembers' => $this->externalMembers->map(function ($ext) {
                return [
                    'id' => $ext->ext_id,
                    'name' => $ext->name,
                    'nim' => $ext->nim,
                    'department' => $ext->department,
                    'roleInTeam' => $ext->role_in_team,
                ];
            })->values()->all(),
            'advisor' => [
                'type' => $this->advisor_type,
                'lecturerId' => $this->advisor_lecturer_id,
                'name' => $this->advisor_name,
                'institution' => $this->advisor_institution,
            ],
        ];
    }
}
