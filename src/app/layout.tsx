import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { InquiryProvider } from '@/context/InquiryContext'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Sales Inquiry System',
  description: 'New inquiry form for sales',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <InquiryProvider>
          {children}
        </InquiryProvider>
      </body>
    </html>
  )
}
