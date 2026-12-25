import { FormField } from '@/components/members/form/form-field';
import { RankField } from '@/components/members/form/rank-field';
import { FormGrid } from '@/components/shared/form-grid';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/hooks/use-translation';
import { INCHARGE_FORM_ID } from './use-incharge-form';
import type { InchargeFormState } from './use-incharge-form';

/** The form shared by the add and edit pages. A FormActionBar on the page saves it. */
export function InchargeForm({
    inchargeForm: { form, ranks, rankChoice, submit },
}: {
    inchargeForm: InchargeFormState;
}) {
    const { t } = useTranslation();
    const { data, setData, errors } = form;

    return (
        <form
            id={INCHARGE_FORM_ID}
            onSubmit={submit}
            className="rounded-xl border bg-card p-6"
        >
            <FormGrid>
                <FormField
                    label={t('Officer name')}
                    htmlFor="full_name"
                    required
                    wide
                    error={errors.full_name}
                >
                    <Input
                        id="full_name"
                        value={data.full_name}
                        onChange={(event) =>
                            setData('full_name', event.target.value)
                        }
                        required
                    />
                </FormField>
                <FormField
                    label={t('PNO')}
                    htmlFor="pno"
                    required
                    error={errors.pno}
                >
                    <Input
                        id="pno"
                        value={data.pno}
                        onChange={(event) => setData('pno', event.target.value)}
                        required
                    />
                </FormField>
                <RankField
                    id="rank"
                    label={t('Rank')}
                    ranks={ranks}
                    choice={rankChoice}
                    onChange={(rank) => setData('rank', rank)}
                    error={errors.rank}
                />
                <FormField
                    label={t('Mobile')}
                    htmlFor="mobile"
                    error={errors.mobile}
                >
                    <Input
                        id="mobile"
                        value={data.mobile}
                        onChange={(event) =>
                            setData('mobile', event.target.value)
                        }
                    />
                </FormField>
                <FormField
                    label={t('Email')}
                    htmlFor="email"
                    wide
                    error={errors.email}
                >
                    <Input
                        id="email"
                        type="email"
                        value={data.email}
                        onChange={(event) =>
                            setData('email', event.target.value)
                        }
                    />
                </FormField>
                <FormField
                    label={t('Status')}
                    htmlFor="is_active"
                    error={errors.is_active}
                >
                    <label className="flex h-9 items-center gap-2 text-sm">
                        <Checkbox
                            id="is_active"
                            checked={data.is_active}
                            onCheckedChange={(checked) =>
                                setData('is_active', checked === true)
                            }
                        />
                        {t('Active')}
                    </label>
                </FormField>
                <FormField
                    label={t('Remarks')}
                    htmlFor="remarks"
                    wide
                    error={errors.remarks}
                >
                    <Textarea
                        id="remarks"
                        value={data.remarks}
                        onChange={(event) =>
                            setData('remarks', event.target.value)
                        }
                    />
                </FormField>
            </FormGrid>
        </form>
    );
}
