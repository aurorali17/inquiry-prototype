'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useInquiry } from '@/context/InquiryContext'

interface Task {
  id: string
  inquiryNumber: string
  customerName: string
  originPort: string
  destinationPort: string
  businessType: string
  status: 'overdue' | 'in_progress' | 'pending'
  currentHandler: string
  assignedTime: string
  slaRemaining: string
  isOverdue: boolean
}

interface Personnel {
  id: string
  name: string
  department: string
}

interface HistoryRecord {
  id: string
  action: string
  timestamp: string
  operator: string
  details: string
}

export default function SupervisorTaskHandling() {
  const router = useRouter()
  const { inquiry, supervisorAction } = useInquiry()
  
  // State management
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState<'all' | 'overdue' | 'pending'>('all')
  const [showReassignmentModal, setShowReassignmentModal] = useState(false)
  const [selectedPersonnel, setSelectedPersonnel] = useState('')
  const [reassignmentNote, setReassignmentNote] = useState('')
  const [notes, setNotes] = useState('')
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [toastType, setToastType] = useState<'success' | 'error'>('success')
  const [reassignmentError, setReassignmentError] = useState('')

  // Mock data - include inquiry if it exists
  const [tasks, setTasks] = useState<Task[]>(() => {
    const baseTasks = [
      {
        id: '2',
        inquiryNumber: 'INQ2025-0002',
        customerName: 'XYZ Ltd',
        originPort: 'Ningbo',
        destinationPort: 'Hamburg',
        businessType: 'LCL',
        status: 'in_progress' as const,
        currentHandler: '李商务',
        assignedTime: '2024-01-16 14:20',
        slaRemaining: '2小时30分',
        isOverdue: false
      },
      {
        id: '3',
        inquiryNumber: 'INQ2025-0003',
        customerName: 'DEF Inc',
        originPort: 'Shenzhen',
        destinationPort: 'New York',
        businessType: 'AIR',
        status: 'pending' as const,
        currentHandler: '未分配',
        assignedTime: '2024-01-17 10:15',
        slaRemaining: '4小时15分',
        isOverdue: false
      },
      {
        id: '4',
        inquiryNumber: 'INQ2025-0004',
        customerName: 'GHI Co',
        originPort: 'Qingdao',
        destinationPort: 'Rotterdam',
        businessType: 'RAIL',
        status: 'overdue' as const,
        currentHandler: '王商务',
        assignedTime: '2024-01-14 16:45',
        slaRemaining: '已超时',
        isOverdue: true
      }
    ]

    // Add inquiry task if it exists and is overdue
    if (inquiry && inquiry.status === '超时') {
      return [
        {
          id: inquiry.id,
          inquiryNumber: inquiry.id,
          customerName: inquiry.salesInput?.destinationPort || 'Unknown',
          originPort: inquiry.salesInput?.originPort || 'Unknown',
          destinationPort: inquiry.salesInput?.destinationPort || 'Unknown',
          businessType: inquiry.salesInput?.businessTypes.join(', ') || 'Unknown',
          status: 'overdue' as const,
          currentHandler: '未分配',
          assignedTime: new Date(inquiry.createdAt).toLocaleString(),
          slaRemaining: '已超时',
          isOverdue: true
        },
        ...baseTasks
      ]
    }

    return baseTasks
  })

  const personnelList: Personnel[] = [
    { id: '1', name: '张商务', department: '销售部' },
    { id: '2', name: '李商务', department: '销售部' },
    { id: '3', name: '王商务', department: '销售部' },
    { id: '4', name: '赵商务', department: '销售部' },
    { id: '5', name: '陈商务', department: '销售部' }
  ]

  const historyRecords: HistoryRecord[] = [
    {
      id: '1',
      action: '任务创建',
      timestamp: '2024-01-15 09:30',
      operator: '系统',
      details: '询价单已创建并进入待处理状态'
    },
    {
      id: '2',
      action: '任务分配',
      timestamp: '2024-01-15 10:15',
      operator: '主管',
      details: '已分配给张商务处理'
    },
    {
      id: '3',
      action: '状态更新',
      timestamp: '2024-01-15 14:20',
      operator: '张商务',
      details: '开始处理询价单'
    }
  ]

  // Filter tasks based on search and filter
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = searchTerm === '' || 
      task.inquiryNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.businessType.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesFilter = activeFilter === 'all' || 
      (activeFilter === 'overdue' && task.isOverdue) ||
      (activeFilter === 'pending' && task.status === 'pending')
    
    return matchesSearch && matchesFilter
  })

  // Handle task selection
  const handleTaskSelect = (task: Task) => {
    setSelectedTask(task)
  }

  // Handle reassignment
  const handleReassignment = () => {
    if (!selectedPersonnel) {
      setReassignmentError('请选择一个商务人员')
      return
    }
    
    const selectedPerson = personnelList.find(p => p.id === selectedPersonnel)
    if (selectedTask && selectedPerson) {
      // Update task in state
      setTasks(prev => prev.map(task => 
        task.id === selectedTask.id 
          ? { ...task, currentHandler: selectedPerson.name, status: 'in_progress' as const }
          : task
      ))
      
      // Update selected task
      setSelectedTask(prev => prev ? {
        ...prev,
        currentHandler: selectedPerson.name,
        status: 'in_progress'
      } : null)
      
      // If this is the inquiry task, update context
      if (selectedTask.id === inquiry?.id) {
        supervisorAction({
          action: '重新分配商务',
          personnel: selectedPerson.name,
          note: reassignmentNote,
          timestamp: new Date().toISOString()
        })
      }
      
      setShowToast(true)
      setToastMessage(`已重新分配给 ${selectedPerson.name}`)
      setToastType('success')
      setShowReassignmentModal(false)
      setSelectedPersonnel('')
      setReassignmentNote('')
      setReassignmentError('')
    }
  }

  // Handle save notes
  const handleSaveNotes = () => {
    setShowToast(true)
    setToastMessage('备注已保存')
    setToastType('success')
  }

  // Handle self-quote navigation
  const handleSelfQuote = () => {
    if (selectedTask) {
      router.push(`/business/quotation?taskId=${selectedTask.id}`)
    }
  }

  // Handle return to pending
  const handleReturnToPending = () => {
    setSelectedTask(null)
  }

  // Close toast after 3 seconds
  useEffect(() => {
    if (showToast) {
      const timer = setTimeout(() => {
        setShowToast(false)
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [showToast])

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">主管处理</h1>
            <div className="space-x-4">
              <a 
                href="/" 
                className="inline-block bg-blue-500 text-white rounded px-4 py-2 hover:bg-blue-600 transition-colors text-sm"
              >
                新建询价单
              </a>
              <a 
                href="/business/quotation" 
                className="inline-block bg-green-500 text-white rounded px-4 py-2 hover:bg-green-600 transition-colors text-sm"
              >
                报价执行
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Task List */}
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-4 border-b">
              {/* Search */}
              <div className="mb-4">
                <input
                  type="text"
                  placeholder="搜索询价单号/客户名/业务类型"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              {/* Filter Tabs */}
              <div className="flex space-x-1">
                {[
                  { key: 'all', label: '全部' },
                  { key: 'overdue', label: '超时' },
                  { key: 'pending', label: '待分配' }
                ].map(filter => (
                  <button
                    key={filter.key}
                    onClick={() => setActiveFilter(filter.key as any)}
                    className={`px-3 py-1 text-sm rounded ${
                      activeFilter === filter.key
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Task List */}
            <div className="divide-y">
              {filteredTasks.map(task => (
                <div
                  key={task.id}
                  onClick={() => handleTaskSelect(task)}
                  className={`p-4 cursor-pointer hover:bg-gray-50 ${
                    selectedTask?.id === task.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="font-medium text-gray-900">{task.inquiryNumber}</span>
                        <span className={`px-2 py-1 text-xs rounded ${
                          task.isOverdue 
                            ? 'bg-red-100 text-red-800'
                            : task.status === 'in_progress'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {task.isOverdue ? '超时' : task.status === 'in_progress' ? '进行中' : '待分配'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">{task.customerName}</p>
                      <p className="text-sm text-gray-500">业务类型: {task.businessType}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">处理人: {task.currentHandler}</p>
                      <p className={`text-sm ${
                        task.isOverdue ? 'text-red-600' : 'text-gray-500'
                      }`}>
                        SLA: {task.slaRemaining}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column - Task Detail */}
          <div className="bg-white rounded-lg shadow-sm border">
            {selectedTask ? (
              <div className="p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">任务详情</h2>
                
                {/* Basic Information */}
                <div className="mb-6">
                  <h3 className="font-medium text-gray-900 mb-3">基础信息</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">询价单号:</span>
                      <p className="font-medium">{selectedTask.inquiryNumber}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">客户名:</span>
                      <p className="font-medium">{selectedTask.customerName}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">起运港:</span>
                      <p className="font-medium">{selectedTask.originPort}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">目的港:</span>
                      <p className="font-medium">{selectedTask.destinationPort}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">业务类型:</span>
                      <p className="font-medium">{selectedTask.businessType}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">当前处理人:</span>
                      <p className="font-medium">{selectedTask.currentHandler}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">分单时间:</span>
                      <p className="font-medium">{selectedTask.assignedTime}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">SLA信息:</span>
                      <p className={`font-medium ${
                        selectedTask.isOverdue ? 'text-red-600' : 'text-gray-900'
                      }`}>
                        {selectedTask.slaRemaining}
                      </p>
                    </div>
                  </div>
                </div>

                {/* History Timeline */}
                <div className="mb-6">
                  <h3 className="font-medium text-gray-900 mb-3">历史操作记录</h3>
                  <div className="space-y-3">
                    {historyRecords.map(record => (
                      <div key={record.id} className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <p className="text-sm font-medium text-gray-900">{record.action}</p>
                            <p className="text-xs text-gray-500">{record.timestamp}</p>
                          </div>
                          <p className="text-xs text-gray-600">操作人: {record.operator}</p>
                          <p className="text-sm text-gray-700 mt-1">{record.details}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div className="mb-6">
                  <h3 className="font-medium text-gray-900 mb-3">备注</h3>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="请输入备注信息..."
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={handleSaveNotes}
                    className="mt-2 bg-gray-500 text-white rounded px-4 py-2 hover:bg-gray-600 transition-colors"
                  >
                    保存备注
                  </button>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-3">
                  <button
                    onClick={handleSelfQuote}
                    className="bg-blue-500 text-white rounded px-4 py-2 hover:bg-blue-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  >
                    自行报价
                  </button>
                  <button
                    onClick={() => setShowReassignmentModal(true)}
                    className="border border-gray-300 rounded px-4 py-2 hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  >
                    重新分配商务
                  </button>
                  <button
                    onClick={handleReturnToPending}
                    className="border border-gray-300 rounded px-4 py-2 hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  >
                    返回待办
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-6 text-center text-gray-500">
                请选择一个任务查看详情
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reassignment Modal */}
      {showReassignmentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">重新分配商务</h3>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                选择商务人员 <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedPersonnel}
                onChange={(e) => setSelectedPersonnel(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">请选择商务人员</option>
                {personnelList.map(person => (
                  <option key={person.id} value={person.id}>
                    {person.name} - {person.department}
                  </option>
                ))}
              </select>
              {reassignmentError && (
                <p className="mt-1 text-sm text-red-600">{reassignmentError}</p>
              )}
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                转派说明
              </label>
              <textarea
                value={reassignmentNote}
                onChange={(e) => setReassignmentNote(e.target.value)}
                placeholder="请输入转派说明..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex space-x-3">
              <button
                onClick={handleReassignment}
                className="bg-blue-500 text-white rounded px-4 py-2 hover:bg-blue-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                确认分配
              </button>
              <button
                onClick={() => {
                  setShowReassignmentModal(false)
                  setSelectedPersonnel('')
                  setReassignmentNote('')
                  setReassignmentError('')
                }}
                className="border border-gray-300 rounded px-4 py-2 hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Messages */}
      {showToast && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
          toastType === 'success' 
            ? 'bg-green-100 border border-green-400 text-green-700'
            : 'bg-red-100 border border-red-400 text-red-700'
        }`}>
          {toastMessage}
        </div>
      )}
    </div>
  )
}
