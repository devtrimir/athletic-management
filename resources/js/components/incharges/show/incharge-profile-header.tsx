import { Link } from '@inertiajs/react';
import { ArrowLeft, Edit, Printer } from 'lucide-react';
import {
    edit,
    index,
    preview,
} from '@/actions/App/Http/Controllers/InchargeController';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import type { Incharge } from './types';

export function InchargeProfileHeader({ incharge }: { incharge: Incharge }) {
    const { t } = useTranslation();

    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Heading
                title={incharge.full_name}
                description={`${t('PNO')}: ${incharge.pno}`}
            />
            <div className="flex gap-2">
                <Button asChild variant="outline">
                    <Link href={index.url()}>
                        <ArrowLeft className="size-4" />
                        {t('Back')}
                    </Link>
                </Button>
                <Button asChild variant="outline">
                    <Link href={edit.url(incharge)}>
                        <Edit className="size-4" />
                        {t('Edit team prabhari')}
                    </Link>
                </Button>
                <Button asChild variant="outline">
                    <Link href={preview.url(incharge)}>
                        <Printer className="size-4" />
                        {t('Print preview')}
                    </Link>
                </Button>
            </div>
        </div>
    );
}
