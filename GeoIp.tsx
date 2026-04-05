import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Globe, Plus, Trash2, AlertTriangle, Shield, Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const threatLevelConfig: Record<string, { color: string; icon: any; label: string }> = {
  none: { color: "bg-green-500/20 text-green-400 border-green-500/30", icon: Shield, label: "None" },
  low: { color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30", icon: AlertTriangle, label: "Low" },
  medium: { color: "bg-orange-500/20 text-orange-400 border-orange-500/30", icon: AlertTriangle, label: "Medium" },
  high: { color: "bg-red-500/20 text-red-400 border-red-500/30", icon: AlertTriangle, label: "High" },
  critical: { color: "bg-red-600/20 text-red-500 border-red-600/30", icon: Zap, label: "Critical" },
};

export default function GeoIp() {
  const [ipAddress, setIpAddress] = useState("");
  const [bulkIps, setBulkIps] = useState("");

  const history = trpc.geoip.history.useQuery();
  const lookup = trpc.geoip.lookup.useMutation({
    onSuccess: (data) => {
      history.refetch();
      toast.success(`Location: ${data.city}, ${data.country}`);
      setIpAddress("");
    },
    onError: (e) => toast.error(e.message),
  });
  const bulkLookup = trpc.geoip.bulkLookup.useMutation({
    onSuccess: (data) => {
      history.refetch();
      toast.success(`Analyzed ${data.length} IPs`);
      setBulkIps("");
    },
    onError: (e) => toast.error(e.message),
  });

  const handleBulkLookup = () => {
    const ips = bulkIps
      .split("\n")
      .map(ip => ip.trim())
      .filter(ip => /^(\d{1,3}\.){3}\d{1,3}$/.test(ip));
    
    if (ips.length === 0) {
      toast.error("No valid IPs found");
      return;
    }
    
    bulkLookup.mutate({ ipAddresses: ips });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-mono font-bold text-foreground flex items-center gap-2">
            <Globe className="w-6 h-6 text-primary" />
            Geo-IP Intelligence
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Geolocation, threat analysis, and proxy detection</p>
        </div>

        {/* Single Lookup */}
        <Card className="cyber-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-mono">Single IP Lookup</CardTitle>
            <CardDescription>Analyze a single IP address for geolocation and threat level</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3 items-end">
              <Input
                placeholder="Enter IP address (e.g., 8.8.8.8)"
                value={ipAddress}
                onChange={(e) => setIpAddress(e.target.value)}
                className="flex-1 font-mono text-sm"
              />
              <Button
                onClick={() => lookup.mutate({ ipAddress })}
                disabled={!ipAddress || lookup.isPending}
              >
                {lookup.isPending ? "Analyzing..." : "Lookup"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Bulk Lookup */}
        <Card className="cyber-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-mono">Bulk Lookup</CardTitle>
            <CardDescription>Analyze multiple IPs at once (max 50)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <textarea
              placeholder="Enter IPs (one per line)"
              value={bulkIps}
              onChange={(e) => setBulkIps(e.target.value)}
              className="w-full h-24 p-3 rounded-lg bg-muted border border-border font-mono text-sm resize-none"
            />
            <Button
              onClick={handleBulkLookup}
              disabled={!bulkIps.trim() || bulkLookup.isPending}
              className="w-full font-mono"
            >
              {bulkLookup.isPending ? "Analyzing..." : `Analyze ${bulkIps.split("\n").filter(ip => ip.trim()).length} IPs`}
            </Button>
          </CardContent>
        </Card>

        {/* Results Grid */}
        <div className="space-y-4">
          <h2 className="text-lg font-mono font-semibold text-foreground">Recent Lookups</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {history.data?.map((result) => {
              const threatConfig = threatLevelConfig[result.threatLevel as keyof typeof threatLevelConfig] || threatLevelConfig.none;
              const ThreatIcon = threatConfig.icon;
              return (
                <Card key={result.id} className="cyber-card group hover:border-primary/40 transition-colors">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-mono font-semibold text-foreground text-sm">{result.ipAddress}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {result.city}, {result.countryCode}
                        </p>
                      </div>
                      <Badge className={`${threatConfig.color} text-xs font-mono`}>
                        <ThreatIcon className="w-3 h-3 mr-1" />
                        {threatConfig.label}
                      </Badge>
                    </div>

                    {/* Location Info */}
                    <div className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Country:</span>
                        <span className="font-mono text-foreground">{result.country}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Region:</span>
                        <span className="font-mono text-foreground">{result.region}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Coordinates:</span>
                        <span className="font-mono text-foreground">{(result.latitude || 0).toFixed(2)}, {(result.longitude || 0).toFixed(2)}</span>
                      </div>
                    </div>

                    {/* ISP Info */}
                    <div className="pt-2 border-t border-border/50 space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">ISP:</span>
                        <span className="font-mono text-foreground">{result.isp}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">ASN:</span>
                        <span className="font-mono text-foreground">{result.asn}</span>
                      </div>
                    </div>

                    {/* Threat Indicators */}
                    <div className="pt-2 border-t border-border/50 flex flex-wrap gap-1">
                      {result.isVpn && <Badge variant="outline" className="text-xs font-mono">VPN</Badge>}
                      {result.isTor && <Badge variant="outline" className="text-xs font-mono">TOR</Badge>}
                      {result.isProxy && <Badge variant="outline" className="text-xs font-mono">PROXY</Badge>}
                    </div>

                    <p className="text-xs text-muted-foreground">
                      {new Date(result.createdAt).toLocaleString()}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
            {(!history.data || history.data.length === 0) && (
              <div className="col-span-full text-center py-12 text-muted-foreground">
                <Globe className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="font-mono">No lookups yet. Start by analyzing an IP address.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
