import { useAuth } from "@/_core/hooks/useAuth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { getLoginUrl } from "@/const";
import { useIsMobile } from "@/hooks/useMobile";
import {
  LayoutDashboard, LogOut, PanelLeft, Shield, Target, Eye, Brain,
  Zap, Activity, FileText, Smartphone, Bell, ChevronRight,
  Network, Workflow, Globe, Route
} from "lucide-react";
import { CSSProperties, useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { DashboardLayoutSkeleton } from './DashboardLayoutSkeleton';
import { Button } from "./ui/button";
import { trpc } from "@/lib/trpc";
import { Badge } from "./ui/badge";

const menuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard", group: "main" },
  { icon: Target, label: "Offensive Scans", path: "/scans", group: "offensive" },
  { icon: Eye, label: "OSINT", path: "/osint", group: "offensive" },
  { icon: Zap, label: "Payloads", path: "/payloads", group: "offensive" },
  { icon: Network, label: "Link Analysis", path: "/link-analysis", group: "intelligence" },
  { icon: Globe, label: "Geo-IP Intel", path: "/geoip", group: "intelligence" },
  { icon: Route, label: "Attack Paths", path: "/attack-paths", group: "intelligence" },
  { icon: Workflow, label: "Orchestrator", path: "/orchestrator", group: "intelligence" },
  { icon: Brain, label: "AI Assistant", path: "/ai-assistant", group: "ai" },
  { icon: Activity, label: "Defense & Alerts", path: "/defense", group: "defense" },
  { icon: Smartphone, label: "iOS Analysis", path: "/ios-analysis", group: "defense" },
  { icon: FileText, label: "Reports", path: "/reports", group: "reports" },
];

const SIDEBAR_WIDTH_KEY = "aegis-sidebar-width";
const DEFAULT_WIDTH = 240;
const MIN_WIDTH = 200;
const MAX_WIDTH = 320;

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const saved = localStorage.getItem(SIDEBAR_WIDTH_KEY);
    return saved ? parseInt(saved, 10) : DEFAULT_WIDTH;
  });
  const { loading, user } = useAuth();

  useEffect(() => {
    localStorage.setItem(SIDEBAR_WIDTH_KEY, sidebarWidth.toString());
  }, [sidebarWidth]);

  if (loading) return <DashboardLayoutSkeleton />;

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background cyber-grid">
        <div className="cyber-card p-8 max-w-sm w-full mx-4 text-center">
          <div className="w-16 h-16 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center mx-auto mb-6 glow-green">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-xl font-mono font-bold text-foreground mb-2">AEGIS-AI</h1>
          <p className="text-sm text-muted-foreground mb-6">Authentication required to access the security platform.</p>
          <Button onClick={() => { window.location.href = getLoginUrl(); }} className="w-full font-mono bg-primary text-primary-foreground">
            <Shield className="w-4 h-4 mr-2" />
            AUTHENTICATE
          </Button>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider style={{ "--sidebar-width": `${sidebarWidth}px` } as CSSProperties}>
      <DashboardLayoutContent setSidebarWidth={setSidebarWidth}>
        {children}
      </DashboardLayoutContent>
    </SidebarProvider>
  );
}

