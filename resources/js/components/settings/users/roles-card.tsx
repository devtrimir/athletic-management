import { usePage } from '@inertiajs/react';
import { Shield } from 'lucide-react';
import type { ReactNode } from 'react';
import InputError from '@/components/input-error';
import { roleLabel } from '@/components/settings/roles/role-label';
import type { RoleOption } from '@/components/settings/roles/role-label';
import { FormCard } from '@/components/shared/form-card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';

/** The roles a user can get. Hidden while the organisation has none. */
export function RolesCard({
    roles,
    selectedIds,
    error,
    aside,
    onChange,
}: {
    roles: RoleOption[];
    selectedIds: number[];
    error?: string;
    aside?: ReactNode;
    onChange: (selectedIds: number[]) => void;
}) {
    const { t } = useTranslation();
    const { locale } = usePage().props;

    if (roles.length === 0) {
        return null;
    }

    function toggle(id: number): void {
        onChange(
            selectedIds.includes(id)
                ? selectedIds.filter((selectedId) => selectedId !== id)
                : [...selectedIds, id],
        );
    }

    return (
        <FormCard
            icon={Shield}
            title={t('Assign roles')}
            description={t('Roles decide what the user can see and change')}
            aside={aside}
            className="space-y-2"
        >
            <InputError message={error} />
            {roles.map((role) => (
                <div key={role.id} className="flex items-center gap-2">
                    <Checkbox
                        id={`role-${role.id}`}
                        checked={selectedIds.includes(role.id)}
                        onCheckedChange={() => toggle(role.id)}
                    />
                    <Label
                        htmlFor={`role-${role.id}`}
                        className="cursor-pointer font-normal"
                    >
                        {roleLabel(role, locale)}
                        <span className="ml-1.5 text-muted-foreground">
                            ({role.code})
                        </span>
                    </Label>
                </div>
            ))}
        </FormCard>
    );
}
