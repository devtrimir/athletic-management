import { router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import type { RankingPage } from './types';

/** Kept apart from ListingPagination, which has no Hindi text. */
export function RankingPagination({ page }: { page: RankingPage }) {
    const { t } = useTranslation();

    if (page.last_page <= 1) {
        return null;
    }

    function openPage(url: string | null): void {
        if (url !== null) {
            router.get(url, {}, { preserveState: true });
        }
    }

    return (
        <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
            <span>
                {page.from !== null &&
                    t('Showing :from–:to of :total')
                        .replace(':from', String(page.from))
                        .replace(':to', String(page.to ?? ''))
                        .replace(':total', String(page.total))}
            </span>
            <div className="flex items-center gap-1">
                {page.links.map((link, index) => (
                    <Button
                        key={index}
                        variant={link.active ? 'default' : 'outline'}
                        size="sm"
                        className="h-8 min-w-8 px-2"
                        disabled={link.url === null}
                        onClick={() => openPage(link.url)}
                        // Laravel writes the arrows as HTML entities.
                        dangerouslySetInnerHTML={{ __html: link.label }}
                    />
                ))}
            </div>
        </div>
    );
}
