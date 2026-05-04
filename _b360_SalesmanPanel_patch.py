"""
Reads SalesmanPanel.tsx from server, injects EarningsSummary, writes back.
"""
import paramiko, io

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect('198.251.81.14', port=25552, username='b360lk', password='ZUGrZyLhvQ6dqA3PtfYa')

sftp = ssh.open_sftp()

# --- Read current SalesmanPanel.tsx ---
with sftp.open('/home/b360lk/lanka-ai-finder/src/pages/SalesmanPanel.tsx', 'r') as f:
    src = f.read().decode('utf-8')

# --- Inject import ---
import_line = 'import { EarningsSummary } from "@/components/EarningsSummary";\n'
# Insert after the last existing import block (before the businessSchema const)
if import_line not in src:
    src = src.replace(
        'import NavBar from "@/components/NavBar";',
        'import NavBar from "@/components/NavBar";\n' + import_line,
    )

# --- Inject component into wallet tab ---
earnings_jsx = '              <EarningsSummary />\n'
wallet_tab_start = '<TabsContent value="wallet">\n            <div className="space-y-4 sm:space-y-6">'
wallet_tab_replacement = '<TabsContent value="wallet">\n            <div className="space-y-4 sm:space-y-6">\n' + earnings_jsx

if earnings_jsx not in src:
    src = src.replace(wallet_tab_start, wallet_tab_replacement)

# --- Write back ---
with sftp.open('/home/b360lk/lanka-ai-finder/src/pages/SalesmanPanel.tsx', 'w') as f:
    f.write(src.encode('utf-8'))

print('SalesmanPanel.tsx patched')

# --- Upload EarningsSummary.tsx ---
sftp.put(
    r'e:\projects\staysync-pro-main\staysync-pro-main\_b360_EarningsSummary.tsx',
    '/home/b360lk/lanka-ai-finder/src/components/EarningsSummary.tsx'
)
print('EarningsSummary.tsx uploaded')

# --- Upload AgentController.php ---
sftp.put(
    r'e:\projects\staysync-pro-main\staysync-pro-main\_b360_agent_controller_new.php',
    '/home/b360lk/lanka-backend/app/Http/Controllers/AgentController.php'
)
print('AgentController.php uploaded')

# --- Patch routes/api.php: add route inside supabase.jwt group ---
with sftp.open('/home/b360lk/lanka-backend/routes/api.php', 'r') as f:
    routes = f.read().decode('utf-8')

new_route = "    Route::get('/v1/agent/commissions', [AgentController::class, 'agentCommissions']);\n"
if new_route not in routes:
    # Insert before the closing of the supabase.jwt group
    routes = routes.replace(
        "    Route::post('/chat', [\\App\\Http\\Controllers\\AdminController::class, 'chat']);\n});",
        "    Route::post('/chat', [\\App\\Http\\Controllers\\AdminController::class, 'chat']);\n\n" + new_route + "});"
    )

with sftp.open('/home/b360lk/lanka-backend/routes/api.php', 'w') as f:
    f.write(routes.encode('utf-8'))

print('routes/api.php patched')

sftp.close()
ssh.close()
print('All files deployed.')
