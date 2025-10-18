'use client'

import { useRouter } from 'next/navigation'
import { useInquiry } from '@/context/InquiryContext'

export default function SalesResult() {
  const router = useRouter()
  const { inquiry, resetInquiry } = useInquiry()

  const handleArchive = () => {
    resetInquiry()
    alert('已归档')
    router.push('/')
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
            询价单结果
          </h1>
          
          {/* Inquiry Details */}
          <div className="space-y-6">
            {/* Sales Input Information */}
            <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
              <h2 className="text-xl font-semibold text-blue-900 mb-4">销售输入信息</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span className="text-blue-700 font-medium">询价单号:</span>
                  <p className="text-blue-900">{inquiry.id}</p>
                </div>
                <div>
                  <span className="text-blue-700 font-medium">状态:</span>
                  <p className="text-blue-900">{inquiry.status}</p>
                </div>
                <div>
                  <span className="text-blue-700 font-medium">起运港:</span>
                  <p className="text-blue-900">{inquiry.salesInput?.originPort}</p>
                </div>
                <div>
                  <span className="text-blue-700 font-medium">目的港:</span>
                  <p className="text-blue-900">{inquiry.salesInput?.destinationPort}</p>
                </div>
                <div>
                  <span className="text-blue-700 font-medium">货物类型:</span>
                  <p className="text-blue-900">{inquiry.salesInput?.cargoType}</p>
                </div>
                <div>
                  <span className="text-blue-700 font-medium">重量:</span>
                  <p className="text-blue-900">{inquiry.salesInput?.weight} KG</p>
                </div>
                <div>
                  <span className="text-blue-700 font-medium">业务类型:</span>
                  <p className="text-blue-900">{inquiry.salesInput?.businessTypes.join(', ')}</p>
                </div>
                <div>
                  <span className="text-blue-700 font-medium">创建时间:</span>
                  <p className="text-blue-900">{new Date(inquiry.createdAt).toLocaleString()}</p>
                </div>
              </div>
            </div>

            {/* Business Quote Information */}
            {inquiry.businessQuote && (
              <div className="bg-green-50 p-6 rounded-lg border border-green-200">
                <h2 className="text-xl font-semibold text-green-900 mb-4">商务报价信息</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="text-green-700 font-medium">费项:</span>
                    <p className="text-green-900">{inquiry.businessQuote.feeItem}</p>
                  </div>
                  <div>
                    <span className="text-green-700 font-medium">单价:</span>
                    <p className="text-green-900">¥{inquiry.businessQuote.unitPrice}</p>
                  </div>
                  <div>
                    <span className="text-green-700 font-medium">数量:</span>
                    <p className="text-green-900">{inquiry.businessQuote.quantity}</p>
                  </div>
                  <div>
                    <span className="text-green-700 font-medium">总价:</span>
                    <p className="text-green-900 font-bold text-lg">¥{inquiry.businessQuote.totalPrice.toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="text-green-700 font-medium">利润率:</span>
                    <p className={`font-bold text-lg ${
                      inquiry.businessQuote.profitMargin >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {inquiry.businessQuote.profitMargin.toFixed(2)}%
                    </p>
                  </div>
                  <div>
                    <span className="text-green-700 font-medium">更新时间:</span>
                    <p className="text-green-900">{new Date(inquiry.updatedAt).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Supervisor Action Information */}
            {inquiry.supervisorAction && (
              <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
                <h2 className="text-xl font-semibold text-purple-900 mb-4">主管处理信息</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="text-purple-700 font-medium">处理动作:</span>
                    <p className="text-purple-900">{inquiry.supervisorAction.action}</p>
                  </div>
                  {inquiry.supervisorAction.personnel && (
                    <div>
                      <span className="text-purple-700 font-medium">分配人员:</span>
                      <p className="text-purple-900">{inquiry.supervisorAction.personnel}</p>
                    </div>
                  )}
                  {inquiry.supervisorAction.note && (
                    <div className="md:col-span-2">
                      <span className="text-purple-700 font-medium">备注:</span>
                      <p className="text-purple-900">{inquiry.supervisorAction.note}</p>
                    </div>
                  )}
                  <div>
                    <span className="text-purple-700 font-medium">处理时间:</span>
                    <p className="text-purple-900">{new Date(inquiry.supervisorAction.timestamp).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Action Button */}
          <div className="mt-8 text-center">
            <button
              onClick={handleArchive}
              className="bg-blue-500 text-white rounded px-4 py-2 hover:bg-blue-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              归档
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
