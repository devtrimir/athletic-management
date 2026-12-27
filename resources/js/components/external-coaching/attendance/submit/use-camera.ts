import { useEffect, useRef, useState } from 'react';
import {
    cameraErrorMessage,
    cameraUnavailableReason,
    openCameraStream,
    stopCameraStream,
    takePhoto,
} from './camera';

const TAP_TO_START = 'Camera opened. Tap the preview to start video.';

/** Runs the camera for as long as the component that uses this is shown. */
export function useCamera(onCapture: (photo: File) => void) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [isReady, setIsReady] = useState(false);
    const [status, setStatus] = useState<string | null>(
        () => cameraUnavailableReason() ?? 'Starting camera...',
    );

    useEffect(() => {
        if (cameraUnavailableReason()) {
            return;
        }

        let stream: MediaStream | null = null;
        let closed = false;

        async function start() {
            try {
                stream = await openCameraStream();
            } catch (error) {
                setStatus(cameraErrorMessage(error));

                return;
            }

            const video = videoRef.current;

            // The dialog was closed while the browser asked for permission.
            if (closed || !video) {
                stopCameraStream(stream);

                return;
            }

            setStatus('Starting camera preview...');
            video.srcObject = stream;
            video.play().catch(() => setStatus(TAP_TO_START));
        }

        void start();

        return () => {
            closed = true;
            stopCameraStream(stream);
        };
    }, []);

    function showReady() {
        setIsReady(true);
        setStatus(null);
    }

    async function play(failureMessage: string) {
        try {
            await videoRef.current?.play();
            showReady();
        } catch {
            setStatus(failureMessage);
        }
    }

    async function capture() {
        const video = videoRef.current;

        if (!isReady || !video?.videoWidth || !video.videoHeight) {
            setStatus('Camera is not ready yet.');

            return;
        }

        const photo = await takePhoto(video);

        if (!photo) {
            setStatus('Unable to capture photo. Please try again.');

            return;
        }

        onCapture(photo);
    }

    return {
        isReady,
        status,
        capture,
        videoProps: {
            ref: videoRef,
            onLoadedMetadata: () => play(TAP_TO_START),
            onCanPlay: showReady,
            onClick: () =>
                play('Unable to start camera preview. Please try again.'),
        },
    };
}