function DashboardLayoutContent({
  children,
  setSidebarWidth,
}: { children: React.ReactNode; setSidebarWidth: (w: number) => void }) {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const { state, toggleSidebar } = useSidebar();
  const isCollapsed = state === "collapsed";
  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  const activeMenuItem = menuItems.find(item => item.path === location);

  const { data: alertsData } = trpc.alerts.list.useQuery(undefined, { refetchInterval: 30000 });
  const unreadAlerts = alertsData?.filter(a => !a.isRead).length || 0;

  useEffect(() => {
    if (isCollapsed) setIsResizing(false);
  }, [isCollapsed]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;
      const sidebarLeft = sidebarRef.current?.getBoundingClientRect().left ?? 0;
      const newWidth = e.clientX - sidebarLeft;
      if (newWidth >= MIN_WIDTH && newWidth <= MAX_WIDTH) setSidebarWidth(newWidth);
    };
    const handleMouseUp = () => setIsResizing(false);
    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    }
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [isResizing, setSidebarWidth]);

  const groups = [
    { key: "main", label: null },
    { key: "offensive", label: "OFFENSIVE" },
    { key: "ai", label: "INTELLIGENCE" },
    { key: "defense", label: "DEFENSE" },
    { key: "reports", label: "REPORTS" },
  ];

  return (
    <>
      <div className="relative" ref={sidebarRef}>
        <Sidebar collapsible="icon" className="border-r border-border/50" disableTransition={isResizing}>
          <SidebarHeader className="h-14 justify-center border-b border-border/50">
            <div className="flex items-center gap-2 px-2 w-full">
              <button
                onClick={toggleSidebar}
                className="h-8 w-8 flex items-center justify-center hover:bg-accent rounded-lg transition-colors shrink-0"
              >
                <PanelLeft className="h-4 w-4 text-muted-foreground" />
              </button>
              {!isCollapsed && (
                <div className="flex items-center gap-2 min-w-0">
                  <Shield className="w-4 h-4 text-primary shrink-0" />
                  <span className="font-mono font-bold text-primary text-sm tracking-wider truncate">AEGIS-AI</span>
                </div>
              )}
            </div>
          </SidebarHeader>

          <SidebarContent className="gap-0 py-2">
            {groups.map(group => {
              const items = menuItems.filter(i => i.group === group.key);
              return (
                <div key={group.key} className="mb-1">
                  {group.label && !isCollapsed && (
                    <div className="px-4 py-1.5">
                      <span className="text-[10px] font-mono text-muted-foreground/60 tracking-widest">{group.label}</span>
                    </div>
                  )}
                  <SidebarMenu className="px-2">
                    {items.map(item => {
                      const isActive = location === item.path || location.startsWith(item.path + '/');
                      const showBadge = item.path === '/defense' && unreadAlerts > 0;
                      return (
                        <SidebarMenuItem key={item.path}>
                          <SidebarMenuButton
                            isActive={isActive}
                            onClick={() => setLocation(item.path)}
                            tooltip={item.label}
                            className={`h-9 transition-all font-mono text-xs ${isActive ? 'text-primary bg-primary/10 border border-primary/20' : 'text-muted-foreground hover:text-foreground'}`}
                          >
                            <item.icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-primary' : ''}`} />
                            <span className="flex-1">{item.label}</span>
                            {showBadge && (
                              <span className="w-4 h-4 rounded-full bg-red-500 text-white text-[9px] flex items-center justify-center font-bold">
                                {unreadAlerts > 9 ? '9+' : unreadAlerts}
                              </span>
                            )}
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </div>
              );
            })}
          </SidebarContent>

          <SidebarFooter className="p-3 border-t border-border/50">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-accent/50 transition-colors w-full text-left focus:outline-none">
                  <Avatar className="h-7 w-7 border border-primary/30 shrink-0">
                    <AvatarFallback className="text-xs font-mono bg-primary/20 text-primary">
                      {user?.name?.charAt(0).toUpperCase() || 'A'}
                    </AvatarFallback>
                  </Avatar>
                  {!isCollapsed && (
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-mono font-medium truncate text-foreground">{user?.name || "Operator"}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{user?.role?.toUpperCase()}</p>
                    </div>
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem onClick={logout} className="cursor-pointer text-destructive focus:text-destructive font-mono text-xs">
                  <LogOut className="mr-2 h-3.5 w-3.5" />
                  SIGN OUT
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarFooter>
        </Sidebar>

        <div
          className={`absolute top-0 right-0 w-1 h-full cursor-col-resize hover:bg-primary/20 transition-colors ${isCollapsed ? "hidden" : ""}`}
          onMouseDown={() => { if (!isCollapsed) setIsResizing(true); }}
          style={{ zIndex: 50 }}
        />
      </div>

      <SidebarInset>
        {isMobile && (
          <div className="flex border-b border-border/50 h-14 items-center justify-between bg-background/95 px-3 backdrop-blur sticky top-0 z-40">
            <div className="flex items-center gap-2">
              <SidebarTrigger className="h-8 w-8 rounded-lg" />
              <span className="font-mono text-sm text-foreground">{activeMenuItem?.label ?? "AEGIS-AI"}</span>
            </div>
            {unreadAlerts > 0 && (
              <button onClick={() => setLocation('/defense')} className="relative">
                <Bell className="w-5 h-5 text-muted-foreground" />
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] flex items-center justify-center">{unreadAlerts}</span>
              </button>
            )}
          </div>
        )}
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </SidebarInset>
    </>
  );
}
