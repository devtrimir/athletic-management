import type { Member } from '@/components/members/show/types';
import { DetailsTable } from '@/components/print/profile/details-table';
import { useTranslation } from '@/hooks/use-translation';
import { PrintSection } from '../print-section';

export function ContactSection({ member }: { member: Member }) {
    const { t } = useTranslation();

    return (
        <PrintSection title={t('Contact and address')}>
            <DetailsTable
                rows={[
                    { label: 'Mobile', value: member.mobile },
                    { label: 'Email', value: member.email },
                    { label: 'Home address', value: member.home_address },
                    { label: 'Blood group', value: member.blood_group },
                    { label: 'Caste', value: member.caste },
                    { label: 'Other notes', value: member.other_notes },
                ]}
            />
        </PrintSection>
    );
}
