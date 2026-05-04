<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class GenerateAgentReports extends Command
{
    protected $signature = 'app:generate-agent-reports
                            {--month= : Target month as YYYY-MM (defaults to previous month)}';

    protected $description = 'Log a monthly commission summary per agent to storage/logs/commissions.log';

    public function handle(): int
    {
        $targetMonth = $this->option('month')
            ? Carbon::createFromFormat('Y-m', $this->option('month'))->startOfMonth()
            : now()->subMonth()->startOfMonth();

        $from = $targetMonth->copy()->startOfMonth();
        $to   = $targetMonth->copy()->endOfMonth();

        $this->info("Period: {$from->format('F Y')} ({$from->toDateString()} → {$to->toDateString()})");

        $rows = DB::table('booking_commissions')
            ->select(
                'agent_code',
                DB::raw('COUNT(*) as booking_count'),
                DB::raw('SUM(amount) as total_booking_amount'),
                DB::raw('SUM(commission_earned) as total_commission'),
                DB::raw("SUM(CASE WHEN status = 'paid'    THEN commission_earned ELSE 0 END) as paid_commission"),
                DB::raw("SUM(CASE WHEN status = 'pending' THEN commission_earned ELSE 0 END) as pending_commission"),
            )
            ->whereBetween('created_at', [$from, $to])
            ->groupBy('agent_code')
            ->orderByDesc('total_commission')
            ->get();

        if ($rows->isEmpty()) {
            $this->warn('No commissions found for this period.');
            $this->writeLog($targetMonth, [], $from, $to);
            return self::SUCCESS;
        }

        // Resolve agent names: booking_commissions.agent_code = user_roles.member_id
        $agentCodes = $rows->pluck('agent_code')->filter()->unique();

        $memberToUser = DB::table('user_roles')
            ->whereIn('member_id', $agentCodes)
            ->pluck('user_id', 'member_id');

        $profiles = DB::table('profiles')
            ->whereIn('id', $memberToUser->values()->filter()->unique())
            ->pluck('full_name', 'id');

        $summary = $rows->map(function ($row) use ($memberToUser, $profiles) {
            $userId = $memberToUser->get($row->agent_code);
            $name   = $userId ? ($profiles->get($userId) ?? 'Unknown') : 'Unknown';

            return [
                'agent_code'           => $row->agent_code,
                'agent_name'           => $name,
                'booking_count'        => (int)   $row->booking_count,
                'total_booking_amount' => (float) $row->total_booking_amount,
                'total_commission'     => (float) $row->total_commission,
                'paid_commission'      => (float) $row->paid_commission,
                'pending_commission'   => (float) $row->pending_commission,
            ];
        })->all();

        $this->writeLog($targetMonth, $summary, $from, $to);

        $this->table(
            ['Agent Code', 'Name', 'Bookings', 'Booking Total (LKR)', 'Commission (LKR)', 'Paid', 'Pending'],
            array_map(fn($r) => [
                $r['agent_code'],
                $r['agent_name'],
                $r['booking_count'],
                number_format($r['total_booking_amount'], 2),
                number_format($r['total_commission'],     2),
                number_format($r['paid_commission'],      2),
                number_format($r['pending_commission'],   2),
            ], $summary),
        );

        $this->info('Logged to storage/logs/commissions.log (' . count($summary) . ' agent(s))');

        return self::SUCCESS;
    }

    private function writeLog(Carbon $month, array $summary, Carbon $from, Carbon $to): void
    {
        $sep   = str_repeat('=', 72);
        $dash  = str_repeat('-', 72);
        $lines = [];

        $lines[] = $sep;
        $lines[] = 'AGENT COMMISSION REPORT — ' . strtoupper($month->format('F Y'));
        $lines[] = 'Generated : ' . now()->format('Y-m-d H:i:s T');
        $lines[] = 'Period    : ' . $from->toDateString() . ' to ' . $to->toDateString();
        $lines[] = $dash;

        if (empty($summary)) {
            $lines[] = '  No commissions recorded for this period.';
        } else {
            foreach ($summary as $r) {
                $lines[] = sprintf(
                    '  %-12s  %-28s  %3d booking(s)  LKR %10s  [paid: %s | pending: %s]',
                    $r['agent_code'],
                    mb_substr($r['agent_name'], 0, 28),
                    $r['booking_count'],
                    number_format($r['total_commission'],     2),
                    number_format($r['paid_commission'],      2),
                    number_format($r['pending_commission'],   2),
                );
            }

            $lines[] = $dash;
            $lines[] = sprintf(
                '  TOTAL  %d agent(s), %d booking(s),  LKR %s  [paid: %s | pending: %s]',
                count($summary),
                array_sum(array_column($summary, 'booking_count')),
                number_format(array_sum(array_column($summary, 'total_commission')),   2),
                number_format(array_sum(array_column($summary, 'paid_commission')),    2),
                number_format(array_sum(array_column($summary, 'pending_commission')), 2),
            );
        }

        $lines[] = $sep;
        $lines[] = '';

        file_put_contents(
            storage_path('logs/commissions.log'),
            implode("\n", $lines),
            FILE_APPEND | LOCK_EX,
        );
    }
}
