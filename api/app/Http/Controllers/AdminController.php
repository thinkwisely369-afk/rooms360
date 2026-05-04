<?php

namespace App\Http\Controllers;

use App\Models\Property;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class AdminController extends Controller
{
    /**
     * List all pending property registrations.
     */
    public function getPendingProperties()
    {
        Log::info('Admin: fetching pending properties');
        $properties = Property::where('status', 'pending')->get();
        return response()->json($properties);
    }

    /**
     * Approve a property registration.
     */
    public function approveProperty($id)
    {
        Log::info('Admin: approving property ' . $id);
        $property = Property::findOrFail($id);
        $property->status = 'approved';
        $property->save();

        return response()->json(['message' => 'Property approved successfully', 'property' => $property]);
    }

    /**
     * Reject a property registration.
     */
    public function rejectProperty($id)
    {
        Log::info('Admin: rejecting property ' . $id);
        $property = Property::findOrFail($id);
        $property->status = 'rejected';
        $property->save();

        return response()->json(['message' => 'Property rejected successfully', 'property' => $property]);
    }

    /**
     * Permanently delete a property.
     */
    public function deleteProperty($id)
    {
        Log::info('Admin: deleting property ' . $id);
        $property = Property::findOrFail($id);
        $property->delete();

        return response()->json(['message' => 'Property deleted successfully']);
    }

    /**
     * List all properties (for admin overview).
     */
    public function getAllProperties()
    {
        $properties = Property::all();
        return response()->json($properties);
    }
}
