import paramiko
import os
import subprocess
import shutil

def deploy():
    # Configuration
    host = "198.251.81.14"
    port = 25552
    user = "rooms360"
    password = "DkScruYM8fmQ2aLWnUxz"
    remote_path = "/home/rooms360/public_html"
    local_archive = "deploy.tar.gz"

    print("--- Starting Deployment ---")

    # Phase 1: Local Preparation
    print("Preparing local deployment package...")
    deploy_temp = "deploy_temp"
    if os.path.exists(deploy_temp):
        shutil.rmtree(deploy_temp)
    os.makedirs(deploy_temp)

    # 1.1 Copy React build (dist), api, and .htaccess to deploy_temp
    for item in ["api", "dist", ".htaccess"]:
        if not os.path.exists(item):
            continue
        
        if item == "dist":
            # Copy contents of dist to root
            for subitem in os.listdir("dist"):
                s = os.path.join("dist", subitem)
                d = os.path.join(deploy_temp, subitem)
                if os.path.isdir(s):
                    shutil.copytree(s, d)
                else:
                    shutil.copy2(s, d)
        elif os.path.isdir(item):
            # Copy api folder (excluding vendor/dotenv)
            if item == "api":
                api_dest = os.path.join(deploy_temp, "api")
                shutil.copytree("api", api_dest, ignore=shutil.ignore_patterns('vendor', 'node_modules', '.env', '.git'))
            else:
                shutil.copytree(item, os.path.join(deploy_temp, item))
        else:
            shutil.copy2(item, os.path.join(deploy_temp, item))

    # 1.3 Create the tarball
    print(f"Creating archive {local_archive}...")
    # On Windows, 'tar' might be available if using Git Bash or modern Win10.
    # Otherwise, use shutil.make_archive but tar is better for Linux compatibility
    subprocess.run(f'tar -czf {local_archive} -C {deploy_temp} .', shell=True, check=True)
    
    # Phase 2: Upload
    print(f"Connecting to {host}...")
    ssh = paramiko.SSHClient()
    ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    ssh.connect(host, port=port, username=user, password=password)

    print(f"Uploading {local_archive}...")
    sftp = ssh.open_sftp()
    sftp.put(local_archive, f"{remote_path}/{local_archive}")
    sftp.close()

    # Phase 3: Remote Execution
    print("Executing remote setup...")
    
    # We need to preserve the .env if it exists, or create a default one.
    # We also need to clear public_html except for the tar file and possibly some system files.
    commands = [
        # Clean current files but preserve .env if it exists
        f"cd {remote_path} && mv api/.env ../api_env_save || true",
        f"cd {remote_path} && find . -maxdepth 1 ! -name '{local_archive}' -exec rm -rf {{}} +",
        f"cd {remote_path} && tar -xzf {local_archive}",
        f"mv {remote_path}/../api_env_save {remote_path}/api/.env || true",
        # Ensure .env exists in api
        f"test -f {remote_path}/api/.env || printf 'APP_NAME=StaySyncPro\\nAPP_ENV=production\\nAPP_KEY=\\nAPP_DEBUG=false\\nAPP_URL=https://rooms360.lk\\n\\nDB_CONNECTION=mysql\\nDB_HOST=127.0.0.1\\nDB_PORT=3306\\nDB_DATABASE=rooms360_data\\nDB_USERNAME=rooms360_data\\nDB_PASSWORD={password}\\n\\nCACHE_STORE=database\\nSESSION_DRIVER=database\\nQUEUE_CONNECTION=database' > {remote_path}/api/.env",
        # Laravel setup
        f"cd {remote_path}/api && composer install --no-dev --optimize-autoloader",
        f"cd {remote_path}/api && php artisan key:generate --force",
        f"cd {remote_path}/api && php artisan migrate --force",
        f"cd {remote_path}/api && php artisan db:seed --class=SampleDataSeeder --force",
        f"cd {remote_path}/api && php artisan config:cache && php artisan route:cache",
        # Permissions
        f"chmod -R 775 {remote_path}/api/storage {remote_path}/api/bootstrap/cache",
        # Cleanup
        f"rm {remote_path}/{local_archive}"
    ]

    for cmd in commands:
        print(f"Remote command: {cmd}")
        stdin, stdout, stderr = ssh.exec_command(cmd)
        exit_status = stdout.channel.recv_exit_status()
        out = stdout.read().decode().strip()
        err = stderr.read().decode().strip()
        if out: print(f"STDOUT: {out}")
        if err: print(f"STDERR: {err}")
        if exit_status != 0:
            print(f"ERROR: Command failed with status {exit_status}")

    ssh.close()
    
    # Cleanup local
    os.remove(local_archive)
    shutil.rmtree(deploy_temp)
    
    print("\n✅ Deployment finished successfully!")

if __name__ == "__main__":
    deploy()
