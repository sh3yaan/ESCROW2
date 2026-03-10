import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Shield,
  Lock,
  Truck,
  CheckCircle2,
  ArrowRight,
  Zap,
  Eye,
  Users,
} from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold">EscrowChain</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild>
              <Link href="/auth/login">Sign In</Link>
            </Button>
            <Button asChild>
              <Link href="/auth/sign-up">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 text-balance">
            Blockchain-Powered Escrow for{' '}
            <span className="text-primary">Secure Logistics</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto text-pretty">
            Trust, transparency, and security for every delivery. Lock funds in smart escrow, 
            release only on verified delivery confirmation.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <Link href="/auth/sign-up">
                Start Using EscrowChain
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/auth/login">Sign In to Dashboard</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 bg-muted/30">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-center mb-4">How It Works</h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            A simple 4-step process that protects both buyers and sellers
          </p>
          
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">1</span>
              </div>
              <h3 className="font-semibold mb-2">Create Order</h3>
              <p className="text-sm text-muted-foreground">
                Customer creates an order and funds are locked in blockchain escrow
              </p>
            </div>
            <div className="text-center">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">2</span>
              </div>
              <h3 className="font-semibold mb-2">Driver Assignment</h3>
              <p className="text-sm text-muted-foreground">
                Admin assigns a verified driver to pick up and deliver the package
              </p>
            </div>
            <div className="text-center">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">3</span>
              </div>
              <h3 className="font-semibold mb-2">Proof Upload</h3>
              <p className="text-sm text-muted-foreground">
                Driver uploads delivery proof (photo, signature, or code)
              </p>
            </div>
            <div className="text-center">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">4</span>
              </div>
              <h3 className="font-semibold mb-2">Release Funds</h3>
              <p className="text-sm text-muted-foreground">
                Customer confirms delivery and funds are released to driver
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-center mb-4">Why EscrowChain?</h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Built with security and transparency at its core
          </p>
          
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="pt-6">
                <Lock className="h-10 w-10 text-primary mb-4" />
                <h3 className="font-semibold text-lg mb-2">Secure Escrow</h3>
                <p className="text-muted-foreground">
                  Funds are locked in blockchain-based escrow until delivery is confirmed. 
                  No party can access funds without proper verification.
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <Eye className="h-10 w-10 text-primary mb-4" />
                <h3 className="font-semibold text-lg mb-2">Full Transparency</h3>
                <p className="text-muted-foreground">
                  Every transaction is recorded on the blockchain. Track your orders, 
                  view transaction history, and audit any transfer.
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <Zap className="h-10 w-10 text-primary mb-4" />
                <h3 className="font-semibold text-lg mb-2">Instant Settlement</h3>
                <p className="text-muted-foreground">
                  Once delivery is confirmed, funds are released instantly to the driver. 
                  No waiting periods or manual processing.
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <Users className="h-10 w-10 text-primary mb-4" />
                <h3 className="font-semibold text-lg mb-2">Dispute Resolution</h3>
                <p className="text-muted-foreground">
                  Built-in dispute mechanism with admin arbitration. Fair resolution 
                  for any delivery issues or conflicts.
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <CheckCircle2 className="h-10 w-10 text-primary mb-4" />
                <h3 className="font-semibold text-lg mb-2">Proof of Delivery</h3>
                <p className="text-muted-foreground">
                  Drivers upload photo, signature, or code verification. 
                  Immutable proof stored for every delivery.
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <Truck className="h-10 w-10 text-primary mb-4" />
                <h3 className="font-semibold text-lg mb-2">Driver Rewards</h3>
                <p className="text-muted-foreground">
                  Drivers receive immediate payment upon successful delivery. 
                  Build reputation and earn more assignments.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-primary text-primary-foreground">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
            Join EscrowChain today and experience secure, transparent logistics payments.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" asChild>
              <Link href="/auth/sign-up">Create Free Account</Link>
            </Button>
            <Button size="lg" variant="outline" className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary" asChild>
              <Link href="/auth/login">Sign In</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-4">
        <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            <span className="font-semibold">EscrowChain</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Blockchain-powered escrow for secure logistics. Built for trust.
          </p>
        </div>
      </footer>
    </div>
  )
}
