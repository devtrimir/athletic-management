import { Head, router, setLayoutProps, useForm } from '@inertiajs/react';
import { UserRound } from 'lucide-react';
import {
    index as coachesIndex,
    show as showCoach,
    store as storeCoach,
} from '@/actions/App/Http/Controllers/CoachController';
import { CoachPnoConflictNotice } from '@/components/coaches/coach-pno-conflict-notice';
import { CoachForm } from '@/components/coaches/form/coach-form';
import { CoachFormHeader } from '@/components/coaches/form/coach-form-header';
import { newCoachFormData } from '@/components/coaches/form/form-data';
import { LinkedPlayerBanner } from '@/components/coaches/form/linked-player-banner';
import type { CoachCreateProps } from '@/components/coaches/form/types';
import { useTranslation } from '@/hooks/use-translation';

export default function CoachesCreate({
    prefill,
    ...options
}: CoachCreateProps) {
    const { t } = useTranslation();
    const form = useForm(newCoachFormData(prefill));
    const { full_name: name, pno, coach_status: status } = form.data;

    setLayoutProps({
        breadcrumbs: [
            { title: t('Coaches'), href: coachesIndex.url() },
            { title: t('New coach') },
        ],
    });

    return (
        <>
            <Head title={t('New coach')} />
            <h1 className="sr-only">{t('New coach')}</h1>

            <div className="max-w-5xl space-y-6">
                {prefill && <LinkedPlayerBanner player={prefill} />}
                <CoachFormHeader
                    title={t('New coach')}
                    description={t(
                        'Create a coach profile for team assignments.',
                    )}
                    photo={
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <UserRound className="h-7 w-7" />
                        </div>
                    }
                    name={name || t('New coach profile')}
                    subtitle={
                        pno ||
                        t('Profile details will appear here as you type.')
                    }
                    status={status}
                />
                <CoachForm
                    form={form}
                    options={options}
                    isLinkedToPlayer={Boolean(prefill)}
                    pnoNotice={
                        <CoachPnoConflictNotice
                            pno={pno}
                            ignoreMemberId={prefill?.member_id}
                            onRestoreSuccess={(id) =>
                                router.visit(showCoach.url(id))
                            }
                        />
                    }
                    note={t(
                        'The coach can be assigned to teams after the profile is saved.',
                    )}
                    cancelUrl={coachesIndex.url()}
                    onSave={() => form.post(storeCoach.url())}
                />
            </div>
        </>
    );
}
