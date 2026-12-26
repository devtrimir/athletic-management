import type { InertiaFormProps } from '@inertiajs/react';
import { IdCard } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { FormGrid } from '@/components/shared/form-grid';
import { useTranslation } from '@/hooks/use-translation';
import { COACH_FORM_ID } from './form-data';
import { IdentityFields, PersonalFields } from './personal-fields';
import { NoteFields, ServiceFields } from './service-fields';
import type { CoachFormData, CoachFormOptions } from './types';

export type CoachFormState = InertiaFormProps<CoachFormData>;

function SectionHeading({ hasErrors }: { hasErrors: boolean }) {
    const { t } = useTranslation();

    return (
        <div className="flex items-center gap-3 border-b pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <IdCard className="h-4 w-4" />
            </div>
            <div>
                <h3 className="text-sm font-semibold">
                    {t('Coach details')}
                    {hasErrors && (
                        <span className="ml-2 inline-flex size-1.5 rounded-full bg-destructive" />
                    )}
                </h3>
                <p className="text-xs text-muted-foreground">
                    {t('Identity, contact, and service profile')}
                </p>
            </div>
        </div>
    );
}

/** The form shared by the new coach and edit coach pages. A FormActionBar on the page saves it. */
export function CoachForm({
    form,
    options,
    isLinkedToPlayer,
    pnoNotice,
    onSave,
}: {
    form: CoachFormState;
    options: CoachFormOptions;
    /** A linked coach takes the PNO from the player, so it cannot be typed. */
    isLinkedToPlayer: boolean;
    /** Shown below the first row, with the PNO, for example when another person already has it. */
    pnoNotice: ReactNode;
    onSave: () => void;
}) {
    function submit(event: FormEvent): void {
        event.preventDefault();
        onSave();
    }

    return (
        <form id={COACH_FORM_ID} onSubmit={submit}>
            <div className="space-y-5 rounded-xl border bg-card p-6">
                <SectionHeading hasErrors={form.hasErrors} />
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
        </form>
    );
}
