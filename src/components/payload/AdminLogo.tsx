import React from 'react'

export function AdminLogo() {
  return (
    <div className="fajar-admin-logo-wrap">
      <img
        src="/images/logo-fajar-transport.png"
        alt="Fajar Transport — Sahabat Perjalanan Anda"
        style={{ height: '48px', width: 'auto', display: 'block', objectFit: 'contain' }}
      />
      <span className="fajar-admin-logo-subtitle">Content Management System</span>
    </div>
  )
}
