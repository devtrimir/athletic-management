import { useEffect, useState } from 'react';
import { deletionImpact } from '@/actions/App/Http/Controllers/MemberController';
import { useTranslation } from '@/hooks/use-translation';
import type { DeletionDialogProps, DeletionImpact } from './types';

/**
 * Open state, connected records and typed confirmation of the dialogs that
 * remove a member. The parent may control whether the dialog is open.
 */
export function useDeletionDialog({
    member,
    open: controlledOpen,
    onOpenChange: controlledOnOpenChange,
}: DeletionDialogProps) {
    const { t } = useTranslation();
    const [internalOpen, setInternalOpen] = useState(false);
    const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
    const setIsOpen = controlledOnOpenChange ?? setInternalOpen;

    const [loading, setLoading] = useState(false);
    const [impact, setImpact] = useState<DeletionImpact | null>(null);
    const [typedConfirm, setTypedConfirm] = useState('');
    const [fetchError, setFetchError] = useState<string | null>(null);

    const expectedConfirm = member.pno?.trim() || member.full_name;
    const confirmFieldName = member.pno ? t('PNO') : t('Full Name');
    const confirmMatches =
        typedConfirm.trim().toLowerCase() ===
        expectedConfirm.trim().toLowerCase();

    const handleOpenChange = (newOpen: boolean) => {
        if (newOpen) {
            setLoading(true);
            setFetchError(null);
        } else {
            setTypedConfirm('');
            setFetchError(null);
        }

        setIsOpen(newOpen);
    };

    useEffect(() => {
        if (!isOpen) {
            return;
        }

        let isMounted = true;

        fetch(deletionImpact.url(member.id), {
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            },
        })
            .then(async (response) => {
                if (!response.ok) {
                    throw new Error(
                        t('Failed to fetch member connection impact'),
                    );
                }

                return response.json();
            })
            .then((data: DeletionImpact) => {
                if (isMounted) {
                    setImpact(data);
                    setLoading(false);
                }
            })
            .catch((err: Error) => {
                if (isMounted) {
                    setFetchError(err.message);
                    setLoading(false);
                }
            });

        return () => {
            isMounted = false;
        };
    }, [isOpen, member.id, t]);

    return {
        isOpen,
        setIsOpen,
        handleOpenChange,
        loading,
        impact,
        fetchError,
        typedConfirm,
        setTypedConfirm,
        confirmMatches,
        expectedConfirm,
        confirmFieldName,
    };
}
