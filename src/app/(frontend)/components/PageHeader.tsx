import React from 'react'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

interface BreadcrumbItem {
  label: string
  href?: string
}

interface PageHeaderProps {
  eyebrow: string
  title: string
  emphasis?: string
  description: string
  breadcrumbs: BreadcrumbItem[]
  meta?: Array<{ label: string; value: string }>
}

/**
 * Light Editorial Architectural Masthead — replaces generic solid dark-navy slabs
 * with crisp typographic hierarchy, balanced 2-column rhythm, and zero empty voids.
 */
export function PageHeader({
  eyebrow,
  title,
  emphasis,
  description,
  breadcrumbs,
  meta,
}: PageHeaderProps) {
  return (
    <section className="border-b border-[#DCE4F2] bg-[#F8FAFD] py-9 sm:py-12">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <nav aria-label="Breadcrumb" className="mb-4">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#64748B]">
            <li>
              <Link href="/" className="transition-colors hover:text-[#003399]">
                Beranda
              </Link>
            </li>
            {breadcrumbs.map((item) => (
              <li key={item.label} className="inline-flex items-center gap-1.5">
                <ChevronRight className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
                {item.href ? (
                  <Link href={item.href} className="transition-colors hover:text-[#003399]">
                    {item.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="font-semibold text-[#0B1B3D]">
                    {item.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.45fr_1fr] lg:items-end">
          <div>
            <p className="text-[11px] font-bold tracking-[0.16em] text-[#003399] uppercase">
              {eyebrow}
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.028em] text-[#071A4B] sm:text-[42px] sm:leading-[1.08]">
              {title}{' '}
              {emphasis ? (
                <span className="font-editorial font-normal italic text-[#003399] sm:whitespace-nowrap">
                  {emphasis}
                </span>
              ) : null}
            </h1>
          </div>

          <div className="lg:border-l lg:border-[#DCE4F2] lg:pl-7">
            <p className="text-sm leading-relaxed text-[#475878] sm:text-[15px]">{description}</p>
            {meta && meta.length > 0 ? (
              <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-[#E2E8F0] pt-3">
                {meta.map((item) => (
                  <div key={item.label}>
                    <dt className="text-[10px] font-bold tracking-wider text-[#7C8CA8] uppercase">
                      {item.label}
                    </dt>
                    <dd className="tabular-seat text-sm font-extrabold text-[#071A4B]">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}
