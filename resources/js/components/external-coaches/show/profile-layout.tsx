import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import {
    edit,
    index,
} from '@/actions/App/Http/Controllers/ExternalCoachController';
import {
    destroy as destroyPhoto,
    store as storePhoto,
} from '@/actions/App/Http/Controllers/ExternalCoachPhotoController';
import { ProfileHeader } from '@/components/shared/profile-header';
import { ProfilePhotoCard } from '@/components/shared/profile-photo-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useIsTabShown } from '@/hooks/use-is-tab-shown';
import { useTranslation } from '@/hooks/use-translation';
import { EXTERNAL_COACH_TABS } from './tab-links';
import type { ExternalCoachTab } from './tab-links';
import type { ExternalCoachProfile } from './types';

/** Header, photo and tabs of an external coach. Each tab is a page of its own. */
export function ExternalCoachProfileLayout({
    coach,
    current,
    children,
}: {
    coach: ExternalCoachProfile;
    current: ExternalCoachTab;
    children: ReactNode;
}) {
    const { t } = useTranslation();
    const isTabShown = useIsTabShown('external-coaches');
    const tabs = EXTERNAL_COACH_TABS.filter(({ value }) => isTabShown(value));

    return (
        <div className="space-y-6">
            <ProfileHeader
                name={coach.name}
                subtitle={coach.email}
                backUrl={index.url()}
            >
                <Button variant="outline" size="sm" asChild>
                    <Link href={edit.url(coach.id)}>{t('Edit')}</Link>
                </Button>
            </ProfileHeader>

            <ProfilePhotoCard
                name={coach.name}
                photoPath={coach.photo_path}
                photoActions={{
                    uploadUrl: storePhoto.url(coach.id),
                    removeUrl: destroyPhoto.url(coach.id),
                    removeQuestion: t(
                        "Are you sure you want to remove this coach's photo?",
                    ),
                }}
                caption={
                    coach.phone
                        ? `${t('Mobile')}: ${coach.phone}`
                        : t('External coach')
                }
                badges={
                    <Badge
                        variant={
                            coach.status === 'active' ? 'default' : 'outline'
                        }
                    >
                        {t(coach.status)}
                    </Badge>
                }
            />

            <Tabs value={current}>
                <TabsList>
                    {tabs.map(({ value, label, route }) => (
                        <TabsTrigger key={value} value={value} asChild>
                            <Link href={route.url(coach.id)} prefetch>
                                {t(label)}
                            </Link>
                        </TabsTrigger>
                    ))}
                </TabsList>

                <TabsContent value={current} className="space-y-4">
                    {children}
                </TabsContent>
            </Tabs>
        </div>
    );
}
