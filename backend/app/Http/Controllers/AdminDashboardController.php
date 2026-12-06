<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Car;
use App\Models\Payment;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;

class AdminDashboardController extends Controller
{
    public function index(): JsonResponse
    {

        $now = now();

        $startMonth = $now->copy()
            ->startOfMonth()
            ->subMonths(5);


        $bookingCounts = Booking::query()
            ->whereBetween('created_at', [$startMonth, $now])
            ->get(['created_at'])
            ->groupBy(function ($booking) {
                return Carbon::parse($booking->created_at)
                    ->format('Y-m');
            })
            ->map(function ($items) {
                return $items->count();
            });


        $revenueByMonth = Payment::query()
            ->where('status', 'paid')
            ->whereNotNull('paid_at')
            ->whereBetween('paid_at', [$startMonth, $now])
            ->get(['amount', 'paid_at'])
            ->groupBy(function ($payment) {
                return Carbon::parse($payment->paid_at)
                    ->format('Y-m');
            })
            ->map(function ($items) {
                return $items->sum('amount');
            });


        $monthly = collect(range(0, 5))
            ->map(function ($offset) use (
                $startMonth,
                $bookingCounts,
                $revenueByMonth
            ) {
                $month = $startMonth->copy()
                    ->addMonths($offset);

                $key = $month->format('Y-m');

                return [
                    'month' => $key,
                    'label' => $month->format('M Y'),
                    'bookings' => (int) ($bookingCounts->get($key) ?? 0),
                    'revenue' => (float) ($revenueByMonth->get($key) ?? 0),
                ];
            })
            ->values();


        $cars = [
            'total' => Car::count(),
            'available' => Car::where('status', 'available')->count(),
            'maintenance' => Car::where('status', 'maintenance')->count(),
            'inactive' => Car::where('status', 'inactive')->count(),
        ];


        $customers = [
            'total' => User::where('role', 'customer')->count(),
        ];


        $bookings = [
            'total' => Booking::count(),
            'pending' => Booking::where('status', 'pending')->count(),
            'confirmed' => Booking::where('status', 'confirmed')->count(),
            'ongoing' => Booking::where('status', 'ongoing')->count(),
            'completed' => Booking::where('status', 'completed')->count(),
            'cancelled' => Booking::where('status', 'cancelled')->count(),
        ];


        $payments = [
            'total' => Payment::count(),
            'pending' => Payment::where('status', 'pending')->count(),
            'paid' => Payment::where('status', 'paid')->count(),
            'failed' => Payment::where('status', 'failed')->count(),
            'refunded' => Payment::where('status', 'refunded')->count(),

            'revenue' => (float) Payment::where('status', 'paid')
                ->sum('amount'),
        ];


        $recentBookings = Booking::with([
            'user:id,name,email',
            'car:id,name,brand,model',
        ])
            ->latest()
            ->take(5)
            ->get([
                'id',
                'booking_code',
                'user_id',
                'car_id',
                'start_date',
                'end_date',
                'total_price',
                'status',
                'created_at',
            ]);


        return response()->json([
            'success' => true,
            'message' => 'Data dashboard berhasil diambil',

            'data' => [
                'cars' => $cars,
                'customers' => $customers,
                'bookings' => $bookings,
                'payments' => $payments,
                'monthly' => $monthly,
                'recent_bookings' => $recentBookings,
            ],
        ], 200);
    }
}
