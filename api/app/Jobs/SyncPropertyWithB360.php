<?php

namespace App\Jobs;

use App\Models\Property;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class SyncPropertyWithB360 implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    protected $property;

    /**
     * Create a new job instance.
     */
    public function __construct(Property $property)
    {
        $this->property = $property;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        $apiUrl   = config('services.b360.api_url', 'https://b360.lk/api_back/api/v1/affiliate/sync');
        $apiToken = config('services.b360.api_token');

        if (!$apiToken) {
            Log::warning('B360 API Token not set. Skipping sync for property: ' . $this->property->registration_id);
            return;
        }

        try {
            $response = Http::withToken($apiToken)
                ->post($apiUrl, [
                    'hotel_unique_id' => $this->property->registration_id,
                    'agent_code'      => $this->property->b360_agent_code,
                ]);

            if ($response->successful()) {
                Log::info('Successfully linked hotel with B360. Hotel ID: ' . $this->property->id);
            } else {
                Log::error('B360 System Error: Failed to receive affiliate link for Hotel ID ' . $this->property->id . '. Status: ' . $response->status() . ' Response: ' . $response->body());
                $this->fail(new \Exception('B360 Sync Failed: ' . $response->body()));
            }
        } catch (\Exception $e) {
            Log::error('Critical Error: B360 Sync connection failed for Hotel ID ' . $this->property->id . '. Message: ' . $e->getMessage());
            throw $e;
        }
    }
}
