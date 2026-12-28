import { FileSpreadsheet, FileText, ImageIcon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { FileRule } from './file-rules';

export type FileKind = { icon: LucideIcon; colors: string };

const PDF: FileKind = {
    icon: FileText,
    colors: 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400',
};
const SHEET: FileKind = {
    icon: FileSpreadsheet,
    colors: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
};
const PHOTO: FileKind = {
    icon: ImageIcon,
    colors: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
};

const KINDS: Record<string, FileKind> = {
    pdf: PDF,
    xlsx: SHEET,
    xls: SHEET,
    csv: SHEET,
    jpg: PHOTO,
    jpeg: PHOTO,
    png: PHOTO,
    webp: PHOTO,
};

/** Icon and colours for a file ending such as "pdf", if it is a known one. */
export function fileKind(ending: string): FileKind | undefined {
    return KINDS[ending];
}

/** The kinds of files a field takes, each one once. */
export function acceptedKinds(rule: FileRule): FileKind[] {
    const kinds = rule.types
        .toLowerCase()
        .split(', ')
        .map((ending) => KINDS[ending]);

    return Array.from(new Set(kinds));
}
