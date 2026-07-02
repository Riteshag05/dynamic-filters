/**
 * Deterministic sample-data generator.
 *
 * Produces the two local datasets used by the demo (employees + transactions).
 * A small seeded PRNG keeps the output stable across runs, so the committed
 * JSON only changes when this script does.
 *
 * Usage: `npm run generate:data`
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const outDir = resolve(dirname(fileURLToPath(import.meta.url)), '../src/data')
mkdirSync(outDir, { recursive: true })

// Seeded linear congruential generator → reproducible "randomness".
let seed = 20260702
const rand = () => {
  seed = (seed * 1103515245 + 12345) & 0x7fffffff
  return seed / 0x7fffffff
}
const pick = (list) => list[Math.floor(rand() * list.length)]
const pickSome = (list, min, max) => {
  const count = min + Math.floor(rand() * (max - min + 1))
  const pool = [...list]
  const chosen = []
  while (chosen.length < count && pool.length) {
    chosen.push(pool.splice(Math.floor(rand() * pool.length), 1)[0])
  }
  return chosen
}
const round = (value, dp = 0) => {
  const f = 10 ** dp
  return Math.round(value * f) / f
}
const isoDate = (date) => date.toISOString().slice(0, 10)
const daysAgo = (n) => isoDate(new Date(Date.UTC(2026, 6, 2) - n * 86400000))

// ---------------------------------------------------------------------------
// Employees
// ---------------------------------------------------------------------------

const firstNames = [
  'John', 'Sarah', 'Michael', 'Priya', 'David', 'Emily', 'Carlos', 'Aisha', 'Liam', 'Sofia',
  'Noah', 'Mia', 'Wei', 'Fatima', 'James', 'Olivia', 'Diego', 'Hana', 'Ethan', 'Grace',
  'Omar', 'Chloe', 'Yuki', 'Lucas', 'Nina', 'Arjun', 'Emma', 'Tariq', 'Isla', 'Mateo',
]
const lastNames = [
  'Smith', 'Johnson', 'Patel', 'Garcia', 'Chen', 'Kim', 'Nguyen', 'Brown', 'Okafor', 'Rossi',
  'Muller', 'Silva', 'Khan', 'Anderson', 'Lopez', 'Yamamoto', 'Cohen', 'Dubois', 'Novak', 'Reyes',
]

const departments = [
  { name: 'Engineering', roles: ['Software Engineer', 'Senior Developer', 'Staff Engineer', 'Engineering Manager'], base: 95000, skills: ['React', 'TypeScript', 'Node.js', 'GraphQL', 'Go', 'AWS', 'Docker', 'Kubernetes', 'Python'] },
  { name: 'Design', roles: ['Product Designer', 'UX Researcher', 'Design Lead'], base: 82000, skills: ['Figma', 'Prototyping', 'User Research', 'Design Systems', 'Accessibility'] },
  { name: 'Product', roles: ['Product Manager', 'Senior PM', 'Group PM'], base: 105000, skills: ['Product Strategy', 'Roadmapping', 'Analytics', 'SQL', 'Stakeholder Mgmt'] },
  { name: 'Sales', roles: ['Account Executive', 'Sales Manager', 'SDR'], base: 70000, skills: ['Salesforce', 'Negotiation', 'CRM', 'Prospecting'] },
  { name: 'Marketing', roles: ['Marketing Specialist', 'Content Lead', 'Growth Marketer'], base: 68000, skills: ['SEO', 'Content', 'Analytics', 'Paid Ads', 'Copywriting'] },
  { name: 'Finance', roles: ['Financial Analyst', 'Controller', 'Accountant'], base: 78000, skills: ['Excel', 'Tableau', 'Forecasting', 'SQL', 'Accounting'] },
  { name: 'Data', roles: ['Data Analyst', 'Data Scientist', 'ML Engineer'], base: 98000, skills: ['Python', 'SQL', 'Tableau', 'Machine Learning', 'Spark'] },
  { name: 'Support', roles: ['Support Specialist', 'Support Lead'], base: 58000, skills: ['Zendesk', 'Troubleshooting', 'Communication', 'SQL'] },
]

const locations = [
  { city: 'San Francisco', state: 'CA', country: 'USA' },
  { city: 'New York', state: 'NY', country: 'USA' },
  { city: 'Austin', state: 'TX', country: 'USA' },
  { city: 'Seattle', state: 'WA', country: 'USA' },
  { city: 'Boston', state: 'MA', country: 'USA' },
  { city: 'Denver', state: 'CO', country: 'USA' },
  { city: 'Chicago', state: 'IL', country: 'USA' },
  { city: 'Toronto', state: 'ON', country: 'Canada' },
  { city: 'London', state: 'England', country: 'UK' },
  { city: 'Berlin', state: 'Berlin', country: 'Germany' },
  { city: 'Bangalore', state: 'KA', country: 'India' },
  { city: 'Sydney', state: 'NSW', country: 'Australia' },
]

const EMPLOYEE_COUNT = 56
const employees = Array.from({ length: EMPLOYEE_COUNT }, (_, index) => {
  const first = firstNames[index % firstNames.length]
  const last = lastNames[(index * 7 + Math.floor(index / firstNames.length)) % lastNames.length]
  const dept = departments[index % departments.length]
  const role = pick(dept.roles)
  const seniority = role.includes('Manager') || role.includes('Lead') || role.includes('Staff') ? 1.35 : 1
  const salary = round((dept.base + rand() * 45000) * seniority, -3)
  const location = pick(locations)

  // Spread join dates across 2017–2024.
  const joinYear = 2017 + Math.floor(rand() * 8)
  const joinMonth = 1 + Math.floor(rand() * 12)
  const joinDay = 1 + Math.floor(rand() * 27)

  // Most reviews within the last two years; ~1 in 5 within the last 30 days,
  // and a few more within 90 days, so relative-date filters return results.
  let lastReview
  const bucket = rand()
  if (bucket < 0.2) lastReview = daysAgo(Math.floor(rand() * 30))
  else if (bucket < 0.4) lastReview = daysAgo(31 + Math.floor(rand() * 60))
  else lastReview = daysAgo(120 + Math.floor(rand() * 600))

  return {
    id: index + 1,
    name: `${first} ${last}`,
    email: `${first}.${last}@company.com`.toLowerCase(),
    department: dept.name,
    role,
    salary,
    joinDate: `${joinYear}-${String(joinMonth).padStart(2, '0')}-${String(joinDay).padStart(2, '0')}`,
    isActive: rand() > 0.22,
    skills: pickSome(dept.skills, 2, 5),
    address: location,
    projects: Math.floor(rand() * 9),
    lastReview,
    performanceRating: round(3 + rand() * 2, 1),
  }
})

// ---------------------------------------------------------------------------
// Transactions (second, structurally different table — proves reusability)
// ---------------------------------------------------------------------------

const customers = [
  'Acme Corp', 'Globex', 'Initech', 'Umbrella Co', 'Wayne Enterprises', 'Stark Industries',
  'Wonka Inc', 'Soylent Ltd', 'Hooli', 'Pied Piper', 'Cyberdyne', 'Tyrell Corp',
]
const merchants = [
  { name: 'Amazon', category: 'Retail' },
  { name: 'Uber', category: 'Travel' },
  { name: 'Whole Foods', category: 'Groceries' },
  { name: 'Delta Airlines', category: 'Travel' },
  { name: 'Apple Store', category: 'Electronics' },
  { name: 'Starbucks', category: 'Dining' },
  { name: 'Shell', category: 'Fuel' },
  { name: 'Netflix', category: 'Entertainment' },
]
const paymentMethods = ['Card', 'Bank Transfer', 'UPI', 'Wallet']
const statuses = ['Completed', 'Pending', 'Failed', 'Refunded']
const tagPool = ['recurring', 'high-value', 'international', 'flagged', 'first-time', 'promo']

const TRANSACTION_COUNT = 40
const transactions = Array.from({ length: TRANSACTION_COUNT }, (_, index) => {
  const status = pick(statuses)
  const isRefunded = status === 'Refunded'
  const merchant = pick(merchants)
  const daysBack = Math.floor(rand() * 200)

  return {
    id: index + 1,
    reference: `TXN-${String(10240 + index)}`,
    customer: pick(customers),
    amount: round(15 + rand() * 4800, 2),
    currency: 'USD',
    paymentMethod: pick(paymentMethods),
    status,
    isRefunded,
    createdAt: daysAgo(daysBack),
    merchant,
    tags: pickSome(tagPool, 0, 3),
  }
})

// ---------------------------------------------------------------------------

writeFileSync(resolve(outDir, 'employees.json'), `${JSON.stringify(employees, null, 2)}\n`)
writeFileSync(resolve(outDir, 'transactions.json'), `${JSON.stringify(transactions, null, 2)}\n`)

console.log(`Wrote ${employees.length} employees and ${transactions.length} transactions to ${outDir}`)
