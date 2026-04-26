import paramiko
from pathlib import Path

host = '198.251.81.14'
port = 25552
user = 'rooms360'
pw = 'DkScruYM8fmQ2aLWnUxz'
local_dist = Path(r'e:\projects\hotel-harmony-hub-main\hotel-harmony-hub-main\dist')
remote_root = '/home/rooms360/domains/hms.rooms360.lk/public_html'

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(host, port=port, username=user, password=pw, timeout=15)
sftp = ssh.open_sftp()

def remote_exists(path):
    try:
        sftp.stat(path)
        return True
    except FileNotFoundError:
        return False

def ensure_remote_dir(path):
    if path == remote_root or remote_exists(path):
        return
    parent = path.rsplit('/', 1)[0]
    ensure_remote_dir(parent)
    sftp.mkdir(path)

uploaded = 0
for local_file in sorted(local_dist.rglob('*')):
    if local_file.is_file():
        rel_posix = local_file.relative_to(local_dist).as_posix()
        remote_path = remote_root + '/' + rel_posix
        remote_dir = remote_path.rsplit('/', 1)[0]
        ensure_remote_dir(remote_dir)
        sftp.put(str(local_file), remote_path)
        print(f'  OK {rel_posix}')
        uploaded += 1

sftp.close()
ssh.close()
print(f'\nDone — {uploaded} files uploaded')
