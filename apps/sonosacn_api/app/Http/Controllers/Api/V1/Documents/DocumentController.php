<?php

namespace App\Http\Controllers\Api\V1\Documents;

use App\Http\Controllers\Controller;
use App\Http\Requests\Documents\ReplaceDocumentContentRequest;
use App\Http\Requests\Documents\StoreDocumentRequest;
use App\Http\Requests\Documents\SyncDocumentAccessRequest;
use App\Http\Requests\Documents\UpdateDocumentRequest;
use App\Http\Resources\DocumentAccessResource;
use App\Http\Resources\DocumentAuditResource;
use App\Http\Resources\DocumentResource;
use App\Http\Resources\DocumentVersionResource;
use App\Models\Document;
use App\Models\DocumentAccess;
use App\Models\DocumentAudit;
use App\Models\DocumentCategory;
use App\Models\User;
use App\Services\Documents\DocumentDeliveryService;
use App\Services\Documents\DocumentService;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\URL;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\Response;

class DocumentController extends Controller
{
    public function __construct(
        private readonly DocumentService $documents,
        private readonly DocumentDeliveryService $delivery,
    ) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $this->authorize('viewAny', Document::class);

        $request->validate([
            'search' => ['sometimes', 'string', 'max:120'],
            'category' => ['sometimes', 'uuid'],
            'mime' => ['sometimes', 'string', 'max:127'],
            'type' => ['sometimes', 'string', 'max:32'],
            'status' => ['sometimes', 'in:active,archived'],
            'visibility' => ['sometimes', 'in:private,restricted,organization'],
            'owner' => ['sometimes', 'uuid'],
            'resource_type' => ['sometimes', 'string', 'max:64'],
            'resource_id' => ['sometimes', 'uuid'],
            'from' => ['sometimes', 'date'],
            'to' => ['sometimes', 'date'],
            'trashed' => ['sometimes', 'in:only,with'],
            'sort' => ['sometimes', 'in:created_at,updated_at,display_name,size_bytes,version'],
            'direction' => ['sometimes', 'in:asc,desc'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ]);

        $perPage = min(max((int) $request->query('per_page', 15), 1), 100);
        $sort = (string) $request->query('sort', 'created_at');
        $direction = (string) $request->query('direction', 'desc');

        $query = Document::query()->with(['category', 'owner']);

        match ($request->query('trashed')) {
            'only' => $query->onlyTrashed(),
            'with' => $query->withTrashed(),
            default => null,
        };

        $this->scopeToVisibleDocuments($query, $request->user());

        if ($request->filled('search')) {
            $search = strtolower((string) $request->query('search'));
            $query->where(function ($inner) use ($search) {
                $inner->whereRaw('lower(display_name) like ?', ["%{$search}%"])
                    ->orWhereRaw('lower(original_filename) like ?', ["%{$search}%"]);
            });
        }

        foreach ([
            'category' => 'category_id',
            'mime' => 'mime_type',
            'type' => 'document_type',
            'status' => 'status',
            'visibility' => 'visibility',
            'owner' => 'owner_id',
            'resource_type' => 'resource_type',
            'resource_id' => 'resource_id',
        ] as $parameter => $column) {
            if ($request->filled($parameter)) {
                $query->where($column, $request->query($parameter));
            }
        }

        if ($request->filled('from')) {
            $query->where('created_at', '>=', $request->date('from'));
        }

        if ($request->filled('to')) {
            $query->where('created_at', '<=', $request->date('to')->endOfDay());
        }

        $documents = $query->orderBy($sort, $direction)->paginate($perPage);

        return DocumentResource::collection($documents)->additional(['status' => 'success']);
    }

    public function show(Request $request, Document $document): JsonResponse
    {
        $this->authorizeDocument('view', $document);

        $request->attributes->set('with_document_capabilities', true);

        return response()->json([
            'status' => 'success',
            'data' => new DocumentResource($document->load(['category', 'owner'])),
        ]);
    }

    public function store(StoreDocumentRequest $request): JsonResponse
    {
        $this->authorize('create', Document::class);

        $data = $request->validated();
        $category = $this->resolveActiveCategory($data['category_id'] ?? null);

        $document = $this->documents->create(
            $request->user(),
            $request->file('file'),
            $data,
            $category,
        );

        return response()->json([
            'status' => 'success',
            'data' => new DocumentResource($document->load(['category', 'owner'])),
        ], 201);
    }

    public function update(UpdateDocumentRequest $request, Document $document): JsonResponse
    {
        $this->authorizeDocument('update', $document);

        $data = $request->validated();

        if (array_key_exists('category_id', $data)) {
            $this->resolveActiveCategory($data['category_id']);
        }

        $updated = $this->documents->updateMetadata($document, $request->user(), $data);

        return response()->json([
            'status' => 'success',
            'data' => new DocumentResource($updated->load(['category', 'owner'])),
        ]);
    }

