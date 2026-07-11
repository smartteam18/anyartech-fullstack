import React, { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { employeeService } from '../../services/employeeService'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'
import { ArrowLeftIcon, PencilIcon } from '@heroicons/react/24/outline'

const EmployeeDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [orgTree, setOrgTree] = useState([])

  const { data: employeeData, isLoading } = useQuery({
    queryKey: ['employee', id],
    queryFn: () => employeeService.getEmployee(id),
  })

  const { data: treeData } = useQuery({
    queryKey: ['org-tree', id],
    queryFn: () => employeeService.getOrgTree(id),
  })

  const employee = employeeData?.data?.data

  useEffect(() => {
    const tree = treeData?.data?.data?.org_tree || []
    setOrgTree(Array.isArray(tree) ? tree : [])
  }, [treeData])

  if (isLoading) {
    return <div className="flex justify-center p-8">Loading...</div>
  }

  if (!employee) {
    return <div className="p-8 text-center text-gray-500">Karyawan tidak ditemukan</div>
  }

  const statusColors = {
    aktif: 'bg-green-100 text-green-700',
    nonaktif: 'bg-red-100 text-red-700',
    kontrak_berakhir: 'bg-yellow-100 text-yellow-700',
  }

  const levelNames = ['Staff', 'Supervisor', 'Manager', 'Direktur']

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={() => navigate('/hris/employees')}
          className="flex items-center text-gray-600 hover:text-gray-800"
        >
          <ArrowLeftIcon className="w-4 h-4 mr-1" />
          Kembali
        </button>
        <Link
          to={`/hris/employees/${id}/edit`}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
        >
          <PencilIcon className="w-4 h-4 mr-1" />
          Edit
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h1 className="text-2xl font-bold mb-4">{employee.nama_lengkap}</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">NIK</p>
            <p className="font-medium">{employee.nomor_induk_karyawan}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Status</p>
            <span className={`px-2 py-1 text-xs rounded-full ${statusColors[employee.status] || 'bg-gray-100'}`}>
              {employee.status}
            </span>
          </div>
          <div>
            <p className="text-sm text-gray-500">Cabang</p>
            <p className="font-medium">{employee.branch?.name || '-'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Jabatan</p>
            <p className="font-medium">{employee.position?.name || '-'}</p>
            {employee.position && (
              <p className="text-sm text-gray-500">
                {levelNames[employee.position.level - 1]} - {employee.position.division}
              </p>
            )}
          </div>
          <div>
            <p className="text-sm text-gray-500">Tanggal Gabung</p>
            <p className="font-medium">
              {employee.tanggal_gabung ? format(new Date(employee.tanggal_gabung), 'dd MMM yyyy', { locale: id }) : '-'}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Tanggal Mulai Kontrak</p>
            <p className="font-medium">
              {employee.tanggal_mulai_kontrak ? format(new Date(employee.tanggal_mulai_kontrak), 'dd MMM yyyy', { locale: id }) : '-'}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Tanggal Akhir Kontrak</p>
            <p className="font-medium">
              {employee.tanggal_akhir_kontrak ? format(new Date(employee.tanggal_akhir_kontrak), 'dd MMM yyyy', { locale: id }) : 'Tetap'}
            </p>
          </div>
          <div className="md:col-span-2">
            <p className="text-sm text-gray-500">Alamat</p>
            <p className="font-medium">{employee.alamat || '-'}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Struktur Organisasi</h2>
        {orgTree.length > 0 ? (
          <div className="space-y-4">
            {orgTree.map((level, index) => (
              <div key={index} className="border-l-4 border-blue-500 pl-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{level.position?.name}</p>
                    <p className="text-sm text-gray-500">
                      {level.position?.division} - {levelNames[level.position?.level - 1]}
                    </p>
                  </div>
                  <span className="text-sm text-gray-400">
                    {level.employees?.length || 0} karyawan
                  </span>
                </div>
                {level.employees && level.employees.length > 0 && (
                  <div className="mt-2 ml-4">
                    {level.employees.map(emp => (
                      <div key={emp.id} className="flex items-center py-1">
                        <span className="text-gray-400 mr-2">├──</span>
                        <span className={emp.id === parseInt(id) ? 'font-bold text-blue-600' : ''}>
                          {emp.nama_lengkap}
                          {emp.id === parseInt(id) && (
                            <span className="ml-2 text-xs text-blue-600">(Anda)</span>
                          )}
                        </span>
                        <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${statusColors[emp.status] || 'bg-gray-100'}`}>
                          {emp.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">Belum ada data struktur organisasi</p>
        )}
      </div>
    </div>
  )
}

export default EmployeeDetail