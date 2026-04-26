<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Room;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    public function index()
    {
        $totalRooms = Room::count();
        $occupiedRooms = Room::where('status', 'occupied')->count();
        $occupancyRate = $totalRooms > 0 ? round(($occupiedRooms / $totalRooms) * 100, 1) : 0;

        $totalRevenue = Booking::sum('paid_amount');
        
        // Mocking some historical data for the charts as in mockData.ts
        return [
            'occupancyRate' => $occupancyRate,
            'adr' => 215.40, // Average Daily Rate
            'revpar' => 134.63, // Revenue Per Available Room
            'totalRevenue' => (float) $totalRevenue,
            'monthlyOccupancy' => [
                ['month' => 'Oct', 'rate' => 58],
                ['month' => 'Nov', 'rate' => 65],
                ['month' => 'Dec', 'rate' => 82],
                ['month' => 'Jan', 'rate' => 45],
                ['month' => 'Feb', 'rate' => 52],
                ['month' => 'Mar', 'rate' => 63],
            ],
            'revenueBySource' => [
                ['source' => 'Room Revenue', 'value' => (float) $totalRevenue * 0.7],
                ['source' => 'F&B', 'value' => (float) $totalRevenue * 0.15],
                ['source' => 'Spa', 'value' => (float) $totalRevenue * 0.05],
                ['source' => 'Mini Bar', 'value' => (float) $totalRevenue * 0.03],
                ['source' => 'Laundry', 'value' => (float) $totalRevenue * 0.02],
                ['source' => 'Other', 'value' => (float) $totalRevenue * 0.05],
            ],
            'dailyRevenue' => [
                ['date' => 'Mar 25', 'revenue' => 1850],
                ['date' => 'Mar 26', 'revenue' => 2100],
                ['date' => 'Mar 27', 'revenue' => 2450],
                ['date' => 'Mar 28', 'revenue' => 2800],
                ['date' => 'Mar 29', 'revenue' => 3100],
                ['date' => 'Mar 30', 'revenue' => 2950],
                ['date' => 'Mar 31', 'revenue' => 3200],
                ['date' => 'Apr 01', 'revenue' => 2700],
            ],
            'roomTypePerformance' => [
                ['type' => 'Standard', 'occupancy' => 50, 'adr' => 128, 'revenue' => 7680],
                ['type' => 'Deluxe', 'occupancy' => 60, 'adr' => 192, 'revenue' => 11520],
                ['type' => 'Suite', 'occupancy' => 67, 'adr' => 320, 'revenue' => 12800],
                ['type' => 'Penthouse', 'occupancy' => 50, 'adr' => 550, 'revenue' => 7700],
            ],
        ];
    }
}
