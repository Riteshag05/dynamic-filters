import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { formatCurrency } from '@/filter-system'
import type { Column } from '@/components/DataTable'
import { formatDate } from '@/lib/formatDate'
import type { Employee } from './types'

/** Render an array of skills as chips, collapsing the overflow into a "+N" tag. */
function renderSkills(skills: string[], max = 3) {
  const visible = skills.slice(0, max)
  const overflow = skills.length - visible.length
  return (
    <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap' }}>
      {visible.map((skill) => (
        <Chip key={skill} label={skill} variant="outlined" />
      ))}
      {overflow > 0 && <Chip label={`+${overflow}`} variant="outlined" color="primary" />}
    </Stack>
  )
}

export const employeeColumns: Column<Employee>[] = [
  {
    key: 'name',
    header: 'Employee',
    render: (row) => (
      <Box>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {row.name}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {row.email}
        </Typography>
      </Box>
    ),
  },
  {
    key: 'department',
    header: 'Department',
    render: (row) => <Chip label={row.department} variant="outlined" />,
  },
  { key: 'role', header: 'Role' },
  {
    key: 'salary',
    header: 'Salary',
    align: 'right',
    render: (row) => formatCurrency(row.salary, 'USD'),
  },
  {
    key: 'address.city',
    header: 'Location',
    render: (row) => (
      <Box>
        <Typography variant="body2">{row.address.city}</Typography>
        <Typography variant="caption" color="text.secondary">
          {row.address.state}, {row.address.country}
        </Typography>
      </Box>
    ),
  },
  {
    key: 'skills',
    header: 'Skills',
    sortable: false,
    render: (row) => renderSkills(row.skills),
  },
  {
    key: 'isActive',
    header: 'Status',
    render: (row) => (
      <Chip
        label={row.isActive ? 'Active' : 'Inactive'}
        color={row.isActive ? 'success' : 'default'}
        variant={row.isActive ? 'filled' : 'outlined'}
      />
    ),
  },
  { key: 'projects', header: 'Projects', align: 'right' },
  {
    key: 'performanceRating',
    header: 'Rating',
    align: 'right',
    render: (row) => `${row.performanceRating.toFixed(1)} ★`,
  },
  {
    key: 'joinDate',
    header: 'Joined',
    render: (row) => formatDate(row.joinDate),
  },
  {
    key: 'lastReview',
    header: 'Last review',
    render: (row) => formatDate(row.lastReview),
  },
]
