import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { Activity, AlertTriangle, Bell, BellOff, CheckCheck, Shield, Eye, Zap, Clock, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useState } from "react";

function AlertCard({ alert, onMarkRead }: { alert: any; onMarkRead: (id: number) => void }) {
  const [expanded, setExpanded] = useState(false);
  const severityConfig: Record<string, { color: string; bg: string; icon: typeof AlertTriangle }> = {
    critical: { color: "text-red-400", bg: "border-red-500/30 bg-red-500/5", icon: Zap },
    high: { color: "text-orange-400", bg: "border-orange-500/30 bg-orange-500/5", icon: AlertTriangle },
    medium: { color: "text-yellow-400", bg: "border-yellow-500/30 bg-yellow-500/5", icon: AlertTriangle },
    low: { color: "text-blue-400", bg: "border-blue-500/30 bg-blue-500/5", icon: Eye },
    info: { color: "text-gray-400", bg: "border-gray-500/20", icon: Bell },
  };
  const config = severityConfig[alert.severity] || severityConfig.info;
  const Icon = config.icon;

  return (
    <div className={`border rounded-lg overflow-hidden transition-all ${alert.isRead ? 'opacity-50 border-border/20' : config.bg}`}>
      <div className="flex items-center gap-3 p-3 cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <Icon className={`w-4 h-4 ${config.color} shrink-0`} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className={`font-mono text-xs font-semibold ${alert.isRead ? 'text-muted-foreground' : 'text-foreground'}`}>{alert.title}</p>
            {!alert.isRead && <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />}
          </div>
          <p className="text-[10px] text-muted-foreground font-mono">{new Date(alert.createdAt).toLocaleString()}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={`badge-${alert.severity}`}>{alert.severity.toUpperCase()}</span>
          {!alert.isRead && (
            <button
              onClick={(e) => { e.stopPropagation(); onMarkRead(alert.id); }}
              className="p-1 hover:bg-muted rounded transition-colors"
            >
              <CheckCheck className="w-3.5 h-3.5 text-muted-foreground hover:text-green-400" />
            </button>
          )}
          {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </div>
      </div>
      {expanded && alert.description && (
        <div className="border-t border-border/30 p-3 bg-muted/10">
          <p className="text-xs text-foreground/80 leading-relaxed">{alert.description}</p>
          {alert.source && (
            <p className="text-[10px] font-mono text-muted-foreground mt-2">SOURCE: {alert.source.toUpperCase()}</p>
          )}
        </div>
      )}
    </div>
  );
}

const ANOMALY_PATTERNS = [
  { pattern: "SQL Injection Attempt", count: 0, severity: "critical", last: null },
  { pattern: "XSS Payload Detected", count: 0, severity: "high", last: null },
  { pattern: "Brute Force Login", count: 0, severity: "high", last: null },
  { pattern: "Port Scan Activity", count: 0, severity: "medium", last: null },
  { pattern: "Directory Traversal", count: 0, severity: "medium", last: null },
  { pattern: "Suspicious User Agent", count: 0, severity: "low", last: null },
];

export default function Defense() {
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const { data: alerts, refetch } = trpc.alerts.list.useQuery(undefined, { refetchInterval: 15000 });
  const markRead = trpc.alerts.markRead.useMutation({ onSuccess: () => refetch() });
  const markAllRead = trpc.alerts.markAllRead.useMutation({
    onSuccess: () => {
      toast.success("All alerts marked as read");
      refetch();
    },
  });

  const filtered = alerts?.filter(a => filter === 'all' || !a.isRead) || [];
  const unreadCount = alerts?.filter(a => !a.isRead).length || 0;
  const criticalCount = alerts?.filter(a => a.severity === 'critical' && !a.isRead).length || 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-mono font-bold text-foreground flex items-center gap-2">
              <Activity className="w-5 h-5 text-yellow-400" />
              DEFENSE & MONITORING
            </h1>
            <p className="text-xs text-muted-foreground font-mono mt-1">Real-time threat detection // Anomaly monitoring</p>
          </div>
          {unreadCount > 0 && (
            <Button
              size="sm"
              onClick={() => markAllRead.mutate()}
              className="font-mono text-xs bg-muted text-muted-foreground border border-border/30 hover:text-foreground"
            >
              <CheckCheck className="w-3.5 h-3.5 mr-1.5" />
              MARK ALL READ
            </Button>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "TOTAL ALERTS", value: alerts?.length || 0, color: "text-foreground", icon: Bell },
            { label: "UNREAD", value: unreadCount, color: "text-yellow-400", icon: BellOff },
            { label: "CRITICAL", value: criticalCount, color: "text-red-400", icon: Zap },
            { label: "RESOLVED", value: (alerts?.length || 0) - unreadCount, color: "text-green-400", icon: Shield },
          ].map(s => (
            <div key={s.label} className="cyber-card p-3">
              <div className="flex items-center justify-between mb-2">
                <s.icon className={`w-4 h-4 ${s.color}`} />
              </div>
              <p className={`text-2xl font-bold font-mono ${s.color}`}>{s.value}</p>
              <p className="text-[10px] font-mono text-muted-foreground mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Anomaly Detection Panel */}
        <div className="cyber-card p-4 border border-yellow-500/20">
          <div className="flex items-center gap-2 mb-4">
            <Eye className="w-4 h-4 text-yellow-400" />
            <h2 className="font-mono text-xs text-yellow-400 tracking-widest">ANOMALY DETECTION PATTERNS</h2>
            <span className="ml-auto text-[10px] font-mono text-muted-foreground">MONITORING ACTIVE</span>
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {ANOMALY_PATTERNS.map(p => (
              <div key={p.pattern} className="flex items-center gap-3 p-2.5 rounded border border-border/30 bg-muted/10">
                <div className={`w-1.5 h-1.5 rounded-full ${p.count > 0 ? 'bg-red-400 animate-pulse' : 'bg-green-400'}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-mono text-foreground truncate">{p.pattern}</p>
                  <p className="text-[10px] text-muted-foreground font-mono">Count: {p.count} // {p.last ? new Date(p.last).toLocaleTimeString() : 'No activity'}</p>
                </div>
                <span className={`badge-${p.severity}`}>{p.severity.toUpperCase()}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Alerts */}
        <div className="cyber-card p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-mono text-xs text-muted-foreground tracking-widest">
              SECURITY ALERTS
            </h2>
            <div className="flex gap-2">
              {(["all", "unread"] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-2.5 py-1 rounded border font-mono text-[10px] transition-all ${filter === f
                    ? 'border-primary/50 bg-primary/20 text-primary'
                    : 'border-border/30 text-muted-foreground'}`}
                >
                  {f.toUpperCase()}
                  {f === 'unread' && unreadCount > 0 && ` (${unreadCount})`}
                </button>
              ))}
            </div>
          </div>

          {filtered.length > 0 ? (
            <div className="space-y-2">
              {filtered.map(alert => (
                <AlertCard key={alert.id} alert={alert} onMarkRead={(id) => markRead.mutate({ id })} />
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <Shield className="w-8 h-8 text-green-400/30 mx-auto mb-2" />
              <p className="font-mono text-sm text-green-400">
                {filter === 'unread' ? 'No unread alerts' : 'No alerts yet'}
              </p>
              <p className="font-mono text-xs text-muted-foreground mt-1">
                {filter === 'unread' ? 'All clear!' : 'Alerts will appear here when scans detect issues'}
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
