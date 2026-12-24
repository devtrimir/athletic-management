import { DatePicker } from '@/components/date-picker';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useTranslation } from '@/hooks/use-translation';
import { eventClassLabel } from '../helpers';
import type { AchievementFilters, ParticipationGroup } from './types';

type FieldsProps = {
    draft: AchievementFilters;
    updateDraft: (changes: Partial<AchievementFilters>) => void;
    participations: ParticipationGroup[];
};

export function ScopeFields({
    draft,
    updateDraft,
    participations,
}: FieldsProps) {
    const { t } = useTranslation();

    return (
        <section className="space-y-4 rounded-xl border bg-muted/20 p-4">
            <div>
                <h4 className="text-sm font-semibold">{t('Search & scope')}</h4>
                <p className="text-xs text-muted-foreground">
                    {t(
                        'Narrow the list by text, session, medal, and event dates.',
                    )}
                </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                    <Label
                        htmlFor="achievement-filter-search"
                        className="text-xs font-medium text-muted-foreground"
                    >
                        {t('Search…')}
                    </Label>
                    <Input
                        id="achievement-filter-search"
                        value={draft.search}
                        onChange={(e) =>
                            updateDraft({
                                search: e.target.value,
                            })
                        }
                        placeholder={t('Search events, medals, benefits…')}
                        className="h-10 bg-white"
                    />
                </div>
                <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">
                        {t('Session')}
                    </Label>
                    <Select
                        value={draft.session}
                        onValueChange={(value) =>
                            updateDraft({
                                session: value,
                            })
                        }
                    >
                        <SelectTrigger className="h-10 bg-white">
                            <SelectValue placeholder={t('All sessions')} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="current">
                                {t('Current')}
                            </SelectItem>
                            <SelectItem value="all">
                                {t('All sessions')}
                            </SelectItem>
                            {participations.map((group) => (
                                <SelectItem
                                    key={group.session.id}
                                    value={String(group.session.id)}
                                >
                                    {group.session.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">
                        {t('Medal')}
                    </Label>
                    <Select
                        value={draft.medal}
                        onValueChange={(value) =>
                            updateDraft({
                                medal: value as AchievementFilters['medal'],
                            })
                        }
                    >
                        <SelectTrigger className="h-10 bg-white">
                            <SelectValue placeholder={t('All medals')} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                {t('All medals')}
                            </SelectItem>
                            <SelectItem value="GOLD">{t('Gold')}</SelectItem>
                            <SelectItem value="SILVER">
                                {t('Silver')}
                            </SelectItem>
                            <SelectItem value="BRONZE">
                                {t('Bronze')}
                            </SelectItem>
                            <SelectItem value="MERIT">{t('MERIT')}</SelectItem>
                            <SelectItem value="none">
                                {t('No medal')}
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-1.5">
                    <Label
                        htmlFor="achievement-filter-date-from"
                        className="text-xs font-medium text-muted-foreground"
                    >
                        {t('Date from')}
                    </Label>
                    <DatePicker
                        id="achievement-filter-date-from"
                        value={draft.dateFrom}
                        onChange={(value) =>
                            updateDraft({
                                dateFrom: value,
                            })
                        }
                        className="gap-2"
                    />
                </div>
                <div className="space-y-1.5">
                    <Label
                        htmlFor="achievement-filter-date-to"
                        className="text-xs font-medium text-muted-foreground"
                    >
                        {t('Date to')}
                    </Label>
                    <DatePicker
                        id="achievement-filter-date-to"
                        value={draft.dateTo}
                        onChange={(value) =>
                            updateDraft({
                                dateTo: value,
                            })
                        }
                        className="gap-2"
                    />
                </div>
            </div>
        </section>
    );
}

export function ClassificationFields({
    draft,
    updateDraft,
    participations,
}: FieldsProps) {
    const { t } = useTranslation();
    const entries = participations.flatMap((group) => group.participations);
    const tiers = [
        ...new Set(entries.map((entry) => entry.tournament.tier_code)),
    ].filter((tier): tier is string => Boolean(tier));
    const eventClasses = [
        ...new Set(entries.map((entry) => entry.event.gender_class)),
    ];

    return (
        <section className="space-y-4 rounded-xl border bg-muted/20 p-4">
            <div>
                <h4 className="text-sm font-semibold">{t('Classification')}</h4>
                <p className="text-xs text-muted-foreground">
                    {t(
                        'Filter by competition level, event class, and recorded benefits.',
                    )}
                </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">
                        {t('Tier')}
                    </Label>
                    <Select
                        value={draft.tier}
                        onValueChange={(value) =>
                            updateDraft({
                                tier: value,
                            })
                        }
                    >
                        <SelectTrigger className="h-10 bg-white">
                            <SelectValue placeholder={t('All tiers')} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                {t('All tiers')}
                            </SelectItem>
                            {tiers.map((tier) => (
                                <SelectItem key={tier} value={tier}>
                                    {tier}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-muted-foreground">
                        {t('Gender')}
                    </Label>
                    <Select
                        value={draft.eventClass}
                        onValueChange={(value) =>
                            updateDraft({
                                eventClass: value,
                            })
                        }
                    >
                        <SelectTrigger className="h-10 bg-white">
                            <SelectValue placeholder={t('All types')} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                {t('All types')}
                            </SelectItem>
                            {eventClasses.map((item) => (
                                <SelectItem key={item} value={item}>
                                    {eventClassLabel(item, t)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                    <Label className="text-xs font-medium text-muted-foreground">
                        {t('Benefits')}
                    </Label>
                    <Select
                        value={draft.benefit}
                        onValueChange={(value) =>
                            updateDraft({
                                benefit: value as AchievementFilters['benefit'],
                            })
                        }
                    >
                        <SelectTrigger className="h-10 bg-white sm:max-w-80">
                            <SelectValue placeholder={t('All types')} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                {t('All types')}
                            </SelectItem>
                            <SelectItem value="benefit">
                                {t('Benefit recorded')}
                            </SelectItem>
                            <SelectItem value="promotion">
                                {t('Promotion')}
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
        </section>
    );
}
