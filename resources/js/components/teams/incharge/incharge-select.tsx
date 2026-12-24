import { Combobox } from '@/components/combobox';
import { useTranslation } from '@/hooks/use-translation';
import type { InchargeOption } from '../show/types';
import { FieldRow, fieldId } from './incharge-fields';
import type { InchargeForm } from './use-incharge-form';

function InchargeSnapshot({ incharge }: { incharge: InchargeOption }) {
    const { t } = useTranslation();
    const details = [
        { label: t('Rank'), value: incharge.rank },
        { label: t('Mobile'), value: incharge.mobile },
        { label: t('Email'), value: incharge.email, className: 'truncate' },
    ];

    return (
        <div className="rounded-lg border bg-muted/30">
            <div className="border-b px-3 py-2">
                <p className="text-sm font-medium">{incharge.full_name}</p>
                <p className="font-mono text-xs text-muted-foreground">
                    {incharge.pno}
                </p>
            </div>
            <dl className="grid gap-3 p-3 text-sm sm:grid-cols-2">
                {details.map(({ label, value, className = '' }) => (
                    <div key={label}>
                        <dt className="text-xs text-muted-foreground">
                            {label}
                        </dt>
                        <dd className={`font-medium ${className}`}>{value}</dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}

/** Search for an in-charge, with the details of the chosen one below. */
export function InchargeSelect({
    form,
    incharges,
}: {
    form: InchargeForm;
    incharges: InchargeOption[];
}) {
    const { t } = useTranslation();
    const selectedId = form.data.incharge_id ?? '';
    const selected = incharges.find(({ id }) => String(id) === selectedId);

    return (
        <>
            <FieldRow
                form={form}
                field="incharge_id"
                label={t('Team Prabhari')}
            >
                <Combobox
                    id={fieldId(form, 'incharge_id')}
                    value={selectedId}
                    onValueChange={(value) =>
                        form.setField('incharge_id', value)
                    }
                    items={incharges.map((incharge) => ({
                        value: String(incharge.id),
                        label: [incharge.full_name, incharge.pno]
                            .filter(Boolean)
                            .join(' · '),
                        badge: incharge.rank ?? undefined,
                    }))}
                    placeholder={t('Select team prabhari')}
                    searchPlaceholder={t(
                        'Search team prabhari by name, PNO, or rank',
                    )}
                    emptyMessage={t('No team prabhari found.')}
                />
            </FieldRow>
            {selected && <InchargeSnapshot incharge={selected} />}
        </>
    );
}
