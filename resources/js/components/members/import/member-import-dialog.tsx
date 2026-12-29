import { Download, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/hooks/use-translation';
import { downloadErrorReport } from './helpers';
import { ImportResult } from './import-result';
import { ImportRowList } from './import-row-list';
import { ImportUploadForm } from './import-upload-form';
import type { TemplateType } from './template-picker';
import { useMemberImport } from './use-member-import';

/** Import dialog: pick a file, then follow its rows live as they are imported. */
export function MemberImportDialog({
    open,
    onOpenChange,
    organizationId,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    organizationId: number;
}) {
    const { t } = useTranslation();
    const { session, importForm, submit, resetSession } = useMemberImport(
        organizationId,
        open,
    );
    const listRef = useRef<HTMLDivElement>(null);
    const [templateType, setTemplateType] = useState<TemplateType>('standard');

    // Keep the row list pinned to the latest row as events stream in.
    useEffect(() => {
        const list = listRef.current;

        if (list) {
            list.scrollTop = list.scrollHeight;
        }
    }, [session?.rows.length]);

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                if (!next && session?.status === 'importing') {
                    // Closing mid-import only hides the dialog — the session
                    // keeps streaming and reopens where it left off.
                    onOpenChange(false);

                    return;
                }

                if (!next) {
                    resetSession();
                }

                onOpenChange(next);
            }}
        >
            <DialogContent
                className={session ? 'sm:max-w-4xl' : 'sm:max-w-lg'}
                aria-describedby={undefined}
            >
                <DialogHeader>
                    <DialogTitle>
                        {session
                            ? t('Import members — :file').replace(
                                  ':file',
                                  session.filename,
                              )
                            : t('Import members')}
                    </DialogTitle>
                </DialogHeader>

                {!session && (
                    <ImportUploadForm
                        templateType={templateType}
                        onTemplateTypeChange={setTemplateType}
                        file={importForm.data.file}
                        onFileChange={(file) =>
                            importForm.setData('file', file)
                        }
                        progress={importForm.progress}
                        fileError={importForm.errors.file}
                    />
                )}

                {session && (
                    <div className="space-y-3">
                        {session.status === 'importing' && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Spinner className="size-4" />
                                {t(':n rows processed').replace(
                                    ':n',
                                    String(session.rows.length),
                                )}
                            </div>
                        )}

                        {session.status === 'finished' && session.result && (
                            <div className="space-y-3">
                                <ImportResult result={session.result} />
                            </div>
                        )}

                        <ImportRowList rows={session.rows} listRef={listRef} />
                    </div>
                )}

                <DialogFooter>
                    {!session && (
                        <>
                            <Button
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                            >
                                {t('Close')}
                            </Button>
                            <Button
                                disabled={
                                    importForm.data.file === null ||
                                    importForm.processing
                                }
                                onClick={submit}
                            >
                                <Upload className="mr-1.5 h-4 w-4" />
                                {importForm.processing
                                    ? t('Importing…')
                                    : t('Upload and import')}
                            </Button>
                        </>
                    )}

                    {session?.status === 'importing' && (
                        <Button
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            {t('Run in background')}
                        </Button>
                    )}

                    {session?.status === 'finished' && (
                        <>
                            {(session.result?.error_count ?? 0) > 0 && (
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        downloadErrorReport(session.importId);
                                    }}
                                >
                                    <Download className="mr-1.5 h-4 w-4" />
                                    {t('Download error report')}
                                </Button>
                            )}
                            <Button
                                onClick={() => {
                                    resetSession();
                                    onOpenChange(false);
                                }}
                            >
                                {t('Done')}
                            </Button>
                        </>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
