'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useInquiry } from '@/context/InquiryContext'

interface FormData {
  originPort: string
  destinationPort: string
  cargoType: string
  weight: string
  businessTypes: string[]
}

interface FormErrors {
  originPort?: string
  destinationPort?: string
  cargoType?: string
  weight?: string
  businessTypes?: string
}

export default function Home() {
  const router = useRouter()
  const { createInquiry } = useInquiry()
  
  const [formData, setFormData] = useState<FormData>({
    originPort: '',
    destinationPort: '',
    cargoType: '',
    weight: '',
    businessTypes: []
  })
  
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<string | null>(null)
  const [showSuccess, setShowSuccess] = useState(false)

  const businessTypeOptions = ['FCL', 'LCL', 'AIR', 'RAIL']

  const handleInputChange = (field: keyof FormData, value: string | string[]) => {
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

  const handleBusinessTypeChange = (type: string) => {
    setFormData(prev => ({
      ...prev,
      businessTypes: prev.businessTypes.includes(type)
        ? prev.businessTypes.filter(t => t !== type)
        : [...prev.businessTypes, type]
    }))
    
    if (errors.businessTypes) {
      setErrors(prev => ({
        ...prev,
        businessTypes: undefined
      }))
    }
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Simulate OCR recognition
      setUploadedFile('OCR识别结果：已成功识别PDF文件内容，请确认信息是否正确。')
    }
  }

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}
    
    if (!formData.originPort.trim()) {
      newErrors.originPort = '起运港为必填项'
    }
    
    if (!formData.destinationPort.trim()) {
      newErrors.destinationPort = '目的港为必填项'
    }
    
    if (!formData.cargoType.trim()) {
      newErrors.cargoType = '货物类型为必填项'
    }
    
    if (!formData.weight.trim()) {
      newErrors.weight = '重量为必填项'
    } else if (isNaN(Number(formData.weight)) || Number(formData.weight) <= 0) {
      newErrors.weight = '请输入有效的重量数值'
    }
    
    if (formData.businessTypes.length === 0) {
      newErrors.businessTypes = '请至少选择一种业务类型'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitted(true)
    
    if (validateForm()) {
      // Create inquiry in context
      createInquiry({
        originPort: formData.originPort,
        destinationPort: formData.destinationPort,
        cargoType: formData.cargoType,
        weight: formData.weight,
        businessTypes: formData.businessTypes
      })
      
      setShowSuccess(true)
      
      // Redirect to business quotation after 2 seconds
      setTimeout(() => {
        router.push('/business/quotation')
      }, 2000)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        {/* Navigation */}
        <div className="mb-6 text-center space-x-4">
          <a 
            href="/business/quotation" 
            className="inline-block bg-green-500 text-white rounded px-4 py-2 hover:bg-green-600 transition-colors"
          >
            报价执行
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
            新建询价单
          </h1>
          
          {showSuccess && (
            <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded">
              询价单已提交
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* PDF Upload Section */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                上传PDF文件
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="pdf-upload"
                />
                <label
                  htmlFor="pdf-upload"
                  className="bg-blue-500 text-white rounded px-4 py-2 cursor-pointer inline-block hover:bg-blue-600 transition-colors"
                >
                  选择PDF文件
                </label>
                {uploadedFile && (
                  <div className="mt-4 p-3 bg-gray-100 rounded text-sm text-gray-700">
                    {uploadedFile}
                  </div>
                )}
              </div>
            </div>

            {/* Manual Input Form */}
            <div className="border-t pt-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">手动输入</h2>
              
              {/* Origin Port */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  起运港 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.originPort}
                  onChange={(e) => handleInputChange('originPort', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.originPort ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="请输入起运港"
                />
                {errors.originPort && (
                  <p className="mt-1 text-sm text-red-600">{errors.originPort}</p>
                )}
              </div>

              {/* Destination Port */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  目的港 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.destinationPort}
                  onChange={(e) => handleInputChange('destinationPort', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.destinationPort ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="请输入目的港"
                />
                {errors.destinationPort && (
                  <p className="mt-1 text-sm text-red-600">{errors.destinationPort}</p>
                )}
              </div>

              {/* Cargo Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  货物类型 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.cargoType}
                  onChange={(e) => handleInputChange('cargoType', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.cargoType ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="请输入货物类型"
                />
                {errors.cargoType && (
                  <p className="mt-1 text-sm text-red-600">{errors.cargoType}</p>
                )}
              </div>

              {/* Weight */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  重量 (KG) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={formData.weight}
                  onChange={(e) => handleInputChange('weight', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.weight ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="请输入重量"
                  min="0"
                  step="0.01"
                />
                {errors.weight && (
                  <p className="mt-1 text-sm text-red-600">{errors.weight}</p>
                )}
              </div>

              {/* Business Type Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  业务类型 <span className="text-red-500">*</span>
                </label>
                <div className="space-y-2">
                  {businessTypeOptions.map((type) => (
                    <label key={type} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.businessTypes.includes(type)}
                        onChange={() => handleBusinessTypeChange(type)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700">{type}</span>
                    </label>
                  ))}
                </div>
                {errors.businessTypes && (
                  <p className="mt-1 text-sm text-red-600">{errors.businessTypes}</p>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-6">
              <button
                type="submit"
                className="w-full bg-blue-500 text-white rounded px-4 py-2 hover:bg-blue-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                提交询价单
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
