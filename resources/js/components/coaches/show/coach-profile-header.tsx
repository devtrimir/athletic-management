import { Link } from '@inertiajs/react';
import { Download, Printer, UserRound } from 'lucide-react';
import { useState } from 'react';
import {
    edit,
    index,
    preview,
} from '@/actions/App/Http/Controllers/CoachController';
import { show as memberShow } from '@/actions/App/Http/Controllers/MemberController';
import { ProfileHeader } from '@/components/shared/profile-header';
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
        <ProfileHeader
            name={coach.full_name}
            subtitle={coach.pno && `${t('PNO')}: ${coach.pno}`}
            backUrl={index.url()}
        >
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

            <CoachExportDialog
                coach={coach}
                open={exportOpen}
                onOpenChange={setExportOpen}
            />
        </ProfileHeader>
    );
}
