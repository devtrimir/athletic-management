import { Link } from '@inertiajs/react';
import type { InertiaFormProps } from '@inertiajs/react';
import { IdCard } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { FormGrid } from '@/components/shared/form-grid';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { IdentityFields, PersonalFields } from './personal-fields';
import { NoteFields, ServiceFields } from './service-fields';
import type { CoachFormData, CoachFormOptions } from './types';

export type CoachFormState = InertiaFormProps<CoachFormData>;

const FIELDS_WITH_ERROR_MARK: (keyof CoachFormData)[] = [
    'full_name',
    'pno',
    'mobile',
    'email',
    'coach_status',
    'gender',
    'date_of_birth',
    'address',
    'bio',
];

function SectionHeading() {
    const { t } = useTranslation();

    return (
        <div className="flex items-center gap-3 border-b pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <IdCard className="h-4 w-4" />
            </div>
            <div>
                <h3 className="text-sm font-semibold">{t('Coach details')}</h3>
                <p className="text-xs text-muted-foreground">
                    {t('Identity, contact, and service profile')}
                </p>
            </div>
        </div>
    );
}

/** The form shared by the new coach and edit coach pages. */
export function CoachForm({
    form,
    options,
    isLinkedToPlayer,
    pnoNotice,
    note,
    cancelUrl,
    onSave,
}: {
    form: CoachFormState;
    options: CoachFormOptions;
    /** A linked coach takes the PNO from the player, so it cannot be typed. */
    isLinkedToPlayer: boolean;
    /** Shown below the first row, with the PNO, for example when another person already has it. */
    pnoNotice: ReactNode;
    /** What happens after saving, shown beside the buttons. */
    note: string;
    cancelUrl: string;
    onSave: () => void;
}) {
    const { t } = useTranslation();
    const hasError = FIELDS_WITH_ERROR_MARK.some((field) => form.errors[field]);

    function submit(event: FormEvent): void {
        event.preventDefault();
        onSave();
    }

    return (
        <form onSubmit={submit} className="space-y-4">
            <div className="overflow-hidden rounded-xl border bg-card">
                <div className="border-b px-6 py-3 text-sm font-medium">
                    {t('Coach details')}
                    {hasError && (
                        <span className="ml-2 inline-flex size-1.5 rounded-full bg-destructive" />
                    )}
                </div>
                <div className="space-y-5 p-6">
                    <SectionHeading />
                    <FormGrid>
                        <IdentityFields
                            form={form}
                            options={options}
                            isLinkedToPlayer={isLinkedToPlayer}
                            pnoNotice={pnoNotice}
                        />
                        <PersonalFields form={form} options={options} />
                        <ServiceFields form={form} options={options} />
                        <NoteFields form={form} />
                    </FormGrid>
                </div>
            </div>

            <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground">{note}</p>
                <div className="flex items-center gap-3">
                    <Button type="submit" disabled={form.processing}>
                        {form.processing ? t('Saving…') : t('Save coach')}
                    </Button>
                    <Button type="button" variant="outline" asChild>
                        <Link href={cancelUrl}>{t('Cancel')}</Link>
                    </Button>
                </div>
            </div>
        </form>
    );
}
