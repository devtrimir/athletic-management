import { Link } from '@inertiajs/react';
import { Printer } from 'lucide-react';
import {
    edit,
    index,
    preview,
} from '@/actions/App/Http/Controllers/InchargeController';
import { ProfileHeader } from '@/components/shared/profile-header';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import type { Incharge } from './types';

export function InchargeProfileHeader({ incharge }: { incharge: Incharge }) {
    const { t } = useTranslation();

    return (
        <ProfileHeader
            name={incharge.full_name}
            subtitle={`${t('PNO')}: ${incharge.pno}`}
            backUrl={index.url()}
        >
            <Button variant="outline" size="sm" asChild>
                <Link href={preview.url(incharge)}>
                    <Printer className="mr-1.5 h-4 w-4" />
                    {t('Print preview')}
                </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
                <Link href={edit.url(incharge)}>{t('Edit')}</Link>
            </Button>
        </ProfileHeader>
    );
}
