import { useRef } from 'react';
import type { ReactNode } from 'react';
import { useOrganisationName } from '@/hooks/use-organisation-name';
import { useTranslation } from '@/hooks/use-translation';
import { printElement } from '@/lib/print-element';
import { PrintToolbar } from './print-toolbar';

const LETTERHEAD_LOGO_SRC = '/logo.jpg';

function Letterhead({ title }: { title: string }) {
    const { t } = useTranslation();
    const organisationName = useOrganisationName();

    return (
        <div className="relative z-10 flex items-center gap-4 border-b-2 border-neutral-900 pb-3 print:gap-3 print:pb-2">
            <img
                src={LETTERHEAD_LOGO_SRC}
                alt={organisationName}
                className="size-20 shrink-0 object-contain print:size-16"
            />
            <div className="min-w-0 flex-1 text-center">
                <div className="text-lg font-bold tracking-wide uppercase print:text-[16px]">
                    {organisationName}
                </div>
                <div className="mt-1 text-sm font-semibold text-neutral-700 uppercase print:text-[11px] print:text-black">
                    {title}
                </div>
                <div className="mt-1 text-xs text-muted-foreground print:text-[9px] print:text-neutral-700">
                    {t('Official print preview')}
                </div>
            </div>
            <div className="hidden w-20 print:block" aria-hidden="true" />
        </div>
    );
}

/** The printed profile of one person: toolbar and options (screen only), letterhead, then the record. */
export function ProfilePrintSheet({
    title,
    breadcrumb,
    backUrl,
    fileName,
    options,
    children,
}: {
    /** Printed below the name of the organisation. */
    title: string;
    breadcrumb: string;
    backUrl: string;
    /** Suggested name when the print is saved as a PDF. */
    fileName?: string;
    options: ReactNode;
    children: ReactNode;
}) {
    const sheetRef = useRef<HTMLDivElement | null>(null);

    function handlePrint(): void {
        if (!sheetRef.current) {
            return;
        }

        if (fileName) {
            // Browsers name the saved PDF after the page title.
            document.title = fileName;
        }

        printElement(sheetRef.current);
    }

    return (
        <div
            ref={sheetRef}
            id="quick-view-print-target"
            className="relative mx-auto max-w-5xl space-y-4 overflow-hidden rounded-2xl border border-neutral-300 bg-white p-4 text-black shadow-sm print:max-w-none print:space-y-2 print:rounded-none print:border-0 print:p-0 print:text-[10px] print:leading-4 print:shadow-none"
        >
            <div className="pointer-events-none absolute inset-0 hidden print:block">
                <div className="absolute inset-0 border border-neutral-300/70" />
                <div className="absolute inset-3 border border-dashed border-neutral-300/60" />
            </div>
            <img
                src={LETTERHEAD_LOGO_SRC}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 z-0 hidden size-[520px] -translate-x-1/2 -translate-y-1/2 object-contain opacity-[0.045] print:block"
            />

            <PrintToolbar
                breadcrumb={breadcrumb}
                backUrl={backUrl}
                onPrint={handlePrint}
            />
            {options}
            <Letterhead title={title} />

            <div className="relative z-10 grid gap-3 print:gap-2">
                {children}
            </div>
        </div>
    );
}
