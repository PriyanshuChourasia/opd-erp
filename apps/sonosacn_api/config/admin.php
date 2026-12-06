<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Initial Administrator
    |--------------------------------------------------------------------------
    |
    | Used only by `php artisan admin:bootstrap`. Credentials are read from the
    | environment so they are never committed to source control. The command
    | refuses to elevate an existing account that does not already hold the
    | administrator role.
    |
    */

    'email' => env('ADMIN_EMAIL'),

    'password' => env('ADMIN_PASSWORD'),

    'name' => env('ADMIN_NAME', 'Administrator'),

];
