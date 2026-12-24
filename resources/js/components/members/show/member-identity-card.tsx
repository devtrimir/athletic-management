import { Link, router } from '@inertiajs/react';
import { Camera, Trash2, UserRound } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { show as coachShow } from '@/actions/App/Http/Controllers/CoachController';
import {
    destroy as destroyMemberPhoto,
    store as storeMemberPhoto,
} from '@/actions/App/Http/Controllers/MemberPhotoController';
import { ConfirmationDialog } from '@/components/confirmation-dialog';
import { ProfilePhotoLightbox } from '@/components/shared/profile-photo-lightbox';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import { statusLabel } from './helpers';
import type { LinkedCoach, Member } from './types';

export function MemberIdentityCard({
    member,
    linkedCoach,
}: {
    member: Member;
    linkedCoach?: LinkedCoach | null;
}) {
    const { t } = useTranslation();
    const [removePhotoOpen, setRemovePhotoOpen] = useState(false);
    const [photoLightboxOpen, setPhotoLightboxOpen] = useState(false);
    const photoInputRef = useRef<HTMLInputElement | null>(null);

    function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        router.post(
            storeMemberPhoto.url(member),
            { photo: file },
            {
                forceFormData: true,
                preserveScroll: true,
                onFinish: () => {
                    event.target.value = '';
                },
            },
        );
    }

    function handleRemovePhoto() {
        router.delete(destroyMemberPhoto.url(member), {
            preserveScroll: true,
            onSuccess: () => setRemovePhotoOpen(false),
        });
    }

    return (
        <>
            <div className="rounded-xl border bg-card p-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                            {member.photo_path ? (
                                <button
                                    type="button"
                                    className="h-full w-full cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    onClick={() => setPhotoLightboxOpen(true)}
                                    aria-label={`View photo of ${member.full_name}`}
                                >
                                    <img
                                        src={`/storage/${member.photo_path}`}
                                        alt={member.full_name}
                                        className="h-full w-full object-cover transition-opacity hover:opacity-90"
                                    />
                                </button>
                            ) : (
                                <Camera className="h-7 w-7 text-muted-foreground" />
                            )}
                        </div>
                        <div className="space-y-2">
                            <div className="flex flex-wrap gap-2">
                                <Badge
                                    variant={
                                        member.current_status === 'active'
                                            ? 'default'
                                            : 'outline'
                                    }
                                >
                                    {statusLabel(member.current_status, t)}
                                </Badge>
                                {linkedCoach && (
                                    <Badge
                                        variant="secondary"
                                        className="gap-1 border-primary/20 bg-primary/5 text-primary"
                                    >
                                        <UserRound className="h-3 w-3" />
                                        <Link
                                            href={coachShow.url(linkedCoach.id)}
                                            className="hover:underline"
                                        >
                                            {t('Coach')}:{' '}
                                            {linkedCoach.full_name}
                                        </Link>
                                    </Badge>
                                )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                                {member.pno
                                    ? `${t('PNO')}: ${member.pno}`
                                    : t('Member profile')}
                            </p>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <input
                            ref={photoInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={handlePhotoChange}
                        />
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => photoInputRef.current?.click()}
                        >
                            <Camera className="mr-1.5 h-4 w-4" />
                            {t('Upload photo')}
                        </Button>
                        {member.photo_path ? (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setRemovePhotoOpen(true)}
                            >
                                <Trash2 className="mr-1.5 h-4 w-4" />
                                {t('Remove photo')}
                            </Button>
                        ) : null}
                    </div>
                </div>
            </div>

            <ConfirmationDialog
                open={removePhotoOpen}
                onOpenChange={setRemovePhotoOpen}
                variant="destructive"
                title={t('Remove photo')}
                description={t(
                    "Are you sure you want to remove this member's photo?",
                )}
                confirmLabel={t('Remove')}
                onConfirm={handleRemovePhoto}
            />

            {member.photo_path && (
                <ProfilePhotoLightbox
                    src={`/storage/${member.photo_path}`}
                    alt={member.full_name}
                    open={photoLightboxOpen}
                    onClose={() => setPhotoLightboxOpen(false)}
                />
            )}
        </>
    );
}
