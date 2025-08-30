import React from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import Login from './pages/Login'
import TechnicianUpload from './pages/TechnicianUpload'
import DentistViewer from './pages/DentistViewer'
import ProtectedRoute from './components/ProtectedRoute'

export default function App() {
  return (
    <div>
      <nav style={{padding:12, borderBottom:'1px solid #eee'}}>
        <Link to="/login" style={{marginRight:12}}>Login</Link>
        <Link to="/upload" style={{marginRight:12}}>Technician Upload</Link>
        <Link to="/viewer">Dentist Viewer</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/upload" element={
          <ProtectedRoute allowedRoles={["technician"]}>
            <TechnicianUpload />
          </ProtectedRoute>
        } />
        <Route path="/viewer" element={
          <ProtectedRoute allowedRoles={["dentist"]}>
            <DentistViewer />
          </ProtectedRoute>
        } />
      </Routes>
    </div>
  )
}
