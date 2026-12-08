<?php

namespace App\Policies;

use App\Models\Document;
use App\Models\User;

/**
 * Capability checks come from the existing permission registry; this policy adds
 * resource-level rules (ownership, visibility, explicit grants) on top. The API
 * remains authoritative — the admin UI only mirrors these decisions.
 */
class DocumentPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermission('documents.view');
    }

    public function view(User $user, Document $document): bool
    {
        return $user->hasPermission('documents.view') && $document->isAccessibleBy($user);
    }

    public function create(User $user): bool
    {
        return $user->hasPermission('documents.upload');
    }

    public function update(User $user, Document $document): bool
    {
        return $user->hasPermission('documents.update') && $this->manages($user, $document);
    }

    public function replaceContent(User $user, Document $document): bool
    {
        return $this->update($user, $document);
    }

    public function delete(User $user, Document $document): bool
    {
        return $user->hasPermission('documents.delete') && $this->manages($user, $document);
    }

    public function restore(User $user, Document $document): bool
    {
        return $this->delete($user, $document);
    }

    /**
     * Archiving is a lifecycle signal, not an access restriction: archived
     * documents remain readable to actors who are allowed to see them.
     * Soft-deleted documents never resolve through route binding.
     */
    public function download(User $user, Document $document): bool
    {
        return $user->hasPermission('documents.download') && $document->isAccessibleBy($user);
    }

    public function preview(User $user, Document $document): bool
    {
        return $this->download($user, $document);
    }

    public function manageAccess(User $user, Document $document): bool
    {
        return $user->hasPermission('documents.update') && $this->manages($user, $document);
    }

    public function viewAudit(User $user, Document $document): bool
    {
        return $user->hasPermission('documents.view_audit') && $document->isAccessibleBy($user);
    }

    private function manages(User $user, Document $document): bool
    {
        return $user->hasRole('admin') || $document->owner_id === $user->id;
    }
}
