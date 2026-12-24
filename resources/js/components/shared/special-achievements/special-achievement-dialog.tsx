import { useForm } from '@inertiajs/react';
import { Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import { normalizeDateInput } from '@/lib/dates';
import { SpecialAchievementFormFields } from './special-achievement-form-fields';
import type {
    SpecialAchievementFormData,
    SpecialAchievementFormErrors,
    SpecialAchievementRoutes,
    SpecialAchievementRow,
} from './types';

function defaults(row?: SpecialAchievementRow): SpecialAchievementFormData {
    return {
        achievement_type: row?.achievement_type ?? 'COMMENDATION_DISC',
        title: row?.title ?? '',
        awarded_on: row?.awarded_on ?? '',
        issuing_authority: row?.issuing_authority ?? '',
        order_reference: row?.order_reference ?? '',
        order_document: null,
        place: row?.place ?? '',
        remarks: row?.remarks ?? '',
    };
}

export function SpecialAchievementDialog({
    routes,
    row,
}: {
    routes: SpecialAchievementRoutes;
    row?: SpecialAchievementRow;
}) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [visibleErrors, setVisibleErrors] =
        useState<SpecialAchievementFormErrors>({});
    const form = useForm<SpecialAchievementFormData>(defaults(row));
    const dialogOpen = open || Object.keys(visibleErrors).length > 0;

    function reset(): void {
        form.setData(defaults(row));
        form.clearErrors();
        setVisibleErrors({});
    }

    function clearFieldError(field: keyof SpecialAchievementFormData): void {
        if (visibleErrors[field]) {
            setVisibleErrors((current) => {
                const next = { ...current };
                delete next[field];

                return next;
            });
        }

        form.clearErrors(field);
    }

    function submit(event: React.FormEvent): void {
        event.preventDefault();
        const title = form.data.title.trim();
        const awardedOn = normalizeDateInput(form.data.awarded_on);
        const clientErrors: SpecialAchievementFormErrors = {};

        form.clearErrors('title', 'awarded_on');
        setVisibleErrors({});

        if (!title) {
            clientErrors.title = t('Title is required.');
        }

        if (awardedOn === null) {
            clientErrors.awarded_on = t(
                'Enter a valid date in dd/mm/yyyy format.',
            );
        }

        if (Object.keys(clientErrors).length > 0) {
            form.setError(clientErrors);
            setVisibleErrors(clientErrors);
            setOpen(true);

            return;
        }

        const options = {
            preserveScroll: true,
            preserveState: (page: {
                props: { errors?: Record<string, string> };
            }) => Object.keys(page.props.errors ?? {}).length > 0,
            onError: (errors: Record<string, string>) => {
                form.setError(errors as SpecialAchievementFormErrors);
                setVisibleErrors(errors as SpecialAchievementFormErrors);
                setOpen(true);
            },
            onSuccess: () => {
                setOpen(false);
                setVisibleErrors({});

                if (!row) {
                    form.setData(defaults());
                }
            },
        };

        if (row) {
            form.transform((data) => ({
                ...data,
                _method: 'PATCH',
                title,
                awarded_on: awardedOn ?? '',
            }));
            form.post(routes.update(row), options);

            return;
        }

        form.transform((data) => ({
            ...data,
            title,
            awarded_on: awardedOn ?? '',
        }));
        form.post(routes.store(), options);
    }

    return (
        <Dialog
            open={dialogOpen}
            onOpenChange={(nextOpen) => {
                setOpen(nextOpen);

                if (!nextOpen) {
                    reset();
                }
            }}
        >
            <DialogTrigger asChild>
                {row ? (
                    <Button size="icon" variant="ghost" className="size-8">
                        <Pencil className="size-4" />
                        <span className="sr-only">{t('Edit')}</span>
                    </Button>
                ) : (
                    <Button size="sm">
                        <Plus className="mr-1.5 size-4" />
                        {t('Add special achievement')}
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent
                className="w-[calc(100vw-2rem)] max-w-2xl overflow-x-hidden overflow-y-auto px-4 sm:px-6"
                aria-describedby={undefined}
            >
                <DialogHeader>
                    <DialogTitle>
                        {row
                            ? t('Edit special achievement')
                            : t('Add special achievement')}
                    </DialogTitle>
                </DialogHeader>
                <form
                    onSubmit={submit}
                    className="mt-2 min-w-0 space-y-4"
                    noValidate
                >
                    <SpecialAchievementFormFields
                        form={form}
                        row={row}
                        errors={visibleErrors}
                        clearFieldError={clearFieldError}
                    />

                    <div className="flex flex-wrap justify-end gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setOpen(false)}
                        >
                            {t('Cancel')}
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {row ? t('Update') : t('Save')}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
