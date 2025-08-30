import React, { useState } from 'react'
import { API_BASE } from '../api'

export default function TechnicianUpload() {
  const [patientName, setPatientName] = useState('')
  const [patientId, setPatientId] = useState('')
  const [scanType, setScanType] = useState('RGB')
  const [region, setRegion] = useState('Frontal')
  const [file, setFile] = useState(null)
  const [msg, setMsg] = useState('')

  async function submit(e) {
    e.preventDefault()
    setMsg('')
    if (!patientName || !patientId || !file) {
      return setMsg('Fill all required fields')
    }
    const token = localStorage.getItem('oralvis_token')
    const fd = new FormData()
    fd.append('patientName', patientName)
    fd.append('patientId', patientId)
    fd.append('scanType', scanType)
    fd.append('region', region)
    fd.append('scanImage', file)

    try {
      const res = await fetch(`${API_BASE}/scans`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: fd
      })
      if (!res.ok) {
        const t = await res.json().catch(() => null)
        throw new Error(t?.message || 'Upload failed')
      }
      await res.json()
      setMsg('Upload successful')
      setPatientName('')
      setPatientId('')
      setFile(null)
    } catch (err) {
      setMsg(err.message)
    }
  }

  return (
    <div className="container">
      <div className="header">
        <h2>Technician — Upload Scan</h2>
        <button onClick={()=>{
          localStorage.clear()
          window.location.href='/login'
        }}>Logout</button>
      </div>

      <div className="card">
        <form onSubmit={submit}>
          <div className="form-row">
            <label>Patient Name</label>
            <input value={patientName} onChange={e=>setPatientName(e.target.value)} />
          </div>
          <div className="form-row">
            <label>Patient ID</label>
            <input value={patientId} onChange={e=>setPatientId(e.target.value)} />
          </div>
          <div className="form-row">
            <label>Scan Type</label>
            <select value={scanType} onChange={e=>setScanType(e.target.value)}>
              <option>RGB</option>
            </select>
          </div>
          <div className="form-row">
            <label>Region</label>
            <select value={region} onChange={e=>setRegion(e.target.value)}>
              <option>Frontal</option>
              <option>Upper Arch</option>
              <option>Lower Arch</option>
            </select>
          </div>
          <div className="form-row">
            <label>Scan Image (JPG/PNG)</label>
            <input type="file" accept="image/*" onChange={e=>setFile(e.target.files[0])} />
          </div>
          <button type="submit">Upload Scan</button>
          {msg && <div>{msg}</div>}
        </form>
      </div>
    </div>
  )
}
