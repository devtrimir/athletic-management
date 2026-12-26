import InchargeController from '@/actions/App/Http/Controllers/InchargeController';
import { ProfileLink } from '@/components/shared/profile-link';

/** Name or PNO that opens the in-charge's profile. Older records have no profile to open. */
export function InchargeLink({
    inchargeId,
    text,
}: {
    inchargeId: number | null;
    text: string | null;
}) {
    if (!inchargeId || !text) {
        return text;
    }

    return (
        <ProfileLink href={InchargeController.show.url(inchargeId)}>
            {text}
        </ProfileLink>
    );
}
