'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import {
  Shield,
  Search,
  CheckCircle,
  XCircle,
  Loader2,
  FileText,
  Building,
  Calendar,
  User,
  Link as LinkIcon,
  ArrowLeft,
} from 'lucide-react'

interface VerificationResult {
  isValid: boolean
  certificate?: {
    id: string
    patientName: string
    certificateType: string
    issuedBy: string
    issueDate: string
    expiryDate?: string
    description: string
    status: string
  }
  blockchain?: {
    hash: string
    transactionId: string
    blockNumber: number
    timestamp: number
  }
  message: string
}

function VerifyPageContent() {
  const searchParams = useSearchParams()
  const [hash, setHash] = useState('')
  const [isVerifying, setIsVerifying] = useState(false)
  const [result, setResult] = useState<VerificationResult | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const hashParam = searchParams.get('hash')
    if (hashParam) {
      setHash(hashParam)
      handleVerify(hashParam)
    }
  }, [searchParams])

  const handleVerify = async (hashToVerify?: string) => {
    const verifyHash = hashToVerify || hash
    if (!verifyHash.trim()) {
      setError('Please enter a certificate hash')
      return
    }

    setError('')
    setResult(null)
    setIsVerifying(true)

    try {
      const res = await fetch('/api/certificates/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hash: verifyHash }),
      })

      const data = await res.json()
      setResult(data)
    } catch {
      setError('Verification failed. Please try again.')
    } finally {
      setIsVerifying(false)
    }
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="font-bold text-lg text-foreground">HealthCert Verify</h1>
              <p className="text-xs text-muted-foreground">Public Verification</p>
            </div>
          </Link>
          <Link href="/login">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Login
            </Button>
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">Verify Health Certificate</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Enter the certificate hash to verify its authenticity on the blockchain. No login
            required.
          </p>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5 text-primary" />
              Certificate Verification
            </CardTitle>
            <CardDescription>
              Paste the blockchain hash of the certificate you want to verify
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <Input
                placeholder="Enter certificate hash (e.g., 0x7f83b1657ff1fc53...)"
                value={hash}
                onChange={(e) => setHash(e.target.value)}
                className="flex-1 font-mono text-sm"
              />
              <Button onClick={() => handleVerify()} disabled={isVerifying}>
                {isVerifying ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Search className="h-4 w-4 mr-2" />
                    Verify
                  </>
                )}
              </Button>
            </div>

            {error && (
              <Alert variant="destructive" className="mt-4">
                <XCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="mt-4 p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground">
                <strong>Demo hashes to try:</strong>
              </p>
              <ul className="text-xs font-mono text-muted-foreground mt-2 space-y-1">
                <li className="cursor-pointer hover:text-primary" onClick={() => setHash('0x7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069')}>
                  0x7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069
                </li>
                <li className="cursor-pointer hover:text-primary" onClick={() => setHash('0x2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae')}>
                  0x2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {result && (
          <Card
            className={
              result.isValid
                ? 'border-success bg-success/5'
                : 'border-destructive bg-destructive/5'
            }
          >
            <CardHeader>
              <div className="flex items-center gap-3">
                {result.isValid ? (
                  <div className="p-3 bg-success/10 rounded-full">
                    <CheckCircle className="h-8 w-8 text-success" />
                  </div>
                ) : (
                  <div className="p-3 bg-destructive/10 rounded-full">
                    <XCircle className="h-8 w-8 text-destructive" />
                  </div>
                )}
                <div>
                  <CardTitle
                    className={result.isValid ? 'text-success' : 'text-destructive'}
                  >
                    {result.isValid ? 'Certificate Verified' : 'Verification Failed'}
                  </CardTitle>
                  <CardDescription>{result.message}</CardDescription>
                </div>
              </div>
            </CardHeader>

            {result.isValid && result.certificate && (
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-semibold text-foreground flex items-center gap-2">
                      <FileText className="h-5 w-5 text-primary" />
                      Certificate Details
                    </h3>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <User className="h-4 w-4 text-muted-foreground mt-1" />
                        <div>
                          <p className="text-sm text-muted-foreground">Patient Name</p>
                          <p className="font-medium text-foreground">{result.certificate.patientName}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <FileText className="h-4 w-4 text-muted-foreground mt-1" />
                        <div>
                          <p className="text-sm text-muted-foreground">Certificate Type</p>
                          <p className="font-medium text-foreground">{result.certificate.certificateType}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Building className="h-4 w-4 text-muted-foreground mt-1" />
                        <div>
                          <p className="text-sm text-muted-foreground">Issued By</p>
                          <p className="font-medium text-foreground">{result.certificate.issuedBy}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Calendar className="h-4 w-4 text-muted-foreground mt-1" />
                        <div>
                          <p className="text-sm text-muted-foreground">Issue Date</p>
                          <p className="font-medium text-foreground">{formatDate(result.certificate.issueDate)}</p>
                        </div>
                      </div>
                      {result.certificate.expiryDate && (
                        <div className="flex items-start gap-3">
                          <Calendar className="h-4 w-4 text-muted-foreground mt-1" />
                          <div>
                            <p className="text-sm text-muted-foreground">Expiry Date</p>
                            <p className="font-medium text-foreground">{formatDate(result.certificate.expiryDate)}</p>
                          </div>
                        </div>
                      )}
                      <div>
                        <Badge
                          variant="default"
                          className="bg-success text-success-foreground"
                        >
                          {result.certificate.status}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-semibold text-foreground flex items-center gap-2">
                      <LinkIcon className="h-5 w-5 text-primary" />
                      Blockchain Data
                    </h3>
                    {result.blockchain && (
                      <div className="space-y-3 bg-muted p-4 rounded-lg">
                        <div>
                          <p className="text-sm text-muted-foreground">Hash</p>
                          <p className="font-mono text-xs text-foreground break-all">
                            {result.blockchain.hash}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Transaction ID</p>
                          <p className="font-mono text-xs text-foreground break-all">
                            {result.blockchain.transactionId}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Block Number</p>
                          <p className="font-medium text-foreground">{result.blockchain.blockNumber}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Timestamp</p>
                          <p className="font-medium text-foreground">
                            {new Date(result.blockchain.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    <strong>Description:</strong> {result.certificate.description}
                  </p>
                </div>
              </CardContent>
            )}
          </Card>
        )}

        <div className="mt-12 text-center">
          <p className="text-sm text-muted-foreground">
            This verification is powered by blockchain technology. Each certificate hash is unique
            and tamper-proof.
          </p>
        </div>
      </main>
    </div>
  )
}

export default function VerifyPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    }>
      <VerifyPageContent />
    </Suspense>
  )
}
