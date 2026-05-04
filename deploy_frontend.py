import paramiko
import os

HOST = "198.251.81.14"
PORT = 25552
USER = "rooms360"
PASSWORD = "DkScruYM8fmQ2aLWnUxz"
REMOTE_BASE = "/home/rooms360/public_html"
LOCAL_DIST = os.path.join(os.path.dirname(__file__), "dist")


def upload_dir(sftp, local_dir, remote_dir):
    try:
        sftp.stat(remote_dir)
    except FileNotFoundError:
        sftp.mkdir(remote_dir)

    for entry in os.listdir(local_dir):
        local_path = os.path.join(local_dir, entry)
        remote_path = remote_dir + "/" + entry
        if os.path.isdir(local_path):
            upload_dir(sftp, local_path, remote_path)
        else:
            print(f"  {remote_path}")
            sftp.put(local_path, remote_path)


def main():
    print("=== Frontend deploy ===\n")

    ssh = paramiko.SSHClient()
    ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    ssh.connect(HOST, port=PORT, username=USER, password=PASSWORD)
    sftp = ssh.open_sftp()

    print("Uploading dist/ contents...")
    upload_dir(sftp, LOCAL_DIST, REMOTE_BASE)

    sftp.close()
    ssh.close()
    print("\nFrontend deploy complete!")


if __name__ == "__main__":
    main()
