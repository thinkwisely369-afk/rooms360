<?php

namespace App\Observers;

use App\Models\Property;
use App\Jobs\SyncPropertyWithB360;
use Illuminate\Support\Facades\Log;

class PropertyObserver
{
    /**
     * Handle the Property "updated" event.
     */
    public function updated(Property $property): void
    {
        // Check if the status was changed to 'approved'
        if ($property->wasChanged('status') && $property->status === 'approved') {
            Log::info('Property approved. Dispatching B360 sync job for: ' . $property->registration_id);
            SyncPropertyWithB360::dispatch($property);
        }
    }
}
