import paramiko, os

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect('198.251.81.14', port=25552, username='rooms360', password='DkScruYM8fmQ2aLWnUxz')

sftp = ssh.open_sftp()

local_dist = r'e:\projects\staysync-pro-main\staysync-pro-main\dist'
remote_root = '/home/rooms360/public_html'

uploaded = 0
for dirpath, dirnames, filenames in os.walk(local_dist):
    rel = os.path.relpath(dirpath, local_dist)
    rel_unix = rel.replace(os.sep, '/')
    remote_dir = remote_root if rel_unix == '.' else remote_root + '/' + rel_unix

    try:
        sftp.stat(remote_dir)
    except FileNotFoundError:
        sftp.mkdir(remote_dir)

    for fn in filenames:
        sftp.put(os.path.join(dirpath, fn), remote_dir + '/' + fn)
        uploaded += 1

sftp.close()
ssh.close()
print(f'Uploaded {uploaded} files to {remote_root}')
