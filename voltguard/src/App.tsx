import React, { useState } from 'react';
import { SimulationProvider, useSimulation } from './context/SimulationContext';
import { Header } from './components/Header';
import { Sidebar, ActiveModule } from './components/Sidebar';
import { LoadingScreen } from './components/LoadingScreen';
import { ToastHost } from './components/ToastHost';
import { HelpOverlay } from './components/HelpOverlay';

// 11 Functional Pages
import { CommandCenter } from './pages/CommandCenter';
import { IndustrialWorldPage } from './pages/IndustrialWorldPage';
import { LiveMonitoring } from './pages/LiveMonitoring';
import { ThreatIntelligence } from './pages/ThreatIntelligence';
import { PhysicsEnginePage } from './pages/PhysicsEnginePage';
import { AttackSimulator } from './pages/AttackSimulator';
import { AssetExplorer } from './pages/AssetExplorer';
import { IncidentResponse } from './pages/IncidentResponse';
import { AnalyticsReports } from './pages/AnalyticsReports';
import { LearnMissions } from './pages/LearnMissions';
import { SystemSettings } from './pages/SystemSettings';

const MainLayout: React.FC = () => {
  const [activeModule, setActiveModule] = useState<ActiveModule>('command-center');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [hasBooted, setHasBooted] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const { settings } = useSimulation();

  if (!hasBooted) {
    return (
      <LoadingScreen
        onComplete={() => setHasBooted(true)}
        reducedMotion={settings.reducedMotion}
      />
    );
  }

  return (
    <div className={`h-screen overflow-hidden bg-[#06080f] text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-black antialiased relative ${settings.reducedMotion ? 'motion-reduce' : ''}`}>
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(0,242,254,0.06),rgba(255,255,255,0))] z-0" />
      {!settings.reducedMotion && <div className="scanline fixed inset-0 z-0 opacity-40" />}

      <Header
        onOpenSettings={() => setActiveModule('system-settings')}
        onOpenHelp={() => setHelpOpen(true)}
      />

      {/* Body: Sidebar + Dynamic Main Content */}
      <div className="flex-1 flex overflow-hidden relative z-10">
        <Sidebar
          activeModule={activeModule}
          onSelectModule={setActiveModule}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        />

        {/* Scrollable Page Content */}
        <main className="flex-1 overflow-y-auto px-4 md:px-6 py-4">
          {activeModule === 'command-center' && (
            <CommandCenter onNavigate={(mod) => setActiveModule(mod)} />
          )}
          {activeModule === '3d-world' && <IndustrialWorldPage />}
          {activeModule === 'live-monitoring' && <LiveMonitoring />}
          {activeModule === 'threat-intel' && <ThreatIntelligence />}
          {activeModule === 'physics-engine' && <PhysicsEnginePage />}
          {activeModule === 'attack-simulator' && <AttackSimulator />}
          {activeModule === 'asset-explorer' && <AssetExplorer />}
          {activeModule === 'incident-response' && <IncidentResponse />}
          {activeModule === 'analytics-reports' && <AnalyticsReports />}
          {activeModule === 'learn-missions' && <LearnMissions />}
          {activeModule === 'system-settings' && <SystemSettings />}
        </main>
      </div>
      <ToastHost />
      {helpOpen && <HelpOverlay onClose={() => setHelpOpen(false)} />}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <SimulationProvider>
      <MainLayout />
    </SimulationProvider>
  );
};

export default App;
