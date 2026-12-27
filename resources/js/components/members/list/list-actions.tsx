import { Link, usePage } from '@inertiajs/react';
import { Download, Plus, Upload } from 'lucide-react';
import { create as createMember } from '@/actions/App/Http/Controllers/MemberController';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

export function ListActions({
    selectedCount,
    onImport,
    onExport,
}: {
    selectedCount: number;
    onImport: () => void;
    onExport: () => void;
}) {
    const { t } = useTranslation();
    const { permissions } = usePage().props.auth;

    return (
        <>
            {permissions.includes('imports.run') && (
                <Button variant="outline" size="sm" onClick={onImport}>
                    <Upload className="mr-1.5 h-4 w-4" />
                    {t('Import')}
                </Button>
            )}
            <Button variant="outline" size="sm" onClick={onExport}>
                <Download className="mr-1.5 h-4 w-4" />
                {selectedCount > 0
                    ? t('Export :n selected').replace(
                          ':n',
                          String(selectedCount),
                      )
                    : t('Export')}
            </Button>
            <Button asChild size="sm">
                <Link href={createMember.url()}>
                    <Plus className="mr-1.5 h-4 w-4" />
                    {t('New member')}
                </Link>
            </Button>
        </>
    );
}
