import { CheckCircle2, CircleOff, Users } from 'lucide-react';
import {
    SerialCell,
    SerialHead,
} from '@/components/data-table/table-primitives';
import { ActiveBadge } from '@/components/settings/settings-listing';
import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useTranslation } from '@/hooks/use-translation';
import { participantRange } from '@/lib/events';
import { measurementLabel, mixedCompositionLabel } from './labels';
import type { SportVariant } from './types';

function VariantFlags({ variant }: { variant: SportVariant }) {
    const { t } = useTranslation();
    const MedalIcon = variant.is_medal_event ? CheckCircle2 : CircleOff;

    return (
        <div className="flex flex-wrap gap-1">
            <Badge variant={variant.is_team_based ? 'default' : 'outline'}>
                <Users className="mr-1 h-3 w-3" />
                {variant.is_team_based ? t('Team') : t('Individual')}
            </Badge>
            <Badge variant={variant.is_medal_event ? 'default' : 'secondary'}>
                <MedalIcon className="mr-1 h-3 w-3" />
                {variant.is_medal_event
                    ? t('Medal event')
                    : t('Non medal event')}
            </Badge>
            <ActiveBadge active={variant.is_active} />
        </div>
    );
}

function VariantRow({
    variant,
    number,
}: {
    variant: SportVariant;
    number: number;
}) {
    const { t } = useTranslation();

    return (
        <TableRow>
            <SerialCell number={number} />
            <TableCell>
                <div className="space-y-1">
                    <div className="font-medium">{variant.name}</div>
                    <div className="font-mono text-xs text-muted-foreground">
                        {variant.code}
                    </div>
                </div>
            </TableCell>
            <TableCell>{variant.participation_format || '—'}</TableCell>
            <TableCell>{variant.gender_category || '—'}</TableCell>
            <TableCell>
                {variant.weight_category || variant.age_category || '—'}
            </TableCell>
            <TableCell>{variant.result_type || '—'}</TableCell>
            <TableCell>{measurementLabel(variant)}</TableCell>
            <TableCell>
                {participantRange(
                    variant.min_participants,
                    variant.max_participants,
                )}
            </TableCell>
            <TableCell>{mixedCompositionLabel(variant, t)}</TableCell>
            <TableCell>
                {variant.substitute_allowed
                    ? (variant.substitute_limit ?? '—')
                    : t('No')}
            </TableCell>
            <TableCell>
                <VariantFlags variant={variant} />
            </TableCell>
        </TableRow>
    );
}

export function VariantsTable({ variants }: { variants: SportVariant[] }) {
    const { t } = useTranslation();

    return (
        <div className="overflow-x-auto">
            <Table>
                <TableHeader>
                    <TableRow>
                        <SerialHead />
                        <TableHead className="min-w-56">
                            {t('Variant')}
                        </TableHead>
                        <TableHead>{t('Format')}</TableHead>
                        <TableHead>{t('Gender')}</TableHead>
                        <TableHead>{t('Category detail')}</TableHead>
                        <TableHead>{t('Result type')}</TableHead>
                        <TableHead>{t('Unit')}</TableHead>
                        <TableHead>{t('Participants')}</TableHead>
                        <TableHead>{t('Mixed composition')}</TableHead>
                        <TableHead>{t('Substitutes')}</TableHead>
                        <TableHead>{t('Flags')}</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {variants.map((variant, index) => (
                        <VariantRow
                            key={variant.id}
                            variant={variant}
                            number={index + 1}
                        />
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
