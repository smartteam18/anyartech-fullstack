import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { purchasingService } from '../../services/purchasingService'
import { useAuth } from '../../contexts/AuthContext'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { PlusIcon, EyeIcon } from '@heroicons/react/24/outline'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

const PurchaseOrderList = () => {
  const { user } = useAuth()
  const [filters, setFilters] = useState({
    status: '',
    branch_id: '',
    vendor_id: '',
    date_from: '',
    date_to: '',
    page: 1,
    per_page: 10,
  })

  const queryClient = useQueryClient()

  const { data, isLoading, refetch: refetchPO } = useQuery({
    queryKey: ['purchase-orders', filters],
    queryFn: () => purchasingService.getPurchaseOrders(filters),
  })

  const cancelMutation = useMutation({
    mutationFn: purchasingService.cancelPO,
    onSuccess: () => {
      queryClient.invalidateQueries(['purchase-orders'])
      toast.success('PO berhasil dibatalkan')
      refetchPO()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal membatalkan PO')
    },
  })

  let pos = []
  let pagination = {}

  if (data?.data?.data?.data && Array.isArray(data.data.data.data)) {
    pos = data.data.data.data
    pagination = data.data.data
  } else if (data?.data?.data && Array.isArray(data.data.data)) {
    pos = data.data.data
    pagination = data.data
  } else if (data?.data && Array.isArray(data.data)) {
    pos = data.data
  }

  const handleCancel = (id) => {
    if (window.confirm('Yakin ingin membatalkan PO ini?')) {
      cancelMutation.mutate(id)
    }
  }

  const handlePageChange = (newPage) => {
    setFilters({ ...filters, page: newPage })
    refetchPO()
  }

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

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Daftar Purchase Order</h1>
        <Link
          to="/purchasing/purchase-orders/create"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
        >
          <PlusIcon className="w-5 h-5 mr-1" />
          Buat PO Baru
        </Link>
      </div>

      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
            className="px-3 py-2 border rounded-lg text-sm"
          >
            <option value="">Semua Status</option>
            {Object.entries(statusLabels).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
          <input
            type="date"
            value={filters.date_from}
            onChange={(e) => setFilters({ ...filters, date_from: e.target.value, page: 1 })}
            className="px-3 py-2 border rounded-lg text-sm"
            placeholder="Dari Tanggal"
          />
          <input
            type="date"
            value={filters.date_to}
            onChange={(e) => setFilters({ ...filters, date_to: e.target.value, page: 1 })}
            className="px-3 py-2 border rounded-lg text-sm"
            placeholder="Sampai Tanggal"
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">PO Number</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cabang</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vendor</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tanggal</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {pos.length > 0 ? (
                pos.map((po) => (
                  <tr key={po.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium">{po.po_number}</td>
                    <td className="px-4 py-3 text-sm">{po.branch_name}</td>
                    <td className="px-4 py-3 text-sm">{po.vendor?.name || '-'}</td>
                    <td className="px-4 py-3 text-sm">
                      {format(new Date(po.tanggal_po), 'dd MMM yyyy', { locale: id })}
                    </td>
                    <td className="px-4 py-3 text-sm">Rp {po.total_amount?.toLocaleString() || 0}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs rounded-full ${statusColors[po.status] || 'bg-gray-100'}`}>
                        {statusLabels[po.status] || po.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex space-x-2">
                        <Link to={`/purchasing/purchase-orders/${po.id}`} className="text-blue-600 hover:text-blue-800">
                          <EyeIcon className="w-4 h-4" />
                        </Link>
                        {(po.status === 'draft' || po.status === 'submitted') && (
                          <button onClick={() => handleCancel(po.id)} className="text-red-600 hover:text-red-800">
                            <span className="text-xs">Cancel</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="px-4 py-8 text-center text-gray-500">
                    Tidak ada data purchase order
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {pagination && pagination.last_page > 1 && (
          <div className="px-4 py-3 border-t flex justify-between items-center">
            <span className="text-sm text-gray-500">
              Menampilkan {pagination.from || 0} - {pagination.to || 0} dari {pagination.total || 0}
            </span>
            <div className="flex space-x-1">
              <button
                onClick={() => handlePageChange(pagination.current_page - 1)}
                disabled={pagination.current_page === 1}
                className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50"
              >
                Previous
              </button>
              {Array.from({ length: Math.min(5, pagination.last_page) }, (_, i) => {
                let page = pagination.current_page
                if (pagination.last_page <= 5) {
                  page = i + 1
                } else if (pagination.current_page <= 3) {
                  page = i + 1
                } else if (pagination.current_page >= pagination.last_page - 2) {
                  page = pagination.last_page - 4 + i
                } else {
                  page = pagination.current_page - 2 + i
                }
                return (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`px-3 py-1 border rounded hover:bg-gray-50 ${
                      pagination.current_page === page ? 'bg-blue-600 text-white hover:bg-blue-700' : ''
                    }`}
                  >
                    {page}
                  </button>
                )
              })}
              <button
                onClick={() => handlePageChange(pagination.current_page + 1)}
                disabled={pagination.current_page === pagination.last_page}
                className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default PurchaseOrderList