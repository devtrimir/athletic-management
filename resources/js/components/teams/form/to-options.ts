/** Records of the server as the choices of a SelectField. */
export function toOptions(records: { id: number; name: string }[]) {
    return records.map(({ id, name }) => ({ value: String(id), label: name }));
}
