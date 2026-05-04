import paramiko, time

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect('198.251.81.14', port=25552, username='rooms360', password='DkScruYM8fmQ2aLWnUxz')

out = []

def run(cmd, label=None):
    stdin, stdout, stderr = ssh.exec_command(cmd)
    result = stdout.read().decode('utf-8', errors='replace')
    err = stderr.read().decode('utf-8', errors='replace')
    out.append('=== ' + (label or cmd[:70]) + '\n' + result + err)

# API URL baked in JS bundle
run(r"grep -o 'localhost[^\"]*\|rooms360\.lk/api[^\"]*' /home/rooms360/public_html/assets/index-*.js 2>/dev/null | sort -u | head -10", 'API URLs in bundle')

# Routes
run("grep -n 'Route::' /home/rooms360/public_html/api/routes/api.php | head -30", 'API routes')

# .htaccess
run("cat /home/rooms360/public_html/api/public/.htaccess 2>/dev/null", '.htaccess')

# Laravel log - just errors
run("grep -i 'error\|exception\|fatal' /home/rooms360/public_html/api/storage/logs/laravel.log 2>/dev/null | grep -v 'E:/projects' | tail -20", 'Laravel errors')

ssh.close()

with open('rooms360_routes.txt', 'w', encoding='utf-8') as f:
    f.write('\n\n'.join(out))
print('Done')
