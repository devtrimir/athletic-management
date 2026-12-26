import { todayIsoDate } from '@/lib/dates';
import { isSecurePage } from './secure-context';

/** Tried in this order, because some phones refuse the more exact requests. */
const CAMERA_REQUESTS: Array<MediaTrackConstraints | boolean> = [
    { facingMode: { ideal: 'environment' } },
    {
        facingMode: { ideal: 'environment' },
        width: { ideal: 1080 },
        height: { ideal: 1440 },
        aspectRatio: { ideal: 0.75 },
    },
    true,
];

/** Why this browser cannot open the camera at all, or null when it can. */
export function cameraUnavailableReason(): string | null {
    if (!isSecurePage()) {
        return 'Camera access requires HTTPS on iPhone browsers. Open the secure link and try again.';
    }

    if (!navigator.mediaDevices?.getUserMedia) {
        return 'Camera is not supported by this browser.';
    }

    return null;
}

export async function openCameraStream(): Promise<MediaStream> {
    let lastError: unknown = null;

    for (const video of CAMERA_REQUESTS) {
        try {
            return await navigator.mediaDevices.getUserMedia({
                video,
                audio: false,
            });
        } catch (error) {
            lastError = error;
        }
    }

    throw lastError;
}

export function stopCameraStream(stream: MediaStream | null): void {
    stream?.getTracks().forEach((track) => track.stop());
}

/** The picture the video shows now, or null when the browser cannot save it. */
export async function takePhoto(video: HTMLVideoElement): Promise<File | null> {
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);

    const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, 'image/jpeg', 0.9);
    });

    if (!blob) {
        return null;
    }

    return new File([blob], `attendance-proof-${todayIsoDate()}.jpg`, {
        type: 'image/jpeg',
    });
}

export function cameraErrorMessage(error: unknown): string {
    const name = error instanceof DOMException ? error.name : '';

    switch (name) {
        case 'NotAllowedError':
        case 'SecurityError':
            return 'Camera permission was blocked. On iPhone, enable Camera for Chrome in Settings, then reopen this page.';
        case 'NotFoundError':
        case 'DevicesNotFoundError':
            return 'No camera was found on this device. Please try again.';
        case 'NotReadableError':
        case 'TrackStartError':
            return 'Camera is already in use by another app. Close other camera apps and try again.';
        default:
            return 'Unable to open camera. Please allow camera permission and try again.';
    }
}
