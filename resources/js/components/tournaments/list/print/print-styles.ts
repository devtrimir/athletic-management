export const PRINT_STYLES = `
    @page{size:A4 landscape;margin:6mm}
    body{font-family:Arial,Helvetica,sans-serif;font-size:10px;color:#111;margin:0;padding:6px}
    .watermark{position:fixed;top:50%;left:50%;width:520px;height:520px;transform:translate(-50%,-50%);object-fit:contain;opacity:.045;z-index:0}
    .print-content{position:relative;z-index:1}
    .letterhead{display:flex;align-items:center;gap:12px;border-bottom:2px solid #171717;margin-bottom:8px;padding:0 0 7px}
    .letterhead-logo{width:58px;height:58px;object-fit:contain;flex-shrink:0}
    .letterhead-spacer{width:58px;flex-shrink:0}
    .letterhead-body{min-width:0;flex:1;text-align:center}
    .letterhead h1{font-size:16px;margin:0;text-transform:uppercase;color:#111;letter-spacing:.3px}
    .letterhead p{margin:3px 0 0;font-size:10px;color:#404040}
    h2{font-size:14px;text-align:center;margin:0 0 8px}
    table{width:100%;border-collapse:collapse;table-layout:fixed}
    th,td{border:1px solid #999;padding:4px;vertical-align:middle;text-align:center}
    thead th{background:#fff;color:#111;font-weight:700}
    td{text-align:center;word-break:break-word}
    tbody tr:nth-child(even)>td{background:#fff}
    .num{white-space:nowrap;text-align:center}
    .sub-table{background:#fff}
    .sub-table th,.sub-table td{border:1px solid #94a3b8;padding:3px;font-size:9px;background:#fff}
    .sub-table th{width:38%;background:#fff;color:#111;font-weight:700}
    .sub-table .sno{width:24px;font-weight:700;color:#111;background:#fff}
    .sports-sub-table td:last-child{font-weight:600;color:#111827}
    .medal{background:#fff!important;color:#111;font-weight:700}
    @media print{body{padding:0}th,td{padding:3px}.sub-table th,.sub-table td{padding:2px}.letterhead{padding:5px 8px}}
`;
