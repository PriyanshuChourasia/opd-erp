<?php

return [
    'paths' => ['api/*'],

    // Local console origins are always allowed so the admin UI works without
    // requiring every developer to edit their .env file.
    'allowed_origins' => array_values(array_unique([
        ...array_filter(array_map(
            'trim',
            explode(',', (string) env('CORS_ALLOWED_ORIGINS', ''))
        )),
        'http://localhost:3000',
        'http://localhost:3100',
        'http://localhost:3200',
        'http://localhost:5173',
    ])),

    'supports_credentials' => (bool) env('CORS_ALLOW_CREDENTIALS', true),

    'allowed_methods' => 'GET, POST, PUT, PATCH, DELETE, OPTIONS',

    'allowed_headers' => 'Content-Type, Authorization, X-Requested-With, X-CSRF-TOKEN, X-Request-Id, Accept',

    'exposed_headers' => '',

    'max_age' => 0,
];
