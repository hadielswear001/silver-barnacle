import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { Shield, Zap, Eye, Brain, Target, Lock, ChevronRight, Terminal, Activity, AlertTriangle } from "lucide-react";
import { useLocation } from "wouter";
import { useEffect } from "react";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard");
    }
  }, [isAuthenticated, navigate]);

  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background cyber-grid overflow-hidden">
      {/* Animated top bar */}
      <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-primary to-transparent" />

      {/* Nav */}
      <nav className="border-b border-border/50 backdrop-blur-sm sticky top-0 z-50 bg-background/80">
        <div className="container flex items-center justify-between h-14">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-primary/20 border border-primary/40 flex items-center justify-center glow-green">
              <Shield className="w-4 h-4 text-primary" />
            </div>
            <span className="font-mono font-bold text-primary tracking-wider">AEGIS-AI</span>
            <span className="text-muted-foreground text-xs font-mono hidden sm:block">// CYBERSECURITY PLATFORM</span>
          </div>
          <a href={getLoginUrl()}>
            <Button size="sm" className="font-mono gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
              <Terminal className="w-3.5 h-3.5" />
              ACCESS SYSTEM
            </Button>
          </a>
        </div>
      </nav>

      {/* Hero */}
      <section className="container py-20 md:py-32 relative">
        {/* Background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/30 rounded-full px-4 py-1.5 mb-8">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="font-mono text-xs text-primary tracking-widest">AUTHORIZED SECURITY TESTING PLATFORM</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            <span className="text-foreground">AI-Powered</span>
            <br />
            <span className="text-primary font-mono">Cybersecurity</span>
            <br />
            <span className="text-foreground">Intelligence</span>
          </h1>

          <p className="text-muted-foreground text-lg md:text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
            Advanced penetration testing platform combining offensive tools, AI vulnerability analysis, OSINT intelligence, and smart defensive monitoring in one unified system.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href={getLoginUrl()}>
              <Button size="lg" className="font-mono gap-2 bg-primary text-primary-foreground hover:bg-primary/90 glow-green w-full sm:w-auto">
                <Shield className="w-4 h-4" />
                LAUNCH PLATFORM
                <ChevronRight className="w-4 h-4" />
              </Button>
            </a>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 mt-16 max-w-lg mx-auto">
            {[
              { value: "10+", label: "Security Tools" },
              { value: "AI", label: "Powered Analysis" },
              { value: "100%", label: "Authorized Use" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl font-bold font-mono text-primary">{stat.value}</div>
                <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container py-16">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-bold font-mono text-foreground mb-3">PLATFORM CAPABILITIES</h2>
          <div className="h-px w-24 bg-primary mx-auto" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              icon: Target,
              title: "Offensive Scanning",
              desc: "Nmap, Nuclei, SQLMap integration with AI-driven smart scan mode that auto-selects tools and payloads.",
              color: "text-red-400",
              bg: "bg-red-500/10 border-red-500/20",
            },
            {
              icon: Eye,
              title: "OSINT Intelligence",
              desc: "Shodan, HIBP, IntelX, DeHashed, Censys, VirusTotal, Whois, DNS, and CVE database integration.",
              color: "text-cyan-400",
              bg: "bg-cyan-500/10 border-cyan-500/20",
            },
            {
              icon: Brain,
              title: "AI Analysis Engine",
              desc: "Deep vulnerability analysis with severity scoring, real-world impact assessment, and AI-generated fix recommendations.",
              color: "text-primary",
              bg: "bg-primary/10 border-primary/20",
            },
            {
              icon: Activity,
              title: "Smart Defense",
              desc: "Anomaly detection, attack pattern recognition, suspicious input monitoring with real-time alerting.",
              color: "text-yellow-400",
              bg: "bg-yellow-500/10 border-yellow-500/20",
            },
            {
              icon: Zap,
              title: "Payload Engine",
              desc: "Categorized payload library (XSS, SQLi, SSRF, RCE, LFI, XXE) with AI-powered effectiveness ranking.",
              color: "text-orange-400",
              bg: "bg-orange-500/10 border-orange-500/20",
            },
            {
              icon: Lock,
              title: "iOS Security",
              desc: "TCC permission analysis, CVE database for iOS 17/18, Shortcut security review, and configuration hardening.",
              color: "text-purple-400",
              bg: "bg-purple-500/10 border-purple-500/20",
            },
          ].map((feature) => (
            <div key={feature.title} className={`cyber-card p-5 border ${feature.bg} hover:scale-[1.02] transition-transform duration-200`}>
              <feature.icon className={`w-6 h-6 ${feature.color} mb-3`} />
              <h3 className="font-mono font-semibold text-foreground mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Warning Banner */}
      <section className="container py-8">
        <div className="border border-yellow-500/30 bg-yellow-500/5 rounded-lg p-4 flex gap-3">
          <AlertTriangle className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-mono text-yellow-400 font-semibold mb-1">AUTHORIZED USE ONLY</p>
            <p className="text-xs text-muted-foreground">
              This platform is designed exclusively for authorized security testing, penetration testing engagements, and security research on systems you own or have explicit written permission to test. Unauthorized use is illegal and strictly prohibited.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-6">
        <div className="container flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-primary" />
            <span className="font-mono text-xs text-muted-foreground">AEGIS-AI // PRIVATE SECURITY PLATFORM</span>
          </div>
          <span className="font-mono text-xs text-muted-foreground">v2.0.0</span>
        </div>
      </footer>
    </div>
  );
}
