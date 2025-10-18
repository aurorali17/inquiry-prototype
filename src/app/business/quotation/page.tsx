'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useInquiry } from '@/context/InquiryContext'

interface FormData {
  feeItem: string
  unitPrice: string
  quantity: string
}

interface FormErrors {
  feeItem?: string
  unitPrice?: string
  quantity?: string
}

interface CalculatedValues {
  totalPrice: number
  profitMargin: number
}

export default function BusinessQuotation() {
  const router = useRouter()
  const { inquiry, submitQuote } = useInquiry()
  
  const [formData, setFormData] = useState<FormData>({
    feeItem: '',
    unitPrice: '',
    quantity: ''
  })
  
  const [errors, setErrors] = useState<FormErrors>({})
  const [calculatedValues, setCalculatedValues] = useState<CalculatedValues>({
    totalPrice: 0,
    profitMargin: 0
  })
  
  const [showSuccess, setShowSuccess] = useState(false)
  const [showDraftSaved, setShowDraftSaved] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  // Mock data for reference information
  const systemRecommendedPrice = 15000
  const historicalPrices = [
    { date: '2024-01-15', price: 14500, client: 'ABC Corp' },
    { date: '2024-01-10', price: 15200, client: 'XYZ Ltd' },
    { date: '2024-01-05', price: 14800, client: 'DEF Inc' }
  ]
  const exchangeRate = 'USD/CNY: 7.25'

  // Calculate values when form data changes
  useEffect(() => {
    const unitPrice = parseFloat(formData.unitPrice) || 0
    const quantity = parseFloat(formData.quantity) || 0
    const totalPrice = unitPrice * quantity
    
    let profitMargin = 0
    if (totalPrice > 0 && systemRecommendedPrice > 0) {
      profitMargin = ((totalPrice - systemRecommendedPrice) / totalPrice) * 100
    }
    
    setCalculatedValues({
      totalPrice,
      profitMargin
    })
  }, [formData.unitPrice, formData.quantity])

  // Redirect if no inquiry exists
  useEffect(() => {
    if (!inquiry) {
      router.push('/')
    }
  }, [inquiry, router])

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
    
    // Clear error when user starts typing
    if (errors[field as keyof FormErrors]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined
      }))
    }
  }

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}
    
    if (!formData.feeItem.trim()) {
      newErrors.feeItem = '费项为必填项'
    }
    
    if (!formData.unitPrice.trim()) {
      newErrors.unitPrice = '单价为必填项'
    } else if (isNaN(Number(formData.unitPrice)) || Number(formData.unitPrice) <= 0) {
      newErrors.unitPrice = '请输入有效的单价数值'
    }
    
    if (!formData.quantity.trim()) {
      newErrors.quantity = '数量为必填项'
    } else if (isNaN(Number(formData.quantity)) || Number(formData.quantity) <= 0) {
      newErrors.quantity = '请输入有效的数量数值'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmitQuote = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (validateForm()) {
      // Submit quote to context
      submitQuote({
        feeItem: formData.feeItem,
        unitPrice: formData.unitPrice,
        quantity: formData.quantity,
        totalPrice: calculatedValues.totalPrice,
        profitMargin: calculatedValues.profitMargin
      })
      
      setSuccessMessage('报价已提交')
      setShowSuccess(true)
      
      // Redirect to sales result after 2 seconds
      setTimeout(() => {
        router.push('/sales/result')
      }, 2000)
    }
  }

  const handleSaveDraft = () => {
    setSuccessMessage('草稿已保存')
    setShowDraftSaved(true)
    
    // Hide message after 3 seconds
    setTimeout(() => {
      setShowDraftSaved(false)
      setSuccessMessage('')
    }, 3000)
  }

  if (!inquiry) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">没有找到询价单</h1>
          <button
            onClick={() => router.push('/')}
            className="bg-blue-500 text-white rounded px-4 py-2 hover:bg-blue-600 transition-colors"
          >
            返回新建询价单
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Navigation */}
        <div className="mb-6 text-center space-x-4">
          <a 
            href="/" 
            className="inline-block bg-blue-500 text-white rounded px-4 py-2 hover:bg-blue-600 transition-colors"
          >
            新建询价单
          </a>
          <a 
            href="/supervisor/task" 
            className="inline-block bg-purple-500 text-white rounded px-4 py-2 hover:bg-purple-600 transition-colors"
          >
            主管处理
          </a>
        </div>
        
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 text-center mb-8">
            报价执行
          </h1>
          
          {/* Inquiry Information */}
          <div className="mb-8 bg-gray-50 p-6 rounded-lg">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">询价单信息</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="text-gray-500">询价单号:</span>
                <p className="font-medium">{inquiry.id}</p>
              </div>
              <div>
                <span className="text-gray-500">状态:</span>
                <p className="font-medium">{inquiry.status}</p>
              </div>
              <div>
                <span className="text-gray-500">起运港:</span>
                <p className="font-medium">{inquiry.salesInput?.originPort}</p>
              </div>
              <div>
                <span className="text-gray-500">目的港:</span>
                <p className="font-medium">{inquiry.salesInput?.destinationPort}</p>
              </div>
              <div>
                <span className="text-gray-500">货物类型:</span>
                <p className="font-medium">{inquiry.salesInput?.cargoType}</p>
              </div>
              <div>
                <span className="text-gray-500">重量:</span>
                <p className="font-medium">{inquiry.salesInput?.weight} KG</p>
              </div>
              <div>
                <span className="text-gray-500">业务类型:</span>
                <p className="font-medium">{inquiry.salesInput?.businessTypes.join(', ')}</p>
              </div>
            </div>
          </div>
          
          {/* Success/Info Messages */}
          {(showSuccess || showDraftSaved) && (
            <div className={`mb-6 p-4 border rounded ${
              showSuccess 
                ? 'bg-green-100 border-green-400 text-green-700' 
                : 'bg-blue-100 border-blue-400 text-blue-700'
            }`}>
              {successMessage}
            </div>
          )}
          
          {/* Quotation Reference Information */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">报价参考信息</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* System Recommended Price */}
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h3 className="font-medium text-blue-900 mb-2">系统推荐价</h3>
                <p className="text-2xl font-bold text-blue-700">¥{systemRecommendedPrice.toLocaleString()}</p>
              </div>
              
              {/* Historical Prices */}
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <h3 className="font-medium text-green-900 mb-2">历史报价</h3>
                <div className="space-y-1">
                  {historicalPrices.map((price, index) => (
                    <div key={index} className="text-sm">
                      <span className="text-green-700 font-medium">¥{price.price.toLocaleString()}</span>
                      <span className="text-green-600 ml-2">({price.date})</span>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Exchange Rate Info */}
              <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                <h3 className="font-medium text-purple-900 mb-2">汇率信息</h3>
                <p className="text-lg font-semibold text-purple-700">{exchangeRate}</p>
              </div>
            </div>
          </div>
          
          {/* Quotation Input Form */}
          <form onSubmit={handleSubmitQuote} className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">报价输入</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Fee Item */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  费项 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.feeItem}
                  onChange={(e) => handleInputChange('feeItem', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.feeItem ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="请输入费项名称"
                />
                {errors.feeItem && (
                  <p className="mt-1 text-sm text-red-600">{errors.feeItem}</p>
                )}
              </div>

              {/* Unit Price */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  单价 <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={formData.unitPrice}
                  onChange={(e) => handleInputChange('unitPrice', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.unitPrice ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="请输入单价"
                  min="0"
                  step="0.01"
                />
                {errors.unitPrice && (
                  <p className="mt-1 text-sm text-red-600">{errors.unitPrice}</p>
                )}
              </div>

              {/* Quantity */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  数量 <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => handleInputChange('quantity', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.quantity ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="请输入数量"
                  min="0"
                  step="0.01"
                />
                {errors.quantity && (
                  <p className="mt-1 text-sm text-red-600">{errors.quantity}</p>
                )}
              </div>
            </div>

            {/* Calculated Values Display */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-medium text-gray-900 mb-3">计算结果</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">总价</label>
                  <p className="text-lg font-semibold text-gray-900">
                    ¥{calculatedValues.totalPrice.toLocaleString()}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">利润率</label>
                  <p className={`text-lg font-semibold ${
                    calculatedValues.profitMargin >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {calculatedValues.profitMargin.toFixed(2)}%
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-6">
              <button
                type="submit"
                className="flex-1 bg-blue-500 text-white rounded px-4 py-2 hover:bg-blue-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                提交报价
              </button>
              <button
                type="button"
                onClick={handleSaveDraft}
                className="flex-1 bg-gray-500 text-white rounded px-4 py-2 hover:bg-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              >
                保存草稿
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
