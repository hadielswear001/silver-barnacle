import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { Shield, Target, AlertTriangle, CheckCircle, Activity, Brain, Zap, ChevronRight, Clock, TrendingUp } from "lucide-react";
import { useLocation } from "wouter";
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Button } from "@/components/ui/button";

const SEVERITY_COLORS = {
  critical: "#ef4444",
  high: "#f97316",
  medium: "#eab308",
  low: "#3b82f6",
  info: "#6b7280",
};

function RiskGauge({ score }: { score: number }) {
  const color = score >= 75 ? "#ef4444" : score >= 50 ? "#f97316" : score >= 25 ? "#eab308" : "#22c55e";
  const label = score >= 75 ? "CRITICAL" : score >= 50 ? "HIGH" : score >= 25 ? "MEDIUM" : "LOW";
  const circumference = 2 * Math.PI * 54;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-36 h-36">
        <svg className="w-36 h-36 -rotate-90" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="54" fill="none" stroke="oklch(0.20 0.02 240)" strokeWidth="8" />
          <circle
            cx="60" cy="60" r="54" fill="none"
            stroke={color} strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s ease, stroke 0.5s ease', filter: `drop-shadow(0 0 8px ${color}60)` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold font-mono" style={{ color }}>{score}</span>
          <span className="text-xs text-muted-foreground font-mono">/100</span>
        </div>
      </div>
      <span className="font-mono text-xs font-bold mt-2" style={{ color }}>{label} RISK</span>
    </div>
  );
}

function SeverityBadge({ severity }: { severity: string }) {
  return <span className={`badge-${severity}`}>{severity.toUpperCase()}</span>;
}

const mockTrendData = [
  { day: "Mon", critical: 2, high: 5, medium: 8 },
  { day: "Tue", critical: 3, high: 4, medium: 6 },
  { day: "Wed", critical: 1, high: 6, medium: 9 },
  { day: "Thu", critical: 4, high: 3, medium: 7 },
  { day: "Fri", critical: 2, high: 7, medium: 5 },
  { day: "Sat", critical: 0, high: 2, medium: 4 },
  { day: "Sun", critical: 1, high: 4, medium: 6 },
];

