<?php

namespace Tests\Feature;

use App\Models\Document;
use App\Models\DocumentAudit;
use App\Models\DocumentCategory;
use App\Models\User;
use App\Services\Documents\DocumentException;
use App\Services\Documents\DocumentStorageService;
use App\Services\Documents\ValidatedFile;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class DocumentsApiTest extends TestCase
{
    use RefreshDatabase;

    private const PDF_BYTES = "%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF";

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
        Storage::fake('local');
    }

    private function userWithRole(string $role = 'admin'): User
    {
        $user = User::factory()->create(['is_active' => true]);
        $user->assignRole($role);

        return $user;
    }

    private function pdf(string $name = 'scan.pdf', ?string $contents = null): UploadedFile
    {
        return UploadedFile::fake()->createWithContent($name, $contents ?? self::PDF_BYTES);
    }

    private function upload(User $user, array $overrides = [], ?UploadedFile $file = null)
    {
        return $this->actingAs($user)->postJson('/api/v1/documents', [
            'file' => $file ?? $this->pdf(),
            ...$overrides,
        ]);
    }

    public function test_it_uploads_a_document_with_private_storage_and_metadata(): void
    {
        $admin = $this->userWithRole('admin');
        $category = DocumentCategory::create(['name' => 'Radiology', 'slug' => 'radiology', 'is_active' => true]);

        $response = $this->upload($admin, [
            'display_name' => 'Chest X-Ray',
            'category_id' => $category->id,
            'document_type' => 'medical_image',
            'visibility' => 'restricted',
            'metadata' => ['study' => 'chest'],
        ]);

        $response->assertStatus(201)
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.display_name', 'Chest X-Ray')
            ->assertJsonPath('data.mime_type', 'application/pdf')
            ->assertJsonPath('data.visibility', 'restricted')
            ->assertJsonPath('data.category.id', $category->id)
            ->assertJsonMissingPath('data.storage_key')
            ->assertJsonMissingPath('data.disk');

        $document = Document::firstOrFail();

        $this->assertSame(1, $document->version);
        $this->assertSame(64, strlen($document->checksum_sha256));
        $this->assertSame('local', $document->disk);
        $this->assertStringStartsWith('documents/', $document->storage_key);
        $this->assertStringNotContainsString('scan.pdf', $document->storage_key);
        $this->assertTrue(Storage::disk('local')->exists($document->storage_key));
        $this->assertFalse(Storage::disk('public')->exists($document->storage_key));
        $this->assertDatabaseHas('document_versions', [
            'document_id' => $document->id,
            'version' => 1,
            'checksum_sha256' => $document->checksum_sha256,
        ]);
        $this->assertDatabaseHas('document_audits', [
            'document_id' => $document->id,
            'action' => DocumentAudit::ACTION_UPLOADED,
            'outcome' => DocumentAudit::OUTCOME_SUCCESS,
        ]);
    }

    public function test_it_rejects_a_disallowed_file_type(): void
    {
        $admin = $this->userWithRole('admin');

        $this->upload($admin, [], UploadedFile::fake()->createWithContent('payload.zip', "PK\x03\x04payload"))
            ->assertStatus(422)
            ->assertJsonPath('errors.file.0', fn (string $message) => str_contains($message, 'Unsupported file type'));
    }

    public function test_it_rejects_a_file_whose_signature_does_not_match_its_extension(): void
    {
        $admin = $this->userWithRole('admin');

        $this->upload($admin, [], UploadedFile::fake()->createWithContent('report.pdf', 'just text pretending to be a pdf'))
            ->assertStatus(422);

        $this->assertDatabaseCount('documents', 0);
        $this->assertSame([], Storage::disk('local')->allFiles('documents'));
    }

    public function test_it_rejects_an_executable_extension_even_with_a_valid_image_signature(): void
    {
        $admin = $this->userWithRole('admin');

        $this->upload($admin, [], UploadedFile::fake()->createWithContent('payload.php', self::PDF_BYTES))
            ->assertStatus(422);

        $this->assertDatabaseCount('documents', 0);
    }

    public function test_it_enforces_the_global_size_limit(): void
    {
        config(['documents.max_file_size_kb' => 1]);
        $admin = $this->userWithRole('admin');

        $big = "%PDF-1.4\n".str_repeat('a', 4096);

        $this->upload($admin, [], UploadedFile::fake()->createWithContent('big.pdf', $big))
            ->assertStatus(422);

        $this->assertDatabaseCount('documents', 0);
    }

    public function test_it_enforces_a_category_limit_below_the_global_ceiling(): void
    {
        $admin = $this->userWithRole('admin');
        $category = DocumentCategory::create([
            'name' => 'Tiny',
            'slug' => 'tiny',
            'max_file_size_kb' => 1,
            'is_active' => true,
        ]);

        $big = "%PDF-1.4\n".str_repeat('a', 4096);

        $this->upload(
            $admin,
            ['category_id' => $category->id],
            UploadedFile::fake()->createWithContent('big.pdf', $big),
        )
            ->assertStatus(422)
            ->assertJsonPath('errors.file.0', fn (string $message) => str_contains($message, 'maximum allowed size'));

        $this->assertDatabaseCount('documents', 0);
    }

    public function test_it_records_duplicate_content_without_losing_either_document(): void
    {
        $admin = $this->userWithRole('admin');

        $this->upload($admin)->assertStatus(201);
        $this->upload($admin)->assertStatus(201);

        $this->assertDatabaseCount('documents', 2);
        $this->assertCount(1, Document::query()->pluck('checksum_sha256')->unique());
    }

    public function test_it_updates_metadata_and_writes_an_audit_entry(): void
    {
        $admin = $this->userWithRole('admin');
        $this->upload($admin);

        $document = Document::firstOrFail();
        $category = DocumentCategory::create(['name' => 'Reports', 'slug' => 'reports', 'is_active' => true]);

        $this->actingAs($admin)
            ->patchJson("/api/v1/documents/{$document->id}", [
                'display_name' => 'Final report',
                'category_id' => $category->id,
                'visibility' => 'organization',
                'status' => 'archived',
            ])
            ->assertStatus(200)
            ->assertJsonPath('data.display_name', 'Final report')
            ->assertJsonPath('data.status', 'archived');

        $this->assertDatabaseHas('document_audits', [
            'document_id' => $document->id,
            'action' => DocumentAudit::ACTION_UPDATED,
        ]);
    }

    public function test_it_rejects_uploading_into_an_inactive_category(): void
    {
        $admin = $this->userWithRole('admin');
        $category = DocumentCategory::create(['name' => 'Old', 'slug' => 'old', 'is_active' => false]);

        $this->upload($admin, ['category_id' => $category->id])
            ->assertStatus(422)
            ->assertJsonPath('errors.category_id.0', 'The selected category is inactive.');
    }

    public function test_download_and_preview_use_safe_headers_and_etags(): void
    {
        $admin = $this->userWithRole('admin');
        $this->upload($admin);
        $document = Document::firstOrFail();

        $download = $this->actingAs($admin)->get("/api/v1/documents/{$document->id}/download");
        $download->assertStatus(200)
            ->assertDownload('scan.pdf')
            ->assertHeader('Content-Type', 'application/octet-stream')
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('ETag', '"'.$document->checksum_sha256.'"');
        $this->assertStringContainsString('private', (string) $download->headers->get('Cache-Control'));

        $preview = $this->actingAs($admin)->get("/api/v1/documents/{$document->id}/preview");
        $preview->assertStatus(200)
            ->assertHeader('Content-Type', 'application/pdf');
        $this->assertStringContainsString('inline', (string) $preview->headers->get('Content-Disposition'));

        $this->actingAs($admin)
            ->withHeader('If-None-Match', '"'.$document->checksum_sha256.'"')
            ->get("/api/v1/documents/{$document->id}/preview")
            ->assertStatus(304);

        $this->assertDatabaseHas('document_audits', [
            'document_id' => $document->id,
            'action' => DocumentAudit::ACTION_DOWNLOADED,
        ]);
    }

    public function test_archived_documents_remain_readable_by_authorized_users(): void
    {
        $admin = $this->userWithRole('admin');
        $this->upload($admin);
        $document = Document::firstOrFail();

        $this->actingAs($admin)
            ->patchJson("/api/v1/documents/{$document->id}", ['status' => 'archived'])
            ->assertStatus(200);

        $this->actingAs($admin)->get("/api/v1/documents/{$document->id}/download")->assertStatus(200);
        $this->actingAs($admin)->getJson("/api/v1/documents/{$document->id}")->assertStatus(200);
    }

    public function test_deleting_soft_deletes_and_restoring_brings_the_document_back(): void
    {
        $admin = $this->userWithRole('admin');
        $this->upload($admin);
        $document = Document::firstOrFail();

        $this->actingAs($admin)->deleteJson("/api/v1/documents/{$document->id}")->assertStatus(200);
        $this->assertSoftDeleted('documents', ['id' => $document->id]);

        $this->actingAs($admin)->getJson("/api/v1/documents/{$document->id}")->assertStatus(404);
        $this->actingAs($admin)->get("/api/v1/documents/{$document->id}/download")->assertStatus(404);

        $this->actingAs($admin)
            ->postJson("/api/v1/documents/{$document->id}/restore")
            ->assertStatus(200)
            ->assertJsonPath('data.id', $document->id);

        $this->assertNotSoftDeleted('documents', ['id' => $document->id]);
        $this->actingAs($admin)->getJson("/api/v1/documents/{$document->id}")->assertStatus(200);
    }

    public function test_replacing_content_creates_a_new_version_and_keeps_the_old_bytes(): void
    {
        $admin = $this->userWithRole('admin');
        $this->upload($admin);
        $document = Document::firstOrFail();
        $originalChecksum = $document->checksum_sha256;

        $replacement = "%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Version 2 >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF";

        $this->actingAs($admin)
            ->putJson("/api/v1/documents/{$document->id}/content", [
                'file' => UploadedFile::fake()->createWithContent('scan-v2.pdf', $replacement),
            ])
            ->assertStatus(200)
            ->assertJsonPath('data.version', 2);

        $document->refresh();
        $this->assertSame(2, $document->version);
        $this->assertNotSame($originalChecksum, $document->checksum_sha256);

        $versions = $this->actingAs($admin)->getJson("/api/v1/documents/{$document->id}/versions");
        $versions->assertStatus(200)->assertJsonCount(2, 'data');

        $this->actingAs($admin)
            ->get("/api/v1/documents/{$document->id}/versions/1/download")
            ->assertStatus(200)
            ->assertDownload('scan.pdf');
    }

    public function test_document_categories_can_be_created_updated_and_safely_deleted(): void
    {
        $admin = $this->userWithRole('admin');

        $created = $this->actingAs($admin)->postJson('/api/v1/documents/categories', [
            'name' => 'Lab Reports',
            'description' => 'Pathology results',
            'allowed_mime_types' => ['application/pdf'],
            'max_file_size_kb' => 5120,
        ]);

        $created->assertStatus(201)
            ->assertJsonPath('data.slug', 'lab-reports')
            ->assertJsonPath('data.effective_max_file_size_kb', 5120);

        $categoryId = $created->json('data.id');

        $this->actingAs($admin)
            ->patchJson("/api/v1/documents/categories/{$categoryId}", ['is_active' => false])
            ->assertStatus(200)
            ->assertJsonPath('data.is_active', false);

        $this->upload($admin, ['category_id' => $categoryId])->assertStatus(422);

        $this->actingAs($admin)
            ->deleteJson("/api/v1/documents/categories/{$categoryId}")
            ->assertStatus(200);

        $this->assertDatabaseMissing('document_categories', ['id' => $categoryId]);
    }

    public function test_a_category_with_documents_cannot_be_deleted(): void
    {
        $admin = $this->userWithRole('admin');
        $category = DocumentCategory::create(['name' => 'Consents', 'slug' => 'consents', 'is_active' => true]);
        $this->upload($admin, ['category_id' => $category->id])->assertStatus(201);

        $this->actingAs($admin)
            ->deleteJson("/api/v1/documents/categories/{$category->id}")
            ->assertStatus(409)
            ->assertJsonPath('code', 'DOCUMENT_CATEGORY_IN_USE');
    }

    public function test_it_filters_searches_and_paginates_documents(): void
    {
        $admin = $this->userWithRole('admin');
        $category = DocumentCategory::create(['name' => 'Scans', 'slug' => 'scans', 'is_active' => true]);

        $this->upload($admin, ['display_name' => 'Chest X-Ray', 'category_id' => $category->id])->assertStatus(201);
        $this->upload($admin, ['display_name' => 'Blood Panel'])->assertStatus(201);
        $this->upload($admin, ['display_name' => 'Discharge Summary'])->assertStatus(201);

        $this->actingAs($admin)
            ->getJson('/api/v1/documents?search=chest')
            ->assertStatus(200)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.display_name', 'Chest X-Ray');

        $this->actingAs($admin)
            ->getJson("/api/v1/documents?category={$category->id}")
            ->assertStatus(200)
            ->assertJsonCount(1, 'data');

        $this->actingAs($admin)
            ->getJson('/api/v1/documents?per_page=2&sort=display_name&direction=asc')
            ->assertStatus(200)
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('meta.total', 3)
            ->assertJsonPath('meta.per_page', 2);
    }

    public function test_storage_statistics_and_health_are_reported_without_paths(): void
    {
        $admin = $this->userWithRole('admin');
        $this->upload($admin);
        $document = Document::firstOrFail();

        $stats = $this->actingAs($admin)->getJson('/api/v1/documents/stats');
        $stats->assertStatus(200)
            ->assertJsonPath('data.documents.total', 1)
            ->assertJsonPath('data.documents.versions', 1)
            ->assertJsonPath('data.disk.name', 'local');
        $this->assertStringNotContainsString(storage_path(), $stats->getContent());

        $health = $this->actingAs($admin)->getJson('/api/v1/documents/storage/health');
        $health->assertStatus(200)
            ->assertJsonPath('data.missing_content_count', 0)
            ->assertJsonPath('data.orphaned_file_count', 0);

        // Simulate a lost binary; health must report it, not 500.
        Storage::disk('local')->delete($document->storage_key);

        $this->actingAs($admin)
            ->getJson('/api/v1/documents/storage/health')
            ->assertStatus(200)
            ->assertJsonPath('data.missing_content_count', 1);
    }

    public function test_signed_links_deliver_content_without_a_bearer_token_and_expire(): void
    {
        $admin = $this->userWithRole('admin');
        $this->upload($admin);
        $document = Document::firstOrFail();

        $link = $this->actingAs($admin)->postJson("/api/v1/documents/{$document->id}/link?minutes=5");
        $link->assertStatus(200)->assertJsonStructure(['data' => ['url', 'expires_at']]);

        $url = $link->json('data.url');
        $this->assertStringContainsString('signature=', $url);

        // No Authorization header: the signature is the capability.
        $this->get($url)->assertStatus(200)->assertHeader('Content-Type', 'application/pdf');

        $this->get($url.'&tampered=1')->assertStatus(403);

        $this->travel(6)->minutes();
        $this->get($url)->assertStatus(403);
    }

    public function test_a_storage_failure_leaves_no_database_records(): void
    {
        $admin = $this->userWithRole('admin');

        $this->mock(DocumentStorageService::class, function ($mock) {
            $mock->shouldReceive('validate')->andReturn(
                new ValidatedFile('scan.pdf', 'pdf', 'application/pdf', 10, str_repeat('a', 64))
            );
            $mock->shouldReceive('store')->andThrow(DocumentException::storageFailure());
        });

        $this->upload($admin)
            ->assertStatus(500)
            ->assertJsonPath('code', 'DOCUMENT_STORAGE_FAILURE');

        $this->assertDatabaseCount('documents', 0);
        $this->assertDatabaseCount('document_versions', 0);
    }

    public function test_a_database_failure_cleans_up_the_stored_file(): void
    {
        $admin = $this->userWithRole('admin');

        $this->app['events']->listen(
            'eloquent.created: '.Document::class,
            fn () => throw new \RuntimeException('simulated database failure'),
        );

        try {
            $this->upload($admin)->assertStatus(500);
        } finally {
            $this->app['events']->forget('eloquent.created: '.Document::class);
        }

        $this->assertDatabaseCount('documents', 0);
        $this->assertDatabaseCount('document_versions', 0);
        $this->assertSame([], Storage::disk('local')->allFiles('documents'));
    }
}
