<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Support\Str;


class PaymentController extends Controller
{

    public function index(Request $request)
    {
        $payments = Payment::with([
            'booking.car',
        ])
            ->whereHas('booking', function ($query) use ($request) {
                $query->where('user_id', $request->user()->id);
            })
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Riwayat pembayaran berhasil diambil',
            'data' => $payments,
        ], 200);
    }


    public function store(Request $request)
    {
        $validated = $request->validate([
            'booking_id' => ['required', 'integer', 'exists:bookings,id'],
            'method' => [
                'required',
                Rule::in(['transfer bank', 'tunai', 'payment gateway']),
            ],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $payment = DB::transaction(function () use ($request, $validated) {
            $booking = Booking::where('id', $validated['booking_id'])
                ->where('user_id', $request->user()->id)
                ->lockForUpdate()
                ->first();

            if (!$booking) {
                abort(404, 'Booking tidak ditemukan.');
            }

            if ($booking->status === 'cancelled') {
                abort(422, 'Booking yang dibatalkan tidak dapat dibayar.');
            }

            if ($booking->status === 'completed') {
                abort(422, 'Booking yang sudah selesai tidak dapat dibayar.');
            }

            $alreadyPaid = Payment::where('booking_id', $booking->id)
                ->where('status', 'paid')
                ->exists();

            if ($alreadyPaid) {
                abort(422, 'Booking ini sudah dibayar.');
            }

            $payment = Payment::create([
                'booking_id' => $booking->id,
                'payment_code' => 'PAY-' . strtoupper(Str::random(10)),
                'amount' => $booking->total_price,
                'method' => $validated['method'],
                'status' => 'pending',
                'paid_at' => null,
                'verified_at' => null,
                'notes' => $validated['notes'] ?? null,
            ]);

            return $payment;
        });

        return response()->json([
            'success' => true,
            'message' => 'Pembayaran berhasil dibuat',
            'data' => $payment->load('booking'),
        ], 201);
    }


    public function adminIndex()
    {
        $payments = Payment::with([
            'booking.user',
            'booking.car',
        ])
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'message' => 'Data pembayaran berhasil diambil',
            'data' => $payments,
        ], 200);
    }


    public function verify(Request $request, $id)
    {
        // Memastikan yang melakukan verifikasi adalah admin.
        if ($request->user()->role !== 'admin') {
            return response()->json([
                'success' => false,
                'message' => 'Hanya admin yang dapat memverifikasi pembayaran.',
            ], 403);
        }

        $payment = Payment::with('booking')->find($id);

        if (!$payment) {
            return response()->json([
                'success' => false,
                'message' => 'Pembayaran tidak ditemukan.',
            ], 404);
        }

        if ($payment->status !== 'pending') {
            return response()->json([
                'success' => false,
                'message' => 'Pembayaran ini tidak berstatus pending.',
            ], 422);
        }

        DB::transaction(function () use ($payment) {
            $payment->update([
                'status' => 'paid',
                'paid_at' => now(),
                'verified_at' => now(),
            ]);

            $payment->booking->update([
                'status' => 'confirmed',
                'confirmed_at' => now(),
            ]);
        });

        return response()->json([
            'success' => true,
            'message' => 'Pembayaran berhasil diverifikasi.',
            'data' => $payment->fresh()->load('booking'),
        ], 200);
    }
}
