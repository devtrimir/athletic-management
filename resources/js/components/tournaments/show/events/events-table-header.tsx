import type { ComponentProps } from 'react';
import { TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

export function EventsTableHeader() {
    const { t } = useTranslation();

    return (
        <TableHeader className="bg-muted/30 text-[11px]">
            <TableRow className="hover:bg-muted/30">
                <HeadCell rowSpan={2} className="w-14 whitespace-nowrap">
                    {t('S.No.')}
                </HeadCell>
                <HeadCell rowSpan={2}>{t('Event')}</HeadCell>
                <HeadCell colSpan={4}>{t('Player')}</HeadCell>
                <HeadCell rowSpan={2} className="w-20">
                    {t('Gender')}
                </HeadCell>
                <HeadCell rowSpan={2} className="w-20">
                    {t('Type')}
                </HeadCell>
                <HeadCell rowSpan={2} className="w-20">
                    {t('Participants')}
                </HeadCell>
                <HeadCell colSpan={5}>{t('Medals')}</HeadCell>
                <HeadCell
                    rowSpan={2}
                    className="sticky right-0 z-20 w-0 bg-card"
                >
                    {t('Actions')}
                </HeadCell>
            </TableRow>
            <TableRow className="hover:bg-muted/30">
                <HeadCell className="w-20 whitespace-nowrap">
                    {t('PNO')}
                </HeadCell>
                <HeadCell className="w-32">{t('Rank')}</HeadCell>
                <HeadCell className="min-w-40">{t('Player Name')}</HeadCell>
                <HeadCell className="w-36">{t('Playable Event')}</HeadCell>
                <HeadCell className="w-12">{t('Gold')}</HeadCell>
                <HeadCell className="w-12">{t('Silver')}</HeadCell>
                <HeadCell className="w-12">{t('Bronze')}</HeadCell>
                <HeadCell className="w-12">{t('Merit')}</HeadCell>
                <HeadCell className="w-14">{t('Total')}</HeadCell>
            </TableRow>
        </TableHeader>
    );
}

function HeadCell({ className, ...props }: ComponentProps<typeof TableHead>) {
    return (
        <TableHead
            className={cn('text-center align-middle', className)}
            {...props}
        />
    );
}
