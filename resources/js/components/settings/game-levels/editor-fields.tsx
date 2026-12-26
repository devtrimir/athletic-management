import { FormField } from '@/components/members/form/form-field';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/hooks/use-translation';
import type { Competition, GameLevel } from './types';

/** Fields that levels and competitions share. A new record is always active. */
export function EditorFields({
    record,
    errors,
}: {
    record: GameLevel | Competition | null;
    errors: Record<string, string>;
}) {
    const { t } = useTranslation();

    return (
        <>
            <div className="grid gap-4 sm:grid-cols-2">
                <NameField
                    name="name_en"
                    label={t('Name (English)')}
                    value={record?.name_en}
                    error={errors.name_en}
                />
                <NameField
                    name="name_hi"
                    label={t('Name (Hindi)')}
                    value={record?.name_hi}
                    error={errors.name_hi}
                />
            </div>
            <div className="max-w-[200px]">
                <FormField
                    label={t('Order')}
                    htmlFor="sort_order"
                    error={errors.sort_order}
                >
                    <Input
                        id="sort_order"
                        name="sort_order"
                        type="number"
                        min={0}
                        defaultValue={record?.sort_order ?? 0}
                        className="tabular-nums"
                        required
                    />
                </FormField>
            </div>
            {record && <ActiveField defaultChecked={record.is_active} />}
        </>
    );
}

function NameField({
    name,
    label,
    value = '',
    error,
}: {
    name: string;
    label: string;
    value?: string;
    error?: string;
}) {
    return (
        <FormField label={label} htmlFor={name} error={error}>
            <Input
                id={name}
                name={name}
                defaultValue={value}
                maxLength={255}
                required
            />
        </FormField>
    );
}

function ActiveField({ defaultChecked }: { defaultChecked: boolean }) {
    const { t } = useTranslation();

    return (
        <label className="flex items-center gap-2 text-sm">
            {/* An unticked checkbox sends nothing, so this sends the "no". */}
            <input type="hidden" name="is_active" value="0" />
            <input
                type="checkbox"
                name="is_active"
                value="1"
                defaultChecked={defaultChecked}
                className="size-4 rounded border-input"
            />
            {t('Active')}
        </label>
    );
}
