import { useState } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import { findPosition, positionErrorMessage } from './find-position';
import { isSecurePage } from './secure-context';

type CapturedLocation = {
    latitude: string;
    longitude: string;
    /** In metres. */
    accuracy: string;
};

export type CurrentLocation = ReturnType<typeof useCurrentLocation>;

/** Position of this phone, asked for with `locate`. */
export function useCurrentLocation() {
    const { t } = useTranslation();
    const [location, setLocation] = useState<CapturedLocation | null>(null);
    const [status, setStatus] = useState<string | null>(null);
    const [isLocating, setIsLocating] = useState(false);

    async function locate(): Promise<void> {
        if (!isSecurePage()) {
            setStatus(
                t(
                    'Location access needs HTTPS on phone browsers. Open the secure link and try again.',
                ),
            );

            return;
        }

        if (!navigator.geolocation) {
            setStatus(t('Location is not supported by this browser.'));

            return;
        }

        setIsLocating(true);
        setStatus(t('Getting current location...'));

        try {
            const { coords } = await findPosition((message) =>
                setStatus(t(message)),
            );

            setLocation({
                latitude: coords.latitude.toFixed(7),
                longitude: coords.longitude.toFixed(7),
                accuracy: Math.round(coords.accuracy).toString(),
            });
            setStatus(t('Location captured from this phone.'));
        } catch (error) {
            setStatus(
                positionErrorMessage(error as GeolocationPositionError, t),
            );
        }

        setIsLocating(false);
    }

    return { location, status, isLocating, locate };
}
