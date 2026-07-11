import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { purchasingService } from '../../services/purchasingService'
import toast from 'react-hot-toast'

const ItemForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isEdit = !!id

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    category: '',
    unit: '',
    default_vendor_id: '',
    is_active: true,
  })

  const { data: itemData, isLoading: isLoadingItem } = useQuery({
    queryKey: ['item', id],
    queryFn: () => purchasingService.getItem(id),
    enabled: isEdit,
  })

  const { data: vendorsData } = useQuery({
    queryKey: ['vendors-select'],
    queryFn: () => purchasingService.getVendors({ per_page: 100 }),
  })

  const item = itemData?.data?.data

  let vendors = []
  if (vendorsData?.data?.data?.data && Array.isArray(vendorsData.data.data.data)) {
    vendors = vendorsData.data.data.data
  } else if (vendorsData?.data?.data && Array.isArray(vendorsData.data.data)) {
    vendors = vendorsData.data.data
  }

  useEffect(() => {
    if (isEdit && item) {
      setFormData({
        code: item.code || '',
        name: item.name || '',
        description: item.description || '',
        category: item.category || '',
        unit: item.unit || '',
        default_vendor_id: item.default_vendor_id || '',
        is_active: item.is_active,
      })
    }
  }, [isEdit, item])

  const createMutation = useMutation({
    mutationFn: purchasingService.createItem,
    onSuccess: () => {
      queryClient.invalidateQueries(['items'])
      toast.success('Item berhasil dibuat')
      navigate('/purchasing/items')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal membuat item')
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => purchasingService.updateItem(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['items'])
      toast.success('Item berhasil diupdate')
      navigate('/purchasing/items')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal mengupdate item')
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    const data = {
      ...formData,
      default_vendor_id: formData.default_vendor_id || null,
    }
    if (isEdit) {
      updateMutation.mutate({ id, data })
    } else {
      createMutation.mutate(data)
    }
  }

  if (isEdit && isLoadingItem) {
    return <div className="flex justify-center p-8">Loading...</div>
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">
        {isEdit ? 'Edit Item' : 'Tambah Item Baru'}
      </h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Kode Item</label>
            <input
              type="text"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              className="w-full px-3 py-2 border rounded-lg"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Nama Item</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
              required
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1">Deskripsi</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
              rows="2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Kategori</label>
            <input
              type="text"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Satuan</label>
            <input
              type="text"
              value={formData.unit}
              onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Default Vendor</label>
            <select
              value={formData.default_vendor_id}
              onChange={(e) => setFormData({ ...formData, default_vendor_id: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
            >
              <option value="">Pilih Vendor</option>
              {vendors.filter(v => v.is_active).map(v => (
                <option key={v.id} value={v.id}>{v.name}</option>
              ))}
            </select>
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
            onClick={() => navigate('/purchasing/items')}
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

export default ItemForm