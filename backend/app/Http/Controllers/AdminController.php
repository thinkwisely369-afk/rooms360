<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class AdminController extends Controller
{
    private function isAdmin(Request $request): bool
    {
        return $request->user()?->role === 'superadmin';
    }

    public function hotels(Request $request)
    {
        if (!$this->isAdmin($request)) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        return User::orderBy('created_at', 'desc')->get()->map(fn($u) => [
            'id'        => (string) $u->id,
            'name'      => $u->name,
            'email'     => $u->email,
            'role'      => $u->role,
            'status'    => $u->status,
            'hotelName' => $u->hotel_name,
            'hotelId'   => $u->hotel_id,
            'createdAt' => $u->created_at,
        ]);
    }

    public function pending(Request $request)
    {
        if (!$this->isAdmin($request)) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        return User::where('status', 'pending')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn($u) => [
                'id'        => (string) $u->id,
                'name'      => $u->name,
                'email'     => $u->email,
                'role'      => $u->role,
                'status'    => $u->status,
                'hotelName' => $u->hotel_name,
                'hotelId'   => $u->hotel_id,
                'createdAt' => $u->created_at,
            ]);
    }

    public function approve(Request $request, $id)
    {
        if (!$this->isAdmin($request)) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $user = User::findOrFail($id);

        $password = Str::random(10);
        $user->update([
            'status'   => 'approved',
            'password' => Hash::make($password),
        ]);

        try {
            $htmlContent = view('emails.account_approved', [
                'hotelName' => $user->hotel_name ?? $user->name,
                'email'     => $user->email,
                'password'  => $password,
                'ownerName' => $user->name,
            ])->render();

            Http::withHeaders([
                'api-key'      => env('BREVO_API_KEY'),
                'Content-Type' => 'application/json',
            ])->post('https://api.brevo.com/v3/smtp/email', [
                'sender'      => ['name' => 'HotelOS', 'email' => 'noreply@hms.rooms360.lk'],
                'to'          => [['email' => $user->email, 'name' => $user->name]],
                'subject'     => 'Your HotelOS Account Has Been Approved',
                'htmlContent' => $htmlContent,
            ])->throw();
        } catch (\Throwable $e) {
            \Log::error('Approval email failed: ' . $e->getMessage());
        }

        return response()->json(['message' => 'Account approved and email sent.']);
    }

    public function reject(Request $request, $id)
    {
        if (!$this->isAdmin($request)) {
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $user = User::findOrFail($id);
        $user->update(['status' => 'rejected']);

        return response()->json(['message' => 'Account rejected.']);
    }
}
