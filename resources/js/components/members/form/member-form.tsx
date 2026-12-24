import { Link } from '@inertiajs/react';
import type { ConnectedTeamInfo } from '@/components/members/remove-member-sport-dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslation } from '@/hooks/use-translation';
import { PersonalTab } from './personal-tab';
import { ServiceTab } from './service-tab';
import { SportsTab } from './sports-tab';
import type { MemberFormData } from './types';
import type { MemberForm as MemberFormState } from './use-member-form';

type FieldName = keyof MemberFormData;

const PERSONAL_FIELDS: FieldName[] = [
    'full_name',
    'full_name_normalized',
    'father_name',
    'gender',
    'dob',
    'mobile',
    'blood_group',
    'caste',
    'home_address',
];
const SERVICE_FIELDS: FieldName[] = [
    'pno',
    'rank',
    'joining_date',
    'current_unit_id',
    'home_district_id',
    'other_home_district',
    'posting_district_id',
    'initial_rank',
    'promotion_date',
];
const SPORTS_FIELDS: FieldName[] = [
    'player_category',
    'player_level',
    'team_since',
    'other_notes',
];

/** The form shared by the new member and edit member pages. */
export function MemberForm({
    memberForm,
    submitLabel,
    cancelUrl,
    pnoNotice,
    activeTeams = [],
}: {
    memberForm: MemberFormState;
    submitLabel: string;
    cancelUrl: string;
    pnoNotice?: React.ReactNode;
    /** Teams that stop one of the member's sports from being removed. */
    activeTeams?: ConnectedTeamInfo[];
}) {
    const { t } = useTranslation();
    const { errors, submit, processing } = memberForm;

    function hasError(fields: FieldName[]): boolean {
        return fields.some((field) => errors[field]);
    }

    return (
        <form onSubmit={submit} className="space-y-4">
            <Tabs defaultValue="personal">
                <div className="overflow-hidden rounded-xl border bg-card">
                    <div className="overflow-x-auto">
                        <TabsList className="px-2">
                            <TabsTrigger value="personal">
                                {t('Personal information')}
                                {hasError(PERSONAL_FIELDS) && <ErrorDot />}
                            </TabsTrigger>
                            <TabsTrigger value="service">
                                {t('Service information')}
                                {hasError(SERVICE_FIELDS) && <ErrorDot />}
                            </TabsTrigger>
                            <TabsTrigger value="sports">
                                {t('Player information')}
                                {hasError(SPORTS_FIELDS) && <ErrorDot />}
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    <div className="p-6">
                        <TabsContent
                            value="personal"
                            className="mt-0 space-y-5"
                        >
                            <PersonalTab memberForm={memberForm} />
                        </TabsContent>
                        <TabsContent value="service" className="mt-0 space-y-5">
                            <ServiceTab
                                memberForm={memberForm}
                                pnoNotice={pnoNotice}
                            />
                        </TabsContent>
                        <TabsContent value="sports" className="mt-0 space-y-5">
                            <SportsTab
                                memberForm={memberForm}
                                activeTeams={activeTeams}
                            />
                        </TabsContent>
                    </div>
                </div>
            </Tabs>

            <div className="flex items-center gap-3">
                <Button type="submit" disabled={processing}>
                    {submitLabel}
                </Button>
                <Button type="button" variant="outline" asChild>
                    <Link href={cancelUrl}>{t('Cancel')}</Link>
                </Button>
            </div>
        </form>
    );
}

/** Marks a tab that holds a field with an error. */
function ErrorDot() {
    return (
        <span className="absolute top-2 right-1.5 size-1.5 rounded-full bg-destructive" />
    );
}
