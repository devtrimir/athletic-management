import { Form } from '@inertiajs/react';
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
import { EditorFields } from './editor-fields';
import { editorSetup } from './editor-setup';
import type { EditorTarget } from './types';

/** Adds or edits a game level or a competition. */
export function EditorDialog({
    target,
    onClose,
}: {
    target: EditorTarget;
    onClose: () => void;
}) {
    const { t } = useTranslation();
    const { record, form, title, description } = editorSetup(target);

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t(title)}</DialogTitle>
                    <DialogDescription>{t(description)}</DialogDescription>
                </DialogHeader>

                <Form {...form} onSuccess={onClose} className="space-y-4">
                    {({ processing, errors }) => (
                        <>
                            {target.kind === 'competition' && (
                                <input
                                    type="hidden"
                                    name="game_level_id"
                                    value={target.levelId}
                                />
                            )}
                            <EditorFields record={record} errors={errors} />
                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={onClose}
                                >
                                    {t('Cancel')}
                                </Button>
                                <Button disabled={processing}>
                                    {t('Save')}
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}
