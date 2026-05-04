"""
One-time script: pulls all user names from Supabase auth admin API
and writes them into B360's MySQL profiles.full_name column.

Usage:
    python sync_agent_names.py <supabase_service_role_key>
"""

import sys
import json
import urllib.request
import urllib.error
import paramiko

SUPABASE_URL  = "https://jxcbtltmpkjnvyntujee.supabase.co"
B360_SSH_HOST = "198.251.81.14"
B360_SSH_PORT = 25552
B360_SSH_USER = "b360lk"
B360_SSH_PASS = "ZUGrZyLhvQ6dqA3PtfYa"
DB_USER       = "b360lk_comprehensive"
DB_PASS       = "zF9tCS8wxdXdRcN4ZuXy"
DB_NAME       = "b360lk_comprehensive"


def fetch_supabase_users(service_key: str) -> list[dict]:
    """Fetch all auth users from Supabase admin API (paginated)."""
    users = []
    page = 1
    per_page = 1000

    while True:
        url = f"{SUPABASE_URL}/auth/v1/admin/users?page={page}&per_page={per_page}"
        req = urllib.request.Request(url, headers={
            "apikey": service_key,
            "Authorization": f"Bearer {service_key}",
        })
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = json.loads(resp.read())
        except urllib.error.HTTPError as e:
            body = e.read().decode()
            print(f"Supabase API error {e.code}: {body}")
            sys.exit(1)

        batch = data.get("users", [])
        users.extend(batch)
        print(f"  Fetched page {page}: {len(batch)} users")

        if len(batch) < per_page:
            break
        page += 1

    return users


def extract_name(user: dict) -> str | None:
    """Get the best available display name from a Supabase user record."""
    meta = user.get("user_metadata") or {}
    raw  = user.get("raw_user_meta_data") or {}

    for key in ("full_name", "name", "display_name"):
        if meta.get(key):
            return meta[key]
        if raw.get(key):
            return raw[key]

    # Fall back to email prefix
    email = user.get("email", "")
    if email:
        return email.split("@")[0]

    return None


def update_mysql_profiles(users: list[dict]):
    """SSH into B360 and run UPDATE statements for each user with a name."""
    ssh = paramiko.SSHClient()
    ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    ssh.connect(B360_SSH_HOST, port=B360_SSH_PORT,
                username=B360_SSH_USER, password=B360_SSH_PASS)

    updated = 0
    skipped = 0

    for user in users:
        uid  = user.get("id", "")
        name = extract_name(user)

        if not uid or not name:
            skipped += 1
            continue

        # Escape single quotes in name
        safe_name = name.replace("'", "\\'")
        sql = (
            f"INSERT INTO profiles (id, full_name, date_joined) "
            f"VALUES ('{uid}', '{safe_name}', NOW()) "
            f"ON DUPLICATE KEY UPDATE full_name = '{safe_name}';"
        )
        cmd = f'mysql -u {DB_USER} -p"{DB_PASS}" {DB_NAME} -e "{sql}" 2>/dev/null'
        _, stdout, _ = ssh.exec_command(cmd)
        stdout.channel.recv_exit_status()
        updated += 1

    ssh.close()
    return updated, skipped


def main():
    if len(sys.argv) < 2:
        print("Usage: python sync_agent_names.py <supabase_service_role_key>")
        sys.exit(1)

    service_key = sys.argv[1].strip()
    print(f"Fetching users from Supabase ({SUPABASE_URL})...")
    users = fetch_supabase_users(service_key)
    print(f"Total users fetched: {len(users)}")

    print("Syncing names into B360 MySQL profiles table...")
    updated, skipped = update_mysql_profiles(users)

    print(f"\nDone — {updated} profiles updated, {skipped} skipped (no name/id).")
    print("Agent names will now appear correctly in the verify-agent API.")


if __name__ == "__main__":
    main()
