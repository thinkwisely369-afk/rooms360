<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckAdvancedPlan
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        // Check if user is logged in and has a property with the advanced plan
        if (!$user || !$user->property_id || $user->property->plan !== 'advanced') {
            return response()->json([
                'message' => 'Access denied. This feature requires the Advanced Plan.',
                'error' => 'plan_upgrade_required'
            ], 403);
        }

        return $next($request);
    }
}
