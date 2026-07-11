import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { employeeService } from '../../services/employeeService'
import toast from 'react-hot-toast'
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline'

const PositionList = () => {
  const [showModal, setShowModal] = useState(false)
  const [editingPosition, setEditingPosition] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    level: 1,
    division: '',
    parent_position_id: '',
    branch_id: '',
  })
  const [filters, setFilters] = useState({
    search: '',
    division: '',
    level: '',
  })

  const queryClient = useQueryClient()

  const { data, isLoading, refetch: refetchPositions } = useQuery({
    queryKey: ['positions', filters],
    queryFn: () => employeeService.getPositions({ 
      search: filters.search,
      division: filters.division || undefined,
      level: filters.level || undefined,
      per_page: 100 
    }),
  })

  const { data: allPositionsData } = useQuery({
    queryKey: ['positions-all'],
    queryFn: () => employeeService.getPositions({ per_page: 100 }),
  })

  const { data: branchesData } = useQuery({
    queryKey: ['branches-all'],
    queryFn: () => employeeService.getBranches({ per_page: 100 }),
  })

  let positions = []
  if (data?.data?.data?.data && Array.isArray(data.data.data.data)) {
    positions = data.data.data.data
  } else if (data?.data?.data && Array.isArray(data.data.data)) {
    positions = data.data.data
  } else if (data?.data && Array.isArray(data.data)) {
    positions = data.data
  }

  let allPositions = []
  if (allPositionsData?.data?.data?.data && Array.isArray(allPositionsData.data.data.data)) {
    allPositions = allPositionsData.data.data.data
  } else if (allPositionsData?.data?.data && Array.isArray(allPositionsData.data.data)) {
    allPositions = allPositionsData.data.data
  } else if (allPositionsData?.data && Array.isArray(allPositionsData.data)) {
    allPositions = allPositionsData.data
  }

  let branches = []
  if (branchesData?.data?.data?.data && Array.isArray(branchesData.data.data.data)) {
    branches = branchesData.data.data.data
  } else if (branchesData?.data?.data && Array.isArray(branchesData.data.data)) {
    branches = branchesData.data.data
  } else if (branchesData?.data && Array.isArray(branchesData.data)) {
    branches = branchesData.data
  }

  const createMutation = useMutation({
    mutationFn: employeeService.createPosition,
    onSuccess: () => {
      queryClient.invalidateQueries(['positions'])
      toast.success('Jabatan berhasil dibuat')
      setShowModal(false)
      resetForm()
      refetchPositions()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal membuat jabatan')
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => employeeService.updatePosition(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['positions'])
      toast.success('Jabatan berhasil diupdate')
      setShowModal(false)
      resetForm()
      refetchPositions()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal mengupdate jabatan')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: employeeService.deletePosition,
    onSuccess: () => {
      queryClient.invalidateQueries(['positions'])
      toast.success('Jabatan berhasil dihapus')
      refetchPositions()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Gagal menghapus jabatan')
    },
  })

  const resetForm = () => {
    setFormData({
      name: '',
      level: 1,
      division: '',
      parent_position_id: '',
      branch_id: '',
    })
    setEditingPosition(null)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const data = {
      ...formData,
      level: parseInt(formData.level),
      parent_position_id: formData.parent_position_id || null,
      branch_id: formData.branch_id || null,
    }
    if (editingPosition) {
      updateMutation.mutate({ id: editingPosition.id, data })
    } else {
      createMutation.mutate(data)
    }
  }

  const handleEdit = (position) => {
    setEditingPosition(position)
    setFormData({
      name: position.name,
      level: position.level,
      division: position.division,
      parent_position_id: position.parent_position_id || '',
      branch_id: position.branch_id || '',
    })
    setShowModal(true)
  }

  const handleDelete = (id) => {
    if (window.confirm('Yakin ingin menghapus jabatan ini?')) {
      deleteMutation.mutate(id)
    }
  }

  const levelNames = ['Staff', 'Supervisor', 'Manager', 'Direktur']
  const divisions = [...new Set(positions.map(p => p.division).filter(Boolean))]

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
      <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg mb-4">
        <p className="text-blue-700">
          📊 Total data: <strong>{positions.length}</strong> jabatan
        </p>
      </div>

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Daftar Jabatan</h1>
        <button
          onClick={() => { resetForm(); setShowModal(true) }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
        >
          <PlusIcon className="w-5 h-5 mr-1" />
          Tambah Jabatan
        </button>
      </div>

      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Cari jabatan..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="px-3 py-2 border rounded-lg"
          />
          <select
            value={filters.division}
            onChange={(e) => setFilters({ ...filters, division: e.target.value })}
            className="px-3 py-2 border rounded-lg"
          >
            <option value="">Semua Divisi</option>
            {divisions.map(div => (
              <option key={div} value={div}>{div}</option>
            ))}
          </select>
          <select
            value={filters.level}
            onChange={(e) => setFilters({ ...filters, level: e.target.value })}
            className="px-3 py-2 border rounded-lg"
          >
            <option value="">Semua Level</option>
            <option value="1">Staff</option>
            <option value="2">Supervisor</option>
            <option value="3">Manager</option>
            <option value="4">Direktur</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nama</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Level</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Divisi</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Atasan</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cabang</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {positions.length > 0 ? (
                positions.map((item) => {
                  const parent = allPositions.find(p => p.id === item.parent_position_id)
                  return (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-medium">{item.name}</td>
                      <td className="px-4 py-3 text-sm">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          item.level === 4 ? 'bg-purple-100 text-purple-700' :
                          item.level === 3 ? 'bg-blue-100 text-blue-700' :
                          item.level === 2 ? 'bg-green-100 text-green-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {levelNames[item.level - 1]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm">{item.division}</td>
                      <td className="px-4 py-3 text-sm">{parent?.name || '-'}</td>
                      <td className="px-4 py-3 text-sm">{item.branch?.name || 'Global'}</td>
                      <td className="px-4 py-3">
                        <div className="flex space-x-2">
                          <button onClick={() => handleEdit(item)} className="text-blue-600 hover:text-blue-800">
                            <PencilIcon className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:text-red-800">
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                    Tidak ada data jabatan
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">
              {editingPosition ? 'Edit Jabatan' : 'Tambah Jabatan Baru'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Nama Jabatan</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Level</label>
                  <select
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    <option value={1}>Staff</option>
                    <option value={2}>Supervisor</option>
                    <option value={3}>Manager</option>
                    <option value={4}>Direktur</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Divisi</label>
                  <input
                    type="text"
                    value={formData.division}
                    onChange={(e) => setFormData({ ...formData, division: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Jabatan Atasan</label>
                  <select
                    value={formData.parent_position_id}
                    onChange={(e) => setFormData({ ...formData, parent_position_id: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    <option value="">Tidak Ada</option>
                    {allPositions.filter(p => p.id !== editingPosition?.id).map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Cabang (Opsional)</label>
                  <select
                    value={formData.branch_id}
                    onChange={(e) => setFormData({ ...formData, branch_id: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    <option value="">Global</option>
                    {branches.filter(b => b.is_active).map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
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

export default PositionList