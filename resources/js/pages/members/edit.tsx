import { Head, setLayoutProps, usePage } from '@inertiajs/react';
import {
    index as membersIndex,
    show as showMember,
} from '@/actions/App/Http/Controllers/MemberController';
import Heading from '@/components/heading';
import { DeleteMemberSection } from '@/components/members/form/delete-member-section';
import { MemberForm } from '@/components/members/form/member-form';
import { MemberPhotoField } from '@/components/members/form/member-photo-field';
import type { MemberEditProps } from '@/components/members/form/types';
import { useMemberForm } from '@/components/members/form/use-member-form';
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

            <div className="max-w-5xl space-y-6">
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
                <MemberForm
                    memberForm={memberForm}
                    submitLabel={t('Save changes')}
                    cancelUrl={showMember.url(member)}
                    activeTeams={activeTeams}
                />
                {permissions.includes('members.delete') && (
                    <DeleteMemberSection member={member} />
                )}
            </div>
        </>
    );
}
