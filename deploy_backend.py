import paramiko
import os

HOST = "198.251.81.14"
PORT = 25552
USER = "rooms360"
PASSWORD = "DkScruYM8fmQ2aLWnUxz"
REMOTE_BASE = "/home/rooms360/public_html/api"
LOCAL_BASE = os.path.join(os.path.dirname(__file__), "api")

FILES_TO_UPLOAD = [
    ("app/Http/Controllers/PropertyController.php", "app/Http/Controllers/PropertyController.php"),
    ("app/Http/Controllers/ReviewController.php",   "app/Http/Controllers/ReviewController.php"),
    ("app/Http/Requests/StorePropertyRequest.php",  "app/Http/Requests/StorePropertyRequest.php"),
    ("app/Models/Property.php",                     "app/Models/Property.php"),
    ("app/Models/Review.php",                       "app/Models/Review.php"),
    ("app/Observers/PropertyObserver.php",          "app/Observers/PropertyObserver.php"),
    ("app/Jobs/SyncPropertyWithB360.php",           "app/Jobs/SyncPropertyWithB360.php"),
    ("routes/api.php",                              "routes/api.php"),
    ("config/services.php",                         "config/services.php"),
    ("database/migrations/2026_04_24_011236_rename_agent_code_to_b360_agent_code_in_properties_table.php",
     "database/migrations/2026_04_24_011236_rename_agent_code_to_b360_agent_code_in_properties_table.php"),
]

POST_COMMANDS = [
    f"php {REMOTE_BASE}/artisan migrate --force",
    f"php {REMOTE_BASE}/artisan config:clear",
    f"php {REMOTE_BASE}/artisan route:clear",
    f"php {REMOTE_BASE}/artisan config:cache",
    f"php {REMOTE_BASE}/artisan route:cache",
]


def ensure_remote_dir(sftp, remote_dir):
    parts = remote_dir.split("/")
    path = ""
    for part in parts:
        if not part:
            continue
        path = path + "/" + part
        try:
            sftp.stat(path)
        except FileNotFoundError:
            sftp.mkdir(path)


def run(ssh, cmd):
    print(f"  $ {cmd}")
    stdin, stdout, stderr = ssh.exec_command(cmd)
    exit_status = stdout.channel.recv_exit_status()
    out = stdout.read().decode().strip()
    err = stderr.read().decode().strip()
    if out:
        print(f"    {out}")
    if err:
        print(f"    ERR: {err}")
    if exit_status != 0:
        print(f"    [exit {exit_status}]")
    return exit_status


def main():
    print("=== Backend targeted deploy ===\n")

    ssh = paramiko.SSHClient()
    ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    ssh.connect(HOST, port=PORT, username=USER, password=PASSWORD)
    sftp = ssh.open_sftp()

    print("Uploading files...")
    for local_rel, remote_rel in FILES_TO_UPLOAD:
        local_path  = os.path.join(LOCAL_BASE, local_rel.replace("/", os.sep))
        remote_path = f"{REMOTE_BASE}/{remote_rel}"
        remote_dir  = "/".join(remote_path.split("/")[:-1])
        ensure_remote_dir(sftp, remote_dir)
        print(f"  {local_rel}")
        sftp.put(local_path, remote_path)

    sftp.close()

    print("\nRunning post-deploy commands...")
    for cmd in POST_COMMANDS:
        run(ssh, cmd)

    ssh.close()
    print("\nBackend deploy complete!")


if __name__ == "__main__":
    main()
