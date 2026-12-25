import { Pencil, Plus } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { useTranslation } from '@/hooks/use-translation';

type DialogState = {
    isOpen: boolean;
    isEditing: boolean;
    processing: boolean;
    changeOpen: (open: boolean) => void;
    cancel: () => void;
};

/** Add or edit button together with the dialog that it opens. */
export function AchievementDialog({
    dialog,
    addLabel,
    editLabel,
    onSave,
    children,
}: {
    dialog: DialogState;
    addLabel: string;
    editLabel: string;
    onSave: () => void;
    children: ReactNode;
}) {
    const { t } = useTranslation();

    function submit(event: FormEvent): void {
        event.preventDefault();
        onSave();
    }

    return (
        <Dialog open={dialog.isOpen} onOpenChange={dialog.changeOpen}>
            <DialogTrigger asChild>
                {dialog.isEditing ? (
                    <Button size="icon" variant="ghost" className="size-8">
                        <Pencil className="size-4" />
                        <span className="sr-only">{t('Edit')}</span>
                    </Button>
                ) : (
                    <Button size="sm">
                        <Plus className="mr-1.5 size-4" />
                        {addLabel}
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent
                className="w-[calc(100vw-2rem)] max-w-2xl overflow-x-hidden overflow-y-auto px-4 sm:px-6"
                aria-describedby={undefined}
            >
                <DialogHeader>
                    <DialogTitle>
                        {dialog.isEditing ? editLabel : addLabel}
                    </DialogTitle>
                </DialogHeader>
                <form
                    onSubmit={submit}
                    className="mt-2 min-w-0 space-y-4"
                    noValidate
                >
                    {children}

                    <div className="flex flex-wrap justify-end gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={dialog.cancel}
                        >
                            {t('Cancel')}
                        </Button>
                        <Button type="submit" disabled={dialog.processing}>
                            {dialog.isEditing ? t('Update') : t('Save')}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}

/** Puts fields side by side, or below each other on a small screen. */
export function FieldRow({ children }: { children: ReactNode }) {
    return (
        <div className="grid min-w-0 grid-cols-1 gap-x-5 gap-y-3 sm:grid-cols-2">
            {children}
        </div>
    );
}
