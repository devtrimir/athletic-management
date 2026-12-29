<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\ServiceStatus;
use App\Models\User;

class ServiceStatusPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can('reference_data.manage');
    }

    public function view(User $user, ServiceStatus $serviceStatus): bool
    {
        return $user->can('reference_data.manage');
    }

    public function create(User $user): bool
    {
        return $user->can('reference_data.manage');
    }

    public function update(User $user, ServiceStatus $serviceStatus): bool
    {
        return $user->can('reference_data.manage');
    }

    public function delete(User $user, ServiceStatus $serviceStatus): bool
    {
        return $user->can('reference_data.manage');
    }
}