    public function replaceContent(ReplaceDocumentContentRequest $request, Document $document): JsonResponse
    {
        $this->authorizeDocument('replaceContent', $document);

        $updated = $this->documents->replaceContent($document, $request->user(), $request->file('file'));

        return response()->json([
            'status' => 'success',
            'data' => new DocumentResource($updated->load(['category', 'owner'])),
        ]);
    }

    public function destroy(Request $request, Document $document): JsonResponse
    {
        $this->authorizeDocument('delete', $document);

        $this->documents->delete($document, $request->user());

        return response()->json([
            'status' => 'success',
            'message' => 'Document deleted. Its content is retained until retention cleanup.',
        ]);
    }

    public function restore(Request $request, string $document): JsonResponse
    {
        $model = Document::withTrashed()->findOrFail($document);

        $this->authorizeDocument('restore', $model);

        if (! $model->trashed()) {
            return response()->json([
                'status' => 'error',
                'code' => 'DOCUMENT_NOT_TRASHED',
                'message' => 'This document is not deleted.',
            ], 409);
        }

        $restored = $this->documents->restore($model, $request->user());

        return response()->json([
            'status' => 'success',
            'data' => new DocumentResource($restored->load(['category', 'owner'])),
        ]);
    }

    public function download(Request $request, Document $document): Response
    {
        $this->authorizeDocument('download', $document, DocumentAudit::ACTION_DOWNLOADED);

        DocumentAudit::record(DocumentAudit::ACTION_DOWNLOADED, $document, $request->user());

        return $this->delivery->response($document, $request, inline: false);
    }

    public function preview(Request $request, Document $document): Response
    {
        $this->authorizeDocument('preview', $document, DocumentAudit::ACTION_PREVIEWED);

        DocumentAudit::record(DocumentAudit::ACTION_PREVIEWED, $document, $request->user());

        return $this->delivery->response($document, $request, inline: true);
    }

    /**
     * Short-lived signed delivery used by clients that cannot attach a bearer
     * token (for example an <img> tag). Only users with download permission can
     * mint these links, and they expire quickly.
     */
    public function link(Request $request, Document $document): JsonResponse
    {
        $this->authorizeDocument('download', $document, DocumentAudit::ACTION_SHARED_LINK);

        $request->validate(['minutes' => ['sometimes', 'integer', 'min:1']]);

        $max = max(1, (int) config('documents.signed_url.max_ttl_minutes', 15));
        $default = min((int) config('documents.signed_url.ttl_minutes', 5), $max);
        $minutes = min((int) $request->query('minutes', $default), $max);
        $expiresAt = now()->addMinutes($minutes);

        // Sign against the host the caller used, so the link is valid whether
        // the API is reached directly or through a proxy.
        URL::forceRootUrl($request->root());

        $url = URL::temporarySignedRoute(
            'documents.content',
            $expiresAt,
            ['document' => $document->id],
        );

        DocumentAudit::record(
            DocumentAudit::ACTION_SHARED_LINK,
            $document,
            $request->user(),
            DocumentAudit::OUTCOME_SUCCESS,
            ['expires_at' => $expiresAt->toIso8601String()],
        );

        return response()->json([
            'status' => 'success',
            'data' => [
                'url' => $url,
                'expires_at' => $expiresAt->toIso8601String(),
            ],
        ]);
    }

    /**
     * Signed endpoint: authorization is carried by the URL signature, which can
     * only be produced by an authorized actor through `link`.
     */
    public function content(Request $request, Document $document): Response
    {
        DocumentAudit::record(
            DocumentAudit::ACTION_PREVIEWED,
            $document,
            $request->user(),
            DocumentAudit::OUTCOME_SUCCESS,
            ['signed' => true],
        );

        return $this->delivery->response($document, $request, inline: true);
    }

    public function versions(Request $request, Document $document): AnonymousResourceCollection
    {
        $this->authorizeDocument('view', $document);

        $perPage = min(max((int) $request->query('per_page', 20), 1), 100);

        return DocumentVersionResource::collection(
            $document->versions()->with('creator')->paginate($perPage)
        )->additional(['status' => 'success']);
    }

    public function downloadVersion(Request $request, Document $document, int $version): Response
    {
        $this->authorizeDocument('download', $document, DocumentAudit::ACTION_DOWNLOADED);

        $record = $document->versions()->where('version', $version)->firstOrFail();

        DocumentAudit::record(
            DocumentAudit::ACTION_DOWNLOADED,
            $document,
            $request->user(),
            DocumentAudit::OUTCOME_SUCCESS,
            ['version' => $record->version],
        );

        return $this->delivery->versionResponse($document, $record, $request);
    }

