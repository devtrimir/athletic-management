import { router } from '@inertiajs/react';
import { Download, FileText, Trash2 } from 'lucide-react';
import {
    destroy,
    show,
} from '@/actions/App/Http/Controllers/ExternalCoachDocumentController';
import { DocumentViewer } from '@/components/external-coaches/document-viewer';
import type { CoachDocument } from '@/components/external-coaches/document-viewer';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { documentTypeLabel } from '@/lib/external-coach-documents';

export function SavedDocumentRow({
    coachId,
    document,
}: {
    coachId: number;
    document: CoachDocument;
}) {
    const { t } = useTranslation();
    const ids = { externalCoach: coachId, document: document.id };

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
            <Button
                type="button"
                variant="ghost"
                size="icon"
                title={t('Remove')}
                onClick={() =>
                    router.delete(destroy.url(ids), { preserveScroll: true })
                }
            >
                <Trash2 className="size-4" />
            </Button>
        </div>
    );
}
