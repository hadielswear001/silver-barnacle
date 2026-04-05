import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Scans from "./pages/Scans";
import ScanDetail from "./pages/ScanDetail";
import Osint from "./pages/Osint";
import AiAssistant from "./pages/AiAssistant";
import Payloads from "./pages/Payloads";
import Defense from "./pages/Defense";
import Reports from "./pages/Reports";
import IosAnalysis from "./pages/IosAnalysis";
import LinkAnalysis from "./pages/LinkAnalysis";
import Orchestrator from "./pages/Orchestrator";
import GeoIp from "./pages/GeoIp";
import AttackPaths from "./pages/AttackPaths";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/scans" component={Scans} />
      <Route path="/scans/:id" component={ScanDetail} />
      <Route path="/osint" component={Osint} />
      <Route path="/ai-assistant" component={AiAssistant} />
      <Route path="/payloads" component={Payloads} />
      <Route path="/defense" component={Defense} />
      <Route path="/reports" component={Reports} />
      <Route path="/ios-analysis" component={IosAnalysis} />
      <Route path="/link-analysis" component={LinkAnalysis} />
      <Route path="/orchestrator" component={Orchestrator} />
      <Route path="/geoip" component={GeoIp} />
      <Route path="/attack-paths" component={AttackPaths} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster
            theme="dark"
            toastOptions={{
              style: {
                background: 'oklch(0.11 0.018 240)',
                border: '1px solid oklch(0.20 0.02 240)',
                color: 'oklch(0.92 0.01 220)',
              },
            }}
          />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
