import { FileSpreadsheet, FileText, ImageIcon } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { TONES } from '@/lib/icon-tones';
import type { IconTone } from '@/lib/icon-tones';
import type { FileRule } from './file-rules';

export type FileKind = { icon: LucideIcon; tone: IconTone };

const PDF: FileKind = {
    icon: FileText,
    tone: TONES.red,
};
const SHEET: FileKind = {
    icon: FileSpreadsheet,
    tone: TONES.emerald,
};
const PHOTO: FileKind = {
    icon: ImageIcon,
    tone: TONES.sky,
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

/** Icon and colour for a file ending such as "pdf", if it is a known one. */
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
