import { ClearableSelect } from '@/components/clearable-select';
import { useTranslation } from '@/hooks/use-translation';
import {
    DOCUMENT_TYPES,
    documentTypeLabel,
} from '@/lib/external-coach-documents';

export function DocumentTypeSelect({
    value,
    onChange,
}: {
    value: string;
    onChange: (type: string) => void;
}) {
    const { t } = useTranslation();

    return (
        <ClearableSelect
            value={value}
            onValueChange={onChange}
            options={DOCUMENT_TYPES.map((type) => ({
                value: type,
                label: documentTypeLabel(type, t),
            }))}
            placeholder={t('Document type')}
        />
    );
}
