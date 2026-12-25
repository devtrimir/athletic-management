import { Link } from '@inertiajs/react';
import { ArrowLeft, Download, Printer, UserRound } from 'lucide-react';
import { useState } from 'react';
import {
    edit,
    index,
    preview,
} from '@/actions/App/Http/Controllers/CoachController';
import { show as memberShow } from '@/actions/App/Http/Controllers/MemberController';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { CoachExportDialog } from './coach-export-dialog';
import { DeleteCoachButton } from './delete-coach-button';
import { GenerateAthleteProfileButton } from './generate-athlete-profile-button';
import type { Coach } from './types';

export function CoachProfileHeader({ coach }: { coach: Coach }) {
    const { t } = useTranslation();
    const [exportOpen, setExportOpen] = useState(false);

    return (
        <div className="flex items-start justify-between gap-4">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">
                    {coach.full_name}
                </h1>
                {coach.display_name ? (
                    <p className="text-sm text-muted-foreground">
                        {coach.display_name}
                    </p>
                ) : null}
            </div>

            <div className="flex shrink-0 flex-wrap justify-end gap-2">
                <Button variant="outline" size="sm" asChild>
                    <Link href={index.url()}>
                        <ArrowLeft className="mr-1.5 h-4 w-4" />
                        {t('Back')}
                    </Link>
                </Button>
                <Button variant="outline" size="sm" asChild>
                    <Link href={preview.url(coach)} target="_blank">
                        <Printer className="mr-1.5 h-4 w-4" />
                        {t('Print preview')}
                    </Link>
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setExportOpen(true)}
                >
                    <Download className="mr-1.5 h-4 w-4" />
                    {t('Export')}
                </Button>
                {coach.member_id ? (
                    <Button variant="outline" size="sm" asChild>
                        <Link href={memberShow.url(coach.member_id)}>
                            <UserRound className="mr-1.5 h-4 w-4" />
                            {t('Athlete Profile')}
                        </Link>
                    </Button>
                ) : (
                    <GenerateAthleteProfileButton coachId={coach.id} />
                )}
                <Button variant="outline" size="sm" asChild>
                    <Link href={edit.url(coach)}>{t('Edit')}</Link>
                </Button>
                <DeleteCoachButton coachId={coach.id} />
            </div>

            <CoachExportDialog
                coach={coach}
                open={exportOpen}
                onOpenChange={setExportOpen}
            />
        </div>
    );
}
