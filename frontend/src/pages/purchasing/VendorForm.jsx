import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { purchasingService } from '../../services/purchasingService'
import toast from 'react-hot-toast'

const VendorForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isEdit = !!id

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    contact_person: '',
    phone: '',
    email: '',
    address: '',
    npwp: '',
    payment_term_days: 30,
    is_active: true,
  })

  const { data: vendorData, isLoading: isLoadingVendor } = useQuery({
    queryKey: ['vendor', id],
    queryFn: () => purchasingService.getVendor(id),
    enabled: isEdit,
  })

  const vendor = vendorData?.data?.data

  useEffect(() => {
    if (isEdit && vendor) {
      setFormData({
        name: vendor.name || '',
        code: vendor.code || '',
        contact_person: vendor.contact_person || '',
        phone: vendor.phone || '',
        email: vendor.email || '',
        address: vendor.address || '',
        npwp: vendor.npwp || '',
        payment_term_days: vendor.payment_term_days || 30,
        is_active: vendor.is_active,
      })
    }
  }, [isEdit, vendor])

  const createMutation = useMutation({
    mutationFn: purchasingService.createVendor,
    onSuccess: () => {
      queryClient.invalidateQueries(['vendors'])
      toast.success('Vendor berhasil dibuat')
      navigate('/purchasing/vendors')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal membuat vendor')
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => purchasingService.updateVendor(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['vendors'])
      toast.success('Vendor berhasil diupdate')
      navigate('/purchasing/vendors')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal mengupdate vendor')
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (isEdit) {
      updateMutation.mutate({ id, data: formData })
    } else {
      createMutation.mutate(formData)
    }
  }

  if (isEdit && isLoadingVendor) {
    return <div className="flex justify-center p-8">Loading...</div>
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">
        {isEdit ? 'Edit Vendor' : 'Tambah Vendor Baru'}
      </h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nama Vendor</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Kode Vendor</label>
            <input
              type="text"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              className="w-full px-3 py-2 border rounded-lg"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Contact Person</label>
            <input
              type="text"
              value={formData.contact_person}
              onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Phone</label>
            <input
              type="text"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">NPWP</label>
            <input
              type="text"
              value={formData.npwp}
              onChange={(e) => setFormData({ ...formData, npwp: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1">Alamat</label>
            <textarea
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
              rows="3"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Payment Term (hari)</label>
            <input
              type="number"
              value={formData.payment_term_days}
              onChange={(e) => setFormData({ ...formData, payment_term_days: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border rounded-lg"
              min="0"
              required
            />
          </div>
          <div className="flex items-center mt-2">
            <input
              type="checkbox"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="mr-2"
            />
            <label className="text-sm">Aktif</label>
          </div>
        </div>

        <div className="flex justify-end space-x-2 mt-6">
          <button
            type="button"
            onClick={() => navigate('/purchasing/vendors')}
            className="px-4 py-2 border rounded-lg hover:bg-gray-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={createMutation.isPending || updateMutation.isPending}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {createMutation.isPending || updateMutation.isPending ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default VendorForm