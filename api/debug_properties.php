<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Property;

echo "ID | Hotel Name | Registration ID | Created At\n";
echo "------------------------------------------------\n";
foreach (Property::latest()->take(10)->get() as $p) {
    echo $p->id . " | " . $p->hotel_name . " | " . $p->registration_id . " | " . $p->created_at . "\n";
}
