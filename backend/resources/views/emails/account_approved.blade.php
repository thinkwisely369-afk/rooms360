<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Account Approved</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #f4f4f5; margin: 0; padding: 32px 16px; }
    .card { max-width: 520px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
    .header { background: #0f172a; padding: 32px; text-align: center; }
    .header h1 { color: #ffffff; font-size: 22px; margin: 0; letter-spacing: -0.3px; }
    .header p { color: #94a3b8; font-size: 13px; margin: 6px 0 0; }
    .body { padding: 32px; }
    .body p { color: #374151; font-size: 15px; line-height: 1.6; margin: 0 0 16px; }
    .creds { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px 24px; margin: 24px 0; }
    .creds .row { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid #e2e8f0; }
    .creds .row:last-child { border-bottom: none; padding-bottom: 0; }
    .creds .label { color: #64748b; font-size: 13px; font-weight: 500; }
    .creds .value { color: #0f172a; font-size: 14px; font-weight: 600; font-family: monospace; }
    .btn { display: inline-block; background: #0f172a; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 8px; font-size: 14px; font-weight: 600; margin: 8px 0 24px; }
    .footer { border-top: 1px solid #f1f5f9; padding: 20px 32px; text-align: center; }
    .footer p { color: #94a3b8; font-size: 12px; margin: 0; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1>🏨 HotelOS</h1>
      <p>Hotel Management System</p>
    </div>
    <div class="body">
      <p>Hi <strong>{{ $ownerName }}</strong>,</p>
      <p>Great news! Your hotel account for <strong>{{ $hotelName }}</strong> has been reviewed and <strong>approved</strong>. You can now sign in and start managing your property.</p>

      <div class="creds">
        <div class="row">
          <span class="label">Login URL</span>
          <span class="value">hms.rooms360.lk</span>
        </div>
        <div class="row">
          <span class="label">Email</span>
          <span class="value">{{ $email }}</span>
        </div>
        <div class="row">
          <span class="label">Password</span>
          <span class="value">{{ $password }}</span>
        </div>
      </div>

      <p style="font-size:13px; color:#64748b;">For security, please change your password after your first login.</p>

      <a href="https://hms.rooms360.lk" class="btn">Sign In to HotelOS →</a>

      <p style="font-size:13px; color:#64748b;">If you did not register for this service, please ignore this email.</p>
    </div>
    <div class="footer">
      <p>© {{ date('Y') }} HotelOS · hms.rooms360.lk</p>
    </div>
  </div>
</body>
</html>
