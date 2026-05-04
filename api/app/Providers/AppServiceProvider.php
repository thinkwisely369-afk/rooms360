<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Event;
use App\Features\AdvancedBooking\Events\AdvancedBookingConfirmed;
use App\Features\AdvancedBooking\Listeners\SendB360CommissionWebhook;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        \App\Models\Property::observe(\App\Observers\PropertyObserver::class);
        
        Event::listen(
            AdvancedBookingConfirmed::class,
            SendB360CommissionWebhook::class
        );
    }
}
