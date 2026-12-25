import { Head, router, setLayoutProps } from '@inertiajs/react';
import {
    index as membersIndex,
    show as showMember,
} from '@/actions/App/Http/Controllers/MemberController';
import Heading from '@/components/heading';
import { MemberForm } from '@/components/members/form/member-form';
import type { MemberCreateProps } from '@/components/members/form/types';
import { useMemberForm } from '@/components/members/form/use-member-form';
import { PnoConflictNotice } from '@/components/members/pno-conflict-notice';
import { useTranslation } from '@/hooks/use-translation';

export default function MembersCreate(options: MemberCreateProps) {
    const { t } = useTranslation();
    const memberForm = useMemberForm(options);

    setLayoutProps({
        breadcrumbs: [
            { title: t('Members'), href: membersIndex.url() },
            { title: t('New member') },
        ],
    });

    return (
        <>
            <Head title={t('New member')} />
            <h1 className="sr-only">{t('New member')}</h1>

            <div className="max-w-5xl space-y-6">
                <Heading
                    variant="small"
                    title={t('New member')}
                    description={t('Add a new athlete to the roster')}
                />
                <MemberForm
                    memberForm={memberForm}
                    submitLabel={t('Create member')}
                    cancelUrl={membersIndex.url()}
                    pnoNotice={
                        <PnoConflictNotice
                            pno={memberForm.data.pno}
                            onRestoreSuccess={(id) =>
                                router.visit(showMember.url(id))
                            }
                        />
                    }
                />
            </div>
        </>
    );
}
