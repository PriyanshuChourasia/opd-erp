<?php

return [
    'paths' => ['api/*'],

    'allowed_origins' => explode(
        ',',
        env('CORS_ALLOWED_ORIGINS', 'http://localhost:3000,http://localhost:3100,http://localhost:5173')
    ),

    'supports_credentials' => (bool) env('CORS_ALLOW_CREDENTIALS', true),

    'allowed_methods' => 'GET, POST, PUT, PATCH, DELETE, OPTIONS',

    'allowed_headers' => 'Content-Type, Authorization, X-Requested-With, X-CSRF-TOKEN, Accept',

    'exposed_headers' => '',

    'max_age' => 0,
];
