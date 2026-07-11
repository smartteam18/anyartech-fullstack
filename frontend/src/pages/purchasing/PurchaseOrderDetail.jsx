// frontend/src/pages/purchasing/PurchaseOrderDetail.jsx

import React, { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { purchasingService } from '../../services/purchasingService'
import { useAuth } from '../../contexts/AuthContext'
import toast from 'react-hot-toast'
import { format, isValid, parseISO } from 'date-fns'
import { id } from 'date-fns/locale'
import { ArrowLeftIcon, DocumentArrowDownIcon } from '@heroicons/react/24/outline'

const PurchaseOrderDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')
  const [downloading, setDownloading] = useState(false)

  const { data: poData, isLoading, refetch } = useQuery({
    queryKey: ['purchase-order', id],
    queryFn: () => purchasingService.getPurchaseOrder(id),
  })

  const po = poData?.data?.data

  const downloadPDF = () => {
    setDownloading(true)
    try {
      const token = localStorage.getItem('access_token')
      if (!token) {
        toast.error('Token tidak ditemukan, silakan login ulang')
        setDownloading(false)
        return
      }
      const pdfUrl = `http://localhost:8003/api/purchase-orders/${id}/pdf?token=${token}`
      window.open(pdfUrl, '_blank')
      toast.success('PDF sedang diunduh...')
      setTimeout(() => {
        setDownloading(false)
      }, 3000)
    } catch (error) {
      toast.error('Gagal download PDF: ' + (error.message || 'Terjadi kesalahan'))
      setDownloading(false)
    }
  }

  const submitMutation = useMutation({
    mutationFn: () => purchasingService.submitPO(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['purchase-order', id])
      toast.success('PO berhasil disubmit')
      refetch()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal submit PO')
    },
  })

  const approveMutation = useMutation({
    mutationFn: () => purchasingService.approvePO(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['purchase-order', id])
      toast.success('PO berhasil diapprove')
      refetch()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal approve PO')
    },
  })

  const rejectMutation = useMutation({
    mutationFn: () => purchasingService.rejectPO(id, { rejection_reason: rejectionReason }),
    onSuccess: () => {
      queryClient.invalidateQueries(['purchase-order', id])
      toast.success('PO berhasil direject')
      setShowRejectModal(false)
      setRejectionReason('')
      refetch()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal reject PO')
    },
  })

  const receiveMutation = useMutation({
    mutationFn: () => purchasingService.receivePO(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['purchase-order', id])
      toast.success('PO berhasil direceive')
      refetch()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal receive PO')
    },
  })

  const cancelMutation = useMutation({
    mutationFn: () => purchasingService.cancelPO(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['purchase-order', id])
      toast.success('PO berhasil dibatalkan')
      refetch()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal cancel PO')
    },
  })

  const statusColors = {
    draft: 'badge-draft',
    submitted: 'badge-submitted',
    approved: 'badge-approved',
    rejected: 'badge-rejected',
    received: 'badge-received',
    cancelled: 'badge-cancelled',
  }

  const statusLabels = {
    draft: 'Draft',
    submitted: 'Submitted',
    approved: 'Approved',
    rejected: 'Rejected',
    received: 'Received',
    cancelled: 'Cancelled',
  }

  const canSubmit = po?.status === 'draft'
  const canApprove = po?.status === 'submitted' && (user?.role === 'admin_purchasing' || user?.role === 'superadmin')
  const canReject = po?.status === 'submitted' && (user?.role === 'admin_purchasing' || user?.role === 'superadmin')
  const canReceive = po?.status === 'approved' && (user?.role === 'admin_cabang' || user?.role === 'staff_purchasing')
  const canCancel = (po?.status === 'draft' || po?.status === 'submitted') && user?.branch_id === po?.branch_id

  const formatDate = (dateString) => {
    if (!dateString) return '-'
    try {
      const date = parseISO(dateString)
      if (!isValid(date)) return '-'
      return format(date, 'dd MMM yyyy', { locale: id })
    } catch (error) {
      return '-'
    }
  }

  const formatDateTime = (dateString) => {
    if (!dateString) return '-'
    try {
      const date = parseISO(dateString)
      if (!isValid(date)) return '-'
      return format(date, 'dd MMM yyyy HH:mm', { locale: id })
    } catch (error) {
      return '-'
    }
  }

  if (isLoading) {
    return <div className="flex justify-center p-8">Loading...</div>
  }

  if (!po) {
    return <div className="p-8 text-center text-gray-500">Purchase Order tidak ditemukan</div>
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={() => navigate('/purchasing/purchase-orders')}
          className="flex items-center text-gray-600 hover:text-gray-800"
        >
          <ArrowLeftIcon className="w-4 h-4 mr-1" />
          Kembali
        </button>
        <div className="flex space-x-2">
          <button
            onClick={downloadPDF}
            disabled={downloading}
            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 flex items-center disabled:opacity-50"
          >
            <DocumentArrowDownIcon className="w-5 h-5 mr-1" />
            {downloading ? 'Loading...' : 'Download PDF'}
          </button>
          {canSubmit && (
            <button
              onClick={() => submitMutation.mutate()}
              disabled={submitMutation.isPending}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {submitMutation.isPending ? 'Submitting...' : 'Submit PO'}
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold">{po.po_number}</h1>
            <p className="text-sm text-gray-500">
              Dibuat: {formatDateTime(po.created_at)}
            </p>
          </div>
          <span className={`px-3 py-1 rounded-full ${statusColors[po.status] || 'bg-gray-100'}`}>
            {statusLabels[po.status] || po.status}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div>
            <p className="text-sm text-gray-500">Cabang</p>
            <p className="font-medium">{po.branch_name}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Vendor</p>
            <p className="font-medium">{po.vendor?.name || '-'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Tanggal Dibutuhkan</p>
            <p className="font-medium">{formatDate(po.tanggal_dibutuhkan)}</p>
          </div>
          {po.tanggal_pengiriman && (
            <div>
              <p className="text-sm text-gray-500">Tanggal Pengiriman</p>
              <p className="font-medium">{formatDate(po.tanggal_pengiriman)}</p>
            </div>
          )}
          {po.rejection_reason && (
            <div className="md:col-span-3">
              <p className="text-sm text-gray-500">Alasan Ditolak</p>
              <p className="font-medium text-red-600">{po.rejection_reason}</p>
            </div>
          )}
          {po.catatan && (
            <div className="md:col-span-3">
              <p className="text-sm text-gray-500">Catatan</p>
              <p className="font-medium">{po.catatan}</p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">Item PO</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Item</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Qty</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Unit</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Harga Satuan</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {po.items?.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-2 text-sm">{item.item_name}</td>
                  <td className="px-4 py-2 text-sm">{item.quantity}</td>
                  <td className="px-4 py-2 text-sm">{item.unit}</td>
                  <td className="px-4 py-2 text-sm">Rp {item.unit_price?.toLocaleString() || 0}</td>
                  <td className="px-4 py-2 text-sm font-medium">Rp {item.subtotal?.toLocaleString() || 0}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-gray-50 font-bold">
              <tr>
                <td colSpan="4" className="px-4 py-3 text-right">Total</td>
                <td className="px-4 py-3">Rp {po.total_amount?.toLocaleString() || 0}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {canApprove && (
          <button
            onClick={() => approveMutation.mutate()}
            disabled={approveMutation.isPending}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
          >
            {approveMutation.isPending ? 'Processing...' : 'Approve'}
          </button>
        )}
        {canReject && (
          <button
            onClick={() => setShowRejectModal(true)}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
          >
            Reject
          </button>
        )}
        {canReceive && (
          <button
            onClick={() => receiveMutation.mutate()}
            disabled={receiveMutation.isPending}
            className="bg-teal-600 text-white px-4 py-2 rounded-lg hover:bg-teal-700 disabled:opacity-50"
          >
            {receiveMutation.isPending ? 'Processing...' : 'Receive'}
          </button>
        )}
        {canCancel && (
          <button
            onClick={() => cancelMutation.mutate()}
            disabled={cancelMutation.isPending}
            className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 disabled:opacity-50"
          >
            {cancelMutation.isPending ? 'Processing...' : 'Cancel PO'}
          </button>
        )}
      </div>

      {showRejectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Alasan Penolakan</h2>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg"
              rows="4"
              placeholder="Masukkan alasan penolakan..."
              required
            />
            <div className="flex justify-end space-x-2 mt-4">
              <button
                onClick={() => { setShowRejectModal(false); setRejectionReason('') }}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                onClick={() => rejectMutation.mutate()}
                disabled={!rejectionReason || rejectMutation.isPending}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {rejectMutation.isPending ? 'Processing...' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PurchaseOrderDetail