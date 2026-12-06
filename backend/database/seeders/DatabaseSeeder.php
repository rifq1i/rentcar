<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        User::factory()->create([
            'name' => 'min rifqi',
            'email' => 'rgusatria@gmail.com',
            'phone' => '08823454168',
            'password' => 'jawa12345',
            'role' => 'admin'
        ]);
    }
}
