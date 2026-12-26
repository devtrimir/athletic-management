import { Trash2, Users } from 'lucide-react';
import { Combobox } from '@/components/combobox';
import { FormField } from '@/components/shared/form-field';
import { FormGrid } from '@/components/shared/form-grid';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import type { PlayableSportFormData, SportOption } from './types';

export function PlayableSportCard({
    index,
    sport,
    sportName,
    sports,
    isActiveInTeam,
    onChange,
    onRemove,
}: {
    index: number;
    sport: PlayableSportFormData;
    sportName: string;
    sports: SportOption[];
    isActiveInTeam: boolean;
    onChange: (changes: Partial<PlayableSportFormData>) => void;
    onRemove: () => void;
}) {
    const { t } = useTranslation();
    const sportFieldId = `playable_sport_${index}`;

    return (
        <div className="rounded-lg border bg-card p-3 shadow-xs sm:p-4">
            <div className="mb-3 flex items-center justify-between border-b pb-2">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                        {t('Sport #')}
                        {index + 1}
                    </span>
                    {sportName && (
                        <span className="text-sm font-medium text-foreground">
                            — {sportName}
                        </span>
                    )}
                    {isActiveInTeam && (
                        <Badge
                            variant="outline"
                            className="border-amber-300 bg-amber-50 text-xs text-amber-700 dark:border-amber-700/50 dark:bg-amber-950/30 dark:text-amber-300"
                        >
                            <Users className="mr-1 h-3 w-3" />
                            {t('Active in team')}
                        </Badge>
                    )}
                </div>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={onRemove}
                >
                    <Trash2 className="mr-1 h-3.5 w-3.5" />
                    {t('Remove')}
                </Button>
            </div>

            <FormGrid>
                <FormField label={t('Sport')} htmlFor={sportFieldId} wide>
                    <Combobox
                        id={sportFieldId}
                        value={sport.sport_id}
                        onValueChange={(value) => onChange({ sport_id: value })}
                        items={sports.map((option) => ({
                            value: String(option.id),
                            label: option.name,
                            description: option.name_en ?? '',
                        }))}
                        placeholder={t('Select sport')}
                        searchPlaceholder={t('Search sports…')}
                    />
                </FormField>
                <FormField label={t('Role')}>
                    <Input
                        value={sport.role}
                        onChange={(e) => onChange({ role: e.target.value })}
                    />
                </FormField>
                <FormField label={t('Position')}>
                    <Input
                        value={sport.position}
                        onChange={(e) => onChange({ position: e.target.value })}
                    />
                </FormField>
                <FormField label={t('Sport event')}>
                    <Input
                        value={sport.sport_event}
                        onChange={(e) =>
                            onChange({ sport_event: e.target.value })
                        }
                    />
                </FormField>
                <FormField label={t('Weight')}>
                    <Input
                        value={sport.weight}
                        placeholder={t('55 kg')}
                        onChange={(e) => onChange({ weight: e.target.value })}
                    />
                </FormField>
                <FormField label={t('Notes')} wide>
                    <Textarea
                        rows={2}
                        value={sport.notes}
                        onChange={(e) => onChange({ notes: e.target.value })}
                    />
                </FormField>
            </FormGrid>
        </div>
    );
}
