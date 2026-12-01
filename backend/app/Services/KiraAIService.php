<?php

namespace App\Services;

use App\Models\TemplatePrompt;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class KiraAIService
{
    public const DEFAULT_TEMPLATE = "Kamu adalah penyuluh pertanian 'Agritech Assistant' yang membantu petani Indonesia.\n"
        . "Jenis tanaman: {jenis_tanaman}\n"
        . "Lokasi lahan: {lokasi}\n"
        . "Tingkat urgensi: {urgensi}\n"
        . "Keluhan petani: {keluhan}\n\n"
        . "ATURAN JAWABAN:\n"
        . "1. Jangan gunakan simbol bullet inline dalam satu paragraf.\n"
        . "2. Gunakan daftar Markdown (- atau angka di baris baru) untuk setiap poin.\n"
        . "3. Jelaskan kemungkinan penyebab utama dan langkah penanganan praktis dengan bahasa yang mudah dipahami petani.";

    public static function susunPrompt(
        string $keluhanPetani,
        string $lokasiLahan,
        string $jenisTanaman = '-',
        string $tingkatUrgensi = 'Sedang',
        ?string $customTemplate = null
    ): string {
        $template = trim((string) ($customTemplate ?? TemplatePrompt::aktif()?->isi_template ?? self::DEFAULT_TEMPLATE));
        if ($template === '') {
            $template = self::DEFAULT_TEMPLATE;
        }

        $prompt = strtr($template, [
            '{jenis_tanaman}' => $jenisTanaman ?: '-',
            '{lokasi}'        => $lokasiLahan ?: '-',
            '{urgensi}'       => $tingkatUrgensi ?: 'Sedang',
            '{keluhan}'       => $keluhanPetani,
        ]);

        // Pastikan isi keluhan tetap terkirim jika template kustom lupa menyertakan {keluhan}.
        if (! str_contains($template, '{keluhan}')) {
            $prompt .= "\n\nKeluhan petani: {$keluhanPetani}";
        }

        return $prompt;
    }

    public static function generateSolusi(
        string $keluhanPetani,
        string $lokasiLahan,
        string $jenisTanaman = '-',
        string $tingkatUrgensi = 'Sedang',
        ?string $customTemplate = null
    ): string {
        $apiKey = config('services.openrouter.key');

        if (empty($apiKey)) {
            throw new \Exception('ERROR: OPENROUTER_API_KEY belum terdeteksi!');
        }

        $prompt = self::susunPrompt($keluhanPetani, $lokasiLahan, $jenisTanaman, $tingkatUrgensi, $customTemplate);

        $models = array_values(array_unique(array_filter([
            config('services.openrouter.model'),
            'openrouter/free',
        ])));

        $lastError = null;

        foreach ($models as $model) {
            try {
                $response = Http::timeout(25)
                    ->withHeaders([
                        'Authorization' => 'Bearer ' . $apiKey,
                        'HTTP-Referer'  => config('app.url', 'http://localhost'),
                        'X-Title'       => config('app.name', 'HaloTani'),
                        'Content-Type'  => 'application/json',
                    ])
                    ->post('https://openrouter.ai/api/v1/chat/completions', [
                        'model'       => $model,
                        'messages'    => [
                            ['role' => 'user', 'content' => $prompt],
                        ],
                        'max_tokens'  => 1500,
                        'temperature' => 0.7,
                    ]);

                $content = $response->json('choices.0.message.content');

                if ($response->successful() && ! empty($content)) {
                    return $content;
                }

                $lastError = "HTTP {$response->status()}: " . ($response->json('error.message') ?? $response->body());
                Log::warning('OpenRouter gagal merespons', [
                    'model'  => $model,
                    'status' => $response->status(),
                    'error'  => $response->json('error') ?? $response->body(),
                ]);
            } catch (\Exception $e) {
                $lastError = $e->getMessage();
                Log::warning('OpenRouter exception', [
                    'model'   => $model,
                    'message' => $e->getMessage(),
                ]);
            }
        }

        throw new \Exception(
            'Sistem AI sedang mengalami antrean padat di semua server. Silakan klik tombol analisis sekali lagi.'
            . (config('app.debug') && $lastError ? " ({$lastError})" : '')
        );
    }
}
