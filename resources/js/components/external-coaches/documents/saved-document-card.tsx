import { router } from '@inertiajs/react';
import { Download, FileText, ImageIcon, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
    destroy,
    show,
} from '@/actions/App/Http/Controllers/ExternalCoachDocumentController';
import { ConfirmationDialog } from '@/components/confirmation-dialog';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { documentTypeLabel } from '@/lib/external-coach-documents';
import { DocumentBox } from './document-box';
import { DocumentViewer } from './document-viewer';
import type { CoachDocument } from './document-viewer';

export function SavedDocumentCard({
    coachId,
    document,
    canRemove,
}: {
    coachId: number;
    document: CoachDocument;
    canRemove: boolean;
}) {
    const { t } = useTranslation();
    const [isConfirming, setIsConfirming] = useState(false);
    const [isRemoving, setIsRemoving] = useState(false);
    const Icon = document.mime_type?.startsWith('image/')
        ? ImageIcon
        : FileText;
    const ids = { externalCoach: coachId, document: document.id };

    function remove(): void {
        router.delete(destroy.url(ids), {
            preserveScroll: true,
            onStart: () => setIsRemoving(true),
            onSuccess: () => setIsConfirming(false),
            onFinish: () => setIsRemoving(false),
        });
    }

    return (
        <DocumentBox
            picture={
                // Only an icon: opening the file is recorded in the audit log.
                <span className="flex h-28 items-center justify-center bg-muted/50 text-muted-foreground">
                    <Icon className="size-9" strokeWidth={1.5} />
                </span>
            }
        >
            <div className="min-w-0 flex-1">
                <p className="truncate font-medium">
                    {documentTypeLabel(document.type, t)}
                </p>
                <a
                    href={show.url(ids)}
                    target="_blank"
                    rel="noreferrer"
                    title={document.original_name}
                    className="block truncate text-primary hover:underline"
                >
                    {document.original_name}
                </a>
            </div>
            <div className="-mx-2 -mb-2 flex justify-end">
                <DocumentViewer coachId={coachId} document={document} />
                <Button
                    asChild
                    variant="ghost"
                    size="icon"
                    title={t('Download')}
                >
                    <a href={show.url(ids, { query: { download: 1 } })}>
                        <Download className="size-4" />
                    </a>
                </Button>
                {canRemove && (
                    <>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            title={t('Remove')}
                            onClick={() => setIsConfirming(true)}
                        >
                            <Trash2 className="size-4" />
                        </Button>
                        <ConfirmationDialog
                            open={isConfirming}
                            onOpenChange={setIsConfirming}
                            variant="destructive"
                            title={t('Remove document?')}
                            description={`${documentTypeLabel(document.type, t)}: ${document.original_name}. ${t('This cannot be undone.')}`}
                            confirmLabel={t('Remove')}
                            processing={isRemoving}
                            onConfirm={remove}
                        />
                    </>
                )}
            </div>
        </DocumentBox>
    );
}
