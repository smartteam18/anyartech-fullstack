import React from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { purchasingService } from '../../services/purchasingService'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'
import { ArrowLeftIcon, PencilIcon } from '@heroicons/react/24/outline'

const VendorDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data: vendorData, isLoading } = useQuery({
    queryKey: ['vendor', id],
    queryFn: () => purchasingService.getVendor(id),
  })

  const { data: historyData } = useQuery({
    queryKey: ['vendor-history', id],
    queryFn: () => purchasingService.getVendorHistory(id),
  })

  const vendor = vendorData?.data?.data
  const purchaseOrders = historyData?.data?.data?.purchase_orders || []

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
    return <div className="flex justify-center p-8">Loading...</div>
  }

  if (!vendor) {
    return <div className="p-8 text-center text-gray-500">Vendor tidak ditemukan</div>
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={() => navigate('/purchasing/vendors')}
          className="flex items-center text-gray-600 hover:text-gray-800"
        >
          <ArrowLeftIcon className="w-4 h-4 mr-1" />
          Kembali
        </button>
        <Link
          to={`/purchasing/vendors/${id}/edit`}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
        >
          <PencilIcon className="w-4 h-4 mr-1" />
          Edit
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h1 className="text-2xl font-bold mb-4">{vendor.name}</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Kode</p>
            <p className="font-medium">{vendor.code}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Status</p>
            <span className={`px-2 py-1 text-xs rounded-full ${vendor.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {vendor.is_active ? 'Aktif' : 'Nonaktif'}
            </span>
          </div>
          <div>
            <p className="text-sm text-gray-500">Contact Person</p>
            <p className="font-medium">{vendor.contact_person}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Phone</p>
            <p className="font-medium">{vendor.phone}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Email</p>
            <p className="font-medium">{vendor.email || '-'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">NPWP</p>
            <p className="font-medium">{vendor.npwp || '-'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Payment Term</p>
            <p className="font-medium">{vendor.payment_term_days} hari</p>
          </div>
          <div className="md:col-span-2">
            <p className="text-sm text-gray-500">Alamat</p>
            <p className="font-medium">{vendor.address}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Riwayat Purchase Order</h2>
        {purchaseOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">PO Number</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Cabang</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Tanggal</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {purchaseOrders.map((po) => (
                  <tr key={po.id} className="hover:bg-gray-50">
                    <td className="px-4 py-2 text-sm font-medium">{po.po_number}</td>
                    <td className="px-4 py-2 text-sm">{po.branch_name}</td>
                    <td className="px-4 py-2 text-sm">
                      {format(new Date(po.tanggal_po), 'dd MMM yyyy', { locale: id })}
                    </td>
                    <td className="px-4 py-2 text-sm">Rp {po.total_amount?.toLocaleString() || 0}</td>
                    <td className="px-4 py-2">
                      <span className={`px-2 py-1 text-xs rounded-full ${statusColors[po.status] || 'bg-gray-100'}`}>
                        {statusLabels[po.status] || po.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">Belum ada purchase order untuk vendor ini</p>
        )}
      </div>
    </div>
  )
}

export default VendorDetail