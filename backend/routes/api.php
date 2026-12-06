<?php

use App\Http\Controllers\AdminBookingController;
use App\Http\Controllers\AdminDashboardController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\CarCategoryController;
use App\Http\Controllers\CarController;
use App\Http\Controllers\PaymentController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');



Route::prefix('v1')->group(function () {
    Route::prefix('customer')->group(function () {
        Route::get('/categories', [CarCategoryController::class, 'index']);
        Route::get('/categories/{id}', [CarCategoryController::class, 'show']);

        Route::get('/cars', [CarController::class, 'index']);
        Route::get('/cars/{id}', [CarController::class, 'show']);
    });

    Route::prefix('auth')->group(function () {
        Route::post('/register', [AuthController::class, 'register']);
        Route::post('/login', [AuthController::class, 'login']);

        Route::middleware('auth:sanctum')->group(function () {
            Route::post('/logout', [AuthController::class, 'logout']);
        });
    });

    Route::middleware(['auth:sanctum', 'customer'])
        ->prefix('customer')->group(function () {

        Route::get('/bookings', [BookingController::class, 'index']);
        Route::get('/bookings/{id}', [BookingController::class, 'show']);
        Route::post('/bookings', [BookingController::class, 'store']);

        Route::get('/payments', [PaymentController::class, 'index']);
        Route::post('/payments', [PaymentController::class, 'store']);
    });

    Route::prefix('admin')
        ->middleware(['auth:sanctum', 'admin'])
        ->group(function () {

        // CATEGORY
        Route::get('/categories', [CarCategoryController::class, 'index']);
        Route::get('/categories/{id}', [CarCategoryController::class, 'show']);
        Route::post('/categories', [CarCategoryController::class, 'store']);
        Route::put('/categories/{id}', [CarCategoryController::class, 'update']);
        Route::patch('/categories/{id}', [CarCategoryController::class, 'update']);
        Route::delete('/categories/{id}', [CarCategoryController::class, 'destroy']);

        // CARS
        Route::get('/cars', [CarController::class, 'index']);
        Route::get('/cars/{id}', [CarController::class, 'show']);
        Route::post('/cars', [CarController::class, 'store']);
        Route::put('/cars/{id}', [CarController::class, 'update']);
        Route::patch('/cars/{id}', [CarController::class, 'update']);
        Route::delete('/cars/{id}', [CarController::class, 'destroy']);

        // PAYMENTS
        Route::patch('/payments/{id}/verify', [PaymentController::class, 'verify']);
        Route::get('/payments', [PaymentController::class, 'adminIndex']);

        // BOOKINGS
        Route::get('/bookings', [AdminBookingController::class, 'index']);
        Route::patch('/bookings/{id}/status', [AdminBookingController::class, 'updateStatus']);

        Route::get('/dashboard', [AdminDashboardController::class, 'index']);
    });

});
