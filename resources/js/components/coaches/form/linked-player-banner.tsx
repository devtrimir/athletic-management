import { UserRound } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import type { PrefillMember } from './types';

/** Tells that the form was started from a player's profile. */
export function LinkedPlayerBanner({ player }: { player: PrefillMember }) {
    const { t } = useTranslation();

    return (
        <div className="flex items-center justify-between rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm">
            <div className="flex items-center gap-3">
                <UserRound className="h-5 w-5 text-primary" />
                <div>
                    <p className="font-semibold text-foreground">
                        {t('Registering from Player Profile')}
                    </p>
                    <p className="text-xs text-muted-foreground">
                        {player.full_name}
                        {player.pno
                            ? ` · ${t('PNO')}: ${player.pno}`
                            : ''} —{' '}
                        {t(
                            'Service details and PNO have been prefilled and linked.',
                        )}
                    </p>
                </div>
            </div>
            <Badge variant="secondary">{t('Linked Player')}</Badge>
        </div>
    );
}
