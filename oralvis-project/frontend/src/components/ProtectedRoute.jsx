import React from 'react'
import { Navigate } from 'react-router-dom'

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const token = localStorage.getItem('oralvis_token')
  const role = localStorage.getItem('oralvis_role')

  if (!token) return <Navigate to="/login" replace />
  if (allowedRoles.length && !allowedRoles.includes(role)) {
    return <Navigate to="/login" replace />
  }
  return children
}
