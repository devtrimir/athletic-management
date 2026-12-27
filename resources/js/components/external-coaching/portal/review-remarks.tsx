export function ReviewRemarks({ remarks }: { remarks: string | null }) {
    if (!remarks) {
        return null;
    }

    return (
        <p className="rounded-md border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-900 dark:border-sky-700/70 dark:bg-sky-900/20 dark:text-sky-100">
            {remarks}
        </p>
    );
}
