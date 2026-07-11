import React, { useState } from 'react'
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import {
  HomeIcon,
  UsersIcon,
  BuildingOfficeIcon,
  BriefcaseIcon,
  UserGroupIcon,
  ShoppingBagIcon,
  CubeIcon,
  DocumentTextIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
} from '@heroicons/react/24/outline'

const Layout = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const menuItems = [
    {
      title: 'HRIS',
      items: [
        { name: 'Dashboard', path: '/hris/dashboard', icon: HomeIcon },
        { name: 'Employees', path: '/hris/employees', icon: UsersIcon },
        { name: 'Branches', path: '/hris/branches', icon: BuildingOfficeIcon },
        { name: 'Positions', path: '/hris/positions', icon: BriefcaseIcon },
      ]
    },
    {
      title: 'Purchasing',
      items: [
        { name: 'Dashboard', path: '/purchasing/dashboard', icon: HomeIcon },
        { name: 'Vendors', path: '/purchasing/vendors', icon: ShoppingBagIcon },
        { name: 'Items', path: '/purchasing/items', icon: CubeIcon },
        { name: 'Purchase Orders', path: '/purchasing/purchase-orders', icon: DocumentTextIcon },
      ]
    },
  ]

  if (user?.role === 'superadmin') {
    menuItems[0].items.push({ name: 'Users', path: '/hris/users', icon: UserGroupIcon })
  }

  const isActive = (path) => location.pathname === path

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Mobile sidebar toggle */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white shadow p-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-blue-600">Anyartech</h1>
        <button onClick={() => setSidebarOpen(!sidebarOpen)}>
          {sidebarOpen ? <XMarkIcon className="w-6 h-6" /> : <Bars3Icon className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar */}
      <div className={`
        fixed inset-0 z-40 lg:relative lg:inset-auto
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 transition-transform duration-300 ease-in-out
        w-64 bg-white shadow-lg lg:shadow-none
        flex flex-col
      `}>
        <div className="p-4 border-b">
          <h1 className="text-xl font-bold text-blue-600">Anyartech</h1>
          <p className="text-sm text-gray-500">{user?.name}</p>
          <p className="text-xs text-gray-400">Role: {user?.role}</p>
        </div>

        <nav className="flex-1 overflow-y-auto p-4">
          {menuItems.map((section, index) => (
            <div key={index} className="mb-6">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                {section.title}
              </h3>
              <ul className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon
                  return (
                    <li key={item.path}>
                      <Link
                        to={item.path}
                        className={`
                          flex items-center px-3 py-2 rounded-lg text-sm
                          ${isActive(item.path)
                            ? 'bg-blue-50 text-blue-700'
                            : 'text-gray-700 hover:bg-gray-100'
                          }
                        `}
                        onClick={() => setSidebarOpen(false)}
                      >
                        <Icon className="w-5 h-5 mr-3" />
                        {item.name}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t">
          <button
            onClick={handleLogout}
            className="flex items-center w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg"
          >
            <ArrowRightOnRectangleIcon className="w-5 h-5 mr-3" />
            Logout
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 lg:p-8 mt-16 lg:mt-0">
          <Outlet />
        </div>
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  )
}

export default Layout