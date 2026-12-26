/** How long to keep listening once both direct requests have failed. */
const WATCH_MS = 45_000;

/** How old a position may be when the exact one is not available. */
const MAX_AGE_MS = 300_000;

/**
 * Phones often need several tries for a first GPS fix. This asks for an exact
 * position, then for a rough one, and then waits for whatever the phone finds.
 */
export async function findPosition(
    onProgress: (message: string) => void,
): Promise<GeolocationPosition> {
    try {
        return await requestPosition({
            enableHighAccuracy: true,
            maximumAge: 0,
            timeout: 20_000,
        });
    } catch (error) {
        stopWhenBlocked(error as GeolocationPositionError);
        onProgress(
            'Current GPS fix is still warming up. Trying again with lower power mode...',
        );
    }

    try {
        return await requestPosition({
            enableHighAccuracy: false,
            maximumAge: MAX_AGE_MS,
            timeout: 30_000,
        });
    } catch (error) {
        const positionError = error as GeolocationPositionError;

        stopWhenBlocked(positionError);
        onProgress(
            isFixUnavailable(positionError)
                ? 'Waiting for a fresh GPS fix (kCLErrorLocationUnknown). Keep the app open and move to an open area.'
                : 'Waiting for a fresh GPS fix...',
        );

        return await waitForPosition(positionError);
    }
}

/** Trying again cannot help when the user or the phone blocks the location. */
function stopWhenBlocked(error: GeolocationPositionError): void {
    if (error.code === error.PERMISSION_DENIED) {
        throw error;
    }
}

function requestPosition(
    options: PositionOptions,
): Promise<GeolocationPosition> {
    return new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, options);
    });
}

/** Takes the first position that comes in. Errors on the way do not end the wait. */
function waitForPosition(
    previousError: GeolocationPositionError,
): Promise<GeolocationPosition> {
    return new Promise((resolve, reject) => {
        let lastError = previousError;

        const watchId = navigator.geolocation.watchPosition(
            (position) => {
                stop();
                resolve(position);
            },
            (error) => {
                lastError = error;
            },
            {
                enableHighAccuracy: true,
                maximumAge: MAX_AGE_MS,
                timeout: WATCH_MS,
            },
        );
        const timer = window.setTimeout(() => {
            stop();
            reject(lastError);
        }, WATCH_MS);

        function stop() {
            navigator.geolocation.clearWatch(watchId);
            window.clearTimeout(timer);
        }
    });
}

export function positionErrorMessage(
    error: GeolocationPositionError,
    t: (key: string) => string,
): string {
    if (isFixUnavailable(error)) {
        return [
            t(
                'Unable to get current location. iOS could not get a GPS fix yet.',
            ),
            t(
                'Please open in an outdoor area, keep location services on, and try again.',
            ),
        ].join(' ');
    }

    switch (error.code) {
        case error.PERMISSION_DENIED:
            return t(
                'Location permission was denied. Please allow location access and try again.',
            );
        case error.POSITION_UNAVAILABLE:
            return [
                t(
                    'Unable to get current location. Please turn on GPS/location services and try from an open area.',
                ),
                error.message,
            ]
                .filter(Boolean)
                .join(' ');
        case error.TIMEOUT:
            return t(
                'Location request timed out. Please try again in an open area.',
            );
        default:
            return t('Unable to get current location. Please try again.');
    }
}

/** iPhones report a missing GPS fix only in the text of the error. */
function isFixUnavailable(error: GeolocationPositionError): boolean {
    return error.message.toLowerCase().includes('kclerrorlocationunknown');
}
