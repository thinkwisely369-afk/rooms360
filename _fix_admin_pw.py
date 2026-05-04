import paramiko, textwrap

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect('198.251.81.14', port=25552, username='rooms360', password='DkScruYM8fmQ2aLWnUxz')

# Write a PHP script to the server, then execute it — avoids all quoting issues
php_code = textwrap.dedent("""\
<?php
$pdo = new PDO('mysql:host=localhost;dbname=rooms360_data', 'rooms360_data', 'DkScruYM8fmQ2aLWnUxz');
$hash = password_hash('Admin@360', PASSWORD_BCRYPT);
$stmt = $pdo->prepare('UPDATE users SET password=?, role=? WHERE email=?');
$stmt->execute([$hash, 'admin', 'thinkwisely369@gmail.com']);
echo 'updated=' . $stmt->rowCount() . ' prefix=' . substr($hash, 0, 7) . PHP_EOL;

// Verify it checks correctly
$row = $pdo->query("SELECT password FROM users WHERE email='thinkwisely369@gmail.com'")->fetch();
echo 'verify=' . (password_verify('Admin@360', $row['password']) ? 'OK' : 'FAIL') . PHP_EOL;
""")

sftp = ssh.open_sftp()
with sftp.open('/tmp/_fix_pw.php', 'w') as f:
    f.write(php_code.encode('utf-8'))
sftp.close()

stdin, stdout, stderr = ssh.exec_command('php /tmp/_fix_pw.php && rm /tmp/_fix_pw.php')
print(stdout.read().decode('utf-8', errors='replace'))
err = stderr.read().decode('utf-8', errors='replace').strip()
if err:
    print('ERR:', err)

ssh.close()
