'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function QuotationRedirect() {
  const router = useRouter()

  useEffect(() => {
    router.push('/business/quotation')
  }, [router])

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">正在跳转...</h1>
        <p className="text-gray-600">请稍候，正在跳转到报价执行页面</p>
      </div>
    </div>
  )
}