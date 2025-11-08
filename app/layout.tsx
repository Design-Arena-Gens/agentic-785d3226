import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Challan Generator',
  description: 'Professional challan and invoice generator',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
