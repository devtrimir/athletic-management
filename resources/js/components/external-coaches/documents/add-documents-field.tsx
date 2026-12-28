import { useState } from 'react';
import { DropArea } from '@/components/shared/file-upload/drop-area';
import { useTranslation } from '@/hooks/use-translation';
import { DocumentTypeSelect } from './document-type-select';
import { documentRule } from './use-documents-form';

/** Type and files of the next documents. The type of each file can still be changed in its row. */
export function AddDocumentsField({
    disabled,
    onAdd,
}: {
    disabled: boolean;
    onAdd: (files: File[], type: string) => void;
}) {
    const { t } = useTranslation();
    const [type, setType] = useState('');

    function addFiles(files: File[]): void {
        onAdd(files, type);
        setType('');
    }

    return (
        <div className="grid items-start gap-3 sm:grid-cols-[200px_minmax(0,1fr)]">
            <DocumentTypeSelect value={type} onChange={setType} />
            <DropArea
                title={t('Choose documents or drop them here')}
                rule={documentRule(type)}
                note={t('You can choose several files at once.')}
                multiple
                disabled={disabled}
                onFiles={addFiles}
            />
        </div>
    );
}
