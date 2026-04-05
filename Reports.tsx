import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { FileText, Download, Plus, Loader2, Shield, Clock, ChevronDown, ChevronUp, Brain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Streamdown } from "streamdown";

function ReportCard({ report }: { report: any }) {
  const [expanded, setExpanded] = useState(false);

  const downloadReport = () => {
    if (report.fileUrl) {
      window.open(report.fileUrl, '_blank');
    } else if (report.reportData) {
      const blob = new Blob([JSON.stringify(report.reportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${report.title.replace(/\s+/g, '_')}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Report downloaded");
    }
  };

  return (
    <div className="border border-border/40 rounded-lg overflow-hidden">
      <div className="flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/20 transition-colors" onClick={() => setExpanded(!expanded)}>
        <FileText className="w-4 h-4 text-primary shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="font-mono text-xs text-foreground truncate">{report.title}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[10px] text-muted-foreground font-mono">{new Date(report.createdAt).toLocaleString()}</span>
            <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${report.format === 'pdf' ? 'text-red-400 border-red-500/30 bg-red-500/10' : 'text-blue-400 border-blue-500/30 bg-blue-500/10'}`}>
              {report.format?.toUpperCase()}
            </span>
            {report.riskScore !== undefined && report.riskScore !== null && (
              <span className={`text-[10px] font-mono font-bold ${report.riskScore >= 75 ? 'text-red-400' : report.riskScore >= 50 ? 'text-orange-400' : 'text-green-400'}`}>
                RISK: {Math.round(report.riskScore)}/100
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button onClick={(e) => { e.stopPropagation(); downloadReport(); }} className="p-1.5 hover:bg-muted rounded transition-colors">
            <Download className="w-3.5 h-3.5 text-muted-foreground hover:text-primary" />
          </button>
          {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </div>
      </div>

      {expanded && (
        <div className="border-t border-border/30 p-4 bg-muted/10 space-y-3">
          {report.summary && (
            <div>
              <p className="text-[10px] font-mono text-muted-foreground tracking-widest mb-2">AI SUMMARY</p>
              <div className="text-xs text-foreground/80 leading-relaxed">
                <Streamdown>{report.summary}</Streamdown>
              </div>
            </div>
          )}
          {report.recommendations && (
            <div>
              <p className="text-[10px] font-mono text-muted-foreground tracking-widest mb-2">RECOMMENDATIONS</p>
              <div className="text-xs text-foreground/80 leading-relaxed">
                <Streamdown>{report.recommendations}</Streamdown>
              </div>
            </div>
          )}
          {report.reportData && (
            <div>
              <p className="text-[10px] font-mono text-muted-foreground tracking-widest mb-2">VULNERABILITY SUMMARY</p>
              <div className="grid grid-cols-5 gap-2">
                {['critical', 'high', 'medium', 'low', 'info'].map(sev => (
                  <div key={sev} className="text-center p-2 rounded border border-border/30">
                    <p className={`text-lg font-bold font-mono badge-${sev}`} style={{ background: 'transparent', border: 'none', padding: 0 }}>
                      {report.reportData?.vulnerabilities?.[sev] || 0}
                    </p>
                    <p className="text-[9px] text-muted-foreground font-mono capitalize">{sev}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Reports() {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [format, setFormat] = useState<"json" | "pdf">("json");

  const { data: reports, refetch } = trpc.reports.list.useQuery();
  const { data: scans } = trpc.scans.list.useQuery();
  const [selectedScan, setSelectedScan] = useState<number | undefined>();

  const generateReport = trpc.reports.generate.useMutation({
    onSuccess: () => {
      toast.success("Report generated successfully");
      setShowForm(false);
      setTitle("");
      refetch();
    },
    onError: (err: any) => toast.error(err.message || "Report generation failed"),
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-mono font-bold text-foreground flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              SECURITY REPORTS
            </h1>
            <p className="text-xs text-muted-foreground font-mono mt-1">AI-generated professional reports // PDF & JSON formats</p>
          </div>
          <Button
            size="sm"
            onClick={() => setShowForm(!showForm)}
            className="font-mono text-xs bg-primary/20 text-primary border border-primary/30"
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" />
            NEW REPORT
          </Button>
        </div>

        {/* Generate Form */}
        {showForm && (
          <div className="cyber-card p-5 border border-primary/20 bg-primary/5">
            <div className="flex items-center gap-2 mb-4">
              <Brain className="w-4 h-4 text-primary" />
              <h2 className="font-mono text-sm text-primary">GENERATE AI REPORT</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-mono text-muted-foreground tracking-widest mb-1.5 block">REPORT TITLE</label>
                <Input
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Security Assessment Report - Q1 2025"
                  className="font-mono text-sm"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono text-muted-foreground tracking-widest mb-1.5 block">SCAN (OPTIONAL)</label>
                <select
                  value={selectedScan || ""}
                  onChange={e => setSelectedScan(e.target.value ? parseInt(e.target.value) : undefined)}
                  className="w-full bg-input border border-border/50 rounded px-3 py-2 font-mono text-sm text-foreground focus:outline-none focus:border-primary/50"
                >
                  <option value="">All vulnerabilities</option>
                  {scans?.map(s => (
                    <option key={s.id} value={s.id}>{s.target} ({s.tool.toUpperCase()})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-mono text-muted-foreground tracking-widest mb-1.5 block">FORMAT</label>
                <div className="flex gap-2">
                  {(["json", "pdf"] as const).map(f => (
                    <button
                      key={f}
                      onClick={() => setFormat(f)}
                      className={`px-4 py-2 rounded border font-mono text-xs transition-all ${format === f
                        ? 'border-primary/50 bg-primary/20 text-primary'
                        : 'border-border/30 text-muted-foreground'}`}
                    >
                      {f.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <Button
                onClick={() => generateReport.mutate({ title, scanJobId: selectedScan, format })}
                disabled={generateReport.isPending || !title.trim()}
                className="font-mono bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30"
              >
                {generateReport.isPending ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />GENERATING...</>
                ) : (
                  <><Brain className="w-4 h-4 mr-2" />GENERATE REPORT</>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* Reports List */}
        <div className="cyber-card p-4">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <h2 className="font-mono text-xs text-muted-foreground tracking-widest">REPORT HISTORY ({reports?.length || 0})</h2>
          </div>

          {reports && reports.length > 0 ? (
            <div className="space-y-2">
              {reports.map(report => <ReportCard key={report.id} report={report} />)}
            </div>
          ) : (
            <div className="text-center py-10">
              <Shield className="w-8 h-8 text-muted-foreground/20 mx-auto mb-2" />
              <p className="font-mono text-sm text-muted-foreground">No reports yet</p>
              <p className="font-mono text-xs text-muted-foreground/60 mt-1">Generate your first AI-powered security report</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
