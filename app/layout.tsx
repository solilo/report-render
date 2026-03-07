import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'AI Research Reports — Document Rendering Service',
  description: 'Upload, render, and explore AI research reports in Markdown and HTML formats.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        {/* Main content */}
        <main className="relative z-10 min-h-screen">
          {children}
        </main>
      </body>
    </html>
  )
}
