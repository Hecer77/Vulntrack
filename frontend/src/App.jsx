import React, { useState } from 'react';
import { SlimSidebar } from './components/SlimSidebar';
import { TopFilterBar } from './components/TopFilterBar';
import { CenterDashboard } from './components/CenterDashboard';
import { RightAnalyticsPanel } from './components/RightAnalyticsPanel';
import { VulnerabilitiesPage } from './pages/VulnerabilitiesPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ReportsPage } from './pages/ReportsPage';
import { TeamPage } from './pages/TeamPage';
import { CompliancePage } from './pages/CompliancePage';
import { CloudPage } from './pages/CloudPage';
import { SettingsPage } from './pages/SettingsPage';
import { CyberBackground } from './components/CyberBackground';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';

function App() {
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem('vulntrack_active_tab') || 'dashboard';
  });

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    localStorage.setItem('vulntrack_active_tab', tab);
  };

  return (
    <LanguageProvider>
      <AuthProvider>
        <div className="flex min-h-screen bg-soc-bg text-gray-100 font-sans select-none overflow-hidden">

          {/* 1. Sol İncə Kiber Menyu (Slim Sidebar) */}
          <SlimSidebar active={activeTab} setActive={handleTabChange} />

          {/* 2. Əsas İş Sahəsi (Main Workspace) */}
          <div className="flex-1 flex flex-col min-w-0">

            {/* Yuxarıdakı Filter və Profil Paneli */}
            <TopFilterBar />

            {/* Mərkəzi Səhifə Sahəsi */}
            <div className="flex-1 flex overflow-hidden relative">

              {/* Dashboard xaric bütün digər səhifələrin arxasında canlı kiber fon */}
              {activeTab !== 'dashboard' && <CyberBackground />}

              {activeTab === 'dashboard' && (
                <>
                  {/* Dashboard görünüşü: Mərkəz + Sağ Analitika */}
                  <CenterDashboard onNavigate={handleTabChange} />
                  <RightAnalyticsPanel onNavigate={handleTabChange} />
                </>
              )}

              {activeTab === 'threats' && <VulnerabilitiesPage />}
              {activeTab === 'projects' && <ProjectsPage onNavigateToThreats={() => handleTabChange('threats')} />}
              {activeTab === 'compliance' && <CompliancePage />}
              {activeTab === 'team' && <TeamPage />}
              {activeTab === 'cloud' && <CloudPage />}
              {activeTab === 'reports' && <ReportsPage />}
              {activeTab === 'settings' && <SettingsPage />}

            </div>

          </div>

        </div>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
