import paramiko, os

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect('198.251.81.14', port=25552, username='b360lk', password='ZUGrZyLhvQ6dqA3PtfYa')

sftp = ssh.open_sftp()

local_dist = r'e:\projects\lanka-ai-finder-main17\lanka-ai-finder-main17\dist'
remote_root = '/home/b360lk/public_html'

uploaded = 0
for dirpath, dirnames, filenames in os.walk(local_dist):
    rel = os.path.relpath(dirpath, local_dist)
    rel_unix = rel.replace(os.sep, '/')
    if rel_unix == '.':
        remote_dir = remote_root
    else:
        remote_dir = remote_root + '/' + rel_unix

    try:
        sftp.stat(remote_dir)
    except FileNotFoundError:
        sftp.mkdir(remote_dir)

    for fn in filenames:
        local_file = os.path.join(dirpath, fn)
        remote_file = remote_dir + '/' + fn
        sftp.put(local_file, remote_file)
        uploaded += 1

sftp.close()
ssh.close()
print(f'Uploaded {uploaded} files to {remote_root}')
