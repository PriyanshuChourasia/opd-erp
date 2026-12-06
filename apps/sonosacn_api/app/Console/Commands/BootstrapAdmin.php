<?php

namespace App\Console\Commands;

use App\Models\Role;
use App\Models\User;
use Database\Seeders\PermissionSeeder;
use Database\Seeders\RoleSeeder;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class BootstrapAdmin extends Command
{
    protected $signature = 'admin:bootstrap
                            {--email= : Administrator email (defaults to ADMIN_EMAIL)}
                            {--password= : Administrator password (defaults to ADMIN_PASSWORD)}
                            {--name= : Display name (defaults to ADMIN_NAME)}';

    protected $description = 'Create the initial administrator account from environment credentials';

    public function handle(): int
    {
        $email = (string) ($this->option('email') ?: config('admin.email') ?: '');
        $password = (string) ($this->option('password') ?: config('admin.password') ?: '');
        $name = (string) ($this->option('name') ?: config('admin.name') ?: 'Administrator');

        $email = trim(strtolower($email));

        if ($email === '' || $password === '') {
            $this->error('ADMIN_EMAIL and ADMIN_PASSWORD must be configured.');
            $this->line('Set them in .env (or pass --email/--password) and run: php artisan admin:bootstrap');

            return self::FAILURE;
        }

        if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->error('ADMIN_EMAIL is not a valid email address.');

            return self::FAILURE;
        }

        if (strlen($password) < 8) {
            $this->error('ADMIN_PASSWORD must be at least 8 characters long.');

            return self::FAILURE;
        }

        $existing = User::where('email', $email)->first();

        if ($existing) {
            if ($existing->hasRole('admin')) {
                $this->info("Administrator already bootstrapped for {$email}. No changes made.");

                return self::SUCCESS;
            }

            $this->error("A user with the email {$email} already exists without the administrator role.");
            $this->line('Refusing to elevate that account automatically. Assign roles explicitly through the admin UI or API.');

            return self::FAILURE;
        }

        $this->ensureRbacSeeded();

        DB::transaction(function () use ($name, $email, $password) {
            $user = User::create([
                'name' => $name,
                'email' => $email,
                'password' => $password,
                'is_active' => true,
            ]);

            $user->assignRole('admin');
        });

        $this->info("Administrator created: {$email} (role: admin).");
        $this->line('Password was read from configuration and is not displayed.');

        return self::SUCCESS;
    }

    private function ensureRbacSeeded(): void
    {
        $adminRole = Role::where('name', 'admin')->first();

        if ($adminRole && $adminRole->permissions()->exists()) {
            return;
        }

        $this->call('db:seed', ['--class' => PermissionSeeder::class, '--force' => true]);
        $this->call('db:seed', ['--class' => RoleSeeder::class, '--force' => true]);
    }
}
