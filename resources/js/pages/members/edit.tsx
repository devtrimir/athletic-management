import { Head, setLayoutProps, usePage } from '@inertiajs/react';
import {
    index as membersIndex,
    show as showMember,
} from '@/actions/App/Http/Controllers/MemberController';
import Heading from '@/components/heading';
import { DeleteMemberSection } from '@/components/members/form/delete-member-section';
import { MemberForm } from '@/components/members/form/member-form';
import { MemberPhotoField } from '@/components/members/form/member-photo-field';
import { MEMBER_FORM_ID } from '@/components/members/form/options';
import type { MemberEditProps } from '@/components/members/form/types';
import { useMemberForm } from '@/components/members/form/use-member-form';
import { FormActionBar } from '@/components/shared/form-action-bar';
import { FormPage } from '@/components/shared/form-page';
import { useTranslation } from '@/hooks/use-translation';

export default function MembersEdit({
    member,
    active_team_sports: activeTeams,
    ...options
}: MemberEditProps) {
    const { t } = useTranslation();
    const { permissions } = usePage().props.auth;
    const memberForm = useMemberForm(options, member);

    setLayoutProps({
        breadcrumbs: [
            { title: t('Members'), href: membersIndex.url() },
            { title: member.full_name, href: showMember.url(member) },
            { title: t('Edit member') },
        ],
    });

    return (
        <>
            <Head title={t('Edit member')} />
            <h1 className="sr-only">{t('Edit member')}</h1>

            <FormPage>
                <div className="flex items-start justify-between gap-6">
                    <Heading
                        variant="small"
                        title={t('Edit member')}
                        description={member.full_name}
                    />
                    <div className="shrink-0">
                        <MemberPhotoField member={member} />
                    </div>
                </div>
                <MemberForm memberForm={memberForm} activeTeams={activeTeams} />
                {permissions.includes('members.delete') && (
                    <DeleteMemberSection member={member} />
                )}
                <FormActionBar
                    formId={MEMBER_FORM_ID}
                    title={memberForm.data.full_name || member.full_name}
                    note={t(
                        'Saves personal, service and player information together.',
                    )}
                    submitLabel={t('Save changes')}
                    isSaving={memberForm.processing}
                    cancelUrl={showMember.url(member)}
                />
            </FormPage>
        </>
    );
}
