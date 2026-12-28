import { router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import {
    destroy as destroyRecord,
    save as saveRecord,
} from '@/actions/App/Http/Controllers/EventRecordController';
import { ConfirmationDialog } from '@/components/confirmation-dialog';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';
import type { EventRecord } from '../types';
import { EventRecordFields } from './event-record-fields';
import type { EventRecordForm } from './event-record-fields';

const FORM_ID = 'event-record-form';

/**
 * Without it the list is unmounted while it loads again, which closes this dialog and hides the errors.
 * The athlete profile has no "event", which is fine: the server leaves out what a page does not have.
 */
const RELOADED_PROPS = ['event', 'participations'];

/** The record set with one result: by one athlete, or by all who took part in a team event. */
export function EventRecordDialog({
    participation,
    athleteName,
    tournamentId,
    event,
    onClose,
}: {
    participation: { id: number; event_record: EventRecord | null };
    athleteName: string | undefined;
    tournamentId: number;
    event: { id: number; event_type?: string | null };
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const { event_record: record } = participation;
    const [isRemoving, setIsRemoving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const isTeamEvent = event.event_type === 'team';
    const route = {
        tournament: tournamentId,
        event: event.id,
        participation: participation.id,
    };
    const form = useForm<EventRecordForm>({
        is_first_record: record !== null && record.previous_record === null,
        previous_record: record?.previous_record ?? '',
        previous_holder_member_id: record?.previous_holder_member_id ?? null,
        previous_holder_name: record?.previous_holder_name ?? '',
        new_record: record?.new_record ?? '',
        remarks: record?.remarks ?? '',
    });

    function submit(formEvent: FormEvent): void {
        formEvent.preventDefault();
        form.put(saveRecord.url(route), {
            only: RELOADED_PROPS,
            onSuccess: onClose,
        });
    }

    function removeRecord(): void {
        router.delete(destroyRecord.url(route), {
            only: RELOADED_PROPS,
            onStart: () => setIsDeleting(true),
            onFinish: () => setIsDeleting(false),
            onSuccess: onClose,
        });
    }

    if (isRemoving) {
        return (
            <ConfirmationDialog
                variant="destructive"
                open
                onOpenChange={() => setIsRemoving(false)}
                title={t('Remove merit record')}
                description={t(
                    'This deletes the record. The medal and the participants stay.',
                )}
                confirmLabel={t('Remove')}
                onConfirm={removeRecord}
                processing={isDeleting}
            />
        );
    }

    return (
        <Dialog open onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {record
                            ? t('Edit merit record')
                            : t('Add merit record')}
                    </DialogTitle>
                    <DialogDescription>
                        {isTeamEvent
                            ? t(
                                  'Saved once for all players who took part in this team event.',
                              )
                            : athleteName}
                    </DialogDescription>
                </DialogHeader>
                <form id={FORM_ID} onSubmit={submit}>
                    <EventRecordFields form={form} isTeamEvent={isTeamEvent} />
                </form>
                <DialogFooter>
                    {record && (
                        <Button
                            variant="ghost"
                            type="button"
                            className="text-destructive hover:text-destructive sm:mr-auto"
                            onClick={() => setIsRemoving(true)}
                        >
                            {t('Remove merit record')}
                        </Button>
                    )}
                    <Button variant="outline" type="button" onClick={onClose}>
                        {t('Cancel')}
                    </Button>
                    <Button
                        type="submit"
                        form={FORM_ID}
                        disabled={form.processing}
                    >
                        {form.processing ? t('Saving…') : t('Save record')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
