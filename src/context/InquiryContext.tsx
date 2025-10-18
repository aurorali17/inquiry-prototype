'use client'

import React, { createContext, useContext, useReducer, ReactNode } from 'react'

// Types
interface SalesInput {
  originPort: string
  destinationPort: string
  cargoType: string
  weight: string
  businessTypes: string[]
}

interface BusinessQuote {
  feeItem: string
  unitPrice: string
  quantity: string
  totalPrice: number
  profitMargin: number
}

interface SupervisorAction {
  action: string
  personnel?: string
  note?: string
  timestamp: string
}

interface Inquiry {
  id: string
  salesInput: SalesInput | null
  status: '待报价' | '报价中' | '已提交' | '超时' | '已归档'
  businessQuote: BusinessQuote | null
  supervisorAction: SupervisorAction | null
  createdAt: string
  updatedAt: string
}

interface InquiryState {
  inquiry: Inquiry | null
}

type InquiryAction =
  | { type: 'CREATE_INQUIRY'; payload: SalesInput }
  | { type: 'SUBMIT_QUOTE'; payload: BusinessQuote }
  | { type: 'SUPERVISOR_ACTION'; payload: SupervisorAction }
  | { type: 'RESET_INQUIRY' }
  | { type: 'UPDATE_STATUS'; payload: Inquiry['status'] }

// Initial state
const initialState: InquiryState = {
  inquiry: null
}

// Reducer
function inquiryReducer(state: InquiryState, action: InquiryAction): InquiryState {
  switch (action.type) {
    case 'CREATE_INQUIRY':
      return {
        inquiry: {
          id: 'INQ001',
          salesInput: action.payload,
          status: '待报价',
          businessQuote: null,
          supervisorAction: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      }
    
    case 'SUBMIT_QUOTE':
      if (!state.inquiry) return state
      return {
        inquiry: {
          ...state.inquiry,
          businessQuote: action.payload,
          status: '已提交',
          updatedAt: new Date().toISOString()
        }
      }
    
    case 'SUPERVISOR_ACTION':
      if (!state.inquiry) return state
      return {
        inquiry: {
          ...state.inquiry,
          supervisorAction: action.payload,
          status: '报价中',
          updatedAt: new Date().toISOString()
        }
      }
    
    case 'UPDATE_STATUS':
      if (!state.inquiry) return state
      return {
        inquiry: {
          ...state.inquiry,
          status: action.payload,
          updatedAt: new Date().toISOString()
        }
      }
    
    case 'RESET_INQUIRY':
      return {
        inquiry: null
      }
    
    default:
      return state
  }
}

// Context
interface InquiryContextType {
  inquiry: Inquiry | null
  createInquiry: (salesInput: SalesInput) => void
  submitQuote: (businessQuote: BusinessQuote) => void
  supervisorAction: (action: SupervisorAction) => void
  resetInquiry: () => void
  updateStatus: (status: Inquiry['status']) => void
}

const InquiryContext = createContext<InquiryContextType | undefined>(undefined)

// Provider component
export function InquiryProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(inquiryReducer, initialState)

  const createInquiry = (salesInput: SalesInput) => {
    dispatch({ type: 'CREATE_INQUIRY', payload: salesInput })
  }

  const submitQuote = (businessQuote: BusinessQuote) => {
    dispatch({ type: 'SUBMIT_QUOTE', payload: businessQuote })
  }

  const supervisorAction = (action: SupervisorAction) => {
    dispatch({ type: 'SUPERVISOR_ACTION', payload: action })
  }

  const resetInquiry = () => {
    dispatch({ type: 'RESET_INQUIRY' })
  }

  const updateStatus = (status: Inquiry['status']) => {
    dispatch({ type: 'UPDATE_STATUS', payload: status })
  }

  const value: InquiryContextType = {
    inquiry: state.inquiry,
    createInquiry,
    submitQuote,
    supervisorAction,
    resetInquiry,
    updateStatus
  }

  return (
    <InquiryContext.Provider value={value}>
      {children}
    </InquiryContext.Provider>
  )
}

// Hook to use the context
export function useInquiry() {
  const context = useContext(InquiryContext)
  if (context === undefined) {
    throw new Error('useInquiry must be used within an InquiryProvider')
  }
  return context
}
