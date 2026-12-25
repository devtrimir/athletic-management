import { Info, Search } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { FormField } from '@/components/members/form/form-field';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';
import type { EventVariant } from './types';
import type { EventFormState } from './use-event-form';
import { matchesVariantSearch, variantSummary } from './variant-text';

/** Chooses several official events. Those already in the tournament are locked. */
export function OfficialEventsPicker({
    form,
    eventVariants,
    addedVariantIds,
}: {
    form: EventFormState;
    eventVariants: EventVariant[];
    addedVariantIds: number[];
}) {
    const { t } = useTranslation();
    const [search, setSearch] = useState('');
    const { data, errors } = form;
    const selectedIds = data.sport_event_variant_ids;
    const isSelected = ({ id }: EventVariant) =>
        selectedIds.includes(String(id));
    const selectedVariants = eventVariants.filter(isSelected);
    const shownVariants = eventVariants.filter(
        (variant) =>
            (!data.sport_id || String(variant.sport_id) === data.sport_id) &&
            matchesVariantSearch(variant, search),
    );

    return (
        <>
            <FormField
                label={t('Official event')}
                htmlFor="official_event_search"
                required
                wide
                error={errors.sport_event_variant_id}
            >
                <div className="rounded-lg border bg-background">
                    <div className="relative border-b p-3">
                        <Search className="pointer-events-none absolute top-1/2 left-5.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            id="official_event_search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder={t('Search official events…')}
                            className="pl-8"
                        />
                    </div>
                    <div className="max-h-80 overflow-y-auto p-3">
                        {shownVariants.length === 0 ? (
                            <p className="py-6 text-center text-sm text-muted-foreground">
                                {t('No official events found.')}
                            </p>
                        ) : (
                            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                                {shownVariants.map((variant) => (
                                    <VariantCard
                                        key={variant.id}
                                        variant={variant}
                                        checked={isSelected(variant)}
                                        alreadyAdded={addedVariantIds.includes(
                                            variant.id,
                                        )}
                                        onToggle={() =>
                                            form.toggleVariant(variant)
                                        }
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t bg-muted/20 px-3 py-2 text-xs text-muted-foreground">
                        <span>
                            {selectedIds.length} {t('selected')}
                        </span>
                        {selectedIds.length > 0 && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={form.clearVariants}
                            >
                                {t('Clear')}
                            </Button>
                        )}
                    </div>
                </div>
                <InputError message={errors.sport_event_variant_ids} />
                <InputError message={errors['sport_event_variant_ids.0']} />
            </FormField>
            {selectedVariants.length > 0 && (
                <SelectedVariants variants={selectedVariants} />
            )}
        </>
    );
}

function VariantCard({
    variant,
    checked,
    alreadyAdded,
    onToggle,
}: {
    variant: EventVariant;
    checked: boolean;
    alreadyAdded: boolean;
    onToggle: () => void;
}) {
    const { t } = useTranslation();
    const category = [
        variant.sport_name,
        variant.discipline,
        variant.weight_category,
    ];

    return (
        <label
            className={cn(
                'flex gap-3 rounded-md border p-3 text-sm transition',
                alreadyAdded
                    ? 'cursor-not-allowed bg-muted/30 opacity-60'
                    : 'cursor-pointer hover:bg-muted/40',
                checked && 'border-primary bg-primary/5',
            )}
        >
            <Checkbox
                checked={checked}
                disabled={alreadyAdded}
                onCheckedChange={onToggle}
                className="mt-0.5"
            />
            <span className="min-w-0 space-y-1">
                <span className="block font-medium">{variant.label}</span>
                {alreadyAdded && (
                    <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {t('Already added')}
                    </span>
                )}
                <span className="block text-xs text-muted-foreground">
                    {category.filter(Boolean).join(' / ')}
                </span>
                <span className="block text-xs text-muted-foreground">
                    {variantSummary(variant, t)}
                </span>
            </span>
        </label>
    );
}

function SelectedVariants({ variants }: { variants: EventVariant[] }) {
    const { t } = useTranslation();

    return (
        <div className="rounded-lg border bg-muted/20 p-3 @lg:col-span-2">
            <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                <Info className="h-4 w-4 text-muted-foreground" />
                {t('Selected official events')}
            </div>
            <div className="grid gap-2 text-sm sm:grid-cols-2">
                {variants.map((variant) => (
                    <div
                        key={variant.id}
                        className="rounded-md border bg-background p-2"
                    >
                        <div className="font-medium">{variant.label}</div>
                        <div className="text-xs text-muted-foreground">
                            {variantSummary(variant, t)}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
