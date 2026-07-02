import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { formatCurrency } from '@/filter-system'
import type { Column } from '@/components/DataTable'
import { formatDate } from '@/lib/formatDate'
import type { Transaction } from './types'

/** Map a transaction status to a semantic chip colour. */
const STATUS_COLOR: Record<string, 'success' | 'warning' | 'error' | 'default'> = {
  Completed: 'success',
  Pending: 'warning',
  Failed: 'error',
  Refunded: 'default',
}

export const transactionColumns: Column<Transaction>[] = [
  {
    key: 'reference',
    header: 'Reference',
    render: (row) => (
      <Typography variant="body2" sx={{ fontWeight: 600, fontFamily: 'monospace' }}>
        {row.reference}
      </Typography>
    ),
  },
  { key: 'customer', header: 'Customer' },
  {
    key: 'amount',
    header: 'Amount',
    align: 'right',
    render: (row) => formatCurrency(row.amount, row.currency),
  },
  { key: 'paymentMethod', header: 'Method', render: (row) => <Chip label={row.paymentMethod} variant="outlined" /> },
  {
    key: 'status',
    header: 'Status',
    render: (row) => <Chip label={row.status} color={STATUS_COLOR[row.status] ?? 'default'} />,
  },
  {
    key: 'isRefunded',
    header: 'Refunded',
    render: (row) =>
      row.isRefunded ? <Chip label="Yes" color="warning" variant="outlined" /> : <Typography variant="body2" color="text.secondary">No</Typography>,
  },
  {
    key: 'merchant.name',
    header: 'Merchant',
    render: (row) => (
      <Box>
        <Typography variant="body2">{row.merchant.name}</Typography>
        <Typography variant="caption" color="text.secondary">
          {row.merchant.category}
        </Typography>
      </Box>
    ),
  },
  {
    key: 'tags',
    header: 'Tags',
    sortable: false,
    render: (row) =>
      row.tags.length === 0 ? (
        <Typography variant="body2" color="text.disabled">—</Typography>
      ) : (
        <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap' }}>
          {row.tags.map((tag) => (
            <Chip key={tag} label={tag} variant="outlined" size="small" />
          ))}
        </Stack>
      ),
  },
  {
    key: 'createdAt',
    header: 'Date',
    render: (row) => formatDate(row.createdAt),
  },
]
