import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Smartphone, Shield, Brain, Search, Loader2, ChevronDown, ChevronUp, AlertTriangle, CheckCircle, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Streamdown } from "streamdown";

const IOS_VERSIONS = ["17.0", "17.1", "17.2", "17.3", "17.4", "17.5", "17.6", "18.0", "18.1", "18.2", "18.3"];

const ANALYSIS_TYPES = [
  { id: "tcc_permissions", label: "TCC Permissions", desc: "Analyze privacy permission chains" },
  { id: "shortcut_security", label: "Shortcut Security", desc: "Review Shortcuts automation risks" },
  { id: "network_security", label: "Network Security", desc: "ATS & certificate pinning analysis" },
  { id: "data_protection", label: "Data Protection", desc: "Keychain & encryption review" },
  { id: "cve_check", label: "CVE Check", desc: "Known vulnerabilities for iOS version" },
];

function FindingCard({ finding }: { finding: any }) {
  const [expanded, setExpanded] = useState(false);
  const severityConfig: Record<string, string> = {
    critical: "border-red-500/30",
    high: "border-orange-500/30",
    medium: "border-yellow-500/30",
    low: "border-blue-500/30",
    info: "border-border/30",
  };

  return (
    <div className={`border rounded-lg overflow-hidden ${severityConfig[finding.severity] || 'border-border/30'}`}>
      <div className="flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/20" onClick={() => setExpanded(!expanded)}>
        <span className={`badge-${finding.severity}`}>{finding.severity?.toUpperCase()}</span>
        <div className="flex-1 min-w-0">
          <p className="font-mono text-xs text-foreground truncate">{finding.title}</p>
          <p className="text-[10px] text-muted-foreground font-mono">{finding.category}</p>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
      </div>
      {expanded && (
        <div className="border-t border-border/30 p-3 bg-muted/10 space-y-2">
          {finding.description && <p className="text-xs text-foreground/80">{finding.description}</p>}
          {finding.recommendation && (
            <div className="border border-green-500/20 rounded p-2 bg-green-500/5">
              <p className="text-[10px] font-mono text-green-400 mb-1">RECOMMENDATION</p>
              <p className="text-xs text-foreground/80">{finding.recommendation}</p>
            </div>
          )}
          {finding.cveId && (
            <p className="text-[10px] font-mono text-muted-foreground">CVE: {finding.cveId}</p>
          )}
        </div>
      )}
    </div>
  );
}

