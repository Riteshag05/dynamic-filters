/** Shape of a transaction record in the sample dataset. */
export interface Transaction {
  id: number
  reference: string
  customer: string
  amount: number
  currency: string
  paymentMethod: string
  status: string
  isRefunded: boolean
  createdAt: string
  merchant: {
    name: string
    category: string
  }
  tags: string[]
}
