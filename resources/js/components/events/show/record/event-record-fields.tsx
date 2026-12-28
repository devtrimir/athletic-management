import type { InertiaFormProps } from '@inertiajs/react';
import { useState } from 'react';
import { MemberPicker } from '@/components/member-picker';
import { FormField } from '@/components/shared/form-field';
import { SwitchTile } from '@/components/shared/switch-tile';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/hooks/use-translation';

export type EventRecordForm = {
    is_first_record: boolean;
    previous_record: string;
    previous_holder_member_id: number | null;
    previous_holder_name: string;
    new_record: string;
    remarks: string;
};

type FieldsProps = {
    form: InertiaFormProps<EventRecordForm>;
    isTeamEvent: boolean;
};

export function EventRecordFields({ form, isTeamEvent }: FieldsProps) {
    const { t } = useTranslation();
    const { data, errors, setData } = form;

    return (
        <div className="grid gap-4">
            <SwitchTile
                label={t('This is the first record')}
                isOn={data.is_first_record}
                onChange={(isOn) => setData('is_first_record', isOn)}
            />
            {!data.is_first_record && (
                <>
                    <FormField
                        label={t('Old record')}
                        htmlFor="previous_record"
                        required
                        error={errors.previous_record}
                    >
                        <Input
                            id="previous_record"
                            value={data.previous_record}
                            onChange={(event) =>
                                setData('previous_record', event.target.value)
                            }
                            maxLength={50}
                            placeholder="46.25 s"
                        />
                    </FormField>
                    <PreviousHolder form={form} isTeamEvent={isTeamEvent} />
                </>
            )}
            <FormField
                label={t('New record')}
                htmlFor="new_record"
                required
                error={errors.new_record}
            >
                <Input
                    id="new_record"
                    value={data.new_record}
                    onChange={(event) =>
                        setData('new_record', event.target.value)
                    }
                    maxLength={50}
                    placeholder="46.15 s"
                />
            </FormField>
            <FormField
                label={t('Remarks')}
                htmlFor="record_remarks"
                error={errors.remarks}
            >
                <Input
                    id="record_remarks"
                    value={data.remarks}
                    onChange={(event) => setData('remarks', event.target.value)}
                    maxLength={500}
                    placeholder="—"
                />
            </FormField>
        </div>
    );
}

/** An athlete of this system, or a typed name for anyone else. */
function PreviousHolder({ form, isTeamEvent }: FieldsProps) {
    const { t } = useTranslation();
    const { data, errors, setData } = form;
    const memberId = data.previous_holder_member_id;
    const [isInSystem, setIsInSystem] = useState(memberId !== null);

    function setHolder(id: number | null, name: string): void {
        setData((current) => ({
            ...current,
            previous_holder_member_id: id,
            previous_holder_name: name,
        }));
    }

    function changeSource(isOn: boolean): void {
        setIsInSystem(isOn);
        setHolder(null, '');
    }

    return (
        <>
            <SwitchTile
                label={t('Choose the old record holder from the athletes')}
                isOn={isInSystem}
                onChange={changeSource}
            />
            <FormField
                label={t('Old record holder')}
                htmlFor="previous_holder"
                error={
                    errors.previous_holder_member_id ??
                    errors.previous_holder_name
                }
            >
                {isInSystem ? (
                    <MemberPicker
                        id="previous_holder"
                        value={
                            memberId === null
                                ? null
                                : {
                                      id: memberId,
                                      full_name: data.previous_holder_name,
                                      pno: null,
                                  }
                        }
                        onChange={(member) =>
                            setHolder(
                                member?.id ?? null,
                                member?.full_name ?? '',
                            )
                        }
                    />
                ) : (
                    <Input
                        id="previous_holder"
                        value={data.previous_holder_name}
                        onChange={(event) =>
                            setHolder(null, event.target.value)
                        }
                        maxLength={255}
                        placeholder={
                            isTeamEvent
                                ? t('Names of the players or of their team')
                                : t('Type the name')
                        }
                    />
                )}
            </FormField>
        </>
    );
}
