import { Link } from '@inertiajs/react';
import { ExternalLink, Printer } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { useTranslation } from '@/hooks/use-translation';

/** Shown in place of the name while loading, or when loading failed. */
export function QuickViewHeaderPlaceholder({ error }: { error: boolean }) {
    const { t } = useTranslation();

    if (error) {
        return (
            <SheetTitle className="sr-only">
                {t('Could not load details.')}
            </SheetTitle>
        );
    }

    return (
        <div className="space-y-2">
            <SheetTitle className="sr-only">{t('Loading…')}</SheetTitle>
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32" />
        </div>
    );
}

/**
 * Side panel with a record's details and the Export, Print and Open profile
 * buttons. Pass null as header and children until the details are loaded.
 */
export function QuickViewSheet({
    open,
    onClose,
    loading,
    error,
    header,
    children,
    exportUrl,
    onPrint,
    profileUrl,
}: {
    open: boolean;
    onClose: () => void;
    loading: boolean;
    error: boolean;
    header: ReactNode;
    children: ReactNode;
    exportUrl: string;
    /** Null while there is nothing to print yet. */
    onPrint: (() => void) | null;
    profileUrl: string | null;
}) {
    const { t } = useTranslation();

    return (
        <Sheet
            open={open}
            onOpenChange={(isOpen) => {
                if (!isOpen) {
                    onClose();
                }
            }}
        >
            <SheetContent
                side="right"
                className="flex w-full flex-col sm:max-w-2xl"
            >
                <SheetHeader className="border-b pb-4">
                    {loading || !header ? (
                        <QuickViewHeaderPlaceholder error={error} />
                    ) : (
                        header
                    )}
                </SheetHeader>

                <div className="flex-1 overflow-y-auto px-1">
                    {loading && (
                        <div className="space-y-3 py-4">
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                <Skeleton key={i} className="h-4 w-full" />
                            ))}
                        </div>
                    )}

                    {error && (
                        <p className="py-8 text-center text-sm text-destructive">
                            {t('Could not load details.')}
                        </p>
                    )}

                    {children && <div className="py-2">{children}</div>}
                </div>

                <div className="flex items-center gap-2 border-t pt-4">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(exportUrl, '_blank')}
                    >
                        {t('Export')}
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onPrint?.()}
                        disabled={!onPrint}
                    >
                        <Printer className="mr-1.5 h-4 w-4" />
                        {t('Print')}
                    </Button>
                    {profileUrl && (
                        <Button asChild size="sm" className="ml-auto">
                            <Link href={profileUrl}>
                                <ExternalLink className="mr-1.5 h-4 w-4" />
                                {t('Open profile')}
                            </Link>
                        </Button>
                    )}
                </div>
            </SheetContent>
        </Sheet>
    );
}
