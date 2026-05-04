<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\JsonResponse;

class AgentController extends Controller
{
    public function verifyAgent(Request $request): JsonResponse
    {
        $agentCode = $request->query('agent_code');
        if (!$agentCode) {
            return response()->json(['status' => 'error', 'message' => 'agent_code parameter is required'], 400);
        }
        return $this->lookupAgent($agentCode);
    }

    public function verifyWithCode(string $code): JsonResponse
    {
        return $this->lookupAgent($code);
    }

    public function agentCommissions(Request $request): JsonResponse
    {
        $userId = $request->supabase_user_id;

        $role = DB::table('user_roles')
            ->where('user_id', $userId)
            ->whereIn('role', ['salesman', 'district_manager', 'city_manager', 'admin'])
            ->first();

        if (!$role || empty($role->member_id)) {
            return response()->json([
                'agent_code'    => null,
                'commissions'   => [],
                'total_earned'  => 0,
                'total_pending' => 0,
                'total_all'     => 0,
                'count'         => 0,
            ]);
        }

        $agentCode   = $role->member_id;
        $commissions = DB::table('booking_commissions')
            ->where('agent_code', $agentCode)
            ->orderBy('created_at', 'desc')
            ->get();

        $totalEarned  = $commissions->where('status', 'paid')->sum('commission_earned');
        $totalPending = $commissions->where('status', 'pending')->sum('commission_earned');
        $totalAll     = $commissions->sum('commission_earned');

        return response()->json([
            'agent_code'    => $agentCode,
            'commissions'   => $commissions->values(),
            'total_earned'  => (float) $totalEarned,
            'total_pending' => (float) $totalPending,
            'total_all'     => (float) $totalAll,
            'count'         => $commissions->count(),
        ]);
    }

    private function lookupAgent(string $code): JsonResponse
    {
        // member_id in user_roles is the agent code
        $role = DB::table('user_roles')
            ->where('member_id', $code)
            ->where('is_active', 1)
            ->whereIn('role', ['salesman', 'district_manager', 'city_manager', 'admin'])
            ->first();

        if (!$role) {
            return response()->json(['status' => 'error', 'message' => 'cannot find an agent'], 404);
        }

        $profile = DB::table('profiles')->where('id', $role->user_id)->first();
        $name    = $profile?->full_name ?? 'Unknown Agent';

        return response()->json([
            'status'     => 'found',
            'agent_name' => $name,
        ]);
    }
}
