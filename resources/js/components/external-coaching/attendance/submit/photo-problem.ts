const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 10 * 1024 * 1024;

/** Why the server would refuse this photo, or null when it is fine. */
export function photoProblem(photo: File): string | null {
    if (!ALLOWED_TYPES.includes(photo.type)) {
        return 'Only JPG, PNG, or WebP images are allowed.';
    }

    if (photo.size > MAX_BYTES) {
        return 'Photo must be 10 MB or smaller.';
    }

    return null;
}
