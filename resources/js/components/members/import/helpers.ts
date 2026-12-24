import { errors as importErrorsUrl } from '@/routes/imports';
import type { FinishedEvent } from './types';

/** The whole file was rejected or the job failed, so there are no row results. */
export function importFailed(result: FinishedEvent): boolean {
    return result.template_error !== null || result.status === 'FAILED';
}

export function downloadErrorReport(importId: number): void {
    window.location.href = importErrorsUrl.url({ import: importId });
}
