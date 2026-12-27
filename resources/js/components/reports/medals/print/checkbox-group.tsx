/** A line of the control bar with one checkbox per option. */
export function CheckboxGroup<Key extends string>({
    title,
    options,
    checkedKeys,
    onToggle,
}: {
    title: string;
    options: { key: Key; label: string }[];
    checkedKeys: Key[];
    onToggle: (key: Key) => void;
}) {
    return (
        <div className="print-control-card">
            <span className="print-label">{title}:</span>
            {options.map(({ key, label }) => (
                <label key={key} className="print-option">
                    <input
                        type="checkbox"
                        checked={checkedKeys.includes(key)}
                        onChange={() => onToggle(key)}
                    />
                    <span>{label}</span>
                </label>
            ))}
        </div>
    );
}
