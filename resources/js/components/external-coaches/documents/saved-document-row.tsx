import { router } from '@inertiajs/react';
import { Download, FileText, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
    destroy,
    show,
} from '@/actions/App/Http/Controllers/ExternalCoachDocumentController';
import { ConfirmationDialog } from '@/components/confirmation-dialog';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { documentTypeLabel } from '@/lib/external-coach-documents';
import { DocumentViewer } from './document-viewer';
import type { CoachDocument } from './document-viewer';

export function SavedDocumentRow({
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
        <div className="flex items-center gap-3 rounded-md border px-3 py-2 text-sm">
            <FileText className="size-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0 flex-1 sm:flex sm:gap-3">
                <span className="block font-medium sm:w-40 sm:shrink-0">
                    {documentTypeLabel(document.type, t)}
                </span>
                <a
                    href={show.url(ids)}
                    target="_blank"
                    rel="noreferrer"
                    className="block min-w-0 truncate text-primary hover:underline sm:flex-1"
                >
                    {document.original_name}
                </a>
            </div>
            <DocumentViewer coachId={coachId} document={document} />
            <Button asChild variant="ghost" size="icon" title={t('Download')}>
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
    );
}
