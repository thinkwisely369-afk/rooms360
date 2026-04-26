<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    private function formatUser(User $user): array
    {
        return [
            'id'        => (string) $user->id,
            'name'      => $user->name,
            'email'     => $user->email,
            'role'      => $user->role,
            'hotelName' => $user->hotel_name,
            'hotelId'   => $user->hotel_id,
            'logoUrl'   => $user->logo_path
                            ? Storage::disk('public')->url($user->logo_path)
                            : null,
        ];
    }

    public function login(Request $request)
    {
        $request->validate([
            'email'    => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $request->email)->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        if ($user->status === 'pending') {
            throw ValidationException::withMessages([
                'email' => ['Your account is pending admin approval. You will receive an email once approved.'],
            ]);
        }

        if ($user->status === 'rejected') {
            throw ValidationException::withMessages([
                'email' => ['Your account registration has been rejected. Please contact support.'],
            ]);
        }

        return [
            'user'  => $this->formatUser($user),
            'token' => $user->createToken('auth_token')->plainTextToken,
        ];
    }

    public function register(Request $request)
    {
        $request->validate([
            'name'       => 'required|string|max:255',
            'email'      => 'required|string|email|max:255|unique:users',
            'password'   => 'required|string|min:8',
            'hotel_name' => 'required|string',
        ]);

        User::create([
            'name'       => $request->name,
            'email'      => $request->email,
            'password'   => Hash::make($request->password),
            'role'       => 'admin',
            'status'     => 'pending',
            'hotel_name' => $request->hotel_name,
            'hotel_id'   => 'H' . time(),
        ]);

        return response()->json(['message' => 'Registration submitted. You will receive an email once your account is approved.'], 201);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return ['message' => 'Logged out'];
    }
}
