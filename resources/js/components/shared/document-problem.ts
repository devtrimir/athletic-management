import { CONFIDENTIAL_DOCUMENT_TYPES } from './confidential-document-upload';

const MAX_BYTES = 5 * 1024 * 1024;

/** Why the server would refuse this private document, or null when it is fine. */
export function documentProblem(
    file: File,
    t: (key: string) => string,
): string | null {
    if (!CONFIDENTIAL_DOCUMENT_TYPES.includes(file.type)) {
        return t('Only PDF, JPG, PNG, or WEBP files are allowed.');
    }

    if (file.size > MAX_BYTES) {
        return t('The document must not be larger than 5 MB.');
    }

    return null;
}
