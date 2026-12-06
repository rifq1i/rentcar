<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class AdminBookingController extends Controller
{
    public function index(Request $request)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json([
                'success' => false,
                'message' => 'Akses hanya untuk admin.',
            ], 403);
        }

        $bookings = Booking::with(['user', 'car.category', 'payments'])
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Data booking berhasil diambil.',
            'data' => $bookings,
        ], 200);
    }

    /**
     * Mengubah status booking.
     */

    public function updateStatus(Request $request, $id)
    {
        // Pastikan pengguna adalah admin
        if (!$request->user() || $request->user()->role !== 'admin') {
            return response()->json([
                'success' => false,
                'message' => 'Akses hanya untuk admin.',
            ], 403);
        }

        // Validasi status baru
        $validated = $request->validate([
            'status' => [
                'required',
                Rule::in([
                    'confirmed',
                    'ongoing',
                    'completed',
                    'cancelled',
                ]),
            ],
        ]);

        $newStatus = $validated['status'];

        return DB::transaction(function () use ($id, $newStatus) {

            // Ambil booking dan kunci record selama transaksi
            $booking = Booking::where('id', $id)
                ->lockForUpdate()
                ->first();

            if (!$booking) {
                return response()->json([
                    'success' => false,
                    'message' => 'Booking tidak ditemukan.',
                ], 404);
            }

            // Aturan perubahan status
            $allowedTransitions = [
                'pending' => ['confirmed', 'cancelled'],
                'confirmed' => ['ongoing', 'cancelled'],
                'ongoing' => ['completed'],
                'completed' => [],
                'cancelled' => [],
            ];

            // Periksa apakah transisi status diperbolehkan
            if (!in_array(
                $newStatus,
                $allowedTransitions[$booking->status] ?? [],
                true
            )) {
                return response()->json([
                    'success' => false,
                    'message' => "Status booking tidak dapat diubah dari {$booking->status} menjadi {$newStatus}.",
                ], 422);
            }

            // Booking hanya boleh dikonfirmasi jika sudah dibayar
            if (
                $newStatus === 'confirmed' &&
                !$booking->payments()
                    ->where('status', 'paid')
                    ->exists()
            ) {
                return response()->json([
                    'success' => false,
                    'message' => 'Booking belum dapat dikonfirmasi karena pembayaran belum lunas.',
                ], 422);
            }

            // Data yang akan diperbarui
            $data = [
                'status' => $newStatus,
            ];

            // Simpan waktu perubahan status
            if ($newStatus === 'confirmed') {
                $data['confirmed_at'] = now();
            }

            if ($newStatus === 'cancelled') {
                $data['cancelled_at'] = now();
            }

            if ($newStatus === 'completed') {
                $data['completed_at'] = now();
            }

            // Update booking
            $booking->update($data);

            return response()->json([
                'success' => true,
                'message' => 'Status booking berhasil diperbarui.',
                'data' => $booking->fresh()->load([
                    'user',
                    'car.category',
                    'payments',
                ]),
            ], 200);
        });
    }
}
