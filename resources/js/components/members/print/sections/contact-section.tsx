import type { Member } from '@/components/members/show/types';
import { DetailsTable } from '../details-table';
import { PrintSection } from '../print-section';
import { usePrintText } from '../use-print-text';

export function ContactSection({ member }: { member: Member }) {
    const { text } = usePrintText();

    return (
        <PrintSection title={text('Contact and address')}>
            <DetailsTable
                rows={[
                    { label: 'Mobile', value: member.mobile },
                    { label: 'Home address', value: member.home_address },
                    { label: 'Blood group', value: member.blood_group },
                    { label: 'Caste', value: member.caste },
                    { label: 'Other notes', value: member.other_notes },
                ]}
            />
        </PrintSection>
    );
}
