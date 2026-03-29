import * as React from "react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Shield, Fingerprint, MessageSquare, UserCircle, KeyRound, Copy, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/components/auth-provider";
import { useToast } from "@/hooks/use-toast";
import {
  useRequestChallenge,
  useVerifyChallenge,
  useRequestOtp,
  useVerifyOtp,
} from "@workspace/api-client-react";

const DEMO_ACCOUNTS = [
  {
    label: "Admin",
    studentId: "ADM001",
    name: "Admin User",
    role: "admin",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-200",
    icon: "🛡️",
  },
  {
    label: "Student",
    studentId: "STU001",
    name: "Jane Smith",
    role: "student",
    badgeColor: "bg-blue-100 text-blue-800 border-blue-200",
    icon: "🎓",
  },
];

export default function Login() {
  const [mode, setMode] = useState<"biometric" | "otp">("biometric");
  const [studentId, setStudentId] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [demoOtp, setDemoOtp] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [, setLocation] = useLocation();
  const { setToken } = useAuth();
  const { toast } = useToast();

  const challengeMutation = useRequestChallenge();
  const verifyMutation = useVerifyChallenge();
  const requestOtpMutation = useRequestOtp();
  const verifyOtpMutation = useVerifyOtp();

  const isPending =
    challengeMutation.isPending ||
    verifyMutation.isPending ||
    requestOtpMutation.isPending ||
    verifyOtpMutation.isPending;

  const fillDemo = (id: string) => {
    setStudentId(id);
    setOtpSent(false);
    setDemoOtp(null);
    setOtp("");
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleBiometricLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId) return toast({ title: "Student ID required", variant: "destructive" });
    try {
      const challengeRes = await challengeMutation.mutateAsync({ data: { student_id: studentId } });
      toast({ title: "Touch ID / Face ID", description: "Simulating biometric verification..." });
      await new Promise((r) => setTimeout(r, 1200));
      const verifyRes = await verifyMutation.mutateAsync({
        data: { student_id: studentId, challenge: challengeRes.challenge },
      });
      setToken(verifyRes.token);
      toast({ title: "Login successful", description: "Welcome back." });
      setLocation("/dashboard");
    } catch (err: any) {
      toast({ title: "Authentication Failed", description: err.message || "Invalid credentials", variant: "destructive" });
    }
  };

  const handleOtpRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId) return toast({ title: "Student ID required", variant: "destructive" });
    try {
      const res = await requestOtpMutation.mutateAsync({ data: { student_id: studentId } });
      setOtpSent(true);
      // Parse OTP from demo message: "OTP sent (demo: 123456)"
      const match = res.message?.match(/demo:\s*(\d{6})/);
      if (match) {
        const extracted = match[1];
        setDemoOtp(extracted);
        setOtp(extracted);
      }
      toast({ title: "OTP Generated", description: "Demo OTP shown below — copy and paste it." });
    } catch (err: any) {
      toast({ title: "Failed to send OTP", description: err.message || "User not found", variant: "destructive" });
    }
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp) return toast({ title: "OTP required", variant: "destructive" });
    try {
      const verifyRes = await verifyOtpMutation.mutateAsync({ data: { student_id: studentId, otp } });
      setToken(verifyRes.token);
      toast({ title: "Login successful", description: "Welcome back." });
      setLocation("/dashboard");
    } catch (err: any) {
      toast({ title: "Invalid OTP", description: err.message || "Please try again", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-background">
      {/* Left panel */}
      <div className="hidden lg:flex w-1/2 relative overflow-hidden bg-primary items-center justify-center">
        <img
          src={`${import.meta.env.BASE_URL}images/auth-hero.png`}
          alt="Auth background"
          className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-overlay"
        />
        <div className="relative z-10 p-12 text-white max-w-xl">
          <img
            src={`${import.meta.env.BASE_URL}images/logo-shield.png`}
            alt="Campus Shield Logo"
            className="w-24 h-24 mb-8 drop-shadow-2xl"
          />
          <h1 className="font-serif text-5xl font-bold mb-6 leading-tight">
            Secure, Passwordless Campus Access
          </h1>
          <p className="text-primary-foreground/80 text-lg leading-relaxed">
            The future of academic infrastructure. Access your student portals, course materials, and administrative tools instantly without passwords.
          </p>
        </div>
      </div>

      {/* Right panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 overflow-y-auto">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <Shield className="w-12 h-12 text-primary mx-auto mb-4 lg:hidden" />
            <h2 className="text-3xl font-bold text-foreground">Welcome Back</h2>
            <p className="text-muted-foreground mt-2">Sign in to your campus account</p>
          </div>

          {/* Demo Credentials Panel */}
          <div className="rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5 p-4 space-y-3">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold uppercase tracking-widest text-primary/70">Demo Accounts</span>
              <span className="flex-1 h-px bg-primary/20" />
              <span className="text-xs text-muted-foreground">Click to use</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.studentId}
                  type="button"
                  onClick={() => fillDemo(acc.studentId)}
                  className="group flex flex-col items-start gap-1.5 rounded-xl border bg-white p-3 text-left shadow-sm hover:border-primary hover:shadow-md transition-all duration-150 active:scale-95"
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="text-lg">{acc.icon}</span>
                    {copiedId === acc.studentId ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    )}
                  </div>
                  <div>
                    <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full border ${acc.badgeColor} mb-1`}>
                      {acc.label}
                    </span>
                    <p className="text-xs font-medium text-foreground">{acc.name}</p>
                    <p className="text-xs text-muted-foreground font-mono">{acc.studentId}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Login Form */}
          <div className="bg-white rounded-3xl border shadow-sm p-8 space-y-6">
            {/* Mode Toggle */}
            <div className="flex p-1 bg-muted/50 rounded-xl">
              <button
                onClick={() => { setMode("biometric"); setOtpSent(false); setDemoOtp(null); }}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-lg transition-all ${mode === "biometric" ? "bg-white shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                <Fingerprint className="w-4 h-4" />
                Biometric
              </button>
              <button
                onClick={() => setMode("otp")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold rounded-lg transition-all ${mode === "otp" ? "bg-white shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                <MessageSquare className="w-4 h-4" />
                OTP
              </button>
            </div>

            {mode === "biometric" ? (
              <form onSubmit={handleBiometricLogin} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Student ID</label>
                  <Input
                    placeholder="Enter your ID (e.g., ADM001)"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    icon={<UserCircle className="w-5 h-5" />}
                    autoFocus
                  />
                </div>
                <Button type="submit" className="w-full" size="lg" isLoading={isPending}>
                  <Fingerprint className="mr-2 w-5 h-5" />
                  Authenticate
                </Button>
              </form>
            ) : (
              <div className="space-y-5">
                {!otpSent ? (
                  <form onSubmit={handleOtpRequest} className="space-y-5">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Student ID</label>
                      <Input
                        placeholder="Enter your ID (e.g., STU001)"
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        icon={<UserCircle className="w-5 h-5" />}
                        autoFocus
                      />
                    </div>
                    <Button type="submit" className="w-full" size="lg" isLoading={isPending}>
                      Request Access Code
                    </Button>
                  </form>
                ) : (
                  <div className="space-y-5">
                    {/* Demo OTP display */}
                    {demoOtp && (
                      <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-center">
                        <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 mb-1">Demo OTP Code</p>
                        <p className="text-3xl font-mono font-bold tracking-[0.3em] text-amber-900">{demoOtp}</p>
                        <p className="text-xs text-amber-600 mt-1">This is pre-filled below for your convenience</p>
                      </div>
                    )}
                    <form onSubmit={handleOtpVerify} className="space-y-5">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">6-Digit Code</label>
                        <Input
                          placeholder="• • • • • •"
                          value={otp}
                          onChange={(e) => setOtp(e.target.value)}
                          icon={<KeyRound className="w-5 h-5" />}
                          maxLength={6}
                          autoFocus
                        />
                      </div>
                      <Button type="submit" className="w-full" size="lg" isLoading={isPending}>
                        Verify Code
                      </Button>
                      <button
                        type="button"
                        onClick={() => { setOtpSent(false); setDemoOtp(null); setOtp(""); }}
                        className="w-full text-sm text-primary hover:underline text-center"
                      >
                        Use a different ID
                      </button>
                    </form>
                  </div>
                )}
              </div>
            )}
          </div>

          <p className="text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link href="/register" className="font-semibold text-primary hover:underline">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
