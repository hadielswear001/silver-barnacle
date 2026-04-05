import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Route, Zap, ArrowRight, AlertTriangle, Shield, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const complexityConfig: Record<string, { color: string; label: string }> = {
  low: { color: "bg-green-500/20 text-green-400 border-green-500/30", label: "Low" },
  medium: { color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30", label: "Medium" },
  high: { color: "bg-red-500/20 text-red-400 border-red-500/30", label: "High" },
};

const impactConfig: Record<string, { color: string; label: string }> = {
  low: { color: "bg-blue-500/20 text-blue-400 border-blue-500/30", label: "Low" },
  medium: { color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30", label: "Medium" },
  high: { color: "bg-orange-500/20 text-orange-400 border-orange-500/30", label: "High" },
  critical: { color: "bg-red-600/20 text-red-500 border-red-600/30", label: "Critical" },
};

export default function AttackPaths() {
  const [target, setTarget] = useState("");
  const [scanJobId, setScanJobId] = useState<number | undefined>();

  const paths = trpc.attackPaths.list.useQuery();
  const generate = trpc.attackPaths.generate.useMutation({
    onSuccess: (data) => {
      paths.refetch();
      toast.success(`Generated ${data.paths.length} attack paths`);
      setTarget("");
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-mono font-bold text-foreground flex items-center gap-2">
            <Route className="w-6 h-6 text-primary" />
            Attack Path Mapping
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Visualize exploitation chains and attack scenarios</p>
        </div>

        {/* Generate Paths */}
        <Card className="cyber-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-mono">Generate Attack Paths</CardTitle>
            <CardDescription>AI-powered analysis of potential exploitation chains</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3 items-end flex-wrap">
              <Input
                placeholder="Target (domain, IP, or service)"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className="flex-1 min-w-[200px] font-mono text-sm"
              />
              <Button
                onClick={() => generate.mutate({ target, scanJobId })}
                disabled={!target || generate.isPending}
                className="font-mono"
              >
                {generate.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 mr-2" />
                    Generate
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Attack Paths List */}
        <div className="space-y-4">
          <h2 className="text-lg font-mono font-semibold text-foreground">Discovered Attack Paths</h2>
          <div className="space-y-4">
            {paths.data?.map((path) => {
              const complexityConfig_val = complexityConfig[path.complexity as keyof typeof complexityConfig] || complexityConfig.medium;
              const impactConfig_val = impactConfig[path.impact as keyof typeof impactConfig] || impactConfig.high;
              const pathSteps = (path.pathData as any[]) || [];
              const mitigations = (path.mitigations as string[]) || [];
              return (
                <Card key={path.id} className="cyber-card">
                  <CardContent className="p-4 space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-mono font-semibold text-foreground text-base">{path.name}</h3>
                        <p className="text-xs text-muted-foreground mt-1">{path.target}</p>
                      </div>
                      <div className="flex gap-2">
                        <Badge className={`${complexityConfig_val.color} text-xs font-mono`}>
                          Complexity: {complexityConfig_val.label}
                        </Badge>
                        <Badge className={`${impactConfig_val.color} text-xs font-mono`}>
                          Impact: {impactConfig_val.label}
                        </Badge>
                      </div>
                    </div>

                    {/* Risk Score */}
                    <div className="flex items-center gap-3">
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs font-mono text-muted-foreground">Risk Score</span>
                          <span className="text-sm font-mono font-semibold text-primary">{Math.round(path.riskScore || 0)}/100</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-muted/50 overflow-hidden">
                          <div
                            className={`h-full transition-all ${
                              (path.riskScore || 0) >= 80 ? "bg-red-500" :
                              (path.riskScore || 0) >= 60 ? "bg-orange-500" :
                              (path.riskScore || 0) >= 40 ? "bg-yellow-500" :
                              "bg-green-500"
                            }`}
                            style={{ width: `${path.riskScore || 0}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Attack Vector */}
                    <div className="p-3 rounded-lg bg-muted/30 border border-border/50">
                      <p className="text-xs font-mono text-muted-foreground mb-1">Attack Vector</p>
                      <p className="text-sm text-foreground">{path.attackVector}</p>
                    </div>

                    {/* Exploitation Steps */}
                    {pathSteps.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-mono text-muted-foreground">Exploitation Chain</p>
                        <div className="space-y-2">
                          {pathSteps.map((step: any, i: number) => (
                            <div key={i} className="flex gap-3 items-start">
                              <Badge variant="outline" className="font-mono text-xs mt-1 shrink-0">
                                {step.order || i + 1}
                              </Badge>
                              <div className="flex-1 min-w-0">
                                <p className="font-mono text-sm font-semibold text-foreground">{step.action}</p>
                                <p className="text-xs text-muted-foreground mt-0.5">{step.description}</p>
                                <p className="text-xs text-primary/70 mt-1">Technique: {step.technique}</p>
                              </div>
                              {i < pathSteps.length - 1 && (
                                <ArrowRight className="w-4 h-4 text-primary/50 mt-1 shrink-0" />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Mitigations */}
                    {mitigations.length > 0 && (
                      <div className="pt-3 border-t border-border/50">
                        <p className="text-xs font-mono text-muted-foreground mb-2 flex items-center gap-1">
                          <Shield className="w-3 h-3" />
                          Recommended Mitigations
                        </p>
                        <ul className="space-y-1">
                          {mitigations.map((mitigation: string, i: number) => (
                            <li key={i} className="text-xs text-foreground flex gap-2">
                              <span className="text-primary/60 shrink-0">•</span>
                              <span>{mitigation}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
            {(!paths.data || paths.data.length === 0) && (
              <div className="text-center py-12 text-muted-foreground">
                <Route className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="font-mono">No attack paths yet. Generate paths for a target to analyze.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
