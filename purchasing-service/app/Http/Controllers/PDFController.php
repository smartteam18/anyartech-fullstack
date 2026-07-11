<?php

namespace App\Http\Controllers;

use App\Models\PurchaseOrder;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class PDFController extends Controller
{
    public function generatePO($id, Request $request)
    {
        try {
            $purchaseOrder = PurchaseOrder::with(['vendor', 'items'])->find($id);

            if (!$purchaseOrder) {
                return response()->json([
                    'success' => false,
                    'message' => 'Purchase Order tidak ditemukan'
                ], 404);
            }

            $data = [
                'po' => $purchaseOrder,
                'items' => $purchaseOrder->items,
                'vendor' => $purchaseOrder->vendor,
                'date' => now()->format('d F Y H:i:s'),
            ];

            $pdf = Pdf::loadView('pdf.purchase-order', $data);
            $pdf->setPaper('A4', 'portrait');

            $safePoNumber = str_replace(['/', '\\'], '-', $purchaseOrder->po_number);
            $filename = 'PO-' . $safePoNumber . '.pdf';

            return $pdf->download($filename);
        } catch (\Exception $e) {
            Log::error('PDF generate error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Gagal generate PDF: ' . $e->getMessage()
            ], 500);
        }
    }
}
