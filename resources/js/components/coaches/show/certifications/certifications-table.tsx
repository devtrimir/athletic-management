import { Pencil } from 'lucide-react';
import {
    SerialCell,
    SerialHead,
} from '@/components/data-table/table-primitives';
import { ConfidentialDocumentPreview } from '@/components/shared/confidential-document-preview';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import type { CoachCertification } from './types';

function CertificationRow({
    certification,
    number,
    onEdit,
    onRemove,
}: {
    certification: CoachCertification;
    number: number;
    onEdit: () => void;
    onRemove: () => void;
}) {
    const { t } = useTranslation();

    return (
        <TableRow>
            <SerialCell number={number} />
            <TableCell className="font-medium">{certification.name}</TableCell>
            <TableCell>{certification.certificate_type}</TableCell>
            <TableCell>{certification.issuer}</TableCell>
            <TableCell>{formatDate(certification.issued_at, '—')}</TableCell>
            <TableCell>
                {certification.attachment ? (
                    <ConfidentialDocumentPreview
                        document={certification.attachment}
                        triggerLabel={t('View document')}
                    />
                ) : (
                    <span className="text-muted-foreground">—</span>
                )}
            </TableCell>
            <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={onEdit}
                    >
                        <Pencil className="mr-1.5 h-4 w-4" />
                        {t('Edit')}
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={onRemove}
                    >
                        {t('Remove')}
                    </Button>
                </div>
            </TableCell>
        </TableRow>
    );
}

export function CertificationsTable({
    certifications,
    onEdit,
    onRemove,
}: {
    certifications: CoachCertification[];
    onEdit: (certification: CoachCertification) => void;
    onRemove: (certification: CoachCertification) => void;
}) {
    const { t } = useTranslation();

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <SerialHead />
                    <TableHead>{t('Name')}</TableHead>
                    <TableHead>{t('Type')}</TableHead>
                    <TableHead>{t('Issuer')}</TableHead>
                    <TableHead>{t('Issued')}</TableHead>
                    <TableHead>{t('Attachment')}</TableHead>
                    <TableHead className="text-right">{t('Actions')}</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {certifications.map((certification, index) => (
                    <CertificationRow
                        key={certification.id}
                        certification={certification}
                        number={index + 1}
                        onEdit={() => onEdit(certification)}
                        onRemove={() => onRemove(certification)}
                    />
                ))}
            </TableBody>
        </Table>
    );
}
