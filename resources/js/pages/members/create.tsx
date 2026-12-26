import { Head, router, setLayoutProps } from '@inertiajs/react';
import {
    index as membersIndex,
    show as showMember,
} from '@/actions/App/Http/Controllers/MemberController';
import Heading from '@/components/heading';
import { MemberForm } from '@/components/members/form/member-form';
import { MEMBER_FORM_ID } from '@/components/members/form/options';
import type { MemberCreateProps } from '@/components/members/form/types';
import { useMemberForm } from '@/components/members/form/use-member-form';
import { PnoConflictNotice } from '@/components/members/pno-conflict-notice';
import { FormActionBar } from '@/components/shared/form-action-bar';
import { FormPage } from '@/components/shared/form-page';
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

            <FormPage>
                <Heading
                    variant="small"
                    title={t('New member')}
                    description={t('Add a new athlete to the roster')}
                />
                <MemberForm
                    memberForm={memberForm}
                    pnoNotice={
                        <PnoConflictNotice
                            pno={memberForm.data.pno}
                            onRestoreSuccess={(id) =>
                                router.visit(showMember.url(id))
                            }
                        />
                    }
                />
                <FormActionBar
                    formId={MEMBER_FORM_ID}
                    title={memberForm.data.full_name || t('New member')}
                    note={t(
                        'Achievements and promotions can be added from the profile after saving.',
                    )}
                    submitLabel={t('Create member')}
                    isSaving={memberForm.processing}
                    cancelUrl={membersIndex.url()}
                />
            </FormPage>
        </>
    );
}
