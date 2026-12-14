<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Competition extends Model
{
    protected $table = 'competitions';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'id',
        'title',
        'organizer',
        'category',
        'branches',
        'level',
        'level_label',
        'deadline',
        'deadline_label',
        'event_date',
        'guide_url',
        'poster_url',
        'description',
        'is_open',
    ];

    protected $casts = [
        'branches' => 'array',
        'is_open' => 'boolean',
    ];

    public function toFrontendArray(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'organizer' => $this->organizer,
            'category' => $this->category,
            'branches' => $this->branches ?? [],
            'level' => $this->level,
            'levelLabel' => $this->level_label ?: null,
            'deadline' => $this->deadline ?? '',
            'deadlineLabel' => $this->deadline_label ?: null,
            'eventDate' => $this->event_date ?? '',
            'guideUrl' => $this->guide_url,
            'posterUrl' => $this->poster_url ?: null,
            'description' => $this->description,
            'isOpen' => (bool) $this->is_open,
        ];
    }
}
