import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Network, Plus, Trash2, Zap, Link2, ArrowRight } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const entityTypeColors: Record<string, string> = {
  ip: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  email: "bg-green-500/20 text-green-400 border-green-500/30",
  username: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  domain: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  phone: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  hash: "bg-red-500/20 text-red-400 border-red-500/30",
};

export default function LinkAnalysis() {
  const [entityType, setEntityType] = useState<string>("ip");
  const [entityValue, setEntityValue] = useState("");
  const [source, setSource] = useState("");

  const entities = trpc.linkAnalysis.getEntities.useQuery();
  const connections = trpc.linkAnalysis.getConnections.useQuery();
  const addEntity = trpc.linkAnalysis.addEntity.useMutation({
    onSuccess: () => { entities.refetch(); toast.success("Entity added"); setEntityValue(""); setSource(""); },
    onError: (e) => toast.error(e.message),
  });
  const deleteEntity = trpc.linkAnalysis.deleteEntity.useMutation({
    onSuccess: () => { entities.refetch(); connections.refetch(); toast.success("Entity deleted"); },
  });
  const autoCorrelate = trpc.linkAnalysis.autoCorrelate.useMutation({
    onSuccess: (data) => { connections.refetch(); toast.success(data.message); },
    onError: (e) => toast.error(e.message),
  });

  const [srcEntity, setSrcEntity] = useState<string>("");
  const [tgtEntity, setTgtEntity] = useState<string>("");
  const [relType, setRelType] = useState("");
  const addConnection = trpc.linkAnalysis.addConnection.useMutation({
    onSuccess: () => { connections.refetch(); toast.success("Connection added"); setRelType(""); },
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-mono font-bold text-foreground flex items-center gap-2">
              <Network className="w-6 h-6 text-primary" />
              Link Analysis
            </h1>
            <p className="text-sm text-muted-foreground mt-1">Identity & data correlation across OSINT sources</p>
          </div>
          <Button
            onClick={() => autoCorrelate.mutate()}
            disabled={autoCorrelate.isPending || (entities.data?.length || 0) < 2}
            className="font-mono"
          >
            <Zap className="w-4 h-4 mr-2" />
            {autoCorrelate.isPending ? "Correlating..." : "AI Auto-Correlate"}
          </Button>
        </div>

        {/* Add Entity Form */}
        <Card className="cyber-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-mono">Add Entity</CardTitle>
            <CardDescription>Add IPs, emails, domains, usernames, phones, or hashes to analyze</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3 items-end flex-wrap">
              <div className="w-36">
                <Select value={entityType} onValueChange={setEntityType}>
                  <SelectTrigger className="font-mono text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ip">IP Address</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="username">Username</SelectItem>
                    <SelectItem value="domain">Domain</SelectItem>
                    <SelectItem value="phone">Phone</SelectItem>
                    <SelectItem value="hash">Hash</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Input
                placeholder="Enter value..."
                value={entityValue}
                onChange={(e) => setEntityValue(e.target.value)}
                className="flex-1 min-w-[200px] font-mono text-sm"
              />
              <Input
                placeholder="Source (optional)"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className="w-40 font-mono text-sm"
              />
              <Button
                onClick={() => addEntity.mutate({ entityType: entityType as any, entityValue, source: source || undefined })}
                disabled={!entityValue || addEntity.isPending}
              >
                <Plus className="w-4 h-4 mr-1" /> Add
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Entities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {entities.data?.map((entity) => (
            <Card key={entity.id} className="cyber-card group hover:border-primary/40 transition-colors">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <Badge className={`${entityTypeColors[entity.entityType] || ""} text-xs font-mono mb-2`}>
                      {entity.entityType.toUpperCase()}
                    </Badge>
                    <p className="font-mono text-sm text-foreground truncate">{entity.entityValue}</p>
                    {entity.source && (
                      <p className="text-xs text-muted-foreground mt-1">Source: {entity.source}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(entity.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive"
                    onClick={() => deleteEntity.mutate({ id: entity.id })}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {(!entities.data || entities.data.length === 0) && (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              <Network className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-mono">No entities yet. Add IPs, emails, or domains to start analysis.</p>
            </div>
          )}
        </div>

        {/* Add Connection Form */}
        {(entities.data?.length || 0) >= 2 && (
          <Card className="cyber-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-mono flex items-center gap-2">
                <Link2 className="w-4 h-4" /> Add Manual Connection
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-3 items-end flex-wrap">
                <div className="w-48">
                  <Select value={srcEntity} onValueChange={setSrcEntity}>
                    <SelectTrigger className="font-mono text-xs"><SelectValue placeholder="Source entity" /></SelectTrigger>
                    <SelectContent>
                      {entities.data?.map(e => (
                        <SelectItem key={e.id} value={e.id.toString()}>{e.entityType}: {e.entityValue}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground" />
                <div className="w-48">
                  <Select value={tgtEntity} onValueChange={setTgtEntity}>
                    <SelectTrigger className="font-mono text-xs"><SelectValue placeholder="Target entity" /></SelectTrigger>
                    <SelectContent>
                      {entities.data?.map(e => (
                        <SelectItem key={e.id} value={e.id.toString()}>{e.entityType}: {e.entityValue}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Input
                  placeholder="Relationship type"
                  value={relType}
                  onChange={(e) => setRelType(e.target.value)}
                  className="w-48 font-mono text-sm"
                />
                <Button
                  onClick={() => addConnection.mutate({
                    sourceEntityId: parseInt(srcEntity),
                    targetEntityId: parseInt(tgtEntity),
                    relationshipType: relType,
                  })}
                  disabled={!srcEntity || !tgtEntity || !relType}
                >
                  <Link2 className="w-4 h-4 mr-1" /> Link
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Connections List */}
        {connections.data && connections.data.length > 0 && (
          <Card className="cyber-card">
            <CardHeader>
              <CardTitle className="text-sm font-mono">Discovered Connections ({connections.data.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {connections.data.map((conn) => {
                  const src = entities.data?.find(e => e.id === conn.sourceEntityId);
                  const tgt = entities.data?.find(e => e.id === conn.targetEntityId);
                  return (
                    <div key={conn.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border/50 font-mono text-sm">
                      <Badge className={entityTypeColors[src?.entityType || ""] || ""}>{src?.entityValue || "?"}</Badge>
                      <ArrowRight className="w-4 h-4 text-primary shrink-0" />
                      <span className="text-muted-foreground text-xs">{conn.relationshipType}</span>
                      <ArrowRight className="w-4 h-4 text-primary shrink-0" />
                      <Badge className={entityTypeColors[tgt?.entityType || ""] || ""}>{tgt?.entityValue || "?"}</Badge>
                      <span className="ml-auto text-xs text-muted-foreground">
                        {Math.round((conn.confidence || 0.5) * 100)}% confidence
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
