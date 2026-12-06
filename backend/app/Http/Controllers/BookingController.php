<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Car;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Str;

class BookingController extends Controller
{
    public function index(Request $request)
    {
        $bookings = Booking::with('car.category')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Data booking berhasil diambil',
            'data' => $bookings,
        ], 200);
    }

    /**
     * Menampilkan detail booking.
     */
    public function show(Request $request, $id)
    {
        $booking = Booking::with('car.category', 'payments')
            ->where('user_id', $request->user()->id)
            ->find($id);

        if (!$booking) {
            return response()->json([
                'success' => false,
                'message' => 'Booking tidak ditemukan',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'message' => 'Detail booking berhasil diambil',
            'data' => $booking,
        ], 200);
    }

    /**
     * Membuat booking baru.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'car_id' => ['required', 'integer', 'exists:cars,id'],
            'start_date' => ['required', 'date', 'after_or_equal:today'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'pickup_time' => ['nullable', 'date_format:H:i'],
            'return_time' => ['nullable', 'date_format:H:i'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $booking = DB::transaction(function () use ($request, $validated) {
            $car = Car::where('id', $validated['car_id'])
                ->lockForUpdate()
                ->first();

            if (!$car || $car->status !== 'available') {
                throw ValidationException::withMessages([
                    'car_id' => ['Mobil tidak tersedia untuk disewa.'],
                ]);
            }

            // Menghitung lama sewa secara inklusif.
            // Contoh: tanggal 10 sampai 12 = 3 hari.
            $startDate = \Carbon\Carbon::parse($validated['start_date']);
            $endDate = \Carbon\Carbon::parse($validated['end_date']);

            $totalDays = $startDate->diffInDays($endDate) + 1;

            // Memeriksa booking yang tanggalnya bertabrakan.
            $hasConflict = Booking::where('car_id', $car->id)
                ->whereIn('status', [
                    'pending',
                    'confirmed',
                    'ongoing',
                ])
                ->whereDate('start_date', '<=', $validated['end_date'])
                ->whereDate('end_date', '>=', $validated['start_date'])
                ->exists();

            if ($hasConflict) {
                throw ValidationException::withMessages([
                    'car_id' => ['Mobil sudah dipesan pada tanggal tersebut.'],
                ]);
            }

            // Harga diambil dari database, bukan dari request frontend.
            $pricePerDay = (float) $car->price_per_day;
            $subTotal = $pricePerDay * $totalDays;

            $additionalFee = 0;
            $discountAmount = 0;
            $totalPrice = $subTotal + $additionalFee - $discountAmount;

            return Booking::create([
                'booking_code' => 'BK-' . strtoupper(Str::random(10)),
                'user_id' => $request->user()->id,
                'car_id' => $car->id,
                'start_date' => $validated['start_date'],
                'end_date' => $validated['end_date'],
                'pickup_time' => $validated['pickup_time'] ?? null,
                'return_time' => $validated['return_time'] ?? null,
                'total_days' => $totalDays,
                'price_per_day' => $pricePerDay,
                'sub_total' => $subTotal,
                'additional_fee' => $additionalFee,
                'discount_amount' => $discountAmount,
                'total_price' => $totalPrice,
                'status' => 'pending',
                'notes' => $validated['notes'] ?? null,
            ]);
        });

        return response()->json([
            'success' => true,
            'message' => 'Booking berhasil dibuat',
            'data' => $booking->load('car.category'),
        ], 201);
    }
}
