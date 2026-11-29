import React, { useState } from 'react';
import { RoleType, Language, WorkspaceView } from './types';
import { RoleSelection } from './pages/RoleSelection';
import { HomeownerLayout } from './components/HomeownerLayout';
import { BuilderWorkspace } from './pages/BuilderWorkspace';

export const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<WorkspaceView>('role-selection');
  const [language, setLanguage] = useState<Language>('en');

  const handleSelectWorkspace = (role: RoleType) => {
    setCurrentView(role === 'homeowner' ? 'homeowner-workspace' : 'builder-workspace');
  };

  const handleBackToRoleSelection = () => {
    setCurrentView('role-selection');
  };

  return (
    <div className="w-full min-h-screen bg-[#FFFFFF] text-[#18181B] font-sans antialiased">
      {currentView === 'role-selection' && (
        <RoleSelection
          onSelectWorkspace={handleSelectWorkspace}
          language={language}
          onLanguageChange={setLanguage}
        />
      )}

      {currentView === 'homeowner-workspace' && (
        <HomeownerLayout
          onBackToRoleSelection={handleBackToRoleSelection}
          language={language}
          onLanguageChange={setLanguage}
        />
      )}

      {currentView === 'builder-workspace' && (
        <BuilderWorkspace
          onBackToRoleSelection={handleBackToRoleSelection}
          language={language}
          onLanguageChange={setLanguage}
        />
      )}
    </div>
  );
};

export default App;
