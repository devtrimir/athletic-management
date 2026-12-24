import { Link } from '@inertiajs/react';
import { ArrowLeft, Printer } from 'lucide-react';
import MemberController from '@/actions/App/Http/Controllers/MemberController';
import { LocaleSwitcher } from '@/components/locale-switcher';
import type { Member } from '@/components/members/show/types';
import { Button } from '@/components/ui/button';
import { usePrintText } from './use-print-text';

export function PrintToolbar({
    member,
    onPrint,
}: {
    member: Member;
    onPrint: () => void;
}) {
    const { t, text } = usePrintText();

    return (
        <div className="flex items-start justify-between gap-4 print:hidden">
            <div className="flex items-start gap-4">
                <div className="space-y-1">
                    <div className="text-xs text-muted-foreground">
                        {t('Members')} / {member.full_name}
                    </div>
                    <h1 className="text-2xl font-bold">{t('Print preview')}</h1>
                    <div className="pt-1">
                        <LocaleSwitcher />
                    </div>
                </div>
            </div>
            <div className="flex gap-2">
                <Button variant="outline" asChild>
                    <Link href={MemberController.show.url(member)}>
                        <ArrowLeft className="mr-1.5 size-4" />
                        {text('Back')}
                    </Link>
                </Button>
                <Button type="button" onClick={onPrint}>
                    <Printer className="mr-1.5 size-4" />
                    {text('Print')}
                </Button>
            </div>
        </div>
    );
}