    /**
     * Minimal, active-user directory for the access picker. It is gated by
     * documents.update rather than users.view so document managers do not need
     * the full user-administration capability.
     */
    public function accessCandidates(Request $request): JsonResponse
    {
        $request->validate(['search' => ['sometimes', 'string', 'max:80']]);

        $query = User::query()
            ->where('is_active', true)
            ->select(['id', 'name', 'email']);

        if ($request->filled('search')) {
            $search = strtolower((string) $request->query('search'));
            $query->where(function ($inner) use ($search) {
                $inner->whereRaw('lower(name) like ?', ["%{$search}%"])
                    ->orWhereRaw('lower(email) like ?', ["%{$search}%"]);
            });
        }

        return response()->json([
            'status' => 'success',
            'data' => $query->orderBy('name')->limit(50)->get(),
        ]);
    }

    public function access(Request $request, Document $document): AnonymousResourceCollection
    {
        $this->authorizeDocument('manageAccess', $document);

        $perPage = min(max((int) $request->query('per_page', 50), 1), 100);

        return DocumentAccessResource::collection(
            $document->accessGrants()->with(['user', 'grantedBy'])->latest()->paginate($perPage)
        )->additional(['status' => 'success']);
    }

    public function syncAccess(SyncDocumentAccessRequest $request, Document $document): JsonResponse
    {
        $this->authorizeDocument('manageAccess', $document);

        $userIds = array_values(array_unique($request->validated('users')));
        $actor = $request->user();

        DB::transaction(function () use ($document, $userIds, $actor) {
            $existing = $document->accessGrants()->pluck('user_id')->all();
            $toAdd = array_values(array_diff($userIds, $existing));
            $toRemove = array_values(array_diff($existing, $userIds));

            foreach ($toAdd as $userId) {
                DocumentAccess::create([
                    'document_id' => $document->id,
                    'user_id' => $userId,
                    'granted_by' => $actor->id,
                ]);
            }

            if ($toRemove !== []) {
                $document->accessGrants()->whereIn('user_id', $toRemove)->delete();
            }

            if ($toAdd !== []) {
                DocumentAudit::record(
                    DocumentAudit::ACTION_ACCESS_GRANTED,
                    $document,
                    $actor,
                    DocumentAudit::OUTCOME_SUCCESS,
                    ['granted_count' => count($toAdd)],
                );
            }

            if ($toRemove !== []) {
                DocumentAudit::record(
                    DocumentAudit::ACTION_ACCESS_REVOKED,
                    $document,
                    $actor,
                    DocumentAudit::OUTCOME_SUCCESS,
                    ['revoked_count' => count($toRemove)],
                );
            }
        });

        return response()->json([
            'status' => 'success',
            'data' => DocumentAccessResource::collection(
                $document->accessGrants()->with(['user', 'grantedBy'])->latest()->get()
            ),
        ]);
    }

    public function audit(Request $request, Document $document): AnonymousResourceCollection
    {
        $this->authorizeDocument('viewAudit', $document);

        $perPage = min(max((int) $request->query('per_page', 25), 1), 100);

        return DocumentAuditResource::collection(
            $document->audits()->with('actor')->paginate($perPage)
        )->additional(['status' => 'success']);
    }

    /**
     * Restrict list results to documents the actor may see, so IDs cannot be
     * enumerated across visibility boundaries.
     */
    private function scopeToVisibleDocuments($query, $user): void
    {
        if ($user === null || $user->hasRole('admin')) {
            return;
        }

        $query->where(function ($inner) use ($user) {
            $inner->where('owner_id', $user->id)
                ->orWhere('visibility', Document::VISIBILITY_ORGANIZATION)
                ->orWhereHas('accessGrants', fn ($grant) => $grant->where('user_id', $user->id));
        });
    }

    private function resolveActiveCategory(?string $categoryId): ?DocumentCategory
    {
        if ($categoryId === null || $categoryId === '') {
            return null;
        }

        $category = DocumentCategory::findOrFail($categoryId);

        if (! $category->is_active) {
            throw ValidationException::withMessages([
                'category_id' => 'The selected category is inactive.',
            ]);
        }

        return $category;
    }

    /**
     * Authorize an action and record denied attempts on the audit trail without
     * storing sensitive request payloads.
     */
    private function authorizeDocument(string $ability, Document $document, ?string $denialAction = null): void
    {
        try {
            $this->authorize($ability, $document);
        } catch (AuthorizationException $exception) {
            DocumentAudit::record(
                $denialAction ?? DocumentAudit::ACTION_ACCESS_DENIED,
                $document,
                request()->user(),
                DocumentAudit::OUTCOME_DENIED,
                ['ability' => $ability],
            );

            throw $exception;
        }
    }
}
