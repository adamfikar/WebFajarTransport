import React from 'react'

export function SidebarBrand() {
  return (
    <div className="fajar-sidebar-brand">
      <a href="/admin" className="fajar-sidebar-brand__logo" aria-label="Fajar Transport Dashboard">
        <img
          src="/images/logo-fajar-transport.png"
          alt="Fajar Transport — Sahabat Perjalanan Anda"
          style={{ height: '36px', width: 'auto', display: 'block', objectFit: 'contain' }}
        />
      </a>
      <div className="fajar-sidebar-brand__meta">
        <span>Admin CMS</span>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="fajar-sidebar-brand__site-link"
        >
          Lihat Website ↗
        </a>
      </div>
    </div>
  )
}
