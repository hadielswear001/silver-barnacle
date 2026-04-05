import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { useParams, useLocation } from "wouter";
import { ArrowLeft, Shield, Brain, CheckCircle, Loader2, Terminal, AlertTriangle, Info, ChevronDown, ChevronUp, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";
import { Streamdown } from "streamdown";

function SeverityBadge({ severity }: { severity: string }) {
  return <span className={`badge-${severity}`}>{severity.toUpperCase()}</span>;
}

function VulnCard({ vuln, onAnalyze }: { vuln: any; onAnalyze: (v: any) => void }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={`border rounded-lg overflow-hidden transition-all ${vuln.severity === 'critical' ? 'border-red-500/30' : vuln.severity === 'high' ? 'border-orange-500/30' : vuln.severity === 'medium' ? 'border-yellow-500/30' : 'border-border/30'}`}>
      <div
        className="flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/20 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <SeverityBadge severity={vuln.severity} />
        <div className="flex-1 min-w-0">
          <p className="font-mono text-xs text-foreground truncate">{vuln.title}</p>
          <p className="text-[10px] text-muted-foreground font-mono">{vuln.type || 'Unknown Type'}{vuln.port ? ` // Port ${vuln.port}` : ''}{vuln.cveId ? ` // ${vuln.cveId}` : ''}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {vuln.isResolved && <CheckCircle className="w-3.5 h-3.5 text-green-400" />}
          {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </div>
      </div>

      {expanded && (
        <div className="border-t border-border/30 p-4 space-y-3 bg-muted/10">
          {vuln.description && (
            <div>
              <p className="text-[10px] font-mono text-muted-foreground tracking-widest mb-1">DESCRIPTION</p>
              <p className="text-xs text-foreground/80 leading-relaxed">{vuln.description}</p>
            </div>
          )}
          {vuln.impact && (
            <div>
              <p className="text-[10px] font-mono text-muted-foreground tracking-widest mb-1">IMPACT</p>
              <p className="text-xs text-foreground/80 leading-relaxed">{vuln.impact}</p>
            </div>
          )}
          {vuln.evidence && (
            <div>
              <p className="text-[10px] font-mono text-muted-foreground tracking-widest mb-1">EVIDENCE</p>
              <div className="scan-terminal text-xs">{vuln.evidence}</div>
            </div>
          )}

          {vuln.aiExplanation && (
            <div className="border border-primary/20 rounded p-3 bg-primary/5">
              <p className="text-[10px] font-mono text-primary tracking-widest mb-2">AI ANALYSIS</p>
              <div className="text-xs text-foreground/80 leading-relaxed">
                <Streamdown>{vuln.aiExplanation}</Streamdown>
              </div>
            </div>
          )}

          {vuln.aiRecommendation && (
            <div className="border border-green-500/20 rounded p-3 bg-green-500/5">
              <p className="text-[10px] font-mono text-green-400 tracking-widest mb-2">AI RECOMMENDATION</p>
              <div className="text-xs text-foreground/80 leading-relaxed">
                <Streamdown>{vuln.aiRecommendation}</Streamdown>
              </div>
            </div>
          )}

          <div className="flex gap-2 pt-1">
            {!vuln.aiExplanation && (
              <Button size="sm" onClick={() => onAnalyze(vuln)} className="text-xs font-mono bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30">
                <Brain className="w-3 h-3 mr-1.5" />
                AI ANALYZE
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ScanDetail() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const scanId = parseInt(params.id || "0");
  const [analyzingId, setAnalyzingId] = useState<number | null>(null);
  const [showTerminal, setShowTerminal] = useState(false);

  const { data: scan, refetch } = trpc.scans.getById.useQuery({ id: scanId }, { enabled: !!scanId });
  const analyzeVuln = trpc.ai.analyzeVulnerability.useMutation({
    onSuccess: () => {
      setAnalyzingId(null);
      toast.success("AI analysis complete");
      refetch();
    },
    onError: () => {
      setAnalyzingId(null);
      toast.error("Analysis failed");
    },
  });

  const getScanInsights = trpc.ai.getScanInsights.useMutation({
    onSuccess: (data) => {
      toast.success("AI insights generated");
    },
  });

  const resolveVuln = trpc.scans.resolveVuln.useMutation({
    onSuccess: () => {
      toast.success("Marked as resolved");
      refetch();
    },
  });

  const handleAnalyze = (vuln: any) => {
    setAnalyzingId(vuln.id);
    analyzeVuln.mutate({
      vulnId: vuln.id,
      title: vuln.title,
      type: vuln.type,
      severity: vuln.severity,
      description: vuln.description,
      evidence: vuln.evidence,
    });
  };

  if (!scan) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  const vulns = scan.vulnerabilities || [];
  const criticalCount = vulns.filter(v => v.severity === 'critical').length;
  const highCount = vulns.filter(v => v.severity === 'high').length;

  return (
    <DashboardLayout>
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/scans')} className="p-1.5 rounded hover:bg-muted transition-colors">
            <ArrowLeft className="w-4 h-4 text-muted-foreground" />
          </button>
          <div className="flex-1">
            <h1 className="font-mono text-sm font-bold text-foreground">{scan.target}</h1>
            <p className="text-[10px] text-muted-foreground font-mono">{scan.tool.toUpperCase()} // {scan.status.toUpperCase()} // {new Date(scan.createdAt).toLocaleString()}</p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => getScanInsights.mutate({ scanJobId: scanId })}
              disabled={getScanInsights.isPending}
              className="text-xs font-mono bg-primary/20 text-primary border border-primary/30">
              {getScanInsights.isPending ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Brain className="w-3 h-3 mr-1" />}
              AI INSIGHTS
            </Button>
          </div>
        </div>

        {/* AI Insights Result */}
        {getScanInsights.data && (
          <div className="cyber-card p-4 border border-primary/20 bg-primary/5">
            <div className="flex items-center gap-2 mb-3">
              <Brain className="w-4 h-4 text-primary" />
              <h3 className="font-mono text-xs text-primary">AI SECURITY INSIGHTS</h3>
            </div>
            <div className="text-xs text-foreground/80 leading-relaxed">
              <Streamdown>{getScanInsights.data.insights}</Streamdown>
            </div>
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "RISK SCORE", value: `${Math.round(scan.riskScore || 0)}/100`, color: (scan.riskScore || 0) >= 75 ? 'text-red-400' : (scan.riskScore || 0) >= 50 ? 'text-orange-400' : 'text-green-400' },
            { label: "TOTAL VULNS", value: vulns.length, color: 'text-foreground' },
            { label: "CRITICAL", value: criticalCount, color: 'text-red-400' },
            { label: "HIGH", value: highCount, color: 'text-orange-400' },
          ].map(s => (
            <div key={s.label} className="cyber-card p-3">
              <p className={`text-xl font-bold font-mono ${s.color}`}>{s.value}</p>
              <p className="text-[10px] font-mono text-muted-foreground mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Vulnerabilities */}
        <div className="cyber-card p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-mono text-xs text-muted-foreground tracking-widest">VULNERABILITIES ({vulns.length})</h2>
            <button onClick={() => setShowTerminal(!showTerminal)} className="text-[10px] font-mono text-muted-foreground hover:text-foreground flex items-center gap-1">
              <Terminal className="w-3 h-3" />
              {showTerminal ? 'HIDE' : 'RAW'} OUTPUT
            </button>
          </div>

          {showTerminal && scan.rawOutput && (
            <div className="scan-terminal mb-4 max-h-64 overflow-y-auto whitespace-pre-wrap text-xs">
              {scan.rawOutput}
            </div>
          )}

          {vulns.length > 0 ? (
            <div className="space-y-2">
              {vulns
                .sort((a, b) => {
                  const order = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
                  return (order[a.severity as keyof typeof order] || 5) - (order[b.severity as keyof typeof order] || 5);
                })
                .map(vuln => (
                  <VulnCard key={vuln.id} vuln={vuln} onAnalyze={handleAnalyze} />
                ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Shield className="w-8 h-8 text-green-400/30 mx-auto mb-2" />
              <p className="font-mono text-sm text-green-400">No vulnerabilities found</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
