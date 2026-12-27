import { useEffect, useState } from 'react';
import {
    show as showExport,
    store as storeExport,
} from '@/actions/App/Http/Controllers/MedalsReportExportController';
import type { PrintOrientation } from '@/components/print/print-sheet';
import { getCsrfToken } from '@/lib/utils';
import type { TallyMode } from '../tally/types';
import { reportFilterParams } from './print-address';
import type { ReportSection } from './types';

const REFRESH_INTERVAL_MS = 2500;

export type ExportFormat = 'pdf' | 'xlsx';

type ReportExport = {
    id: number;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    error_message: string | null;
    download_url: string | null;
};

async function requestExport(
    url: string,
    options: RequestInit = {},
): Promise<ReportExport> {
    const response = await fetch(url, {
        ...options,
        headers: { Accept: 'application/json', ...options.headers },
    });

    if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
    }

    return response.json();
}

/** Creates the report as a file on the server and follows its progress. */
export function useReportExport() {
    const [reportExport, setReportExport] = useState<ReportExport | null>(null);
    const [isStarting, setIsStarting] = useState(false);
    /** Untranslated message. */
    const [error, setError] = useState<string | null>(null);
    const exportId = reportExport?.id;
    const isRunning =
        reportExport?.status === 'pending' ||
        reportExport?.status === 'processing';

    useEffect(() => {
        if (exportId === undefined || !isRunning) {
            return;
        }

        const timer = setInterval(() => {
            requestExport(showExport.url(exportId))
                .then((refreshed) => {
                    setReportExport(refreshed);
                    setError(null);
                })
                .catch(() => setError('Unable to refresh export status.'));
        }, REFRESH_INTERVAL_MS);

        return () => clearInterval(timer);
    }, [exportId, isRunning]);

    async function start(options: {
        format: ExportFormat;
        orientation: PrintOrientation;
        groupBy: TallyMode;
        sections: ReportSection[];
        columns: string[];
    }): Promise<void> {
        const body = reportFilterParams();

        body.set('format', options.format);
        body.set('orientation', options.orientation);
        body.set('group_by', options.groupBy);
        options.sections.forEach((section) =>
            body.append('sections[]', section),
        );
        options.columns.forEach((column) => body.append('columns[]', column));

        setIsStarting(true);
        setError(null);

        try {
            setReportExport(
                await requestExport(storeExport.url(), {
                    method: 'POST',
                    headers: { 'X-CSRF-TOKEN': getCsrfToken() },
                    body,
                }),
            );
        } catch {
            setError('Unable to queue this export.');
        } finally {
            setIsStarting(false);
        }
    }

    return { reportExport, isStarting, error, start };
}

export type ReportExportState = ReturnType<typeof useReportExport>;
