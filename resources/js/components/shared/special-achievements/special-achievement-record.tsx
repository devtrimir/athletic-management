import { router } from '@inertiajs/react';
import {
    Award,
    Building2,
    CalendarDays,
    FileText,
    Hash,
    MapPin,
    ShieldCheck,
    Trash2,
} from 'lucide-react';
import { ConfidentialDocumentPreview } from '@/components/shared/confidential-document-preview';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { formatDate } from '@/lib/dates';
import { fileSizeLabel } from '@/lib/utils';
import { SpecialAchievementDialog } from './special-achievement-dialog';
import { typeLabel } from './types';
import type { SpecialAchievementRoutes, SpecialAchievementRow } from './types';

export function SpecialAchievementRecord({
    routes,
    row,
}: {
    routes: SpecialAchievementRoutes;
    row: SpecialAchievementRow;
}) {
    const { t } = useTranslation();

    return (
        <div className="grid gap-4 px-4 py-4 lg:grid-cols-[minmax(0,1fr)_auto]">
            <div className="min-w-0 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="gap-1.5">
                        <Award className="size-3.5" />
                        {typeLabel(row.achievement_type, t)}
                    </Badge>
                    {row.place ? (
                        <Badge variant="secondary" className="gap-1.5">
                            <MapPin className="size-3" />
                            {row.place}
                        </Badge>
                    ) : null}
                    {row.order_document ? (
                        <Badge variant="secondary" className="gap-1.5">
                            <ShieldCheck className="size-3" />
                            {t('Private document')}
                        </Badge>
                    ) : null}
                </div>

                <div>
                    <h4 className="text-base leading-6 font-semibold">
                        {row.title}
                    </h4>
                    {row.remarks ? (
                        <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
                            {row.remarks}
                        </p>
                    ) : null}
                </div>

                <div className="grid gap-3 text-sm sm:grid-cols-2 xl:grid-cols-4">
                    <div className="flex gap-2">
                        <CalendarDays className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                        <div className="min-w-0">
                            <div className="text-xs font-medium text-muted-foreground">
                                {t('Award date')}
                            </div>
                            <div>{formatDate(row.awarded_on, '—')}</div>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Building2 className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                        <div className="min-w-0">
                            <div className="text-xs font-medium text-muted-foreground">
                                {t('Authority')}
                            </div>
                            <div className="truncate">
                                {row.issuing_authority ?? '—'}
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Hash className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                        <div className="min-w-0">
                            <div className="text-xs font-medium text-muted-foreground">
                                {t('Order reference')}
                            </div>
                            <div className="truncate">
                                {row.order_reference ?? '—'}
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <FileText className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                        <div className="min-w-0">
                            <div className="text-xs font-medium text-muted-foreground">
                                {t('Order document')}
                            </div>
                            <div className="truncate">
                                {row.order_document
                                    ? (row.order_document.original_name ??
                                      t('Attached'))
                                    : '—'}
                            </div>
                            {row.order_document?.size_bytes ? (
                                <div className="text-xs text-muted-foreground">
                                    {fileSizeLabel(
                                        row.order_document.size_bytes,
                                    )}
                                </div>
                            ) : null}
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-end gap-1 lg:items-start">
                {row.order_document ? (
                    <ConfidentialDocumentPreview
                        document={row.order_document}
                        subtitle={row.title}
                        sizeLabel={fileSizeLabel(row.order_document.size_bytes)}
                    />
                ) : null}
                <SpecialAchievementDialog routes={routes} row={row} />
                <Button
                    size="icon"
                    variant="ghost"
                    className="size-8 text-destructive hover:text-destructive"
                    onClick={() =>
                        router.delete(routes.destroy(row), {
                            preserveScroll: true,
                            preserveState: (page: {
                                props: {
                                    errors?: Record<string, string>;
                                };
                            }) =>
                                Object.keys(page.props.errors ?? {}).length > 0,
                        })
                    }
                >
                    <Trash2 className="size-4" />
                    <span className="sr-only">{t('Delete')}</span>
                </Button>
            </div>
        </div>
    );
}
