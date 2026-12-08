<?php

namespace App\Http\Controllers\Api\V1\Documents;

use App\Http\Controllers\Controller;
use App\Services\Documents\DocumentInsightsService;
use Illuminate\Http\JsonResponse;

class DocumentStorageController extends Controller
{
    public function __construct(private readonly DocumentInsightsService $insights) {}

    public function stats(): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => $this->insights->statistics(),
        ]);
    }

    public function health(): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => $this->insights->health(),
        ]);
    }
}
