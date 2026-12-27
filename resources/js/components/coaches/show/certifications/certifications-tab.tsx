import { router } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { destroy } from '@/actions/App/Http/Controllers/CoachCertificationController';
import { ConfirmationDialog } from '@/components/confirmation-dialog';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { CertificationFormDialog } from './certification-form-dialog';
import { CertificationsTable } from './certifications-table';
import type { CoachCertification } from './types';

/** The coach's certifications, with add, edit and remove. */
export function CoachCertificationsTab({
    coachId,
    certifications,
}: {
    coachId: number;
    certifications: CoachCertification[];
}) {
    const { t } = useTranslation();
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<CoachCertification | null>(null);
    const [removing, setRemoving] = useState<CoachCertification | null>(null);

    function openForm(certification: CoachCertification | null) {
        setEditing(certification);
        setFormOpen(true);
    }

    function remove() {
        if (removing) {
            router.delete(
                destroy.url({ coach: coachId, certification: removing.id }),
                { preserveScroll: true },
            );
            setRemoving(null);
        }
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h2 className="text-sm font-semibold">
                        {t('Certifications')}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                        {t(
                            'Manage certifications without editing the full coach profile.',
                        )}
                    </p>
                </div>
                <Button type="button" size="sm" onClick={() => openForm(null)}>
                    <Plus className="mr-1.5 h-4 w-4" />
                    {t('Add certification')}
                </Button>
            </div>
            <div className="rounded-xl border bg-card">
                {certifications.length === 0 ? (
                    <p className="p-4 text-sm text-muted-foreground">
                        {t('No certifications yet.')}
                    </p>
                ) : (
                    <CertificationsTable
                        certifications={certifications}
                        onEdit={openForm}
                        onRemove={setRemoving}
                    />
                )}
            </div>
            <CertificationFormDialog
                open={formOpen}
                coachId={coachId}
                certification={editing}
                onClose={() => setFormOpen(false)}
            />
            <ConfirmationDialog
                open={removing !== null}
                onOpenChange={(open) => !open && setRemoving(null)}
                variant="destructive"
                title={t('Remove certification')}
                description={t(
                    'Are you sure you want to remove this certification? This action cannot be undone.',
                )}
                confirmLabel={t('Remove')}
                onConfirm={remove}
            />
        </div>
    );
}
