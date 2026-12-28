import { useEffect, useState } from 'react';
import type { DragEvent } from 'react';

/** A file dropped next to the field would open in the browser and lose the form. */
function ignoreFile(event: globalThis.DragEvent): void {
    const isFile = event.dataTransfer?.types.includes('Files');

    if (event.defaultPrevented || !isFile) {
        return;
    }

    event.preventDefault();

    if (event.dataTransfer) {
        event.dataTransfer.dropEffect = 'none';
    }
}

/** Lets an element take dropped files. Spread the dropProps on it. */
export function useFileDrop({
    onFiles,
    disabled = false,
}: {
    onFiles: (files: File[]) => void;
    disabled?: boolean;
}) {
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        window.addEventListener('dragover', ignoreFile);
        window.addEventListener('drop', ignoreFile);

        return () => {
            window.removeEventListener('dragover', ignoreFile);
            window.removeEventListener('drop', ignoreFile);
        };
    }, []);

    function handleDragOver(event: DragEvent<HTMLElement>): void {
        if (disabled || !event.dataTransfer.types.includes('Files')) {
            return;
        }

        event.preventDefault();
        setIsDragging(true);
    }

    function handleDragLeave(event: DragEvent<HTMLElement>): void {
        const isStillInside = event.currentTarget.contains(
            event.relatedTarget as Node | null,
        );

        if (!isStillInside) {
            setIsDragging(false);
        }
    }

    function handleDrop(event: DragEvent<HTMLElement>): void {
        if (disabled) {
            return;
        }

        event.preventDefault();
        setIsDragging(false);
        onFiles(Array.from(event.dataTransfer.files));
    }

    return {
        isDragging,
        dropProps: {
            onDragOver: handleDragOver,
            onDragLeave: handleDragLeave,
            onDrop: handleDrop,
        },
    };
}
