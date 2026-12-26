import { FormField } from '@/components/members/form/form-field';
import { OptionSelect } from '@/components/shared/achievements/option-select';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/hooks/use-translation';
import { MEDAL_POSITIONS, MEDAL_TYPES } from '@/lib/medals';
import { cn } from '@/lib/utils';

export type ParticipantResult = {
    position: string;
    medal_type: string;
    remarks: string;
};

const MEDAL_OPTIONS = MEDAL_TYPES.map((medal) => ({
    value: medal,
    label: medal,
}));

type FieldsProps = {
    data: ParticipantResult;
    errors: Partial<Record<keyof ParticipantResult, string>>;
    onChange: (patch: Partial<ParticipantResult>) => void;
    isTeamEvent: boolean;
};

export function ParticipantResultFields(props: FieldsProps) {
    const { t } = useTranslation();
    const { data, errors, onChange, isTeamEvent } = props;
    // Remarks are saved with the medal; a team result has them only for a merit medal.
    const hasRemarks = isTeamEvent
        ? data.medal_type === 'MERIT'
        : data.medal_type !== '';

    function changeMedal(medal: string): void {
        // In a team event the position on screen follows the medal at once.
        const position = isTeamEvent
            ? { position: positionForMedal(medal, data.position) }
            : {};

        onChange({ medal_type: medal, ...position });
    }

    return (
        <div className={cn('grid', isTeamEvent ? 'gap-2' : 'gap-4')}>
            <div
                className={cn(
                    'grid',
                    isTeamEvent ? 'gap-2' : 'gap-4 sm:grid-cols-2',
                )}
            >
                <PositionField {...props} />
                <FormField
                    label={t('Medal')}
                    htmlFor="edit_p_medal_type"
                    error={errors.medal_type}
                >
                    <OptionSelect
                        id="edit_p_medal_type"
                        value={data.medal_type}
                        options={MEDAL_OPTIONS}
                        optional
                        emptyLabel="No medal"
                        onChange={changeMedal}
                    />
                </FormField>
            </div>
            {hasRemarks && (
                <FormField
                    label={t('Remarks')}
                    htmlFor="edit_p_remarks"
                    error={errors.remarks}
                >
                    <Input
                        id="edit_p_remarks"
                        value={data.remarks}
                        onChange={(event) =>
                            onChange({ remarks: event.target.value })
                        }
                        maxLength={500}
                        placeholder="—"
                    />
                </FormField>
            )}
        </div>
    );
}

/** Gold, silver and bronze fix the position; the server sets it when saving. */
function PositionField({ data, errors, onChange, isTeamEvent }: FieldsProps) {
    const { t } = useTranslation();
    const medalPosition = MEDAL_POSITIONS[data.medal_type];
    const isFixed = medalPosition !== undefined;
    const isMerit = data.medal_type === 'MERIT';

    return (
        <FormField
            label={t('Position')}
            htmlFor="edit_p_position"
            error={errors.position}
        >
            <Input
                id="edit_p_position"
                type="number"
                min={1}
                max={isMerit ? 3 : undefined}
                step={isMerit ? 1 : undefined}
                value={
                    isTeamEvent && isFixed
                        ? data.position || medalPosition
                        : data.position
                }
                onChange={(event) => onChange({ position: event.target.value })}
                placeholder="—"
                className="h-9"
                disabled={isFixed}
            />
            {isTeamEvent && isFixed && (
                <p className="text-xs text-muted-foreground">
                    {t('Position is auto-filled from medal.')}
                </p>
            )}
            {isMerit && (
                <p className="text-xs text-muted-foreground">
                    {t('Allowed values: 1, 2, or 3.')}
                </p>
            )}
        </FormField>
    );
}

/** A merit medal can have any of three positions, so it keeps the current one. */
function positionForMedal(medal: string, currentPosition: string): string {
    if (medal === 'MERIT') {
        return currentPosition;
    }

    return MEDAL_POSITIONS[medal] ?? '';
}
