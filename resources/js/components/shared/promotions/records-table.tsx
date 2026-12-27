import type { ReactNode } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import { RecordsTableFrame } from './records-table-frame';
import type { PromotionMode } from './types';

/** Lists promotions or cash rewards; the two differ only in their middle columns. */
export function RecordsTable({
    view,
    children,
}: {
    view: PromotionMode;
    children: ReactNode;
}) {
    const { t } = useTranslation();
    const viewHeadings =
        view === 'promotion'
            ? [
                  t('From rank'),
                  t('To rank'),
                  t('Decision date'),
                  t('Reason / Remarks'),
              ]
            : [t('Reward date'), t('Reward amount'), t('Reference')];
    const headings = [
        t('No.'),
        t('Type'),
        ...viewHeadings,
        t('Evidence'),
        t('Recorded by'),
        t('Actions'),
    ];

    return (
        <RecordsTableFrame headings={headings}>{children}</RecordsTableFrame>
    );
}
