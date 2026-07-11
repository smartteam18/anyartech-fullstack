import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { employeeService } from '../../services/employeeService'   // <-- PERBAIKI: 2 titik, bukan 3
import { authService } from '../../services/authService'           // <-- PERBAIKI: 2 titik, bukan 3
import toast from 'react-hot-toast'

const EmployeeForm = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const isEdit = !!id

  const [formData, setFormData] = useState({
    user_id: '',
    nama_lengkap: '',
    alamat: '',
    branch_id: '',
    position_id: '',
    tanggal_gabung: '',
    tanggal_mulai_kontrak: '',
    tanggal_akhir_kontrak: '',
    status: 'aktif',
  })

  // Get employee data for edit
  const { data: employeeData, isLoading: isLoadingEmployee } = useQuery({
    queryKey: ['employee', id],
    queryFn: () => employeeService.getEmployee(id),
    enabled: isEdit,
  })

  // Get branches for dropdown
  const { data: branchesData, isLoading: isLoadingBranches } = useQuery({
    queryKey: ['branches-form'],
    queryFn: () => employeeService.getBranches({ per_page: 100 }),
  })

  // Get positions for dropdown
  const { data: positionsData, isLoading: isLoadingPositions } = useQuery({
    queryKey: ['positions-form'],
    queryFn: () => employeeService.getPositions({ per_page: 100 }),
  })

  // Get ALL USERS for dropdown
  const { data: usersData, isLoading: isLoadingUsers } = useQuery({
    queryKey: ['users-form'],
    queryFn: () => authService.getUsers({ per_page: 100 }),
  })

  // Extract data from responses
  const branches = branchesData?.data?.data?.data || branchesData?.data?.data || branchesData?.data || []
  const positions = positionsData?.data?.data?.data || positionsData?.data?.data || positionsData?.data || []
  const users = usersData?.data?.data?.data || usersData?.data?.data || usersData?.data || []

  const employee = employeeData?.data?.data

  // Populate form when editing
  useEffect(() => {
    if (isEdit && employee) {
      setFormData({
        user_id: employee.user_id || '',
        nama_lengkap: employee.nama_lengkap || '',
        alamat: employee.alamat || '',
        branch_id: employee.branch_id || '',
        position_id: employee.position_id || '',
        tanggal_gabung: employee.tanggal_gabung || '',
        tanggal_mulai_kontrak: employee.tanggal_mulai_kontrak || '',
        tanggal_akhir_kontrak: employee.tanggal_akhir_kontrak || '',
        status: employee.status || 'aktif',
      })
    }
  }, [isEdit, employee])

  // Create mutation
  const createMutation = useMutation({
    mutationFn: employeeService.createEmployee,
    onSuccess: () => {
      queryClient.invalidateQueries(['employees'])
      toast.success('Karyawan berhasil dibuat')
      navigate('/hris/employees')
    },
    onError: (error) => {
      const message = error.response?.data?.message || error.response?.data?.errors || 'Gagal membuat karyawan'
      toast.error(typeof message === 'object' ? JSON.stringify(message) : message)
    },
  })

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => employeeService.updateEmployee(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['employees'])
      toast.success('Karyawan berhasil diupdate')
      navigate('/hris/employees')
    },
    onError: (error) => {
      const message = error.response?.data?.message || error.response?.data?.errors || 'Gagal mengupdate karyawan'
      toast.error(typeof message === 'object' ? JSON.stringify(message) : message)
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    const data = {
      ...formData,
      user_id: parseInt(formData.user_id) || null,
      branch_id: parseInt(formData.branch_id) || null,
      position_id: parseInt(formData.position_id) || null,
    }
    if (isEdit) {
      updateMutation.mutate({ id, data })
    } else {
      createMutation.mutate(data)
    }
  }

  const isLoading = isLoadingEmployee || isLoadingBranches || isLoadingPositions || isLoadingUsers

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
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">
        {isEdit ? 'Edit Karyawan' : 'Tambah Karyawan Baru'}
      </h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* User Select */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">User</label>
            <select
              value={formData.user_id}
              onChange={(e) => setFormData({ ...formData, user_id: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            >
              <option value="">Pilih User</option>
              {users.length > 0 ? (
                users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.email}) - {u.role}
                  </option>
                ))
              ) : (
                <option value="" disabled>Tidak ada user tersedia</option>
              )}
            </select>
            {users.length === 0 && (
              <p className="text-xs text-red-500 mt-1">
                * Tidak ada user. Buat user terlebih dahulu di menu Users (Super Admin only).
              </p>
            )}
          </div>

          {/* Nama Lengkap */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">Nama Lengkap</label>
            <input
              type="text"
              value={formData.nama_lengkap}
              onChange={(e) => setFormData({ ...formData, nama_lengkap: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>

          {/* Alamat */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1 text-gray-700">Alamat</label>
            <textarea
              value={formData.alamat}
              onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              rows="2"
            />
          </div>

          {/* Cabang */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">Cabang</label>
            <select
              value={formData.branch_id}
              onChange={(e) => setFormData({ ...formData, branch_id: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            >
              <option value="">Pilih Cabang</option>
              {branches.filter(b => b.is_active).map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>

          {/* Jabatan */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">Jabatan</label>
            <select
              value={formData.position_id}
              onChange={(e) => setFormData({ ...formData, position_id: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            >
              <option value="">Pilih Jabatan</option>
              {positions.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          {/* Tanggal Gabung */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">Tanggal Gabung</label>
            <input
              type="date"
              value={formData.tanggal_gabung}
              onChange={(e) => setFormData({ ...formData, tanggal_gabung: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>

          {/* Tanggal Mulai Kontrak */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">Tanggal Mulai Kontrak</label>
            <input
              type="date"
              value={formData.tanggal_mulai_kontrak}
              onChange={(e) => setFormData({ ...formData, tanggal_mulai_kontrak: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>

          {/* Tanggal Akhir Kontrak */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">Tanggal Akhir Kontrak</label>
            <input
              type="date"
              value={formData.tanggal_akhir_kontrak || ''}
              onChange={(e) => setFormData({ ...formData, tanggal_akhir_kontrak: e.target.value || null })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">Kosongkan jika karyawan tetap</p>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="aktif">Aktif</option>
              <option value="nonaktif">Nonaktif</option>
              <option value="kontrak_berakhir">Kontrak Berakhir</option>
            </select>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex justify-end space-x-2 mt-6 pt-4 border-t">
          <button
            type="button"
            onClick={() => navigate('/hris/employees')}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={createMutation.isPending || updateMutation.isPending}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {createMutation.isPending || updateMutation.isPending ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default EmployeeForm