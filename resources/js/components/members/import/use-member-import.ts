import { router, useForm } from '@inertiajs/react';
import { useEcho } from '@laravel/echo-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import MemberImportController from '@/actions/App/Http/Controllers/MemberImportController';
import { useTranslation } from '@/hooks/use-translation';
import { showImportToast } from './import-toast';
import type { FinishedEvent, ImportSession, RowEvent } from './types';
import { useImportChannelLog } from './use-import-channel-log';

/**
 * Uploads the file and follows its import. Uploading starts a background job
 * whose per-row outcomes stream back over Reverb (MemberImportRowProcessed);
 * MemberImportFinished ends the session with a summary. Events are matched to
 * the session by the import_id flashed by the store redirect, so other users'
 * imports only show a toast.
 */
export function useMemberImport(organizationId: number, open: boolean) {
    const { t } = useTranslation();
    const importForm = useForm<{ file: File | null }>({ file: null });
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [session, setSession] = useState<ImportSession | null>(null);
    const sessionRef = useRef<ImportSession | null>(null);
    const openRef = useRef(open);

    useEffect(() => {
        sessionRef.current = session;
        openRef.current = open;
    }, [session, open]);

    useImportChannelLog(organizationId);

    useEcho<RowEvent>(
        `organization.${organizationId}`,
        '.MemberImportRowProcessed',
        (event) => {
            console.log('[import] row event received', event);

            setSession((prev) => {
                if (
                    !prev ||
                    prev.importId !== event.import_id ||
                    prev.status !== 'importing' ||
                    prev.rows.some((row) => row.row === event.row)
                ) {
                    return prev;
                }

                return {
                    ...prev,
                    rows: [
                        ...prev.rows,
                        {
                            row: event.row,
                            pno: event.pno,
                            name: event.name,
                            result: event.result,
                            errors: event.errors,
                        },
                    ],
                };
            });
        },
        [organizationId],
    );

    useEcho<FinishedEvent>(
        `organization.${organizationId}`,
        '.MemberImportFinished',
        (event) => {
            console.log('[import] finished event received', event);

            const active = sessionRef.current;
            const isActiveImport = active?.importId === event.import_id;

            if (isActiveImport) {
                setSession({ ...active, status: 'finished', result: event });
                router.reload({ only: ['members', 'totalCount'] });

                if (!openRef.current) {
                    toast.success(
                        t('Import of :file finished.').replace(
                            ':file',
                            event.filename,
                        ),
                    );
                }

                return;
            }

            showImportToast(event, t);

            router.reload({ only: ['members', 'totalCount'] });
        },
        [organizationId],
    );

    function resetSession() {
        setSession(null);
        importForm.setData('file', null);

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }

    function submit() {
        console.log('[import] uploading', importForm.data.file?.name);

        importForm.post(MemberImportController.store.url(), {
            forceFormData: true,
            onSuccess: (page) => {
                const importId = page.flash?.import_id;

                console.log(
                    '[import] upload accepted, flash import_id =',
                    importId,
                );

                if (typeof importId !== 'number') {
                    console.warn(
                        '[import] no numeric import_id in flash — session not started',
                        page.flash,
                    );

                    return;
                }

                setSession({
                    importId,
                    filename: importForm.data.file?.name ?? '',
                    rows: [],
                    status: 'importing',
                    result: null,
                });
                importForm.setData('file', null);

                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            },
        });
    }

    return { session, importForm, fileInputRef, submit, resetSession };
}
