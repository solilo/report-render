'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const isDetailPage = pathname?.startsWith('/report/')

  return (
    <div className="min-h-screen bg-[#f8f9fa]">
      {/* Only show header on non-detail pages */}
      {!isDetailPage && (
        <header className="bg-white border-b border-[#dadce0] sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex justify-between items-center">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-[#4285f4] rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h1 className="text-xl text-[#202124] font-medium">
                report hub
              </h1>
            </Link>
          </div>
        </header>
      )}
      <main>
        {children}
      </main>
    </div>
  )
}
