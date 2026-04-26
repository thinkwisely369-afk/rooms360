<?php

namespace App\Http\Controllers;

use App\Models\MealPlan;
use Illuminate\Http\Request;

class MealPlanController extends Controller
{
    public function index(Request $request)
    {
        return MealPlan::where('user_id', $request->user()->id)
            ->orderBy('name')
            ->get()
            ->map(fn($p) => $this->format($p));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name'        => 'required|string|max:255',
            'description' => 'nullable|string|max:500',
            'price'       => 'required|numeric|min:0',
        ]);

        $plan = MealPlan::create([
            'user_id'     => $request->user()->id,
            'name'        => $data['name'],
            'description' => $data['description'] ?? null,
            'price'       => $data['price'],
        ]);

        return response()->json($this->format($plan), 201);
    }

    public function update(Request $request, MealPlan $mealPlan)
    {
        if ($mealPlan->user_id !== $request->user()->id) {
            abort(403);
        }

        $data = $request->validate([
            'name'        => 'required|string|max:255',
            'description' => 'nullable|string|max:500',
            'price'       => 'required|numeric|min:0',
        ]);

        $mealPlan->update($data);

        return response()->json($this->format($mealPlan));
    }

    public function destroy(Request $request, MealPlan $mealPlan)
    {
        if ($mealPlan->user_id !== $request->user()->id) {
            abort(403);
        }

        $mealPlan->delete();

        return response()->noContent();
    }

    private function format(MealPlan $plan): array
    {
        return [
            'id'          => (string) $plan->id,
            'name'        => $plan->name,
            'description' => $plan->description,
            'price'       => (float) $plan->price,
        ];
    }
}
