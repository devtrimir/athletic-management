/** What the medals report adds to the styles of PrintSheet. */
export const medalsPrintStyles = `
    .section { margin-top: 12px; background: #fff; }
    .section + .section { margin-top: 18px; }
    .section-title { display: inline-block; margin: 0 0 10px; padding-bottom: 6px; border-bottom: 1px solid #e2e8f0; color: #0f172a; font-size: 14px; font-weight: 700; letter-spacing: 0.01em; }
    .print-root .section table { table-layout: auto; }
    .print-root .section td { padding: 6px 7px; overflow-wrap: anywhere; }
    .print-root .section tr.tier-row td { background: #e5e7eb; color: #0f172a; font-weight: 700; text-transform: uppercase; letter-spacing: 0.02em; }
    .col-medal { min-width: 58px; }
    .col-pno { min-width: 72px; }
    .strong { font-weight: 600; }
    .medal-chip { display: inline-flex; align-items: center; justify-content: center; min-width: 48px; border-radius: 999px; padding: 2px 8px; color: #fff; font-size: 9px; font-weight: 700; letter-spacing: 0.04em; white-space: nowrap; }
    .medal-chip-gold { background: #b45309; }
    .medal-chip-silver { background: #475569; }
    .medal-chip-bronze { background: #9a3412; font-size: 8px; }
    .medal-chip-merit { background: #1d4ed8; }
    .print-button-accent { border-color: #166534; background: #166534; }
    .export-panel { order: 1; flex: 1 1 100%; display: flex; flex-wrap: wrap; align-items: center; gap: 10px; border: 1px solid #f59e0b; background: #fffbeb; color: #92400e; border-radius: 10px; padding: 10px 12px; font-size: 12px; font-weight: 600; }
    .export-select { min-height: 34px; border-radius: 9px; border: 1px solid #cbd5e1; background: #fff; color: #0f172a; font-weight: 600; padding: 6px 10px; }
    .export-status { color: #475569; }
    .export-status-ready { color: #166534; }
    .export-status-failed { color: #991b1b; }
`;
