import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { purchasingService } from '../../services/purchasingService'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { PlusIcon, PencilIcon, TrashIcon, EyeIcon } from '@heroicons/react/24/outline'

const VendorList = () => {
  const [filters, setFilters] = useState({
    search: '',
    is_active: '',
    page: 1,
    per_page: 10,
  })

  const queryClient = useQueryClient()

  const { data, isLoading, refetch: refetchVendors } = useQuery({
    queryKey: ['vendors', filters],
    queryFn: () => purchasingService.getVendors(filters),
  })

  const deleteMutation = useMutation({
    mutationFn: purchasingService.deleteVendor,
    onSuccess: () => {
      queryClient.invalidateQueries(['vendors'])
      toast.success('Vendor berhasil dihapus')
      refetchVendors()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal menghapus vendor')
    },
  })

  let vendors = []
  let pagination = {}

  if (data?.data?.data?.data && Array.isArray(data.data.data.data)) {
    vendors = data.data.data.data
    pagination = data.data.data
  } else if (data?.data?.data && Array.isArray(data.data.data)) {
    vendors = data.data.data
    pagination = data.data
  } else if (data?.data && Array.isArray(data.data)) {
    vendors = data.data
  }

  const handleDelete = (id) => {
    if (window.confirm('Yakin ingin menghapus vendor ini?')) {
      deleteMutation.mutate(id)
    }
  }

  const handlePageChange = (newPage) => {
    setFilters({ ...filters, page: newPage })
    refetchVendors()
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
        <h1 className="text-2xl font-bold">Daftar Vendor</h1>
        <Link
          to="/purchasing/vendors/create"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
        >
          <PlusIcon className="w-5 h-5 mr-1" />
          Tambah Vendor
        </Link>
      </div>

      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="Cari vendor..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
            className="px-3 py-2 border rounded-lg text-sm"
          />
          <select
            value={filters.is_active}
            onChange={(e) => setFilters({ ...filters, is_active: e.target.value, page: 1 })}
            className="px-3 py-2 border rounded-lg text-sm"
          >
            <option value="">Semua Status</option>
            <option value="1">Aktif</option>
            <option value="0">Nonaktif</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Kode</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact Person</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {vendors.length > 0 ? (
                vendors.map((vendor) => (
                  <tr key={vendor.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">{vendor.code}</td>
                    <td className="px-4 py-3 text-sm font-medium">{vendor.name}</td>
                    <td className="px-4 py-3 text-sm">{vendor.contact_person}</td>
                    <td className="px-4 py-3 text-sm">{vendor.phone}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs rounded-full ${vendor.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {vendor.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex space-x-2">
                        <Link to={`/purchasing/vendors/${vendor.id}`} className="text-blue-600 hover:text-blue-800">
                          <EyeIcon className="w-4 h-4" />
                        </Link>
                        <Link to={`/purchasing/vendors/${vendor.id}/edit`} className="text-green-600 hover:text-green-800">
                          <PencilIcon className="w-4 h-4" />
                        </Link>
                        <button onClick={() => handleDelete(vendor.id)} className="text-red-600 hover:text-red-800">
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                    Tidak ada data vendor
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

export default VendorList