function AnalysisResultCard({ analysis }: { analysis: any }) {
  const [expanded, setExpanded] = useState(false);
  const findings = analysis.findings || [];

  return (
    <div className="border border-border/40 rounded-lg overflow-hidden">
      <div className="flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/20" onClick={() => setExpanded(!expanded)}>
        <Smartphone className="w-4 h-4 text-purple-400 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="font-mono text-xs text-foreground">iOS {analysis.iosVersion} — {analysis.analysisType?.replace(/_/g, ' ').toUpperCase()}</p>
          <p className="text-[10px] text-muted-foreground font-mono">{new Date(analysis.createdAt).toLocaleString()} // {findings.length} findings</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {analysis.riskScore !== null && analysis.riskScore !== undefined && (
            <span className={`text-xs font-bold font-mono ${analysis.riskScore >= 75 ? 'text-red-400' : analysis.riskScore >= 50 ? 'text-orange-400' : 'text-green-400'}`}>
              {Math.round(analysis.riskScore)}/100
            </span>
          )}
          {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </div>
      </div>

      {expanded && (
        <div className="border-t border-border/30 p-4 space-y-3 bg-muted/10">
          {analysis.aiRecommendations && (
            <div className="border border-primary/20 rounded p-3 bg-primary/5">
              <p className="text-[10px] font-mono text-primary tracking-widest mb-2">AI RECOMMENDATIONS</p>
              <div className="text-xs text-foreground/80 leading-relaxed">
                <Streamdown>{analysis.aiRecommendations}</Streamdown>
              </div>
            </div>
          )}
          {findings.length > 0 && (
            <div className="space-y-2">
              <p className="text-[10px] font-mono text-muted-foreground tracking-widest">FINDINGS ({findings.length})</p>
              {findings.map((f: any, i: number) => <FindingCard key={i} finding={f} />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function IosAnalysis() {
  const [iosVersion, setIosVersion] = useState("18.2");
  const [analysisType, setAnalysisType] = useState("cve_check");
  const [appName, setAppName] = useState("");
  const [bundleId, setBundleId] = useState("");

  const { data: analyses, refetch } = trpc.ios.history.useQuery();
  const analyze = trpc.ios.analyze.useMutation({
    onSuccess: () => {
      toast.success("iOS analysis complete");
      refetch();
    },
    onError: (err: any) => toast.error(err.message || "Analysis failed"),
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-xl font-mono font-bold text-foreground flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-purple-400" />
            iOS SECURITY ANALYSIS
          </h1>
          <p className="text-xs text-muted-foreground font-mono mt-1">TCC permissions // CVE database // Security hardening for iOS 17/18</p>
        </div>

        {/* Info Banner */}
        <div className="flex items-start gap-3 p-3 border border-blue-500/20 bg-blue-500/5 rounded-lg">
          <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
          <p className="text-xs text-blue-400/80 font-mono">
            This module analyzes iOS security configurations, known CVEs, TCC permission chains, and provides hardening recommendations for iOS 17.x and 18.x devices.
          </p>
        </div>

        {/* Analysis Form */}
        <div className="cyber-card p-5 border border-purple-500/20">
          <div className="flex items-center gap-2 mb-4">
            <Brain className="w-4 h-4 text-purple-400" />
            <h2 className="font-mono text-sm text-foreground">NEW ANALYSIS</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-[10px] font-mono text-muted-foreground tracking-widest mb-1.5 block">iOS VERSION</label>
              <select
                value={iosVersion}
                onChange={e => setIosVersion(e.target.value)}
                className="w-full bg-input border border-border/50 rounded px-3 py-2 font-mono text-sm text-foreground focus:outline-none focus:border-purple-500/50"
              >
                {IOS_VERSIONS.map(v => (
                  <option key={v} value={v}>iOS {v}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-mono text-muted-foreground tracking-widest mb-1.5 block">APP NAME (OPTIONAL)</label>
              <Input
                value={appName}
                onChange={e => setAppName(e.target.value)}
                placeholder="MyApp"
                className="font-mono text-sm"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="text-[10px] font-mono text-muted-foreground tracking-widest mb-2 block">ANALYSIS TYPE</label>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-2">
              {ANALYSIS_TYPES.map(type => (
                <button
                  key={type.id}
                  onClick={() => setAnalysisType(type.id)}
                  className={`p-2.5 rounded border text-left transition-all ${analysisType === type.id
                    ? 'border-purple-500/50 bg-purple-500/10'
                    : 'border-border/30 hover:border-border/60'}`}
                >
                  <p className={`font-mono text-xs font-bold ${analysisType === type.id ? 'text-purple-400' : 'text-muted-foreground'}`}>{type.label}</p>
                  <p className="text-[9px] text-muted-foreground mt-0.5 leading-tight">{type.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <Button
            onClick={() => analyze.mutate({ iosVersion, analysisType: analysisType as any, targetApp: appName || undefined })}
            disabled={analyze.isPending}
            className="font-mono bg-purple-500/20 text-purple-400 border border-purple-500/30 hover:bg-purple-500/30"
          >
            {analyze.isPending ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" />ANALYZING...</>
            ) : (
              <><Search className="w-4 h-4 mr-2" />RUN ANALYSIS</>
            )}
          </Button>
        </div>

        {/* Results */}
        <div className="cyber-card p-4">
          <h2 className="font-mono text-xs text-muted-foreground tracking-widest mb-4">ANALYSIS HISTORY ({analyses?.length || 0})</h2>
          {analyses && analyses.length > 0 ? (
            <div className="space-y-2">
              {analyses.map((a: any) => <AnalysisResultCard key={a.id} analysis={a} />)}
            </div>
          ) : (
            <div className="text-center py-10">
              <Smartphone className="w-8 h-8 text-muted-foreground/20 mx-auto mb-2" />
              <p className="font-mono text-xs text-muted-foreground">No analyses yet</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
