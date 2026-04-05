import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Target, Play, Clock, CheckCircle, XCircle, AlertTriangle, ChevronRight, Terminal, Loader2, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocation } from "wouter";
import { toast } from "sonner";

const TOOLS = [
  { id: "nmap", label: "Nmap", desc: "Network discovery & port scanning", color: "text-cyan-400", border: "border-cyan-500/30" },
  { id: "nuclei", label: "Nuclei", desc: "Template-based vulnerability scanner", color: "text-yellow-400", border: "border-yellow-500/30" },
  { id: "sqlmap", label: "SQLMap", desc: "SQL injection detection & exploitation", color: "text-orange-400", border: "border-orange-500/30" },
  { id: "smart", label: "Smart Scan", desc: "AI-driven multi-tool analysis", color: "text-primary", border: "border-primary/30" },
];

function StatusBadge({ status }: { status: string }) {
  const config = {
    completed: { icon: CheckCircle, color: "text-green-400", bg: "bg-green-500/10 border-green-500/20" },
    running: { icon: Loader2, color: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/20" },
    failed: { icon: XCircle, color: "text-red-400", bg: "bg-red-500/10 border-red-500/20" },
    pending: { icon: Clock, color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20" },
  }[status] || { icon: Clock, color: "text-gray-400", bg: "bg-gray-500/10 border-gray-500/20" };

  const Icon = config.icon;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border font-mono text-[10px] ${config.bg} ${config.color}`}>
      <Icon className={`w-3 h-3 ${status === 'running' ? 'animate-spin' : ''}`} />
      {status.toUpperCase()}
    </span>
  );
}

export default function Scans() {
  const [, navigate] = useLocation();
  const [target, setTarget] = useState("");
  const [selectedTool, setSelectedTool] = useState("nmap");
  const [isScanning, setIsScanning] = useState(false);

  const { data: scans, refetch } = trpc.scans.list.useQuery();
  const createScan = trpc.scans.create.useMutation({
    onSuccess: (data) => {
      setIsScanning(false);
      toast.success(`Scan completed! Risk Score: ${data.riskScore}/100 | Found: ${data.vulnCount} vulnerabilities`);
      refetch();
      navigate(`/scans/${data.jobId}`);
    },
    onError: (err) => {
      setIsScanning(false);
      toast.error(err.message || "Scan failed");
    },
  });

  const handleScan = () => {
    if (!target.trim()) {
      toast.error("Please enter a target");
      return;
    }
    setIsScanning(true);
    createScan.mutate({ target: target.trim(), tool: selectedTool as any });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-xl font-mono font-bold text-foreground flex items-center gap-2">
            <Target className="w-5 h-5 text-red-400" />
            OFFENSIVE SCANNING
          </h1>
          <p className="text-xs text-muted-foreground font-mono mt-1">Authorized penetration testing tools // Sandboxed execution</p>
        </div>

        {/* Scan Form */}
        <div className="cyber-card p-5 border border-red-500/20">
          <div className="flex items-center gap-2 mb-4">
            <Terminal className="w-4 h-4 text-red-400" />
            <h2 className="font-mono text-sm text-foreground">NEW SCAN</h2>
          </div>

          {/* Target Input */}
          <div className="mb-4">
            <label className="text-[10px] font-mono text-muted-foreground tracking-widest mb-1.5 block">TARGET (IP / DOMAIN / URL)</label>
            <Input
              value={target}
              onChange={e => setTarget(e.target.value)}
              placeholder="192.168.1.1 or example.com or https://target.com"
              className="font-mono text-sm bg-input border-border/50 focus:border-primary/50"
              onKeyDown={e => e.key === 'Enter' && handleScan()}
            />
          </div>

          {/* Tool Selection */}
          <div className="mb-5">
            <label className="text-[10px] font-mono text-muted-foreground tracking-widest mb-2 block">SELECT TOOL</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {TOOLS.map(tool => (
                <button
                  key={tool.id}
                  onClick={() => setSelectedTool(tool.id)}
                  className={`p-3 rounded border text-left transition-all ${selectedTool === tool.id
                    ? `${tool.border} bg-card border-2`
                    : 'border-border/30 hover:border-border/60'}`}
                >
                  <p className={`font-mono text-xs font-bold ${selectedTool === tool.id ? tool.color : 'text-muted-foreground'}`}>{tool.label}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{tool.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Warning */}
          <div className="flex items-start gap-2 p-3 bg-yellow-500/5 border border-yellow-500/20 rounded mb-4">
            <AlertTriangle className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
            <p className="text-[10px] font-mono text-yellow-400/80">
              AUTHORIZED USE ONLY — Only scan systems you own or have explicit written permission to test. All scans are logged.
            </p>
          </div>

          <Button
            onClick={handleScan}
            disabled={isScanning || !target.trim()}
            className="font-mono bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 w-full md:w-auto"
          >
            {isScanning ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" />SCANNING...</>
            ) : (
              <><Play className="w-4 h-4 mr-2" />LAUNCH SCAN</>
            )}
          </Button>
        </div>

        {/* Scan History */}
        <div className="cyber-card p-4">
          <h2 className="font-mono text-xs text-muted-foreground tracking-widest mb-4">SCAN HISTORY</h2>
          {scans && scans.length > 0 ? (
            <div className="space-y-2">
              {scans.map(scan => (
                <div
                  key={scan.id}
                  onClick={() => navigate(`/scans/${scan.id}`)}
                  className="flex items-center gap-3 p-3 rounded border border-border/30 hover:border-primary/30 hover:bg-primary/5 cursor-pointer transition-all"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs text-foreground truncate">{scan.target}</span>
                      <span className="font-mono text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">{scan.tool.toUpperCase()}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground font-mono">{new Date(scan.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {scan.riskScore !== null && scan.riskScore !== undefined && (
                      <div className="text-right">
                        <p className={`text-sm font-bold font-mono ${scan.riskScore >= 75 ? 'text-red-400' : scan.riskScore >= 50 ? 'text-orange-400' : scan.riskScore >= 25 ? 'text-yellow-400' : 'text-green-400'}`}>
                          {Math.round(scan.riskScore)}
                        </p>
                        <p className="text-[9px] text-muted-foreground font-mono">RISK</p>
                      </div>
                    )}
                    <StatusBadge status={scan.status} />
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Shield className="w-10 h-10 text-muted-foreground/20 mx-auto mb-3" />
              <p className="font-mono text-sm text-muted-foreground">No scans yet</p>
              <p className="font-mono text-xs text-muted-foreground/60 mt-1">Enter a target above to start your first scan</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
