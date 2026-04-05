import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Workflow, Plus, Play, Trash2, CheckCircle2, XCircle, Clock, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const stepTypes = [
  { value: "nmap_scan", label: "Nmap Scan", color: "text-blue-400" },
  { value: "nuclei_scan", label: "Nuclei Scan", color: "text-purple-400" },
  { value: "sqlmap_scan", label: "SQLMap Scan", color: "text-red-400" },
  { value: "osint_lookup", label: "OSINT Lookup", color: "text-green-400" },
  { value: "geoip_lookup", label: "Geo-IP Lookup", color: "text-yellow-400" },
  { value: "ai_analysis", label: "AI Analysis", color: "text-cyan-400" },
  { value: "report_generate", label: "Generate Report", color: "text-orange-400" },
];

const statusConfig: Record<string, { icon: any; color: string; label: string }> = {
  idle: { icon: Clock, color: "text-muted-foreground", label: "Idle" },
  running: { icon: Loader2, color: "text-yellow-400", label: "Running" },
  completed: { icon: CheckCircle2, color: "text-green-400", label: "Completed" },
  failed: { icon: XCircle, color: "text-red-400", label: "Failed" },
  paused: { icon: Clock, color: "text-orange-400", label: "Paused" },
};

type StepInput = { type: string; target?: string; config?: Record<string, any> };

export default function Orchestrator() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [steps, setSteps] = useState<StepInput[]>([]);
  const [newStepType, setNewStepType] = useState("nmap_scan");
  const [newStepTarget, setNewStepTarget] = useState("");

  const workflows = trpc.orchestrator.list.useQuery();
  const createWorkflow = trpc.orchestrator.create.useMutation({
    onSuccess: () => {
      workflows.refetch();
      toast.success("Workflow created");
      setName(""); setDescription(""); setSteps([]);
    },
    onError: (e) => toast.error(e.message),
  });
  const executeWorkflow = trpc.orchestrator.execute.useMutation({
    onSuccess: (data) => {
      workflows.refetch();
      toast.success(`Workflow completed: ${data.results.length} steps executed`);
    },
    onError: (e) => toast.error(e.message),
  });

  const addStep = () => {
    setSteps([...steps, { type: newStepType, target: newStepTarget || undefined }]);
    setNewStepTarget("");
  };

  const removeStep = (index: number) => {
    setSteps(steps.filter((_, i) => i !== index));
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-mono font-bold text-foreground flex items-center gap-2">
            <Workflow className="w-6 h-6 text-primary" />
            Orchestrator
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Automate multi-step security workflows</p>
        </div>

        {/* Create Workflow */}
        <Card className="cyber-card">
          <CardHeader>
            <CardTitle className="text-sm font-mono">Create Workflow</CardTitle>
            <CardDescription>Chain multiple security tools into automated pipelines</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Input
                placeholder="Workflow name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="font-mono text-sm"
              />
              <Input
                placeholder="Description (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="font-mono text-sm"
              />
            </div>

            {/* Steps Builder */}
            <div className="space-y-2">
              <p className="text-xs font-mono text-muted-foreground">Pipeline Steps ({steps.length})</p>
              {steps.map((step, i) => {
                const stepInfo = stepTypes.find(s => s.value === step.type);
                return (
                  <div key={i} className="flex items-center gap-2 p-2 rounded bg-muted/30 border border-border/50">
                    <Badge variant="outline" className="font-mono text-xs">{i + 1}</Badge>
                    <span className={`font-mono text-sm ${stepInfo?.color || ""}`}>{stepInfo?.label || step.type}</span>
                    {step.target && <span className="text-xs text-muted-foreground">→ {step.target}</span>}
                    <Button variant="ghost" size="icon" className="ml-auto h-6 w-6" onClick={() => removeStep(i)}>
                      <Trash2 className="w-3 h-3 text-destructive" />
                    </Button>
                  </div>
                );
              })}
            </div>

            <div className="flex gap-2 items-end flex-wrap">
              <div className="w-44">
                <Select value={newStepType} onValueChange={setNewStepType}>
                  <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {stepTypes.map(s => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Input
                placeholder="Target (optional)"
                value={newStepTarget}
                onChange={(e) => setNewStepTarget(e.target.value)}
                className="flex-1 min-w-[150px] font-mono text-sm"
              />
              <Button variant="outline" onClick={addStep}>
                <Plus className="w-4 h-4 mr-1" /> Add Step
              </Button>
            </div>

            <Button
              onClick={() => createWorkflow.mutate({ name, description: description || undefined, steps: steps as any })}
              disabled={!name || steps.length === 0 || createWorkflow.isPending}
              className="w-full font-mono"
            >
              {createWorkflow.isPending ? "Creating..." : "Create Workflow"}
            </Button>
          </CardContent>
        </Card>

        {/* Workflows List */}
        <div className="space-y-4">
          <h2 className="text-lg font-mono font-semibold text-foreground">Saved Workflows</h2>
          {workflows.data?.map((wf) => {
            const status = statusConfig[wf.status] || statusConfig.idle;
            const StatusIcon = status.icon;
            const wfSteps = (wf.steps as any[]) || [];
            const wfResults = (wf.results as any[]) || [];
            return (
              <Card key={wf.id} className="cyber-card">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-mono font-semibold text-foreground">{wf.name}</h3>
                        <Badge variant="outline" className={`${status.color} font-mono text-xs`}>
                          <StatusIcon className={`w-3 h-3 mr-1 ${wf.status === 'running' ? 'animate-spin' : ''}`} />
                          {status.label}
                        </Badge>
                      </div>
                      {wf.description && <p className="text-xs text-muted-foreground mb-2">{wf.description as string}</p>}
                      <div className="flex flex-wrap gap-1">
                        {wfSteps.map((step: any, i: number) => {
                          const stepInfo = stepTypes.find(s => s.value === step.type);
                          const result = wfResults[i];
                          return (
                            <Badge key={i} variant="outline" className={`text-xs font-mono ${result?.status === 'completed' ? 'border-green-500/30 text-green-400' : result?.status === 'failed' ? 'border-red-500/30 text-red-400' : ''}`}>
                              {i + 1}. {stepInfo?.label || step.type}
                            </Badge>
                          );
                        })}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => executeWorkflow.mutate({ id: wf.id })}
                      disabled={wf.status === 'running' || executeWorkflow.isPending}
                      className="font-mono"
                    >
                      {executeWorkflow.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 mr-1" />}
                      Execute
                    </Button>
                  </div>

                  {/* Results */}
                  {wfResults.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-border/50">
                      <p className="text-xs font-mono text-muted-foreground mb-2">Results</p>
                      <div className="space-y-1">
                        {wfResults.map((r: any, i: number) => (
                          <div key={i} className="flex items-center gap-2 text-xs font-mono">
                            {r.status === 'completed' ? (
                              <CheckCircle2 className="w-3 h-3 text-green-400" />
                            ) : (
                              <XCircle className="w-3 h-3 text-red-400" />
                            )}
                            <span className="text-muted-foreground">Step {r.step + 1} ({r.type}):</span>
                            <span className="text-foreground">
                              {r.data?.vulns !== undefined ? `${r.data.vulns} vulns found` :
                               r.data?.message || r.error || "Done"}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
          {(!workflows.data || workflows.data.length === 0) && (
            <div className="text-center py-12 text-muted-foreground">
              <Workflow className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-mono">No workflows yet. Create one to automate your security pipeline.</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
