<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Symfony\Component\Console\Output\BufferedOutput;
use Tests\TestCase;

class AdminBootstrapCommandTest extends TestCase
{
    use RefreshDatabase;

    private const PASSWORD = 'Bootstrap@12345';

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'admin.email' => 'bootstrap-admin@sonoscan.local',
            'admin.password' => self::PASSWORD,
            'admin.name' => 'Bootstrap Admin',
        ]);
    }

    public function test_it_creates_an_administrator_with_role_and_permissions(): void
    {
        $this->artisan('admin:bootstrap')->assertSuccessful();

        $user = User::where('email', 'bootstrap-admin@sonoscan.local')->first();

        $this->assertNotNull($user);
        $this->assertTrue((bool) $user->is_active);
        $this->assertSame('Bootstrap Admin', $user->name);
        $this->assertTrue($user->hasRole('admin'));
        $this->assertTrue($user->hasPermission('users.view'));
        $this->assertTrue($user->hasPermission('roles.update'));
        $this->assertSame(1, User::count());
    }

    public function test_it_never_prints_the_password(): void
    {
        $output = new BufferedOutput;

        Artisan::call('admin:bootstrap', [], $output);

        $text = $output->fetch();

        $this->assertStringNotContainsString(self::PASSWORD, $text);
    }

    public function test_it_fails_when_credentials_are_missing(): void
    {
        config(['admin.email' => null, 'admin.password' => null]);

        $this->artisan('admin:bootstrap')->assertFailed();

        $this->assertSame(0, User::count());
    }

    public function test_it_fails_for_an_invalid_email(): void
    {
        config(['admin.email' => 'not-an-email']);

        $this->artisan('admin:bootstrap')->assertFailed();

        $this->assertSame(0, User::count());
    }

    public function test_it_fails_for_a_short_password(): void
    {
        config(['admin.password' => 'short']);

        $this->artisan('admin:bootstrap')->assertFailed();

        $this->assertSame(0, User::count());
    }

    public function test_running_twice_is_idempotent_for_the_existing_administrator(): void
    {
        $this->artisan('admin:bootstrap')->assertSuccessful();
        $this->artisan('admin:bootstrap')->assertSuccessful();

        $this->assertSame(1, User::where('email', 'bootstrap-admin@sonoscan.local')->count());

        $user = User::where('email', 'bootstrap-admin@sonoscan.local')->firstOrFail();
        $this->assertSame(1, $user->roles()->count());
        $this->assertSame('admin', $user->roles()->first()->name);
    }

    public function test_it_refuses_to_elevate_an_existing_unrelated_account(): void
    {
        $existing = User::create([
            'name' => 'Existing User',
            'email' => 'bootstrap-admin@sonoscan.local',
            'password' => 'Existing@12345',
            'is_active' => true,
        ]);

        $this->artisan('admin:bootstrap')->assertFailed();

        $this->assertFalse($existing->fresh()->hasRole('admin'));
        $this->assertSame(1, User::count());
    }

    public function test_it_fails_cleanly_when_a_short_password_option_is_used(): void
    {
        $this->artisan('admin:bootstrap', ['--password' => 'short'])->assertFailed();

        $this->assertSame(0, User::count());
        $this->assertTrue(Role::where('name', 'admin')->doesntExist());
    }
}
