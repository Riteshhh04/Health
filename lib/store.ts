import { User, Certificate } from './types'

// In-memory store (simulating MongoDB)
// In production, this would be replaced with actual MongoDB operations

const users: Map<string, User> = new Map()
const certificates: Map<string, Certificate> = new Map()
const verificationTokens: Map<string, string> = new Map() // token -> userId

// Initialize with admin user
const adminUser: User = {
  id: 'admin-001',
  email: 'admin@healthcare.com',
  name: 'System Administrator',
  password: 'admin123', // In production, this would be hashed
  role: 'admin',
  isVerified: true,
  createdAt: new Date(),
}
users.set(adminUser.id, adminUser)

// Sample patients for demo
const samplePatients: User[] = [
  {
    id: 'patient-001',
    email: 'john.doe@email.com',
    name: 'John Doe',
    password: 'password123',
    role: 'patient',
    isVerified: true,
    createdAt: new Date('2024-01-15'),
  },
  {
    id: 'patient-002',
    email: 'jane.smith@email.com',
    name: 'Jane Smith',
    password: 'password123',
    role: 'patient',
    isVerified: true,
    createdAt: new Date('2024-02-20'),
  },
  {
    id: 'patient-003',
    email: 'mike.johnson@email.com',
    name: 'Mike Johnson',
    password: 'password123',
    role: 'patient',
    isVerified: false,
    createdAt: new Date('2024-03-10'),
  },
]

samplePatients.forEach((p) => users.set(p.id, p))

// Sample certificates
const sampleCertificates: Certificate[] = [
  {
    id: 'cert-001',
    patientId: 'patient-001',
    patientName: 'John Doe',
    patientEmail: 'john.doe@email.com',
    certificateType: 'COVID-19 Vaccination',
    issuedBy: 'City General Hospital',
    issueDate: new Date('2024-01-20'),
    description: 'Full vaccination course completed - Pfizer-BioNTech',
    blockchainHash: '0x7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069',
    transactionId: '0xabc123def456...',
    status: 'verified',
    createdAt: new Date('2024-01-20'),
  },
  {
    id: 'cert-002',
    patientId: 'patient-001',
    patientName: 'John Doe',
    patientEmail: 'john.doe@email.com',
    certificateType: 'Medical Fitness Certificate',
    issuedBy: 'HealthCare Plus Clinic',
    issueDate: new Date('2024-02-15'),
    expiryDate: new Date('2025-02-15'),
    description: 'Annual medical fitness examination - All parameters normal',
    blockchainHash: '0x2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae',
    transactionId: '0xdef789ghi012...',
    status: 'verified',
    createdAt: new Date('2024-02-15'),
  },
  {
    id: 'cert-003',
    patientId: 'patient-002',
    patientName: 'Jane Smith',
    patientEmail: 'jane.smith@email.com',
    certificateType: 'Blood Donation Certificate',
    issuedBy: 'Red Cross Blood Bank',
    issueDate: new Date('2024-03-01'),
    description: 'Voluntary blood donation - Type O+',
    blockchainHash: '0x3fdba35f04dc8c462986c992bcf875546257113072a909c162f7e470e581e278',
    transactionId: '0xghi345jkl678...',
    status: 'verified',
    createdAt: new Date('2024-03-01'),
  },
]

sampleCertificates.forEach((c) => certificates.set(c.id, c))

// User operations
export const userStore = {
  getAll: (): User[] => Array.from(users.values()),
  getById: (id: string): User | undefined => users.get(id),
  getByEmail: (email: string): User | undefined => 
    Array.from(users.values()).find((u) => u.email.toLowerCase() === email.toLowerCase()),
  create: (user: User): User => {
    users.set(user.id, user)
    return user
  },
  update: (id: string, updates: Partial<User>): User | undefined => {
    const user = users.get(id)
    if (user) {
      const updated = { ...user, ...updates }
      users.set(id, updated)
      return updated
    }
    return undefined
  },
  delete: (id: string): boolean => users.delete(id),
}

// Certificate operations
export const certificateStore = {
  getAll: (): Certificate[] => Array.from(certificates.values()),
  getById: (id: string): Certificate | undefined => certificates.get(id),
  getByPatientId: (patientId: string): Certificate[] =>
    Array.from(certificates.values()).filter((c) => c.patientId === patientId),
  getByHash: (hash: string): Certificate | undefined =>
    Array.from(certificates.values()).find((c) => c.blockchainHash === hash),
  create: (certificate: Certificate): Certificate => {
    certificates.set(certificate.id, certificate)
    return certificate
  },
  update: (id: string, updates: Partial<Certificate>): Certificate | undefined => {
    const cert = certificates.get(id)
    if (cert) {
      const updated = { ...cert, ...updates }
      certificates.set(id, updated)
      return updated
    }
    return undefined
  },
  delete: (id: string): boolean => certificates.delete(id),
}

// Verification token operations
export const tokenStore = {
  create: (token: string, userId: string): void => {
    verificationTokens.set(token, userId)
  },
  get: (token: string): string | undefined => verificationTokens.get(token),
  delete: (token: string): boolean => verificationTokens.delete(token),
}
