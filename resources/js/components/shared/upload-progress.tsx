/** Bar below a file field while the form is being sent. */
export function UploadProgress({
    progress,
}: {
    /** The progress of an Inertia form, which is null when nothing is sent. */
    progress: { percentage?: number } | null;
}) {
    if (!progress) {
        return null;
    }

    return (
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${progress.percentage ?? 0}%` }}
            />
        </div>
    );
}
