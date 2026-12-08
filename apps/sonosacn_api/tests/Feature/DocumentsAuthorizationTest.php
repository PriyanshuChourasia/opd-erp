<?php

namespace Tests\Feature;

use App\Models\Document;
use App\Models\DocumentAudit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class DocumentsAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    private const PDF_BYTES = "%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF";

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
        Storage::fake('local');
    }

    private function userWithRole(?string $role): User
    {
        $user = User::factory()->create(['is_active' => true]);

        if ($role !== null) {
            $user->assignRole($role);
        }

        return $user;
    }

    private function uploadAs(User $user, array $overrides = []): Document
    {
        $this->actingAs($user)->postJson('/api/v1/documents', [
            'file' => UploadedFile::fake()->createWithContent('scan.pdf', self::PDF_BYTES),
            ...$overrides,
        ])->assertStatus(201);

        return Document::query()->latest('created_at')->firstOrFail();
    }

    public function test_document_endpoints_require_authentication(): void
    {
        $this->getJson('/api/v1/documents')->assertStatus(401);
        $this->postJson('/api/v1/documents', [])->assertStatus(401);
        $this->getJson('/api/v1/documents/stats')->assertStatus(401);
    }

    public function test_a_viewer_can_list_and_download_but_cannot_upload_update_or_delete(): void
    {
        $admin = $this->userWithRole('admin');
        $viewer = $this->userWithRole('viewer');
        $document = $this->uploadAs($admin, ['visibility' => 'organization']);

        $this->actingAs($viewer)->getJson('/api/v1/documents')
            ->assertStatus(200)
            ->assertJsonCount(1, 'data');

        $this->actingAs($viewer)->get("/api/v1/documents/{$document->id}/download")->assertStatus(200);

        $this->actingAs($viewer)->postJson('/api/v1/documents', [
            'file' => UploadedFile::fake()->createWithContent('x.pdf', self::PDF_BYTES),
        ])->assertStatus(403);

        $this->actingAs($viewer)
            ->patchJson("/api/v1/documents/{$document->id}", ['display_name' => 'Renamed'])
            ->assertStatus(403);

        $this->actingAs($viewer)
            ->deleteJson("/api/v1/documents/{$document->id}")
            ->assertStatus(403);

        $this->actingAs($viewer)
            ->postJson('/api/v1/documents/categories', ['name' => 'Nope'])
            ->assertStatus(403);

        $this->actingAs($viewer)->getJson('/api/v1/documents/stats')->assertStatus(403);
        $this->actingAs($viewer)->getJson("/api/v1/documents/{$document->id}/audit")->assertStatus(403);
    }

    public function test_a_user_without_document_permissions_cannot_enumerate_documents(): void
    {
        $admin = $this->userWithRole('admin');
        $outsider = $this->userWithRole(null);
        $document = $this->uploadAs($admin, ['visibility' => 'organization']);

        $this->actingAs($outsider)->getJson('/api/v1/documents')->assertStatus(403);
        $this->actingAs($outsider)->getJson("/api/v1/documents/{$document->id}")->assertStatus(403);
        $this->actingAs($outsider)->get("/api/v1/documents/{$document->id}/download")->assertStatus(403);
    }

    public function test_private_documents_are_hidden_from_other_managers(): void
    {
        $owner = $this->userWithRole('manager');
        $other = $this->userWithRole('manager');
        $document = $this->uploadAs($owner, ['visibility' => 'private']);

        $this->actingAs($owner)->getJson("/api/v1/documents/{$document->id}")->assertStatus(200);

        $this->actingAs($other)->getJson('/api/v1/documents')
            ->assertStatus(200)
            ->assertJsonCount(0, 'data');

        $this->actingAs($other)->getJson("/api/v1/documents/{$document->id}")->assertStatus(403);
        $this->actingAs($other)->get("/api/v1/documents/{$document->id}/download")->assertStatus(403);

        $this->assertDatabaseHas('document_audits', [
            'document_id' => $document->id,
            'actor_id' => $other->id,
            'action' => DocumentAudit::ACTION_DOWNLOADED,
            'outcome' => DocumentAudit::OUTCOME_DENIED,
        ]);
    }

    public function test_restricted_documents_are_downloadable_only_after_an_explicit_grant(): void
    {
        $admin = $this->userWithRole('admin');
        $viewer = $this->userWithRole('viewer');
        $document = $this->uploadAs($admin, ['visibility' => 'restricted']);

        $this->actingAs($viewer)->get("/api/v1/documents/{$document->id}/download")->assertStatus(403);

        $this->actingAs($admin)
            ->putJson("/api/v1/documents/{$document->id}/access", ['users' => [$viewer->id]])
            ->assertStatus(200)
            ->assertJsonCount(1, 'data');

        $this->actingAs($viewer)->get("/api/v1/documents/{$document->id}/download")->assertStatus(200);
        $this->actingAs($viewer)->getJson("/api/v1/documents/{$document->id}")->assertStatus(200);

        // Revoking removes access again.
        $this->actingAs($admin)
            ->putJson("/api/v1/documents/{$document->id}/access", ['users' => []])
            ->assertStatus(200)
            ->assertJsonCount(0, 'data');

        $this->actingAs($viewer)->get("/api/v1/documents/{$document->id}/download")->assertStatus(403);
    }

    public function test_organization_documents_are_visible_to_every_reader(): void
    {
        $admin = $this->userWithRole('admin');
        $manager = $this->userWithRole('manager');
        $viewer = $this->userWithRole('viewer');
        $document = $this->uploadAs($admin, ['visibility' => 'organization']);

        foreach ([$manager, $viewer] as $reader) {
            $this->actingAs($reader)->getJson("/api/v1/documents/{$document->id}")->assertStatus(200);
            $this->actingAs($reader)->get("/api/v1/documents/{$document->id}/preview")->assertStatus(200);
        }
    }

    public function test_only_the_owner_or_an_admin_can_update_or_delete(): void
    {
        $owner = $this->userWithRole('manager');
        $otherManager = $this->userWithRole('manager');
        $admin = $this->userWithRole('admin');

        $document = $this->uploadAs($owner, ['visibility' => 'organization']);

        $this->actingAs($otherManager)
            ->patchJson("/api/v1/documents/{$document->id}", ['display_name' => 'Hijacked'])
            ->assertStatus(403);

        $this->actingAs($owner)
            ->patchJson("/api/v1/documents/{$document->id}", ['display_name' => 'Owned'])
            ->assertStatus(200);

        // Managers do not hold documents.delete at all.
        $this->actingAs($owner)->deleteJson("/api/v1/documents/{$document->id}")->assertStatus(403);

        $this->actingAs($admin)->deleteJson("/api/v1/documents/{$document->id}")->assertStatus(200);
    }

    public function test_audit_trail_is_permission_protected_and_records_security_events(): void
    {
        $admin = $this->userWithRole('admin');
        $manager = $this->userWithRole('manager');
        $document = $this->uploadAs($admin, ['visibility' => 'organization']);

        $this->actingAs($admin)->get("/api/v1/documents/{$document->id}/download")->assertStatus(200);

        $response = $this->actingAs($manager)->getJson("/api/v1/documents/{$document->id}/audit");
        $response->assertStatus(200);

        $actions = collect($response->json('data'))->pluck('action')->all();
        $this->assertContains(DocumentAudit::ACTION_UPLOADED, $actions);
        $this->assertContains(DocumentAudit::ACTION_DOWNLOADED, $actions);

        // Audit payloads never contain storage coordinates.
        $this->assertStringNotContainsString('storage_key', $response->getContent());
    }

    public function test_access_candidates_are_limited_to_document_managers(): void
    {
        $admin = $this->userWithRole('admin');
        $viewer = $this->userWithRole('viewer');

        $response = $this->actingAs($admin)->getJson('/api/v1/documents/access/candidates');
        $response->assertStatus(200)->assertJsonStructure(['data' => [['id', 'name', 'email']]]);

        $this->actingAs($viewer)
            ->getJson('/api/v1/documents/access/candidates')
            ->assertStatus(403);
    }

    public function test_permission_denials_use_the_project_error_envelope(): void
    {
        $viewer = $this->userWithRole('viewer');

        $this->actingAs($viewer)
            ->getJson('/api/v1/documents/storage/health')
            ->assertStatus(403)
            ->assertJsonPath('status', 'error')
            ->assertJsonPath('message', 'This action is unauthorized.');
    }
}
