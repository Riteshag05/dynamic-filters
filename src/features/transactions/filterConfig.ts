import type { FieldConfig } from '@/filter-system'
import { distinctOptions } from '@/lib/deriveOptions'
import transactions from '@/data/transactions.json'

/**
 * Filter definition for the Transactions table — an entirely different schema
 * (amount ranges, payment methods, a refund flag, nested merchant, tag arrays)
 * yet it reuses the same filter system with zero code changes, driven only by
 * this config.
 */
export const transactionFilterFields: FieldConfig[] = [
  { key: 'reference', label: 'Reference', type: 'text' },
  { key: 'customer', label: 'Customer', type: 'select', options: distinctOptions(transactions, 'customer') },
  { key: 'amount', label: 'Amount', type: 'currency', currency: 'USD' },
  { key: 'paymentMethod', label: 'Payment method', type: 'select', options: distinctOptions(transactions, 'paymentMethod') },
  { key: 'status', label: 'Status', type: 'select', options: distinctOptions(transactions, 'status') },
  { key: 'isRefunded', label: 'Refunded', type: 'boolean', trueLabel: 'Refunded', falseLabel: 'Not refunded' },
  { key: 'createdAt', label: 'Date', type: 'date' },
  { key: 'merchant.name', label: 'Merchant', type: 'select', options: distinctOptions(transactions, 'merchant.name') },
  { key: 'merchant.category', label: 'Category', type: 'select', options: distinctOptions(transactions, 'merchant.category') },
  { key: 'tags', label: 'Tags', type: 'multiSelect', options: distinctOptions(transactions, 'tags') },
]
