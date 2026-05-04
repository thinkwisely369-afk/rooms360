<?php

namespace App\Http\Controllers;

use App\Models\Property;
use App\Models\User;
use App\Http\Requests\StorePropertyRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;

class PropertyController extends Controller
{
    public function index()
    {
        $properties = Property::where('status', 'approved')->get();
        return response()->json($properties);
    }

    public function verifyAgent($code)
    {
        try {
            $baseUrl = rtrim(config('services.b360.verify_url', 'https://b360.lk/api/v1/verify-agent'), '/');
            $token   = config('services.b360.api_token');

            $builder = \Illuminate\Support\Facades\Http::timeout(10);
            if ($token) {
                $builder = $builder->withToken($token);
            }

            $response = $builder->get("{$baseUrl}/{$code}");
            
            if ($response->status() === 404) {
                return response()->json(['message' => 'Cannot find an agent'], 404);
            }

            $data = $response->json();
            
            if (isset($data['status']) && $data['status'] === 'found') {
                return response()->json([
                    'success' => true,
                    'agent_name' => $data['agent_name'] ?? 'Unknown Agent'
                ]);
            }

            return response()->json(['message' => 'Cannot find an agent'], 404);
        } catch (\Exception $e) {
            Log::error('B360 Agent Verification Error: ' . $e->getMessage());
            return response()->json(['message' => 'Verification service unavailable'], 503);
        }
    }

    public function store(StorePropertyRequest $request)
    {
        Log::info('Property registration request received', $request->except(['mainImage', 'otherImages', 'govDoc']));

        // 1. Process Images
        $mainImagePath = $request->file('mainImage')->store('properties/main', 'public');
        
        $otherImagesPaths = [];
        foreach ($request->file('otherImages') as $image) {
            $otherImagesPaths[] = $image->store('properties/others', 'public');
        }

        $govDocPath = $request->file('govDoc')->store('properties/docs', 'local');

        // 2. Generate Unique Registration ID (3 letters + 2 numbers)
        $registrationId = $this->generateUniqueId();

        // 3. Create Property
        $property = Property::create([
            'registration_id' => $registrationId,
            'name' => $request->hotelName,
            'owner_name' => $request->ownerName,
            'email' => $request->email,
            'phone' => $request->phone,
            'address' => $request->address,
            'city' => $request->city,
            'district' => $request->district,
            'ac_rooms' => $request->acRooms,
            'non_ac_rooms' => $request->nonAcRooms,
            'total_rooms' => $request->acRooms + $request->nonAcRooms,
            'description' => $request->description,
            'main_image' => $mainImagePath,
            'other_images' => $otherImagesPaths,
            'gov_doc' => $govDocPath,
            'quality_rating' => $request->quality_rating ?? 0,
            'b360_agent_code' => $request->agentCode,
            'privacy_badges' => $request->privacyBadges ?? [],
            'status' => 'pending',
        ]);

        // 4. Create User Account
        $tempPassword = Str::random(10);
        $user = User::where('email', $request->email)->first();

        if (!$user) {
            $user = User::create([
                'name' => $request->ownerName,
                'email' => $request->email,
                'password' => Hash::make($tempPassword),
                'role' => 'hotel_owner',
                'property_id' => $property->id,
            ]);
        } else {
            $user->update([
                'role' => 'hotel_owner',
                'property_id' => $property->id,
            ]);
            // If user exists, we might not want to reset password, 
            // but the request says "create a User Account... notify them with credentials"
            // For now, I'll reset it if they are becoming a hotel owner for the first time or reuse if relevant.
            // But let's assume if they already exist, we send the new temp password anyway or keep existing if they are already owner.
            $user->password = Hash::make($tempPassword);
            $user->save();
        }

        // 4. Send Welcome Email via Brevo HTTP API (SMTP ports are blocked on this host)
        $this->sendWelcomeEmail($user, $property, $tempPassword);

        return response()->json([
            'message' => 'Hotel registered successfully',
            'registrationId' => $registrationId,
            'property' => $property
        ], 201);
    }

