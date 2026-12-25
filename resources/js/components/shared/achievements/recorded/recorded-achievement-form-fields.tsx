import type { ReactNode } from 'react';
import { Combobox } from '@/components/combobox';
import { DatePicker } from '@/components/date-picker';
import { FormField } from '@/components/members/form/form-field';
import { FieldRow } from '@/components/shared/achievements/achievement-dialog';
import { OptionSelect } from '@/components/shared/achievements/option-select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import type { RecordedAchievementForm } from './recorded-achievement-values';
import type { AchievementSport } from './types';

const PERIODS = [
    { value: 'PRE_RECRUITMENT', label: 'Pre-recruitment' },
    { value: 'POST_RECRUITMENT', label: 'Post-recruitment' },
];

const DEFAULT_LEVELS = [
    'INTERNATIONAL',
    'NATIONAL',
    'AIPSC',
    'STATE',
    'ZONAL',
    'OTHER',
];

const EVENT_TYPES = [
    { value: 'team', label: 'Team' },
    { value: 'individual', label: 'Individual' },
];

const MEDALS = ['GOLD', 'SILVER', 'BRONZE', 'MERIT', 'CERTIFICATE'].map(
    (medal) => ({ value: medal, label: medal }),
);

type FieldsProps = {
    form: RecordedAchievementForm;
    /** Keeps field ids apart, because every row has its own dialog. */
    idSuffix: string;
};

function DateField({
    form: { data, errors, setField },
    idSuffix,
    field,
    label,
    required,
}: FieldsProps & {
    field: 'event_date' | 'achieved_on';
    label: string;
    required?: boolean;
}) {
    const name = field.replace('_', '-');
    const id = `achievement-${name}-${idSuffix}`;
    const errorId = `achievement-${name}-error-${idSuffix}`;

    return (
        <FormField
            label={label}
            htmlFor={id}
            required={required}
            error={errors[field]}
            errorId={errorId}
        >
            <DatePicker
                id={id}
                value={data[field]}
                onChange={(value) => setField(field, value)}
                aria-invalid={Boolean(errors[field])}
                aria-describedby={errorId}
            />
        </FormField>
    );
}

type CompetitionFieldsProps = FieldsProps & {
    sports: AchievementSport[];
    levels: string[];
};

function CompetitionFields({
    form,
    idSuffix,
    sports,
    levels,
}: CompetitionFieldsProps) {
    const { t } = useTranslation();
    const { data, errors, setField } = form;
    const titleId = `achievement-title-${idSuffix}`;
    const titleErrorId = `achievement-title-error-${idSuffix}`;
    const venueId = `achievement-venue-${idSuffix}`;

    return (
        <>
            <FieldRow>
                <FormField label={t('Period')} error={errors.period}>
                    <OptionSelect
                        value={data.period}
                        options={PERIODS}
                        onChange={(value) => setField('period', value)}
                    />
                </FormField>
                <FormField label={t('Level')} required error={errors.level}>
                    <OptionSelect
                        value={data.level}
                        options={levels.map((level) => ({
                            value: level,
                            label: level,
                        }))}
                        onChange={(value) => setField('level', value)}
                    />
                </FormField>
            </FieldRow>
            <FormField
                label={t('Title')}
                htmlFor={titleId}
                required
                error={errors.title}
                errorId={titleErrorId}
            >
                <Input
                    id={titleId}
                    required
                    aria-invalid={Boolean(errors.title)}
                    aria-describedby={titleErrorId}
                    value={data.title}
                    onChange={(event) => setField('title', event.target.value)}
                    maxLength={150}
                    placeholder={t('Example: All India Police Sports Meet')}
                />
            </FormField>
            <FormField
                label={t('Competition details')}
                error={errors.competition_details}
            >
                <Textarea
                    value={data.competition_details}
                    onChange={(event) =>
                        setField('competition_details', event.target.value)
                    }
                    rows={2}
                />
            </FormField>
            <FieldRow>
                <DateField
                    form={form}
                    idSuffix={idSuffix}
                    field="event_date"
                    label={t('Event date')}
                    required
                />
                <DateField
                    form={form}
                    idSuffix={idSuffix}
                    field="achieved_on"
                    label={t('Achieved on')}
                />
            </FieldRow>
            <FieldRow>
                <FormField
                    label={t('Sport')}
                    required
                    error={errors.sport_id}
                    errorId={`achievement-sport-error-${idSuffix}`}
                >
                    <Combobox
                        id={`achievement-sport-${idSuffix}`}
                        value={data.sport_id}
                        onValueChange={(value) => setField('sport_id', value)}
                        items={sports.map((sport) => ({
                            value: String(sport.id),
                            label: sport.name,
                            badge: sport.category
                                ? t(sport.category)
                                : undefined,
                        }))}
                        placeholder={t('Select sport')}
                        searchPlaceholder={t('Search sports…')}
                    />
                </FormField>
                <div className="sm:col-span-2">
                    <FormField
                        label={t('Venue')}
                        htmlFor={venueId}
                        error={errors.venue}
                    >
                        <Input
                            id={venueId}
                            value={data.venue}
                            onChange={(event) =>
                                setField('venue', event.target.value)
                            }
                            maxLength={255}
                        />
                    </FormField>
                </div>
            </FieldRow>
        </>
    );
}

function ResultFields({
    form: { data, errors, setField },
    children,
}: {
    form: RecordedAchievementForm;
    children?: ReactNode;
}) {
    const { t } = useTranslation();

    return (
        <>
            <FieldRow>
                <FormField label={t('Event')} error={errors.event}>
                    <Input
                        value={data.event}
                        onChange={(event) =>
                            setField('event', event.target.value)
                        }
                        maxLength={100}
                    />
                </FormField>
                <FormField label={t('Medal')} error={errors.medal_type}>
                    <OptionSelect
                        value={data.medal_type}
                        options={MEDALS}
                        optional
                        onChange={(value) => setField('medal_type', value)}
                    />
                </FormField>
                <FormField
                    label={t('Event type')}
                    required
                    error={errors.event_type}
                >
                    <OptionSelect
                        value={data.event_type}
                        options={EVENT_TYPES}
                        onChange={(value) => setField('event_type', value)}
                    />
                </FormField>
                <FormField label={t('Position')} error={errors.position}>
                    <Input
                        type="number"
                        min={1}
                        max={9999}
                        value={data.position}
                        onChange={(event) =>
                            setField('position', event.target.value)
                        }
                    />
                </FormField>
            </FieldRow>
            {children}
            <FormField label={t('Remarks')} error={errors.remarks}>
                <Textarea
                    value={data.remarks}
                    onChange={(event) =>
                        setField('remarks', event.target.value)
                    }
                    rows={3}
                />
            </FormField>
        </>
    );
}

/** Fields shared by coaches and in-charges; extra fields go in as children. */
export function RecordedAchievementFormFields({
    form,
    idSuffix,
    sports,
    levels = DEFAULT_LEVELS,
    children,
}: FieldsProps & {
    sports: AchievementSport[];
    levels?: string[];
    children?: ReactNode;
}) {
    return (
        <>
            <CompetitionFields
                form={form}
                idSuffix={idSuffix}
                sports={sports}
                levels={levels}
            />
            <ResultFields form={form}>{children}</ResultFields>
        </>
    );
}
