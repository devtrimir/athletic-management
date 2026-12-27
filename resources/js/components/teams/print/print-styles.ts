import type { PageOrientation } from './print-options';

export function printStyles(orientation: PageOrientation): string {
    return `
        :root{
            --line:#d1d5db;
            --ink:#0f172a;
            --muted:#6b7280;
            --head:#111827;
            --head-bg:#e5edff;
        }
        body{
            font-family:Arial,Helvetica,sans-serif;
            font-size:10px;
            padding:8mm;
            color:var(--ink);
        }
        .letterhead{
            display:flex;
            align-items:center;
            justify-content:center;
            gap:10px;
            border-bottom:1px solid #334155;
            padding-bottom:6px;
            margin-bottom:8px;
            text-align:center;
        }
        .letterhead-logo{
            width:50px;
            height:50px;
            object-fit:contain;
            object-position:center;
        }
        .letterhead-title{
            font-size:15px;
            margin:0;
            line-height:1.2;
            text-transform:uppercase;
            font-weight:700;
        }
        .letterhead-subtitle{
            margin:2px 0 0;
            font-size:10px;
            color:var(--muted);
            font-weight:600;
            text-transform:uppercase;
        }
        .doc-head{
            margin:0 0 8px;
            text-align:center;
        }
        .doc-title{
            margin:0;
            font-size:16px;
            letter-spacing:0.4px;
        }
        .doc-subtitle{
            margin:2px 0 0;
            color:var(--muted);
        }
        .meta{
            margin:3px 0;
            color:var(--head);
        }
        .team-block{
            margin-top:10px;
        }
        .team-block + .team-block{
            break-before:page;
            page-break-before:always;
        }
        .team-head{
            margin:8px 0 6px;
            padding:5px 6px;
            border:1px solid var(--line);
            background:#f8fafc;
        }
        .team-head h2{
            margin:0 0 3px;
        }
        .sheet{
            margin-top:12px;
            border:1px solid var(--line);
            padding:6px 6px 2px;
        }
        h2{
            margin:0 0 4px;
            font-size:12px;
            text-transform:uppercase;
            color:var(--head);
        }
        h3{
            margin:10px 0 4px;
            font-size:11px;
            color:var(--head);
        }
        .table-wrap{
            overflow-x:auto;
            margin-bottom:8px;
        }
        .player-table{
            width:100%;
            border-collapse:collapse;
            table-layout:auto;
        }
        .player-table th,
        .player-table td{
            border:1px solid var(--line);
            padding:3px 4px;
            text-align:center;
            vertical-align:middle;
            font-size:9px;
            line-height:1.2;
            word-break:break-word;
        }
        .player-table .num{
            width:1%;
            text-align:center;
            white-space:nowrap;
        }
        .player-table th{
            background:var(--head-bg);
            font-weight:600;
            color:var(--head);
        }
        .player-table .compact-col{
            width:1%;
            white-space:nowrap;
        }
        .player-table .event-col,
        .player-table .name-col,
        .player-table .posting-col{
            text-align:center;
            vertical-align:middle;
        }
        .player-table .event-col{
            width:46px;
            min-width:46px;
            max-width:46px;
            white-space:normal;
            overflow-wrap:anywhere;
            word-break:break-word;
        }
        .coach-table{
            width:100%;
            border-collapse:collapse;
            table-layout:fixed;
        }
        .coach-table th,
        .coach-table td{
            border:1px solid var(--line);
            padding:3px 4px;
            text-align:center;
            vertical-align:middle;
            font-size:9px;
            line-height:1.2;
            word-break:break-word;
        }
        .coach-table th{
            background:var(--head-bg);
            font-weight:600;
            color:var(--head);
        }
        .summary-table{
            width:100%;
            border-collapse:collapse;
            table-layout:auto;
        }
        .summary-table th,
        .summary-table td{
            border:1px solid var(--line);
            padding:3px 4px;
            text-align:center;
            vertical-align:middle;
            font-size:8px;
            line-height:1.2;
            word-break:break-word;
        }
        .summary-table th{
            background:var(--head-bg);
            font-weight:600;
            color:var(--head);
        }
        .summary-table .summary-num{
            width:1%;
            min-width:18px;
            word-break:normal;
        }
        .summary-table th.summary-num{
            white-space:normal;
            line-height:1.05;
        }
        .summary-table td.summary-num{
            white-space:nowrap;
        }
        .summary-table .summary-text{
            width:auto;
            min-width:54px;
            max-width:120px;
        }
        .summary-table .summary-team{
            width:22%;
            min-width:120px;
            max-width:220px;
        }
        .muted{color:var(--muted)}
        .print-toolbar{
            display:flex;
            flex-wrap:wrap;
            justify-content:space-between;
            align-items:flex-start;
            gap:10px;
            margin-bottom:10px;
        }
        .print-controls{
            display:flex;
            flex-wrap:wrap;
            gap:10px;
            align-items:center;
        }
        .print-option{
            display:flex;
            align-items:center;
            gap:6px;
            font-size:11px;
        }
        .print-option .option-title{
            font-size:10px;
            color:var(--muted);
        }
        .print-option input{
            width:14px;
            height:14px;
            accent-color:#0f172a;
        }
        .print-button{padding:8px 14px;background:#0f172a;color:#ffffff;border:0;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer}
        .print-button-secondary{
            background:#f8fafc;
            color:#0f172a;
            border:1px solid #0f172a;
        }
        .no-print{display:none}
        @media screen{
            .sheet{
                box-shadow:0 1px 2px rgba(15,23,42,0.08);
            }
        }
        @page{size:A4 ${orientation};margin:8mm}
        @media print{
            html,body{margin:0}
            body{padding:6mm}
            .print-toolbar{
                display:none !important
            }
            .doc-title{font-size:16px}
            .player-table th,
            .player-table td{
                font-size:8px !important;
            }
            .sheet{
                break-inside:auto;
                page-break-inside:auto;
            }
            .print-toolbar{display:none !important}
        }
    `;
}
