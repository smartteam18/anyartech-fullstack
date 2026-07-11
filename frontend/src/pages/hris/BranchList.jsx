import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { employeeService } from '../../services/employeeService'
import toast from 'react-hot-toast'
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline'

const BranchList = () => {
  const [showModal, setShowModal] = useState(false)
  const [editingBranch, setEditingBranch] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    parent_id: '',
    address: '',
    is_active: true,
  })
  const [search, setSearch] = useState('')
  const [filterActive, setFilterActive] = useState('')

  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['branches', { search, is_active: filterActive }],
    queryFn: () => employeeService.getBranches({ 
      search, 
      is_active: filterActive || undefined,
      per_page: 100 
    }),
  })

  const { data: allBranchesData } = useQuery({
    queryKey: ['branches-all'],
    queryFn: () => employeeService.getBranches({ per_page: 100 }),
  })

  const branches = data?.data?.data?.data || []
  const allBranches = allBranchesData?.data?.data?.data || []

  const createMutation = useMutation({
    mutationFn: employeeService.createBranch,
    onSuccess: () => {
      queryClient.invalidateQueries(['branches'])
      toast.success('Cabang berhasil dibuat')
      setShowModal(false)
      resetForm()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal membuat cabang')
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => employeeService.updateBranch(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['branches'])
      toast.success('Cabang berhasil diupdate')
      setShowModal(false)
      resetForm()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal mengupdate cabang')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: employeeService.deleteBranch,
    onSuccess: () => {
      queryClient.invalidateQueries(['branches'])
      toast.success('Cabang berhasil dihapus')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal menghapus cabang')
    },
  })

  const resetForm = () => {
    setFormData({ name: '', code: '', parent_id: '', address: '', is_active: true })
    setEditingBranch(null)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (editingBranch) {
      updateMutation.mutate({ id: editingBranch.id, data: formData })
    } else {
      createMutation.mutate(formData)
    }
  }

  const handleEdit = (branch) => {
    setEditingBranch(branch)
    setFormData({
      name: branch.name,
      code: branch.code,
      parent_id: branch.parent_id || '',
      address: branch.address || '',
      is_active: branch.is_active,
    })
    setShowModal(true)
  }

  const handleDelete = (id) => {
    if (window.confirm('Yakin ingin menghapus cabang ini?')) {
      deleteMutation.mutate(id)
    }
  }

  const buildTree = (items, parentId = null) => {
    const itemsArray = Array.isArray(items) ? items : []
    return itemsArray
      .filter(item => item.parent_id === parentId)
      .map(item => ({
        ...item,
        children: buildTree(itemsArray, item.id)
      }))
  }

  const treeData = buildTree(branches)

  const renderTree = (items, level = 0) => {
    const itemsArray = Array.isArray(items) ? items : []
    return itemsArray.map(item => (
      <div key={item.id} className="ml-4" style={{ marginLeft: level * 24 }}>
        <div className="flex items-center justify-between py-2 px-3 hover:bg-gray-50 rounded-lg">
          <div className="flex items-center">
            <span className="text-gray-500 mr-2">├──</span>
            <div>
              <span className="font-medium">{item.name}</span>
              <span className="text-sm text-gray-500 ml-2">({item.code})</span>
              <span className={`ml-2 text-xs px-2 py-1 rounded ${item.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {item.is_active ? 'Aktif' : 'Nonaktif'}
              </span>
            </div>
          </div>
          <div className="flex space-x-2">
            <button onClick={() => handleEdit(item)} className="text-blue-600 hover:text-blue-800">
              <PencilIcon className="w-4 h-4" />
            </button>
            <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:text-red-800">
              <TrashIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
        {item.children && item.children.length > 0 && renderTree(item.children, level + 1)}
      </div>
    ))
  }

  if (isLoading) {
    return <div className="flex justify-center p-8">Loading...</div>
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Daftar Cabang</h1>
        <button
          onClick={() => { resetForm(); setShowModal(true) }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
        >
          <PlusIcon className="w-5 h-5 mr-1" />
          Tambah Cabang
        </button>
      </div>

      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Cari cabang..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-2 border rounded-lg"
          />
          <select
            value={filterActive}
            onChange={(e) => setFilterActive(e.target.value)}
            className="px-3 py-2 border rounded-lg"
          >
            <option value="">Semua Status</option>
            <option value="1">Aktif</option>
            <option value="0">Nonaktif</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-4">
        {treeData.length > 0 ? (
          renderTree(treeData)
        ) : (
          <p className="text-gray-500 text-center py-8">Belum ada data cabang</p>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">
              {editingBranch ? 'Edit Cabang' : 'Tambah Cabang Baru'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Nama Cabang</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Kode Cabang</label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 border rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Cabang Induk</label>
                  <select
                    value={formData.parent_id}
                    onChange={(e) => setFormData({ ...formData, parent_id: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    <option value="">Tidak Ada</option>
                    {allBranches.filter(b => b.id !== editingBranch?.id).map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Alamat</label>
                  <textarea
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    rows="2"
                  />
                </div>
                <div className="flex items-center">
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
                  onClick={() => { setShowModal(false); resetForm() }}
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
        </div>
      )}
    </div>
  )
}

export default BranchList