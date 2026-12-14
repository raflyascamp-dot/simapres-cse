<?php

namespace App\Support;

use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MediaStorage
{
    /**
     * Converts an incoming base64 bitmap data URI into a persisted file on the public disk
     * and returns its `/storage/...` URL, passing through existing static paths or SVG URIs.
     */
    public static function persistIncomingMedia(?string $value, string $folder): ?string
    {
        if ($value === null || trim($value) === '') {
            return null;
        }

        if (preg_match('/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/is', $value, $matches)) {
            $ext = strtolower($matches[1]) === 'jpeg' ? 'jpg' : strtolower($matches[1]);
            $binary = base64_decode(str_replace(' ', '+', $matches[2]), true);
            if ($binary === false) {
                return null;
            }

            $filename = sprintf('uploads/%s/%s.%s', trim($folder, '/'), Str::uuid()->toString(), $ext);
            Storage::disk('public')->put($filename, $binary);

            return '/storage/' . $filename;
        }

        return $value;
    }
}
