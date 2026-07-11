<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Purchase Order - {{ $po->po_number }}</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            font-size: 12px;
            margin: 20px;
        }
        .header {
            text-align: center;
            border-bottom: 2px solid #000;
            padding-bottom: 10px;
            margin-bottom: 20px;
        }
        .header h1 {
            margin: 0;
            font-size: 20px;
        }
        .header p {
            margin: 5px 0;
            font-size: 14px;
        }
        .info {
            margin-bottom: 20px;
        }
        .info table {
            width: 100%;
        }
        .info td {
            padding: 5px;
        }
        .info .label {
            font-weight: bold;
            width: 120px;
        }
        .items table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }
        .items th {
            background-color: #f0f0f0;
            border: 1px solid #000;
            padding: 8px;
            text-align: left;
            font-weight: bold;
        }
        .items td {
            border: 1px solid #000;
            padding: 8px;
        }
        .items .total {
            font-weight: bold;
            text-align: right;
            background-color: #f9f9f9;
        }
        .footer {
            margin-top: 30px;
            text-align: center;
            border-top: 1px solid #ccc;
            padding-top: 10px;
            font-size: 10px;
            color: #666;
        }
        .status {
            display: inline-block;
            padding: 3px 10px;
            border-radius: 3px;
            font-weight: bold;
        }
        .status-draft { background: #9ca3af; color: white; }
        .status-submitted { background: #3b82f6; color: white; }
        .status-approved { background: #22c55e; color: white; }
        .status-rejected { background: #ef4444; color: white; }
        .status-received { background: #14b8a6; color: white; }
        .status-cancelled { background: #6b7280; color: white; }
    </style>
</head>
<body>
    <div class="header">
        <h1>PURCHASE ORDER</h1>
        <p><strong>PT Anyar Retail Indonesia</strong></p>
        <p>Jalan Raya Cipasir No. 22, Jelegong, Rancaekek, Kabupaten Bandung, Jawa Barat</p>
    </div>

    <div class="info">
        <table>
            <tr>
                <td class="label">Nomor PO</td>
                <td><strong>{{ $po->po_number }}</strong></td>
                <td class="label">Tanggal</td>
                <td>{{ \Carbon\Carbon::parse($po->tanggal_po)->format('d F Y') }}</td>
            </tr>
            <tr>
                <td class="label">Cabang</td>
                <td>{{ $po->branch_name }}</td>
                <td class="label">Status</td>
                <td>
                    <span class="status status-{{ $po->status }}">
                        {{ ucfirst($po->status) }}
                    </span>
                </td>
            </tr>
            <tr>
                <td class="label">Vendor</td>
                <td colspan="3">{{ $vendor->name ?? '-' }}</td>
            </tr>
            <tr>
                <td class="label">Contact Person</td>
                <td colspan="3">{{ $vendor->contact_person ?? '-' }}</td>
            </tr>
            <tr>
                <td class="label">Tanggal Dibutuhkan</td>
                <td colspan="3">
                    {{ $po->tanggal_dibutuhkan ? \Carbon\Carbon::parse($po->tanggal_dibutuhkan)->format('d F Y') : '-' }}
                </td>
            </tr>
            @if($po->catatan)
            <tr>
                <td class="label">Catatan</td>
                <td colspan="3">{{ $po->catatan }}</td>
            </tr>
            @endif
            @if($po->rejection_reason)
            <tr>
                <td class="label">Alasan Ditolak</td>
                <td colspan="3" style="color: red;">{{ $po->rejection_reason }}</td>
            </tr>
            @endif
        </table>
    </div>

    <div class="items">
        <table>
            <thead>
                <tr>
                    <th style="width: 5%;">No</th>
                    <th style="width: 35%;">Nama Item</th>
                    <th style="width: 15%;">Qty</th>
                    <th style="width: 15%;">Satuan</th>
                    <th style="width: 15%;">Harga Satuan</th>
                    <th style="width: 15%;">Subtotal</th>
                </tr>
            </thead>
            <tbody>
                @foreach($items as $index => $item)
                <tr>
                    <td style="text-align: center;">{{ $index + 1 }}</td>
                    <td>{{ $item->item_name }}</td>
                    <td style="text-align: center;">{{ $item->quantity }}</td>
                    <td style="text-align: center;">{{ $item->unit }}</td>
                    <td style="text-align: right;">Rp {{ number_format($item->unit_price, 0, ',', '.') }}</td>
                    <td style="text-align: right;">Rp {{ number_format($item->subtotal, 0, ',', '.') }}</td>
                </tr>
                @endforeach
            </tbody>
            <tfoot>
                <tr>
                    <td colspan="5" class="total" style="font-size: 14px;">TOTAL</td>
                    <td class="total" style="font-size: 14px;">
                        Rp {{ number_format($po->total_amount, 0, ',', '.') }}
                    </td>
                </tr>
            </tfoot>
        </table>
    </div>

    <div style="margin-top: 30px;">
        <table style="width: 100%;">
            <tr>
                <td style="width: 33%; text-align: center;">
                    <p>Mengetahui,</p>
                    <p style="margin-top: 30px;">_____________________</p>
                    <p><strong>Pemohon</strong></p>
                </td>
                <td style="width: 33%; text-align: center;">
                    <p>Menyetujui,</p>
                    <p style="margin-top: 30px;">_____________________</p>
                    <p><strong>Atasan Langsung</strong></p>
                </td>
                <td style="width: 33%; text-align: center;">
                    <p>Mengetahui,</p>
                    <p style="margin-top: 30px;">_____________________</p>
                    <p><strong>Manager</strong></p>
                </td>
            </tr>
        </table>
    </div>

    <div class="footer">
        <p>Dokumen ini dibuat secara otomatis oleh sistem</p>
        <p>Dicetak pada: {{ $date }}</p>
    </div>
</body>
</html>
