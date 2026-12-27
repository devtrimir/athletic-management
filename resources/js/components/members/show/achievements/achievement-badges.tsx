export function eventBadgeClass(
    kind:
        | 'session'
        | 'tier'
        | 'class'
        | 'medal'
        | 'promotion'
        | 'benefit'
        | 'team'
        | 'individual',
): string {
    const base =
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium';

    switch (kind) {
        case 'session':
            return `${base} border-slate-200 bg-slate-50 text-slate-700`;
        case 'tier':
            return `${base} border-indigo-200 bg-indigo-50 text-indigo-700`;
        case 'class':
            return `${base} border-amber-200 bg-amber-50 text-amber-800`;
        case 'medal':
            return `${base} border-emerald-200 bg-emerald-50 text-emerald-700`;
        case 'promotion':
            return `${base} border-blue-200 bg-blue-50 text-blue-700`;
        case 'benefit':
            return `${base} border-violet-200 bg-violet-50 text-violet-700`;
        case 'team':
            return `${base} border-indigo-200 bg-indigo-50 text-indigo-700`;
        case 'individual':
            return `${base} border-emerald-200 bg-emerald-50 text-emerald-700`;
    }
}
