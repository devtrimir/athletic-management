import { MedalBadge } from '@/components/shared/medal-badge';
import { DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import { medalEmoji } from '@/lib/medals';
import type { MedalType } from '@/lib/medals';
import { cn } from '@/lib/utils';
import type { MedalRow } from './types';

const HERO_CLASSES: Record<MedalType, { strip: string; circle: string }> = {
    GOLD: {
        strip: 'bg-yellow-50',
        circle: 'border-yellow-300 bg-yellow-100 text-yellow-700',
    },
    SILVER: {
        strip: 'bg-slate-50',
        circle: 'border-slate-300 bg-slate-100 text-slate-600',
    },
    BRONZE: {
        strip: 'bg-orange-50',
        circle: 'border-orange-300 bg-orange-100 text-orange-700',
    },
    MERIT: {
        strip: 'bg-blue-50',
        circle: 'border-blue-200 bg-blue-50 text-blue-600',
    },
};

/** Coloured top of the medal dialog: who won which medal. */
export function MedalHero({ row, rank }: { row: MedalRow; rank: string }) {
    const { t } = useTranslation();
    const { member, medal_type: medalType } = row;
    const classes = HERO_CLASSES[medalType];

    return (
        <div
            className={cn(
                'flex items-center gap-4 border-b py-4 pr-12 pl-6',
                classes.strip,
            )}
        >
            <div
                className={cn(
                    'flex size-14 shrink-0 items-center justify-center rounded-full border-2 text-2xl',
                    classes.circle,
                )}
            >
                {medalEmoji(medalType)}
            </div>
            <div className="min-w-0">
                <h2 className="text-lg leading-tight font-bold">
                    {member.full_name}
                </h2>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                    {member.pno && (
                        <span>
                            {t('PNO: :pno').replace(':pno', member.pno)}
                        </span>
                    )}
                    {rank && <span>{rank}</span>}
                    {member.unit_name && <span>{member.unit_name}</span>}
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <MedalBadge medal={medalType} />
                    <Tag text={row.tournament.tier_label} />
                    <Tag text={row.session_name} />
                </div>
            </div>
            <DialogHeader className="sr-only">
                <DialogTitle>{member.full_name}</DialogTitle>
            </DialogHeader>
        </div>
    );
}

function Tag({ text }: { text: string | null }) {
    if (!text) {
        return null;
    }

    return (
        <span className="inline-flex items-center rounded-full border bg-background px-2 py-0.5 text-xs font-medium">
            {text}
        </span>
    );
}
