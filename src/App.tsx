import { useState } from 'react'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import { SlidersHorizontal } from 'lucide-react'
import { DatasetView } from '@/features/DatasetView'
import { employeeColumns } from '@/features/employees/columns'
import { employeeFilterFields } from '@/features/employees/filterConfig'
import type { Employee } from '@/features/employees/types'
import { transactionColumns } from '@/features/transactions/columns'
import { transactionFilterFields } from '@/features/transactions/filterConfig'
import type { Transaction } from '@/features/transactions/types'

type TabKey = 'employees' | 'transactions'

/**
 * App shell. The two tabs render the *same* `DatasetView` with different config,
 * demonstrating that the filter system is reusable across unrelated schemas.
 * Each view is keyed so its filter/sort state resets cleanly on switch.
 */
export function App() {
  const [tab, setTab] = useState<TabKey>('employees')

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="sticky" color="inherit">
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ gap: 1.5 }}>
            <Box
              sx={{
                display: 'grid',
                placeItems: 'center',
                width: 38,
                height: 38,
                borderRadius: 2,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
              }}
            >
              <SlidersHorizontal size={20} />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ lineHeight: 1.2 }}>
                Dynamic Filters
              </Typography>
              <Typography variant="caption" color="text.secondary">
                A reusable, type-safe filtering system for data tables
              </Typography>
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 3 }}>
        <Tabs
          value={tab}
          onChange={(_event, value: TabKey) => setTab(value)}
          sx={{ mb: 3 }}
          aria-label="Dataset selector"
        >
          <Tab value="employees" label="Employees" />
          <Tab value="transactions" label="Transactions" />
        </Tabs>

        {tab === 'employees' ? (
          <DatasetView<Employee>
            key="employees"
            datasetKey="employees"
            noun="employees"
            fields={employeeFilterFields}
            columns={employeeColumns}
            getRowId={(row) => row.id}
            persistKey="employees"
          />
        ) : (
          <DatasetView<Transaction>
            key="transactions"
            datasetKey="transactions"
            noun="transactions"
            fields={transactionFilterFields}
            columns={transactionColumns}
            getRowId={(row) => row.id}
            persistKey="transactions"
          />
        )}
      </Container>
    </Box>
  )
}
