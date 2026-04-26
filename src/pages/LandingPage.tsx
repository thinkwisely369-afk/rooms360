import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, BarChart3, CalendarDays, Users, Shield, ArrowRight, Check, ImageIcon, Upload, Clock } from 'lucide-react';
import LogoCropDialog from '@/components/LogoCropDialog';

const plans = [
  { id: 'starter', name: 'Starter', price: 9000, period: '/Year', rooms: '1-25 rooms', features: ['Room Management', 'Reservations', 'Basic Reports'] },
  { id: 'professional', name: 'Professional', price: 12000, period: ' per year', rooms: '26-100 rooms', features: ['Everything in Starter', 'Guest CRM', 'POS & Billing', 'Analytics Dashboard'] },
  { id: 'enterprise', name: 'Enterprise', price: 15000, period: '/year', rooms: 'Unlimited rooms', features: ['Everything in Professional', 'Multi-property', 'API Access', 'Priority Support'] },
];

export default function LandingPage() {
  const [view, setView] = useState<'landing' | 'login' | 'signup' | 'pending'>('landing');
  const [signupStep, setSignupStep] = useState(1);
  const [selectedPlan, setSelectedPlan] = useState('professional');
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [signupForm, setSignupForm] = useState({ name: '', email: '', password: '', hotelName: '' });
  const [logoBlob, setLogoBlob] = useState<Blob | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [cropOpen, setCropOpen] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(loginForm.email, loginForm.password);
    setLoading(false);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message ?? 'Invalid email or password. Please try again.');
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (signupStep === 1) {
      setSignupStep(2);
      return;
    }
    setLoading(true);
    const result = await signup({ ...signupForm, plan: selectedPlan, logoBlob: logoBlob ?? undefined });
    setLoading(false);
    if (result.status === 'pending') {
      setView('pending');
    } else {
      setError(result.message ?? 'Registration failed. Please check your details and try again.');
    }
  };

  if (view === 'pending') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-10 pb-10 space-y-4">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30">
              <Clock className="h-8 w-8 text-amber-600" />
            </div>
            <h2 className="text-xl font-bold">Registration Submitted</h2>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Your account for <strong>{signupForm.hotelName}</strong> is pending admin approval.
              Once approved, you will receive an email at <strong>{signupForm.email}</strong> with your login credentials.
            </p>
            <Button variant="outline" className="mt-2" onClick={() => setView('login')}>
              Back to Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (view === 'login') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
              <Building2 className="h-6 w-6 text-primary-foreground" />
            </div>
            <CardTitle className="text-2xl">Welcome back</CardTitle>
            <CardDescription>Sign in to your hotel dashboard</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              {error && <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="Enter your email" value={loginForm.email} onChange={e => setLoginForm(p => ({ ...p, email: e.target.value }))} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" placeholder="Enter your password" value={loginForm.password} onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))} required />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>{loading ? 'Signing in...' : 'Sign In'}</Button>
              <p className="text-center text-sm text-muted-foreground">
                Don't have an account?{' '}
                <button type="button" className="text-primary hover:underline font-medium" onClick={() => setView('signup')}>Sign up</button>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (view === 'signup') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-lg">
          <CardHeader className="text-center">
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
              <Building2 className="h-6 w-6 text-primary-foreground" />
            </div>
            <CardTitle className="text-2xl">Create your account</CardTitle>
            <CardDescription>Step {signupStep} of 2 — {signupStep === 1 ? 'Your details' : 'Choose a plan'}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSignup} className="space-y-4">
              {error && signupStep === 2 && (
                <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
              )}
              {signupStep === 1 ? (
                <>
                  <div className="space-y-2">
                    <Label>Your Name</Label>
                    <Input placeholder="Enter your full name" value={signupForm.name} onChange={e => setSignupForm(p => ({ ...p, name: e.target.value }))} required />
                  </div>
                  <div className="space-y-2">
                    <Label>Hotel / Property Name</Label>
                    <Input placeholder="Enter your hotel name" value={signupForm.hotelName} onChange={e => setSignupForm(p => ({ ...p, hotelName: e.target.value }))} required />
                  </div>
                  <div className="space-y-2">
                    <Label>Hotel Logo <span className="text-muted-foreground font-normal">(optional)</span></Label>
                    <div className="flex items-center gap-3">
                      <div className="h-14 w-14 rounded-lg border-2 border-dashed border-border flex items-center justify-center overflow-hidden bg-muted/30 shrink-0">
                        {logoPreview
                          ? <img src={logoPreview} alt="Logo preview" className="h-full w-full object-contain" />
                          : <ImageIcon className="h-5 w-5 text-muted-foreground" />}
                      </div>
                      <div className="flex gap-2">
                        <Button type="button" size="sm" variant="outline" onClick={() => setCropOpen(true)}>
                          <Upload className="h-3.5 w-3.5 mr-1" />{logoBlob ? 'Change' : 'Upload'}
                        </Button>
                        {logoBlob && (
                          <Button type="button" size="sm" variant="ghost" onClick={() => { setLogoBlob(null); setLogoPreview(null); }}>Remove</Button>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">Saved to your account — used automatically on invoices.</p>
                  </div>
                  <LogoCropDialog
                    open={cropOpen}
                    onClose={() => setCropOpen(false)}
                    onSave={(blob, preview) => { setLogoBlob(blob); setLogoPreview(preview); }}
                  />
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input type="email" placeholder="Enter your email" value={signupForm.email} onChange={e => setSignupForm(p => ({ ...p, email: e.target.value }))} required />
                  </div>
                  <div className="space-y-2">
                    <Label>Password</Label>
                    <Input type="password" placeholder="Min. 8 characters" minLength={8} value={signupForm.password} onChange={e => setSignupForm(p => ({ ...p, password: e.target.value }))} required />
                  </div>
                </>
              ) : (
                <div className="grid gap-3">
                  {plans.map(plan => (
                    <button
                      key={plan.id}
                      type="button"
                      className={`flex items-start gap-3 sm:gap-4 rounded-lg border-2 p-3 sm:p-4 text-left transition-colors ${selectedPlan === plan.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30'}`}
                      onClick={() => setSelectedPlan(plan.id)}
                    >
                      <div className={`mt-0.5 flex shrink-0 h-5 w-5 items-center justify-center rounded-full border-2 ${selectedPlan === plan.id ? 'border-primary bg-primary' : 'border-muted-foreground'}`}>
                        {selectedPlan === plan.id && <Check className="h-3 w-3 text-primary-foreground" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between mb-1 sm:mb-0">
                          <span className="font-semibold text-base">{plan.name}</span>
                          <span className="text-base sm:text-lg font-bold mt-0.5 sm:mt-0 whitespace-nowrap">LKR {plan.price}<span className="text-[13px] sm:text-sm font-normal text-muted-foreground">{plan.period}</span></span>
                        </div>
                        <p className="text-sm text-muted-foreground">{plan.rooms}</p>
                        <ul className="mt-2 space-y-1">
                          {plan.features.map(f => (
                            <li key={f} className="flex items-center gap-1.5 text-sm text-muted-foreground">
                              <Check className="h-3 w-3 text-primary" />{f}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </button>
                  ))}
                </div>
              )}
              <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3">
                {signupStep === 2 && (
                  <Button type="button" variant="outline" className="w-full sm:flex-1" onClick={() => setSignupStep(1)}>Back</Button>
                )}
                <Button type="submit" className="w-full sm:flex-1" disabled={loading}>
                  {loading ? 'Please wait...' : signupStep === 1 ? 'Continue' : 'Start Free Trial'}
                  {!loading && <ArrowRight className="ml-1 h-4 w-4" />}
                </Button>
              </div>
              <p className="text-center text-sm text-muted-foreground">
                Already have an account?{' '}
                <button type="button" className="text-primary hover:underline font-medium" onClick={() => { setView('login'); setSignupStep(1); }}>Sign in</button>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Landing page
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="mx-auto max-w-6xl flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Building2 className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold">HotelOS</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Button variant="ghost" className="px-2 sm:px-4 text-sm sm:text-base h-9 sm:h-10" onClick={() => setView('login')}>Sign In</Button>
            <Button className="h-9 sm:h-10 px-3 sm:px-4 text-sm sm:text-base" onClick={() => setView('signup')}>Get Started</Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16 sm:py-24 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border bg-card px-3 sm:px-4 py-1 sm:py-1.5 text-xs sm:text-sm text-muted-foreground mb-6">
          <Shield className="h-3.5 w-3.5 shrink-0" /> Multi-tenant cloud HMS
        </div>
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-tight mb-6">
          The Operating System<br />
          <span className="text-gradient">for Modern Hotels</span>
        </h1>
        <p className="mx-auto max-w-2xl text-base sm:text-lg text-muted-foreground mb-8 sm:mb-10 px-2 sm:px-0">
          Manage rooms, reservations, guests, billing, and analytics from a single dashboard. Built for hotels that demand efficiency.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 w-full max-w-md mx-auto sm:max-w-none">
          <Button size="lg" className="w-full sm:w-auto" onClick={() => setView('signup')}>
            Start Free Trial <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
          <Button size="lg" variant="outline" className="w-full sm:w-auto" onClick={() => setView('login')}>
            View Demo
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: CalendarDays, title: 'Smart Reservations', desc: 'Drag-and-drop calendar with real-time availability' },
            { icon: Building2, title: 'Room Management', desc: 'Live room grid with housekeeping status tracking' },
            { icon: Users, title: 'Guest CRM', desc: 'Full guest profiles with preferences and visit history' },
            { icon: BarChart3, title: 'Revenue Analytics', desc: 'Occupancy, ADR, and RevPAR at a glance' },
          ].map(f => (
            <Card key={f.title} className="border bg-card">
              <CardContent className="p-6">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <f.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-semibold mb-1">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <h2 className="text-3xl font-bold text-center mb-10">Simple Pricing</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map(plan => (
            <Card key={plan.id} className={`border ${plan.id === 'professional' ? 'border-primary shadow-lg ring-1 ring-primary/20' : ''}`}>
              <CardHeader>
                <CardTitle>{plan.name}</CardTitle>
                <CardDescription>{plan.rooms}</CardDescription>
                <div className="text-3xl font-bold mt-2">LKR {plan.price}<span className="text-base font-normal text-muted-foreground">{plan.period}</span></div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-primary" />{f}
                    </li>
                  ))}
                </ul>
                <Button className="w-full mt-6" variant={plan.id === 'professional' ? 'default' : 'outline'} onClick={() => { setSelectedPlan(plan.id); setView('signup'); }}>
                  Choose {plan.name}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
