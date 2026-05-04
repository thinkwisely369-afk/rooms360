<x-mail::message>
# Welcome to Rooms360, {{ $user->name }}!

We are excited to have you onboard. Your hotel registration for **{{ $property->name }}** has been received and is currently being processed.

Your unique Hotel ID is: **{{ $property->registration_id }}**

You can now access your dashboard to manage your property, rooms, and bookings.

<x-mail::panel>
**Your Login Credentials:**
- **URL:** [https://rooms360.lk/login](https://rooms360.lk/login)
- **Username:** {{ $user->email }}
- **Temporary Password:** `{{ $tempPassword }}`
</x-mail::panel>

*For security reasons, we strongly recommend that you change your password immediately after your first login.*

<x-mail::button :url="'https://rooms360.lk/login'">
Go to Dashboard
</x-mail::button>

If you have any questions, feel free to reply to this email.

Thanks,<br>
{{ config('app.name') }} Team
</x-mail::message>