    private function generateUniqueId()
    {
        do {
            $id = strtoupper(Str::random(3)) . rand(10, 99);
        } while (Property::where('registration_id', $id)->exists());
        
        return $id;
    }

    private function sendWelcomeEmail($user, $property, $tempPassword)
    {
        $apiKey = config('services.brevo.key');
        if (!$apiKey) {
            Log::warning('Brevo API key not set — skipping welcome email');
            return;
        }

        $html = '
<!DOCTYPE html>
<html>
<body style="font-family:Arial,sans-serif;background:#f4f4f4;padding:20px">
  <div style="max-width:600px;margin:auto;background:#fff;border-radius:10px;padding:30px">
    <h2 style="color:#059669">Welcome to Rooms360!</h2>
    <p>Dear <strong>' . htmlspecialchars($user->name) . '</strong>,</p>
    <p>Your hotel <strong>' . htmlspecialchars($property->name) . '</strong> has been successfully registered on Rooms360.</p>
    <p>Your registration ID is: <strong style="font-size:20px;color:#059669;letter-spacing:2px">' . $property->registration_id . '</strong></p>
    <hr style="margin:20px 0">
    <h3>Your Login Credentials</h3>
    <table style="width:100%;border-collapse:collapse">
      <tr><td style="padding:8px;background:#f9f9f9"><strong>Email</strong></td><td style="padding:8px">' . htmlspecialchars($user->email) . '</td></tr>
      <tr><td style="padding:8px"><strong>Temporary Password</strong></td><td style="padding:8px;font-family:monospace;font-size:16px">' . $tempPassword . '</td></tr>
    </table>
    <p style="color:#dc2626;font-size:13px">Please log in and change your password immediately.</p>
    <a href="https://rooms360.lk/login" style="display:inline-block;margin-top:15px;padding:12px 24px;background:#059669;color:#fff;text-decoration:none;border-radius:6px">Access Your Dashboard</a>
    <hr style="margin:20px 0">
    <p style="color:#666;font-size:12px">Your property is pending admin review. You will be notified once approved.</p>
    <p style="color:#666;font-size:12px">The Rooms360 Team</p>
  </div>
</body>
</html>';

        $payload = json_encode([
            'sender'      => ['name' => 'Rooms360', 'email' => 'noreply@rooms360.lk'],
            'to'          => [['email' => $user->email, 'name' => $user->name]],
            'subject'     => 'Welcome to Rooms360 — Your Hotel Registration ID: ' . $property->registration_id,
            'htmlContent' => $html,
        ]);

        $ch = curl_init('https://api.brevo.com/v3/smtp/email');
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST           => true,
            CURLOPT_POSTFIELDS     => $payload,
            CURLOPT_HTTPHEADER     => [
                'api-key: ' . $apiKey,
                'Content-Type: application/json',
                'Accept: application/json',
            ],
            CURLOPT_TIMEOUT        => 15,
        ]);

        $response = curl_exec($ch);
        $status   = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($status >= 200 && $status < 300) {
            Log::info('Welcome email sent to ' . $user->email . ' via Brevo');
        } else {
            Log::error('Brevo email failed (' . $status . '): ' . $response);
        }
    }

    public function show(Property $property)
    {
        return response()->json($property);
    }

    public function update(Request $request, Property $property)
    {
        $property->update($request->all());
        return response()->json($property);
    }

    public function getAffiliate(Request $request)
    {
        $hotelId = $request->user()->property_id;
        
        $affiliate = DB::table('hotel_affiliate_links')->where('hotel_id', $hotelId)->first();
        
        if (!$affiliate) {
            // Fallback to property-stored agent if mapping doesn't exist yet
            $property = $request->user()->property;
            return response()->json([
                'agent_name'  => $property->agent_name ?? 'B360 Support',
                'agent_phone' => $property->agent_phone ?? '94770000000',
            ]);
        }

        return response()->json([
            'agent_name'  => $affiliate->agent_name ?? 'B360 Agent',
            'agent_phone' => $affiliate->agent_phone ?? '94770000000',
        ]);
    }
}
