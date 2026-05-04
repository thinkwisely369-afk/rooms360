import paramiko

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect('198.251.81.14', port=25552, username='rooms360', password='DkScruYM8fmQ2aLWnUxz')

# Generate bcrypt hash
stdin, stdout, stderr = ssh.exec_command("php -r \"echo password_hash('Admin@360', PASSWORD_BCRYPT);\"")
hashed = stdout.read().decode('utf-8', errors='replace').strip()
print('Hash generated:', hashed[:30], '...')

# Insert admin user
sql = (
    "INSERT INTO users (name, email, password, role, created_at, updated_at) "
    "VALUES ('Think Wisely', 'thinkwisely369@gmail.com', '" + hashed + "', 'admin', NOW(), NOW());"
)
stdin2, stdout2, stderr2 = ssh.exec_command(
    "mysql -u rooms360_data -pDkScruYM8fmQ2aLWnUxz rooms360_data -e \"" + sql + "\""
)
out = stdout2.read().decode('utf-8', errors='replace')
err = stderr2.read().decode('utf-8', errors='replace').replace('mysql: [Warning]', '').strip()
print('Insert:', out or 'ok', err or '')

# Confirm
stdin3, stdout3, _ = ssh.exec_command(
    "mysql -u rooms360_data -pDkScruYM8fmQ2aLWnUxz rooms360_data -e \"SELECT id,email,role FROM users;\""
)
print(stdout3.read().decode('utf-8', errors='replace'))

ssh.close()
