/** Which files a field takes. The server checks the same limits again. */
export type FileRule = {
    /** Value for the accept attribute: endings like ".pdf" and types like "image/png". */
    accept: string;
    /** The file types as shown to the user. */
    types: string;
    maxMb: number;
};

const PHOTO = {
    accept: 'image/jpeg,image/png,image/webp',
    types: 'JPG, PNG, WebP',
};
const PDF = { accept: '.pdf', types: 'PDF' };
const PDF_OR_PHOTO = {
    accept: `${PDF.accept},${PHOTO.accept}`,
    types: `${PDF.types}, ${PHOTO.types}`,
};

export const FILE_RULES = {
    /** Orders, certificates and permissions on a record. */
    document: { ...PDF_OR_PHOTO, maxMb: 5 },
    externalCoachDocument: { ...PDF_OR_PHOTO, maxMb: 17 },
    /** All documents of an external coach in one file. */
    combinedCoachDocument: { ...PDF, maxMb: 17 },
    report: { ...PDF, maxMb: 10 },
    profilePhoto: { ...PHOTO, maxMb: 2 },
    /** Photos of the media library and of attendance. */
    photo: { ...PHOTO, maxMb: 10 },
    memberImport: {
        accept: '.xlsx,.xls,.csv',
        types: 'XLSX, XLS, CSV',
        maxMb: 10,
    },
} satisfies Record<string, FileRule>;

/** For documents that only authorized users may open. */
export const PRIVATE_FILE_NOTE =
    'Stored privately and available only to authorized users.';

type Translate = (key: string) => string;

/** Excel files have no reliable type in every browser, so endings are allowed too. */
function hasAcceptedType(file: File, accept: string): boolean {
    return accept
        .split(',')
        .some((allowed) =>
            allowed.startsWith('.')
                ? file.name.toLowerCase().endsWith(allowed)
                : file.type === allowed,
        );
}

/** Why the server would refuse this file, or null when it is fine. */
export function fileProblem(
    file: File,
    rule: FileRule,
    t: Translate,
): string | null {
    if (!hasAcceptedType(file, rule.accept)) {
        return t('Only :types files are allowed.').replace(
            ':types',
            rule.types,
        );
    }

    if (file.size > rule.maxMb * 1024 * 1024) {
        return t('The file must not be larger than :max MB.').replace(
            ':max',
            String(rule.maxMb),
        );
    }

    return null;
}

/** For example "PDF, JPG · up to 5 MB". */
export function fileRuleLabel(rule: FileRule, t: Translate): string {
    const limit = t('up to :max MB').replace(':max', String(rule.maxMb));

    return `${rule.types} · ${limit}`;
}
