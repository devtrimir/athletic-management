import { useForm } from '@inertiajs/react';
import { Shield } from 'lucide-react';
import type { FormEvent } from 'react';
import RoleController from '@/actions/App/Http/Controllers/Settings/RoleController';
import { FormCard } from '@/components/shared/form-card';
import { FormGrid } from '@/components/shared/form-grid';
import { TextField } from '@/components/shared/text-fields';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import type { RoleOption } from './role-label';

/** The names are saved on their own, by a separate route of the server. */
export function RoleNameForm({ role }: { role: RoleOption }) {
    const { t } = useTranslation();
    const form = useForm({
        name_hi: role.name_hi ?? '',
        name_en: role.name_en ?? '',
    });

    function submit(event: FormEvent): void {
        event.preventDefault();
        form.submit(RoleController.update(role.id), { preserveScroll: true });
    }

    return (
        <form onSubmit={submit}>
            <FormCard
                icon={Shield}
                title={t('Role name')}
                description={t('Name in both languages')}
                aside={
                    <Button size="sm" disabled={form.processing}>
                        {t('Save name')}
                    </Button>
                }
            >
                <FormGrid>
                    <TextField
                        form={form}
                        name="name_hi"
                        label={t('Name (Hindi)')}
                        wide
                        required
                    />
                    <TextField
                        form={form}
                        name="name_en"
                        label={t('Name (English)')}
                        wide
                        required
                    />
                </FormGrid>
            </FormCard>
        </form>
    );
}
