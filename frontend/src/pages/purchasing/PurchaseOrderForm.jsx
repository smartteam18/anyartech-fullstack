// frontend/src/pages/purchasing/PurchaseOrderForm.jsx

import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { purchasingService } from '../../services/purchasingService'
import { employeeService } from '../../services/employeeService'
import { useAuth } from '../../contexts/AuthContext'
import toast from 'react-hot-toast'
import { PlusIcon, TrashIcon } from '@heroicons/react/24/outline'

const PurchaseOrderForm = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [formData, setFormData] = useState({
    branch_id: '',
    vendor_id: '',
    tanggal_dibutuhkan: '',
    catatan: '',
  })
  const [items, setItems] = useState([])
  const [totalAmount, setTotalAmount] = useState(0)

  // Get branches from Employee Service melalui Purchasing Service
  const { data: branchesData, isLoading: branchesLoading } = useQuery({
    queryKey: ['branches-po'],
    queryFn: () => purchasingService.getBranches(),
  })

  // Get vendors
  const { data: vendorsData, isLoading: vendorsLoading } = useQuery({
    queryKey: ['vendors-po'],
    queryFn: () => purchasingService.getVendors({ is_active: 1, per_page: 100 }),
  })

  // Get items
  const { data: itemsData, isLoading: itemsLoading } = useQuery({
    queryKey: ['items-po'],
    queryFn: () => purchasingService.getItems({ is_active: 1, per_page: 100 }),
  })

  // ============================================================
  // AMBIL DATA BRANCHES - CEK STRUKTUR
  // ============================================================
  console.log('📊 branchesData:', branchesData)
  console.log('📊 branchesData?.data:', branchesData?.data)
  console.log('📊 branchesData?.data?.data:', branchesData?.data?.data)

  let branches = []
  if (branchesData?.data?.data && Array.isArray(branchesData.data.data)) {
    branches = branchesData.data.data
    console.log('✅ Branches dari data.data:', branches.length)
  } else if (branchesData?.data && Array.isArray(branchesData.data)) {
    branches = branchesData.data
    console.log('✅ Branches dari data:', branches.length)
  } else if (Array.isArray(branchesData)) {
    branches = branchesData
    console.log('✅ Branches dari branchesData:', branches.length)
  }

  // Vendors
  let vendors = []
  if (vendorsData?.data?.data?.data && Array.isArray(vendorsData.data.data.data)) {
    vendors = vendorsData.data.data.data
  } else if (vendorsData?.data?.data && Array.isArray(vendorsData.data.data)) {
    vendors = vendorsData.data.data
  } else if (vendorsData?.data && Array.isArray(vendorsData.data)) {
    vendors = vendorsData.data
  }

  // Items
  let itemsList = []
  if (itemsData?.data?.data?.data && Array.isArray(itemsData.data.data.data)) {
    itemsList = itemsData.data.data.data
  } else if (itemsData?.data?.data && Array.isArray(itemsData.data.data)) {
    itemsList = itemsData.data.data
  } else if (itemsData?.data && Array.isArray(itemsData.data)) {
    itemsList = itemsData.data
  }

  console.log('📊 Final branches:', branches.length, branches)

  useEffect(() => {
    const total = items.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0)
    setTotalAmount(total)
  }, [items])

  const addItem = () => {
    setItems([...items, {
      id: Date.now(),
      item_id: '',
      quantity: 1,
      unit_price: 0,
      notes: '',
    }])
  }

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index))
  }

  const updateItem = (index, field, value) => {
    const newItems = [...items]
    newItems[index][field] = value
    setItems(newItems)
  }

  const createMutation = useMutation({
    mutationFn: purchasingService.createPurchaseOrder,
    onSuccess: () => {
      queryClient.invalidateQueries(['purchase-orders'])
      toast.success('Purchase Order berhasil dibuat')
      navigate('/purchasing/purchase-orders')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal membuat purchase order')
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    const data = {
      branch_id: parseInt(formData.branch_id),
      vendor_id: parseInt(formData.vendor_id),
      tanggal_dibutuhkan: formData.tanggal_dibutuhkan || null,
      catatan: formData.catatan,
      items: items.map(item => ({
        item_id: parseInt(item.item_id),
        quantity: parseFloat(item.quantity),
        unit_price: parseFloat(item.unit_price),
        notes: item.notes,
      })),
    }
    createMutation.mutate(data)
  }

  const isLoading = branchesLoading || vendorsLoading || itemsLoading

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
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Buat Purchase Order Baru</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Cabang</label>
            <select
              value={formData.branch_id}
              onChange={(e) => setFormData({ ...formData, branch_id: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
              required
            >
              <option value="">Pilih Cabang</option>
              {branches.length > 0 ? (
                branches.filter(b => b.is_active).map(b => (
                  <option key={b.id} value={b.id}>{b.name} ({b.code})</option>
                ))
              ) : (
                <option value="" disabled>Tidak ada cabang tersedia</option>
              )}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Vendor</label>
            <select
              value={formData.vendor_id}
              onChange={(e) => setFormData({ ...formData, vendor_id: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
              required
            >
              <option value="">Pilih Vendor</option>
              {vendors.map(v => (
                <option key={v.id} value={v.id}>{v.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Tanggal Dibutuhkan</label>
            <input
              type="date"
              value={formData.tanggal_dibutuhkan}
              onChange={(e) => setFormData({ ...formData, tanggal_dibutuhkan: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1">Catatan</label>
            <textarea
              value={formData.catatan}
              onChange={(e) => setFormData({ ...formData, catatan: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
              rows="2"
            />
          </div>
        </div>

        <div className="mt-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Item PO</h2>
            <button
              type="button"
              onClick={addItem}
              className="bg-green-600 text-white px-3 py-1 rounded-lg hover:bg-green-700 flex items-center text-sm"
            >
              <PlusIcon className="w-4 h-4 mr-1" />
              Tambah Item
            </button>
          </div>

          {items.length === 0 ? (
            <div className="text-center py-8 text-gray-500 border-2 border-dashed rounded-lg">
              Belum ada item. Klik "Tambah Item" untuk menambahkan.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Item</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Qty</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Harga Satuan</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Subtotal</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Notes</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {items.map((item, index) => {
                    const selectedItem = itemsList.find(i => i.id === parseInt(item.item_id))
                    const subtotal = item.quantity * item.unit_price
                    return (
                      <tr key={item.id}>
                        <td className="px-4 py-2">
                          <select
                            value={item.item_id}
                            onChange={(e) => updateItem(index, 'item_id', e.target.value)}
                            className="w-full px-2 py-1 border rounded text-sm"
                            required
                          >
                            <option value="">Pilih Item</option>
                            {itemsList.map(i => (
                              <option key={i.id} value={i.id}>{i.name} ({i.code})</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-2">
                          <input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => updateItem(index, 'quantity', parseFloat(e.target.value))}
                            className="w-20 px-2 py-1 border rounded text-sm"
                            min="0.01"
                            step="0.01"
                            required
                          />
                        </td>
                        <td className="px-4 py-2">
                          <input
                            type="number"
                            value={item.unit_price}
                            onChange={(e) => updateItem(index, 'unit_price', parseFloat(e.target.value))}
                            className="w-32 px-2 py-1 border rounded text-sm"
                            min="0"
                            step="100"
                            required
                          />
                        </td>
                        <td className="px-4 py-2 text-sm font-medium">
                          Rp {subtotal.toLocaleString()}
                        </td>
                        <td className="px-4 py-2">
                          <input
                            type="text"
                            value={item.notes || ''}
                            onChange={(e) => updateItem(index, 'notes', e.target.value)}
                            className="w-full px-2 py-1 border rounded text-sm"
                          />
                        </td>
                        <td className="px-4 py-2">
                          <button
                            type="button"
                            onClick={() => removeItem(index)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
                <tfoot className="bg-gray-50 font-bold">
                  <tr>
                    <td colSpan="3" className="px-4 py-3 text-right">Total</td>
                    <td className="px-4 py-3">Rp {totalAmount.toLocaleString()}</td>
                    <td colSpan="2"></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>

        <div className="flex justify-end space-x-2 mt-6">
          <button
            type="button"
            onClick={() => navigate('/purchasing/purchase-orders')}
            className="px-4 py-2 border rounded-lg hover:bg-gray-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={createMutation.isPending || items.length === 0}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {createMutation.isPending ? 'Menyimpan...' : 'Simpan PO'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default PurchaseOrderForm