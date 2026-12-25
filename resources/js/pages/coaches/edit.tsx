import { Head, router, setLayoutProps, useForm } from '@inertiajs/react';
import {
    index as coachesIndex,
    show as showCoach,
    update as updateCoach,
} from '@/actions/App/Http/Controllers/CoachController';
import { CoachPnoConflictNotice } from '@/components/coaches/coach-pno-conflict-notice';
import { CoachForm } from '@/components/coaches/form/coach-form';
import { CoachFormHeader } from '@/components/coaches/form/coach-form-header';
import { CoachPhotoField } from '@/components/coaches/form/coach-photo-field';
import { savedCoachFormData } from '@/components/coaches/form/form-data';
import type { CoachEditProps } from '@/components/coaches/form/types';
import { useTranslation } from '@/hooks/use-translation';

export default function CoachesEdit({ coach, ...options }: CoachEditProps) {
    const { t } = useTranslation();
    const form = useForm(savedCoachFormData(coach));
    const { full_name: name, pno, coach_status: status } = form.data;
    const isLinkedToPlayer = coach.member_id !== null;

    setLayoutProps({
        breadcrumbs: [
            { title: t('Coaches'), href: coachesIndex.url() },
            { title: coach.full_name, href: showCoach.url(coach) },
            { title: t('Edit coach') },
        ],
    });

    return (
        <>
            <Head title={t('Edit coach')} />
            <h1 className="sr-only">{t('Edit coach')}</h1>

            <div className="max-w-5xl space-y-6">
                <CoachFormHeader
                    title={t('Edit coach')}
                    description={t(
                        'Maintain coach identity, contact, and service profile.',
                    )}
                    photo={<CoachPhotoField coach={coach} />}
                    name={name || coach.full_name}
                    subtitle={pno || t('Coach profile')}
                    status={status}
                />
                <CoachForm
                    form={form}
                    options={options}
                    isLinkedToPlayer={isLinkedToPlayer}
                    pnoNotice={
                        !isLinkedToPlayer && (
                            <CoachPnoConflictNotice
                                pno={pno}
                                ignoreCoachId={coach.id}
                                onRestoreSuccess={(id) =>
                                    router.visit(showCoach.url(id))
                                }
                            />
                        )
                    }
                    note={t(
                        'Changes update coach search, team assignment, and exports.',
                    )}
                    cancelUrl={showCoach.url(coach)}
                    onSave={() => form.patch(updateCoach.url(coach))}
                />
            </div>
        </>
    );
}
