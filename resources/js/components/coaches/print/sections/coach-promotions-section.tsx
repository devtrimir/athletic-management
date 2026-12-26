import type { ReactNode } from 'react';
import { PrintSection } from '@/components/print/profile/print-section';
import type { RankOption } from '@/lib/ranks';
import { hasPromotionFields, hasRewardFields } from '../helpers';
import type { CoachPromotion } from '../types';
import { PromotionsTable } from './promotions/promotions-table';
import { RewardsTable } from './promotions/rewards-table';

export function CoachPromotionsSection({
    promotions,
    ranks = [],
    locale,
    t,
    showPlayers = true,
}: {
    promotions: CoachPromotion[];
    ranks?: RankOption[];
    locale: string;
    t: (key: string) => string;
    showPlayers?: boolean;
}) {
    const promotionRows = promotions.filter(hasPromotionFields);
    const rewardRows = promotions.filter(hasRewardFields);

    return (
        <PrintSection title={t('Promotions / rewards')}>
            {promotions.length === 0 ? (
                <EmptyText>{t('No promotions yet.')}</EmptyText>
            ) : (
                <div className="space-y-4">
                    <RecordGroup title={t('Promotions')}>
                        {promotionRows.length === 0 ? (
                            <EmptyText>{t('No promotions yet.')}</EmptyText>
                        ) : (
                            <PromotionsTable
                                rows={promotionRows}
                                ranks={ranks}
                                locale={locale}
                                t={t}
                                showPlayers={showPlayers}
                            />
                        )}
                    </RecordGroup>
                    <RecordGroup title={t('Rewards')}>
                        {rewardRows.length === 0 ? (
                            <EmptyText>{t('No rewards yet.')}</EmptyText>
                        ) : (
                            <RewardsTable
                                rows={rewardRows}
                                locale={locale}
                                t={t}
                                showPlayers={showPlayers}
                            />
                        )}
                    </RecordGroup>
                </div>
            )}
        </PrintSection>
    );
}

function EmptyText({ children }: { children: ReactNode }) {
    return <p className="text-sm text-muted-foreground">{children}</p>;
}

function RecordGroup({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) {
    return (
        <div className="space-y-2">
            <h3 className="text-sm font-semibold text-foreground">{title}</h3>
            {children}
        </div>
    );
}
