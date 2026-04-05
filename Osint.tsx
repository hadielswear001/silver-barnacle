import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Eye, Search, Loader2, Globe, Mail, Shield, AlertTriangle, Database, Wifi, Bug, Clock, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const SOURCES = [
  { id: "shodan", label: "Shodan", icon: Wifi, desc: "Internet-connected device intelligence", color: "text-red-400", placeholder: "IP address or domain" },
  { id: "hibp", label: "Have I Been Pwned", icon: Mail, desc: "Email breach database check", color: "text-orange-400", placeholder: "email@example.com" },
  { id: "virustotal", label: "VirusTotal", icon: Bug, desc: "Malware & threat intelligence", color: "text-yellow-400", placeholder: "IP, domain, URL, or hash" },
  { id: "dehashed", label: "DeHashed", icon: Database, desc: "Credential leak search", color: "text-purple-400", placeholder: "Email, username, or domain" },
  { id: "intelx", label: "IntelX", icon: Eye, desc: "OSINT across dark/open web", color: "text-cyan-400", placeholder: "Email, domain, IP, or keyword" },
  { id: "censys", label: "Censys", icon: Globe, desc: "Network & certificate intelligence", color: "text-blue-400", placeholder: "IP, domain, or certificate" },
  { id: "whois", label: "Whois", icon: Globe, desc: "Domain registration information", color: "text-green-400", placeholder: "domain.com" },
  { id: "dns", label: "DNS Lookup", icon: Wifi, desc: "DNS records enumeration", color: "text-teal-400", placeholder: "domain.com" },
  { id: "cve", label: "CVE Search", icon: Shield, desc: "CVE/NVD vulnerability database", color: "text-pink-400", placeholder: "CVE-2021-44228 or keyword" },
];

function RiskBadge({ level }: { level: string }) {
  const config: Record<string, string> = {
    critical: "badge-critical",
    high: "badge-high",
    medium: "badge-medium",
    low: "badge-low",
    none: "badge-info",
  };
  return <span className={config[level] || "badge-info"}>{level?.toUpperCase()}</span>;
}

function ResultCard({ result }: { result: any }) {
  const [expanded, setExpanded] = useState(false);
  const source = SOURCES.find(s => s.id === result.source);

  return (
    <div className="border border-border/40 rounded-lg overflow-hidden">
      <div className="flex items-center gap-3 p-3 cursor-pointer hover:bg-muted/20 transition-colors" onClick={() => setExpanded(!expanded)}>
        {source && <source.icon className={`w-4 h-4 ${source.color} shrink-0`} />}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-foreground">{source?.label || result.source}</span>
            <span className="text-[10px] text-muted-foreground font-mono truncate">// {result.query}</span>
          </div>
          <p className="text-[10px] text-muted-foreground font-mono mt-0.5">{new Date(result.createdAt).toLocaleString()}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {result.riskLevel && <RiskBadge level={result.riskLevel} />}
          {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </div>
      </div>

      {expanded && (
        <div className="border-t border-border/30 p-4 bg-muted/10 space-y-3">
          {result.summary && (
            <div>
              <p className="text-[10px] font-mono text-muted-foreground tracking-widest mb-1">SUMMARY</p>
              <p className="text-xs text-foreground/80">{result.summary}</p>
            </div>
          )}
          {result.resultData && (
            <div>
              <p className="text-[10px] font-mono text-muted-foreground tracking-widest mb-1">RAW DATA</p>
              <pre className="scan-terminal text-xs overflow-auto max-h-64">{JSON.stringify(result.resultData, null, 2)}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Osint() {
  const [selectedSource, setSelectedSource] = useState("shodan");
  const [query, setQuery] = useState("");
  const [lastResult, setLastResult] = useState<any>(null);

  const { data: history, refetch } = trpc.osint.history.useQuery();
  const search = trpc.osint.search.useMutation({
    onSuccess: (data) => {
      setLastResult(data);
      toast.success(`OSINT search complete - Risk: ${data.riskLevel?.toUpperCase()}`);
      refetch();
    },
    onError: (err) => toast.error(err.message || "Search failed"),
  });

  const currentSource = SOURCES.find(s => s.id === selectedSource);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-xl font-mono font-bold text-foreground flex items-center gap-2">
            <Eye className="w-5 h-5 text-cyan-400" />
            OSINT INTELLIGENCE
          </h1>
          <p className="text-xs text-muted-foreground font-mono mt-1">Open-source intelligence gathering // 9 integrated sources</p>
        </div>

        {/* Source Grid */}
        <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-2">
          {SOURCES.map(source => (
            <button
              key={source.id}
              onClick={() => { setSelectedSource(source.id); setQuery(""); setLastResult(null); }}
              className={`p-2.5 rounded border text-center transition-all ${selectedSource === source.id
                ? 'border-primary/50 bg-primary/10'
                : 'border-border/30 hover:border-border/60'}`}
            >
              <source.icon className={`w-4 h-4 mx-auto mb-1 ${selectedSource === source.id ? source.color : 'text-muted-foreground'}`} />
              <p className={`text-[9px] font-mono truncate ${selectedSource === source.id ? 'text-foreground' : 'text-muted-foreground'}`}>{source.label}</p>
            </button>
          ))}
        </div>

        {/* Search Form */}
        <div className="cyber-card p-5 border border-cyan-500/20">
          <div className="flex items-center gap-2 mb-4">
            {currentSource && <currentSource.icon className={`w-4 h-4 ${currentSource.color}`} />}
            <h2 className="font-mono text-sm text-foreground">{currentSource?.label?.toUpperCase()}</h2>
            <span className="text-[10px] text-muted-foreground font-mono">— {currentSource?.desc}</span>
          </div>

          <div className="flex gap-3">
            <Input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={currentSource?.placeholder || "Enter search query"}
              className="font-mono text-sm bg-input border-border/50 focus:border-cyan-500/50 flex-1"
              onKeyDown={e => e.key === 'Enter' && query.trim() && search.mutate({ source: selectedSource as any, query: query.trim() })}
            />
            <Button
              onClick={() => search.mutate({ source: selectedSource as any, query: query.trim() })}
              disabled={search.isPending || !query.trim()}
              className="font-mono bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-500/30 shrink-0"
            >
              {search.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            </Button>
          </div>
        </div>

        {/* Live Result */}
        {lastResult && (
          <div className="cyber-card p-4 border border-cyan-500/20 bg-cyan-500/5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-mono text-xs text-cyan-400 tracking-widest">LATEST RESULT</h3>
              <RiskBadge level={lastResult.riskLevel || 'none'} />
            </div>
            {lastResult.summary && (
              <p className="text-sm text-foreground/80 mb-3">{lastResult.summary}</p>
            )}
            {lastResult.data && (
              <pre className="scan-terminal text-xs overflow-auto max-h-64">{JSON.stringify(lastResult.data, null, 2)}</pre>
            )}
          </div>
        )}

        {/* History */}
        <div className="cyber-card p-4">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <h2 className="font-mono text-xs text-muted-foreground tracking-widest">SEARCH HISTORY ({history?.length || 0})</h2>
          </div>
          {history && history.length > 0 ? (
            <div className="space-y-2">
              {history.map(result => <ResultCard key={result.id} result={result} />)}
            </div>
          ) : (
            <div className="text-center py-10">
              <Eye className="w-8 h-8 text-muted-foreground/20 mx-auto mb-2" />
              <p className="font-mono text-xs text-muted-foreground">No OSINT searches yet</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
