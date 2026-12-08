<p align="center"><a href="https://laravel.com" target="_blank"><img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400" alt="Laravel Logo"></a></p>

<p align="center">
<a href="https://github.com/laravel/framework/actions"><img src="https://github.com/laravel/framework/workflows/tests/badge.svg" alt="Build Status"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/dt/laravel/framework" alt="Total Downloads"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/v/laravel/framework" alt="Latest Stable Version"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/l/laravel/framework" alt="License"></a>
</p>

## Sonoscan API

Laravel 13 JSON API with Sanctum token authentication, UUID users, and role-based access control.
PostgreSQL (`admin_platform` dev, `admin_platform_test` tests). Run `php artisan test` for the
suite and `php artisan db:seed` for baseline roles/permissions.

Protected endpoints require `Authorization: Bearer <token>`. Errors use
`{"status":"error","message":...}` (plus `errors` on 422). Paginated endpoints use
`data` / `links` / `meta`.

### Authentication and users — `/api`

| Method | Path |
|---|---|
| POST | `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/refresh` |
| GET | `/api/auth/me` |
| POST | `/api/auth/forgot-password`, `/api/auth/reset-password` |
| GET/POST | `/api/users` |
| GET/PATCH/DELETE | `/api/users/{id}` |
| PATCH | `/api/users/{id}/status` |

### Roles, permissions and user roles — `/api/v1`

| Method | Path | Required permission |
|---|---|---|
| GET | `/api/v1/roles` | `roles.view` |
| POST | `/api/v1/roles` | `roles.create` |
| GET | `/api/v1/roles/{id}` | `roles.view` |
| PATCH | `/api/v1/roles/{id}` | `roles.update` |
| DELETE | `/api/v1/roles/{id}` | `roles.delete` |
| GET | `/api/v1/roles/{id}/permissions` | `roles.view` |
| PUT | `/api/v1/roles/{id}/permissions` | `roles.permissions.sync` |
| GET | `/api/v1/permissions` | `permissions.view` |
| GET | `/api/v1/permissions/{id}` | `permissions.view` |
| GET | `/api/v1/users/{userId}/roles` | `users.roles.view` |
| PUT | `/api/v1/users/{userId}/roles` | `users.roles.sync` |

- Permission IDs are validated against the seeded, application-defined permission registry
  (15 permissions); permissions are not created or deleted through the API.
- Role creation accepts `name`, optional `slug` (auto-generated from `name` when omitted),
  `display_name`, `description`, and optional `permissions[]` UUIDs.
- Permission sync accepts `permissions` (array of permission UUIDs; empty clears).
- User-role sync accepts `roles` (array of role UUIDs; empty clears). It rejects system roles,
  self-modification, and preserves system roles the user already holds.
- System roles (`admin`, `manager`, `viewer`) cannot be updated or deleted, and `is_system`
  cannot be changed through the API.

### Documents — `/api/v1`

Private document and image management: categories, validated uploads, metadata, versioning, soft
delete/restore, explicit access grants, audit trail, storage statistics/health, and authorized
download/preview plus short-lived signed links.

| Method | Path | Required permission |
|---|---|---|
| GET/POST | `/api/v1/documents` | `documents.view` / `documents.upload` |
| GET/PATCH/DELETE | `/api/v1/documents/{document}` | `documents.view` / `documents.update` / `documents.delete` |
| POST | `/api/v1/documents/{document}/restore` | `documents.delete` |
| PUT | `/api/v1/documents/{document}/content` | `documents.update` |
| GET | `/api/v1/documents/{document}/download`, `/preview` | `documents.download` |
| POST | `/api/v1/documents/{document}/link` | `documents.download` |
| GET | `/api/v1/documents/{document}/versions` | `documents.view` |
| GET/PUT | `/api/v1/documents/{document}/access` | `documents.update` |
| GET | `/api/v1/documents/{document}/audit` | `documents.view_audit` |
| GET/POST | `/api/v1/documents/categories` | `documents.view` / `documents.manage_categories` |
| PATCH/DELETE | `/api/v1/documents/categories/{category}` | `documents.manage_categories` |
| GET | `/api/v1/documents/stats`, `/storage/health` | `documents.manage_storage` |

Binaries live on a private Laravel disk (`storage/app/private` by default, configurable to S3);
metadata lives in PostgreSQL. The public identifier is the document UUID — storage keys are never
exposed. See **`DOCUMENTS.md`** for the schema, validation pipeline, authorization model, delivery
headers and the contract for the future Sonoscan client.

See `AGENTS.md` for architecture, seed data, and operational details.

## About Laravel

Laravel is a web application framework with expressive, elegant syntax. We believe development must be an enjoyable and creative experience to be truly fulfilling. Laravel takes the pain out of development by easing common tasks used in many web projects, such as:

- [Simple, fast routing engine](https://laravel.com/docs/routing).
- [Powerful dependency injection container](https://laravel.com/docs/container).
- Multiple back-ends for [session](https://laravel.com/docs/session) and [cache](https://laravel.com/docs/cache) storage.
- Expressive, intuitive [database ORM](https://laravel.com/docs/eloquent).
- Database agnostic [schema migrations](https://laravel.com/docs/migrations).
- [Robust background job processing](https://laravel.com/docs/queues).
- [Real-time event broadcasting](https://laravel.com/docs/broadcasting).

Laravel is accessible, powerful, and provides tools required for large, robust applications.

## Learning Laravel

Laravel has the most extensive and thorough [documentation](https://laravel.com/docs) and video tutorial library of all modern web application frameworks, making it a breeze to get started with the framework.

In addition, [Laracasts](https://laracasts.com) contains thousands of video tutorials on a range of topics including Laravel, modern PHP, unit testing, and JavaScript. Boost your skills by digging into our comprehensive video library.

You can also watch bite-sized lessons with real-world projects on [Laravel Learn](https://laravel.com/learn), where you will be guided through building a Laravel application from scratch while learning PHP fundamentals.

## Agentic Development

Laravel's predictable structure and conventions make it ideal for AI coding agents like Claude Code, Cursor, and GitHub Copilot. Install [Laravel Boost](https://laravel.com/docs/ai) to supercharge your AI workflow:

```bash
composer require laravel/boost --dev

php artisan boost:install
```

Boost provides your agent 15+ tools and skills that help agents build Laravel applications while following best practices.

## Contributing

Thank you for considering contributing to the Laravel framework! The contribution guide can be found in the [Laravel documentation](https://laravel.com/docs/contributions).

## Code of Conduct

In order to ensure that the Laravel community is welcoming to all, please review and abide by the [Code of Conduct](https://laravel.com/docs/contributions#code-of-conduct).

## Security Vulnerabilities

If you discover a security vulnerability within Laravel, please send an e-mail to Taylor Otwell via [taylor@laravel.com](mailto:taylor@laravel.com). All security vulnerabilities will be promptly addressed.

## License

The Laravel framework is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).
