<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class LogoController extends Controller
{
    public function upload(Request $request)
    {
        $request->validate([
            'logo' => 'required|file|mimes:webp,png,jpeg,jpg,gif|max:2048',
        ]);

        $user = $request->user();

        // Delete the previous logo if it exists
        if ($user->logo_path) {
            Storage::disk('public')->delete($user->logo_path);
        }

        $path = $request->file('logo')->storeAs(
            'logos',
            $user->id . '.webp',
            'public'
        );

        $user->update(['logo_path' => $path]);

        return [
            'logoUrl' => Storage::disk('public')->url($path),
        ];
    }

    public function remove(Request $request)
    {
        $user = $request->user();

        if ($user->logo_path) {
            Storage::disk('public')->delete($user->logo_path);
            $user->update(['logo_path' => null]);
        }

        return ['message' => 'Logo removed'];
    }
}
