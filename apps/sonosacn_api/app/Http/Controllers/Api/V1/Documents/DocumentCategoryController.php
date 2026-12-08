<?php

namespace App\Http\Controllers\Api\V1\Documents;

use App\Http\Controllers\Controller;
use App\Http\Requests\Documents\StoreDocumentCategoryRequest;
use App\Http\Requests\Documents\UpdateDocumentCategoryRequest;
use App\Http\Resources\DocumentCategoryResource;
use App\Models\DocumentCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class DocumentCategoryController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $request->validate([
            'search' => ['sometimes', 'string', 'max:80'],
            'status' => ['sometimes', 'in:active,inactive'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ]);

        $perPage = min(max((int) $request->query('per_page', 50), 1), 100);

        $query = DocumentCategory::query()->withCount('documents');

        if ($request->filled('search')) {
            $search = strtolower((string) $request->query('search'));
            $query->where(function ($inner) use ($search) {
                $inner->whereRaw('lower(name) like ?', ["%{$search}%"])
                    ->orWhereRaw('lower(slug) like ?', ["%{$search}%"]);
            });
        }

        if ($request->filled('status')) {
            $query->where('is_active', $request->query('status') === 'active');
        }

        return DocumentCategoryResource::collection(
            $query->orderBy('name')->paginate($perPage)
        )->additional(['status' => 'success']);
    }

    public function store(StoreDocumentCategoryRequest $request): JsonResponse
    {
        $category = DocumentCategory::create($request->validated());

        return response()->json([
            'status' => 'success',
            'data' => new DocumentCategoryResource($category->loadCount('documents')),
        ], 201);
    }

    public function update(UpdateDocumentCategoryRequest $request, DocumentCategory $category): JsonResponse
    {
        $category->update($request->validated());

        return response()->json([
            'status' => 'success',
            'data' => new DocumentCategoryResource($category->fresh()->loadCount('documents')),
        ]);
    }

    /**
     * Deleting a category that still owns documents would orphan their
     * classification, so it is refused; deactivate it instead.
     */
    public function destroy(DocumentCategory $category): JsonResponse
    {
        if ($category->documents()->withTrashed()->exists()) {
            return response()->json([
                'status' => 'error',
                'code' => 'DOCUMENT_CATEGORY_IN_USE',
                'message' => 'This category still has documents. Reassign them or deactivate the category instead.',
            ], 409);
        }

        $category->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Category deleted successfully.',
        ]);
    }
}
