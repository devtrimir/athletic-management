import { X } from 'lucide-react';
import { Combobox } from '@/components/combobox';
import { FormField } from '@/components/members/form/form-field';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

export type DistrictOption = { id: number; name: string };

/**
 * Optional district picker for a unit: searchable, and it can be detached again
 * (an empty value is submitted, which the server stores as no district).
 */
export function DistrictField({
    districts,
    value,
    error,
    onChange,
}: {
    districts: DistrictOption[];
    value: string;
    error?: string;
    onChange: (value: string) => void;
}) {
    const { t } = useTranslation();

    return (
        <FormField
            label={t('District')}
            htmlFor="district_id"
            hint={t('(optional)')}
            wide
            error={error}
        >
            <div className="flex items-center gap-2">
                <Combobox
                    id="district_id"
                    value={value}
                    onValueChange={onChange}
                    items={districts.map((district) => ({
                        value: String(district.id),
                        label: district.name,
                    }))}
                    placeholder={t('None')}
                    searchPlaceholder={t('Search districts…')}
                    emptyMessage={t('No districts found.')}
                    className="w-full"
                />
                {value !== '' && (
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        title={t('Detach district')}
                        aria-label={t('Detach district')}
                        onClick={() => onChange('')}
                    >
                        <X className="size-4" />
                    </Button>
                )}
            </div>
        </FormField>
    );
}
