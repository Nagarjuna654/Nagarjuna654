import React, { useEffect, useState } from 'react'
import { API_BASE } from '../api'

export default function DentistViewer() {
  const [scans, setScans] = useState([])
  const [err, setErr] = useState('')

  useEffect(()=>{ fetchScans() }, [])

  async function fetchScans() {
    const token = localStorage.getItem('oralvis_token')
    try {
      const res = await fetch(`${API_BASE}/scans`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (!res.ok) throw new Error('Could not fetch scans')
      const data = await res.json()
      setScans(data.scans)
    } catch(err) {
      setErr(err.message)
    }
  }

  async function downloadPdf(id, filename) {
    const token = localStorage.getItem('oralvis_token')
    try {
      const res = await fetch(`${API_BASE}/scans/${id}/pdf`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (!res.ok) throw new Error('PDF download failed')
      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
    } catch(err) {
      alert(err.message)
    }
  }

  return (
    <div className="container">
      <div className="header">
        <h2>Dentist — Scan Viewer</h2>
        <button onClick={()=>{
          localStorage.clear()
          window.location.href='/login'
        }}>Logout</button>
      </div>

      {err && <div style={{color:'red'}}>{err}</div>}

      <div className="grid">
        {scans.map(s => (
          <div key={s.id} className="card">
            <img className="thumbnail" src={s.image_url} alt={`scan-${s.id}`} />
            <div style={{marginTop:8}}>
              <strong>{s.patient_name}</strong>
              <div>ID: {s.patient_id}</div>
              <div>Type: {s.scan_type}</div>
              <div>Region: {s.region}</div>
              <div>Uploaded: {new Date(s.upload_date).toLocaleString()}</div>
            </div>
            <div style={{marginTop:8, display:'flex', gap:8}}>
              <button onClick={()=>window.open(s.image_url, '_blank')}>View</button>
              <button onClick={()=>downloadPdf(s.id, `${s.patient_name}_${s.id}.pdf`)}>Download PDF</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
