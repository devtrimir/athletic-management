import { FILE_RULES } from '@/components/shared/file-upload/file-rules';
import { FileUpload } from '@/components/shared/file-upload/file-upload';
import type { Progress } from '@/components/shared/file-upload/upload-progress';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import type { TemplateType } from './template-picker';
import { TemplatePicker } from './template-picker';

export function ImportUploadForm({
    templateType,
    onTemplateTypeChange,
    file,
    onFileChange,
    progress,
    fileError,
}: {
    templateType: TemplateType;
    onTemplateTypeChange: (type: TemplateType) => void;
    file: File | null;
    onFileChange: (file: File | null) => void;
    progress: Progress;
    fileError?: string;
}) {
    const { t } = useTranslation();

    return (
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
            <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
                <li>
                    {t(
                        'Download the sample template and fill in member data. Do not rename, reorder, or delete columns.',
                    )}
                </li>
                <li>
                    {t(
                        'Upload the filled file. Each row is imported in the background and ticked off here as it completes.',
                    )}
                </li>
            </ol>
            <TemplatePicker
                templateType={templateType}
                onChange={onTemplateTypeChange}
            />
            <div className="grid gap-2">
                <Label>{t('Filled template file')}</Label>
                <FileUpload
                    title={t('Choose the filled file or drop it here')}
                    rule={FILE_RULES.memberImport}
                    variant="area"
                    file={file}
                    onChange={onFileChange}
                    progress={progress}
                    error={fileError}
                />
            </div>
        </div>
    );
}