export default function Dashboard() {
  const [, navigate] = useLocation();
  const { data: stats, isLoading: statsLoading } = trpc.dashboard.stats.useQuery();
  const { data: recentScans } = trpc.dashboard.recentScans.useQuery();
  const { data: recentAlerts } = trpc.dashboard.recentAlerts.useQuery();
  const { data: vulnStats } = trpc.dashboard.vulnStats.useQuery();

  const pieData = vulnStats ? [
    { name: "Critical", value: vulnStats.critical, color: SEVERITY_COLORS.critical },
    { name: "High", value: vulnStats.high, color: SEVERITY_COLORS.high },
    { name: "Medium", value: vulnStats.medium, color: SEVERITY_COLORS.medium },
    { name: "Low", value: vulnStats.low, color: SEVERITY_COLORS.low },
    { name: "Info", value: vulnStats.info, color: SEVERITY_COLORS.info },
  ].filter(d => d.value > 0) : [];

  const riskScore = stats?.riskScore || 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-mono font-bold text-foreground flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              SECURITY DASHBOARD
            </h1>
            <p className="text-xs text-muted-foreground font-mono mt-1">
              {new Date().toLocaleString()} // REAL-TIME MONITORING
            </p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => navigate('/scans')} className="font-mono text-xs bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30">
              <Target className="w-3.5 h-3.5 mr-1.5" />
              NEW SCAN
            </Button>
            <Button size="sm" onClick={() => navigate('/ai-assistant')} className="font-mono text-xs bg-accent/20 text-accent border border-accent/30 hover:bg-accent/30">
              <Brain className="w-3.5 h-3.5 mr-1.5" />
              AI CHAT
            </Button>
          </div>
        </div>

        {/* Top Row: Risk Gauge + Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* Risk Gauge */}
          <div className="cyber-card p-5 flex flex-col items-center justify-center lg:col-span-1">
            <p className="font-mono text-xs text-muted-foreground mb-4 tracking-widest">OVERALL RISK SCORE</p>
            <RiskGauge score={riskScore} />
          </div>

          {/* Stats Cards */}
          <div className="lg:col-span-3 grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "TOTAL SCANS", value: stats?.totalScans || 0, icon: Target, color: "text-cyan-400", bg: "border-cyan-500/20" },
              { label: "ACTIVE ALERTS", value: stats?.activeAlerts || 0, icon: AlertTriangle, color: "text-red-400", bg: "border-red-500/20" },
              { label: "CRITICAL VULNS", value: stats?.criticalVulns || 0, icon: Zap, color: "text-orange-400", bg: "border-orange-500/20" },
              { label: "RESOLVED", value: stats?.resolvedVulns || 0, icon: CheckCircle, color: "text-green-400", bg: "border-green-500/20" },
            ].map((stat) => (
              <div key={stat.label} className={`cyber-card p-4 border ${stat.bg}`}>
                <div className="flex items-center justify-between mb-3">
                  <stat.icon className={`w-4 h-4 ${stat.color}`} />
                  <TrendingUp className="w-3 h-3 text-muted-foreground/40" />
                </div>
                <div className={`text-2xl font-bold font-mono ${stat.color}`}>
                  {statsLoading ? "—" : stat.value}
                </div>
                <div className="text-[10px] font-mono text-muted-foreground mt-1 tracking-wider">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Vulnerability Trend */}
          <div className="cyber-card p-4 lg:col-span-2">
            <h3 className="font-mono text-xs text-muted-foreground tracking-widest mb-4">VULNERABILITY TREND (7 DAYS)</h3>
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={mockTrendData}>
                <defs>
                  <linearGradient id="criticalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="highGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="mediumGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#eab308" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#eab308" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#6b7280', fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#6b7280', fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: 'oklch(0.11 0.018 240)', border: '1px solid oklch(0.20 0.02 240)', borderRadius: '6px', fontFamily: 'JetBrains Mono', fontSize: '11px' }}
                  labelStyle={{ color: '#9ca3af' }}
                />
                <Area type="monotone" dataKey="critical" stroke="#ef4444" fill="url(#criticalGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="high" stroke="#f97316" fill="url(#highGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="medium" stroke="#eab308" fill="url(#mediumGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
            <div className="flex gap-4 mt-2">
              {[["critical", "#ef4444"], ["high", "#f97316"], ["medium", "#eab308"]].map(([k, c]) => (
                <div key={k} className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: c }} />
                  <span className="text-[10px] font-mono text-muted-foreground capitalize">{k}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Severity Distribution */}
          <div className="cyber-card p-4">
            <h3 className="font-mono text-xs text-muted-foreground tracking-widest mb-4">SEVERITY DISTRIBUTION</h3>
            {pieData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={140}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">
                      {pieData.map((entry, index) => (
                        <Cell key={index} fill={entry.color} stroke="transparent" />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: 'oklch(0.11 0.018 240)', border: '1px solid oklch(0.20 0.02 240)', borderRadius: '6px', fontFamily: 'JetBrains Mono', fontSize: '11px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-1.5 mt-2">
                  {pieData.map(d => (
                    <div key={d.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                        <span className="text-[10px] font-mono text-muted-foreground">{d.name}</span>
                      </div>
                      <span className="text-[10px] font-mono text-foreground">{d.value}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
                <Shield className="w-8 h-8 mb-2 opacity-30" />
                <p className="text-xs font-mono">No vulnerabilities yet</p>
                <Button size="sm" onClick={() => navigate('/scans')} className="mt-3 text-xs font-mono bg-primary/20 text-primary border border-primary/30">
                  Run First Scan
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Row: Recent Scans + Recent Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Recent Scans */}
          <div className="cyber-card p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-mono text-xs text-muted-foreground tracking-widest">RECENT SCANS</h3>
              <button onClick={() => navigate('/scans')} className="text-[10px] font-mono text-primary hover:text-primary/80 flex items-center gap-1">
                VIEW ALL <ChevronRight className="w-3 h-3" />
              </button>
            </div>
            <div className="space-y-2">
              {recentScans && recentScans.length > 0 ? recentScans.map(scan => (
                <div key={scan.id} onClick={() => navigate(`/scans/${scan.id}`)}
                  className="flex items-center gap-3 p-2.5 rounded border border-border/50 hover:border-primary/30 hover:bg-primary/5 cursor-pointer transition-all">
                  <div className={`w-2 h-2 rounded-full shrink-0 ${scan.status === 'completed' ? 'bg-green-400' : scan.status === 'running' ? 'bg-yellow-400 animate-pulse' : 'bg-red-400'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-mono text-foreground truncate">{scan.target}</p>
                    <p className="text-[10px] text-muted-foreground font-mono">{scan.tool.toUpperCase()} // {scan.status.toUpperCase()}</p>
                  </div>
                  {scan.riskScore !== null && scan.riskScore !== undefined && (
                    <span className={`text-xs font-mono font-bold ${scan.riskScore >= 75 ? 'text-red-400' : scan.riskScore >= 50 ? 'text-orange-400' : 'text-green-400'}`}>
                      {Math.round(scan.riskScore)}
                    </span>
                  )}
                </div>
              )) : (
                <div className="text-center py-6">
                  <Target className="w-6 h-6 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-xs font-mono text-muted-foreground">No scans yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Recent Alerts */}
          <div className="cyber-card p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-mono text-xs text-muted-foreground tracking-widest">RECENT ALERTS</h3>
              <button onClick={() => navigate('/defense')} className="text-[10px] font-mono text-primary hover:text-primary/80 flex items-center gap-1">
                VIEW ALL <ChevronRight className="w-3 h-3" />
              </button>
            </div>
            <div className="space-y-2">
              {recentAlerts && recentAlerts.length > 0 ? recentAlerts.map(alert => (
                <div key={alert.id} className={`flex items-start gap-3 p-2.5 rounded border ${alert.isRead ? 'border-border/30 opacity-60' : 'border-border/50 hover:border-primary/30'} transition-all`}>
                  <AlertTriangle className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${alert.severity === 'critical' ? 'text-red-400' : alert.severity === 'high' ? 'text-orange-400' : 'text-yellow-400'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-mono text-foreground truncate">{alert.title}</p>
                    <p className="text-[10px] text-muted-foreground font-mono">{new Date(alert.createdAt).toLocaleTimeString()}</p>
                  </div>
                  <SeverityBadge severity={alert.severity} />
                </div>
              )) : (
                <div className="text-center py-6">
                  <Activity className="w-6 h-6 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-xs font-mono text-muted-foreground">No alerts yet</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* AI Insights Panel */}
        <div className="cyber-card p-4 border border-primary/20 bg-primary/5">
          <div className="flex items-center gap-2 mb-3">
            <Brain className="w-4 h-4 text-primary" />
            <h3 className="font-mono text-xs text-primary tracking-widest">AI INSIGHTS</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { title: "Top Priority", desc: "Run an Nmap scan to discover open ports and services on your target infrastructure.", action: "Start Scan", path: "/scans" },
              { title: "Recommended", desc: "Use OSINT tools to gather intelligence before active scanning for better targeting.", action: "Open OSINT", path: "/osint" },
              { title: "Quick Win", desc: "Review the payload library and test XSS/SQLi vectors on web application endpoints.", action: "View Payloads", path: "/payloads" },
            ].map((insight) => (
              <div key={insight.title} className="bg-primary/10 border border-primary/20 rounded p-3">
                <p className="text-[10px] font-mono text-primary/70 tracking-widest mb-1">{insight.title.toUpperCase()}</p>
                <p className="text-xs text-muted-foreground mb-2 leading-relaxed">{insight.desc}</p>
                <button onClick={() => navigate(insight.path)} className="text-[10px] font-mono text-primary hover:text-primary/80 flex items-center gap-1">
                  {insight.action} <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
