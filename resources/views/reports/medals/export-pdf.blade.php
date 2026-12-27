<!doctype html>
<html lang="{{ app()->getLocale() }}">
<head>
    <meta charset="utf-8">
    <title>{{ $sections[0]['title'] }}</title>
    <style>
        @font-face {
            font-family: 'Noto Sans Devanagari PDF';
            font-style: normal;
            font-weight: 400;
            src: url("{{ $fontDataUri }}") format("woff2");
        }
        @font-face {
            font-family: 'Noto Sans Devanagari PDF';
            font-style: normal;
            font-weight: 700;
            src: url("{{ $fontDataUri }}") format("woff2");
        }
        @page { size: A4 {{ $orientation }}; margin: 8mm; }
        body { font-family: 'Noto Sans Devanagari PDF', DejaVu Sans, Arial, sans-serif; font-size: 9px; color: #111827; }
        .letterhead { text-align: center; border-bottom: 2px solid #111827; padding-bottom: 7px; margin-bottom: 8px; }
        .letterhead-title { font-size: 16px; font-weight: 700; }
        .letterhead-subtitle, .meta { font-size: 9px; color: #475569; }
        h1 { text-align: center; font-size: 15px; margin: 8px 0; }
        h2 { font-size: 11px; margin: 10px 0 5px; }
        table { width: 100%; border-collapse: collapse; table-layout: auto; margin-bottom: 8px; }
        th, td { border: 1px solid #cbd5e1; padding: 4px 5px; text-align: center; vertical-align: middle; word-wrap: break-word; }
        th { background: #f1f5f9; font-weight: 700; }
        .tier-row td { background: #e2e8f0; font-weight: 700; text-align: left; }
        .total-row td { font-weight: 700; }
        thead { display: table-header-group; }
        tr { break-inside: avoid; }
        .watermark { position: fixed; top: 38%; left: 34%; width: 32%; opacity: .055; z-index: -1; }
    </style>
</head>
<body>
    @if($logoDataUri)
        <img src="{{ $logoDataUri }}" class="watermark" alt="">
    @endif

    <div class="letterhead">
        <div class="letterhead-title">{{ \App\Support\Organisation::name() }}</div>
    </div>

    <h1>{{ implode(' · ', array_column($sections, 'title')) }}</h1>
    <div class="meta">{{ implode('  |  ', $infoLines) }}</div>

    @foreach($sections as ['title' => $title, 'table' => $table, 'columns' => $columns])
        @if(count($sections) > 1)<h2>{{ $title }}</h2>@endif
        <table>
            <thead>
                <tr>
                    <th>{{ __('S. No.') }}</th>
                    @foreach($columns as $column)
                        <th>{{ $column->label }}</th>
                    @endforeach
                </tr>
            </thead>
            <tbody>
                @forelse($table->rows as $index => $row)
                    @if($row['section'] !== null && $row['section'] !== ($table->rows[$index - 1]['section'] ?? null))
                        <tr class="tier-row"><td colspan="{{ count($columns) + 1 }}">{{ $row['section'] }}</td></tr>
                    @endif
                    <tr>
                        {{-- A span of 0 means that a cell above covers this row. --}}
                        @if($span = $row['spans']['sno'] ?? 1)
                            <td rowspan="{{ $span }}">{{ $row['number'] }}</td>
                        @endif
                        @foreach($columns as $column)
                            @if($span = $row['spans'][$column->key] ?? 1)
                                <td rowspan="{{ $span }}">{{ $row['cells'][$column->key] ?? '-' }}</td>
                            @endif
                        @endforeach
                    </tr>
                @empty
                    <tr><td colspan="{{ count($columns) + 1 }}">{{ __('No data') }}</td></tr>
                @endforelse
                @if($table->totals !== null)
                    <tr class="total-row">
                        <td></td>
                        @foreach($columns as $column)
                            <td>{{ $table->totals[$column->key] }}</td>
                        @endforeach
                    </tr>
                @endif
            </tbody>
        </table>
    @endforeach
</body>
</html>
