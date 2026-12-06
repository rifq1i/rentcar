<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use App\Models\Car;

class CarController extends Controller
{
    /**
     * Display a listing of the resource.
     */

    public function index(Request $request)
    {
        $user = $request->user();

        $query = Car::with('category');

        // Jika bukan admin atau belum login,
        // hanya tampilkan mobil yang tersedia.
        if (!$user || $user->role !== 'admin') {
            $query->where('status', 'available');
        }

        $cars = $query->latest()->get();

        return response()->json([
            'success' => true,
            'message' => 'Data mobil berhasil diambil',
            'data' => $cars,
        ], 200);
    }


    /**
     * Store a newly created resource in storage.
     */

    public function store(Request $request)
    {
        $validated = $request->validate([
            'car_category_id' => ['required', 'exists:car_categories,id'],
            'name' => ['required', 'string', 'max:255'],
            'brand' => ['required', 'string', 'max:100'],
            'model' => ['required', 'string', 'max:100'],
            'license_plate' => ['required', 'string', 'max:20', 'unique:cars,license_plate'],
            'transmission' => ['required', Rule::in(['manual', 'matic'])],
            'price_per_day' => ['required', 'numeric', 'min:0'],
            'status' => ['required', Rule::in(['available', 'maintenance', 'inactive'])],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        if ($request->hasFile('image')) {
            $validated['image'] = $request->file('image')
                ->store('cars', 'public');
        }

        $car = Car::create($validated);
        $car->load('category');

        return response()->json([
            'success' => true,
            'message' => 'Mobil berhasil ditambahkan',
            'data' => $car,
        ], 201);
    }


    /**
     * Display the specified resource.
     */
    public function show(string $id, Request $request)
    {
        $user = $request->user();

        $query = Car::with('category');

        if (!$user || $user->role !== 'admin') {
            $query->where('status', 'available');
        }

        $car = $query->find($id);

        if (!$car) {
            return response()->json([
                'success' => false,
                'message' => 'Mobil tidak ditemukan'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Detail mobil berhasil diambil',
            'data' => $car
        ], 200);
    }

    /**
     * Update the specified resource in storage.
     */

    public function update(Request $request, string $id)
    {
        $car = Car::findOrFail($id);

        $validated = $request->validate([
            'car_category_id' => ['required', 'exists:car_categories,id'],
            'name' => ['required', 'string', 'max:255'],
            'brand' => ['required', 'string', 'max:100'],
            'model' => ['required', 'string', 'max:100'],
            'license_plate' => [
                'required',
                'string',
                'max:20',
                Rule::unique('cars', 'license_plate')->ignore($car->id),
            ],
            'transmission' => ['required', Rule::in(['manual', 'matic'])],
            'price_per_day' => ['required', 'numeric', 'min:0'],
            'status' => ['required', Rule::in(['available', 'maintenance', 'inactive'])],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        if ($request->hasFile('image')) {
            if ($car->image) {
                Storage::disk('public')->delete($car->image);
            }

            $validated['image'] = $request->file('image')
                ->store('cars', 'public');
        }

        $car->update($validated);
        $car->load('category');

        return response()->json([
            'success' => true,
            'message' => 'Mobil berhasil diperbarui',
            'data' => $car,
        ], 200);
    }


    /**
     * Remove the specified resource from storage.
     */

    public function destroy(string $id)
    {
        $car = Car::findOrFail($id);

        if ($car->image) {
            Storage::disk('public')->delete($car->image);
        }

        $car->delete();

        return response()->json([
            'success' => true,
            'message' => 'Mobil berhasil dihapus',
        ], 200);
    }
}
