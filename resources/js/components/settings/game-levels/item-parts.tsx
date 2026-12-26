import { Form } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { cn } from '@/lib/utils';

/** Name of a level or competition, marked when it is inactive. */
export function ItemName({
    name,
    active,
    className,
}: {
    name: string;
    active: boolean;
    className: string;
}) {
    const { t } = useTranslation();

    return (
        <div className={cn('flex items-center gap-2', className)}>
            {name}
            {!active && <Badge variant="secondary">{t('Inactive')}</Badge>}
        </div>
    );
}

/** Edit and delete buttons of a level or competition. */
export function ItemButtons({
    name,
    onEdit,
    deleteForm,
}: {
    name: string;
    onEdit: () => void;
    deleteForm: { action: string; method: 'get' | 'post' };
}) {
    const { t } = useTranslation();

    return (
        <>
            <Button
                variant="ghost"
                size="icon"
                title={t('Edit')}
                onClick={onEdit}
            >
                <Pencil className="h-4 w-4" />
            </Button>
            <Form
                {...deleteForm}
                onBefore={() =>
                    window.confirm(t('Delete :name?').replace(':name', name))
                }
                className="inline"
            >
                {({ processing }) => (
                    <Button
                        variant="ghost"
                        size="icon"
                        title={t('Delete')}
                        disabled={processing}
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                )}
            </Form>
        </>
    );
}
