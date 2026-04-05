import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Zap, Copy, Search, Brain, Plus, Filter, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const CATEGORIES = ["all", "xss", "sqli", "ssrf", "rce", "lfi", "xxe", "csrf", "idor", "ssti"];

const CATEGORY_COLORS: Record<string, string> = {
  xss: "text-yellow-400 border-yellow-500/30",
  sqli: "text-red-400 border-red-500/30",
  ssrf: "text-orange-400 border-orange-500/30",
  rce: "text-red-500 border-red-600/30",
  lfi: "text-purple-400 border-purple-500/30",
  xxe: "text-pink-400 border-pink-500/30",
  csrf: "text-blue-400 border-blue-500/30",
  idor: "text-cyan-400 border-cyan-500/30",
  ssti: "text-green-400 border-green-500/30",
};

function PayloadCard({ payload }: { payload: any }) {
  const [expanded, setExpanded] = useState(false);
  const colorClass = CATEGORY_COLORS[payload.category] || "text-muted-foreground border-border/30";

  const copyPayload = () => {
    navigator.clipboard.writeText(payload.payload);
    toast.success("Payload copied to clipboard");
  };

  return (
    <div className={`border rounded-lg overflow-hidden transition-all border-border/30 hover:border-border/60`}>
      <div className="flex items-center gap-3 p-3">
        <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${colorClass} bg-current/10 uppercase shrink-0`}
          style={{ background: 'transparent' }}>
          {payload.category}
        </span>
        <code className="flex-1 text-xs font-mono text-foreground truncate">{payload.payload}</code>
        <div className="flex items-center gap-1.5 shrink-0">
          {payload.effectiveness && (
            <div className="flex gap-0.5">
              {[1,2,3,4,5].map(i => (
                <div key={i} className={`w-1.5 h-3 rounded-sm ${i <= payload.effectiveness ? 'bg-primary' : 'bg-muted'}`} />
              ))}
            </div>
          )}
          <button onClick={copyPayload} className="p-1 hover:bg-muted rounded transition-colors">
            <Copy className="w-3.5 h-3.5 text-muted-foreground hover:text-foreground" />
          </button>
          <button onClick={() => setExpanded(!expanded)} className="p-1 hover:bg-muted rounded transition-colors">
            {expanded ? <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" /> : <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />}
          </button>
        </div>
      </div>
      {expanded && (
        <div className="border-t border-border/30 p-3 bg-muted/10 space-y-2">
          {payload.description && <p className="text-xs text-muted-foreground">{payload.description}</p>}
          {payload.context && (
            <div>
              <p className="text-[10px] font-mono text-muted-foreground tracking-widest mb-1">USE CASE</p>
              <p className="text-xs text-foreground/80">{payload.context}</p>
            </div>
          )}
          <div className="scan-terminal text-xs">{payload.payload}</div>
        </div>
      )}
    </div>
  );
}

export default function Payloads() {
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [target, setTarget] = useState("");
  const [showAiForm, setShowAiForm] = useState(false);

  const { data: payloads, refetch } = trpc.payloads.list.useQuery({ category: category === 'all' ? undefined : category });
  const [aiPayloads, setAiPayloads] = useState<any[]>([]);
  const generatePayloads = trpc.ai.suggestPayloads.useMutation({
    onSuccess: (data) => {
      toast.success("AI payloads generated");
      setAiPayloads(data.payloads || []);
    },
    onError: (err: any) => toast.error(err.message || "Generation failed"),
  });

  const filtered = payloads?.filter(p =>
    !search || p.payload.toLowerCase().includes(search.toLowerCase()) || p.description?.toLowerCase().includes(search.toLowerCase())
  ) || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-mono font-bold text-foreground flex items-center gap-2">
              <Zap className="w-5 h-5 text-orange-400" />
              PAYLOAD ENGINE
            </h1>
            <p className="text-xs text-muted-foreground font-mono mt-1">Categorized payload library // AI-ranked effectiveness</p>
          </div>
          <Button
            size="sm"
            onClick={() => setShowAiForm(!showAiForm)}
            className="font-mono text-xs bg-primary/20 text-primary border border-primary/30"
          >
            <Brain className="w-3.5 h-3.5 mr-1.5" />
            AI GENERATE
          </Button>
        </div>

        {/* AI Generate Form */}
        {showAiForm && (
          <div className="cyber-card p-4 border border-primary/20 bg-primary/5">
            <h3 className="font-mono text-xs text-primary tracking-widest mb-3">AI PAYLOAD GENERATOR</h3>
            <div className="flex gap-3">
              <Input
                value={target}
                onChange={e => setTarget(e.target.value)}
                placeholder="Target type (e.g., web app login form, REST API, PHP backend)"
                className="font-mono text-sm flex-1"
              />
              <Button
                onClick={() => generatePayloads.mutate({ targetType: target, technology: category === 'all' ? undefined : category })}
                disabled={generatePayloads.isPending || !target.trim()}
                className="font-mono bg-primary/20 text-primary border border-primary/30 shrink-0"
              >
                {generatePayloads.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        )}

        {/* Category Filter */}
        <div className="flex gap-2 flex-wrap">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1 rounded border font-mono text-xs transition-all ${category === cat
                ? 'border-primary/50 bg-primary/20 text-primary'
                : 'border-border/30 text-muted-foreground hover:border-border/60'}`}
            >
              {cat.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search payloads..."
            className="pl-9 font-mono text-sm"
          />
        </div>

        {/* Payloads List */}
        <div className="cyber-card p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-mono text-xs text-muted-foreground tracking-widest">
              PAYLOADS ({filtered.length})
            </h2>
          </div>
          {filtered.length > 0 ? (
            <div className="space-y-1.5">
              {filtered.map(p => <PayloadCard key={p.id} payload={p} />)}
            </div>
          ) : (
            <div className="text-center py-10">
              <Zap className="w-8 h-8 text-muted-foreground/20 mx-auto mb-2" />
              <p className="font-mono text-xs text-muted-foreground">
                {payloads?.length === 0 ? "No payloads yet. Use AI Generate to create some." : "No payloads match your search."}
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
