import type { FileRule } from './file-rules';

/** Invisible file input. Put it inside a label that is "relative". */
export function FileInput({
    rule,
    multiple = false,
    disabled = false,
    onFiles,
}: {
    rule: FileRule;
    multiple?: boolean;
    disabled?: boolean;
    onFiles: (files: File[]) => void;
}) {
    return (
        <input
            type="file"
            accept={rule.accept}
            multiple={multiple}
            disabled={disabled}
            className="sr-only"
            onChange={(event) => {
                onFiles(Array.from(event.target.files ?? []));
                // Otherwise choosing the same file again would not count as a change.
                event.target.value = '';
            }}
        />
    );
}
