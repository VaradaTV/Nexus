import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import AISidebar from './components/AISidebar';
import Toast from './components/Toast';
import Login from './components/Login';

// Import Views
import Dashboard from './views/Dashboard';
import GoalsTasks from './views/GoalsTasks';
import Notes from './views/Notes';
import Finance from './views/Finance';
import HealthHabits from './views/HealthHabits';

function AppContent() {
  const { currentUser } = useApp();
  const [currentView, setView] = useState('dashboard');

  if (!currentUser) {
    return (
      <>
        <Toast />
        <Login />
      </>
    );
  }

  return (
    <div className="app-container">
      {/* Toast Alert System */}
      <Toast />

      {/* Navigation Sidebar (Left) */}
      <Sidebar currentView={currentView} setView={setView} />

      {/* Main Panel View & AI Workspace */}
      <div className="main-layout">
        <main className="main-content">
          {currentView === 'dashboard' && <Dashboard />}
          {currentView === 'goals_tasks' && <GoalsTasks />}
          {currentView === 'notes' && <Notes />}
          {currentView === 'finance' && <Finance />}
          {currentView === 'health_habits' && <HealthHabits />}
        </main>

        {/* AI Assistant Chat Sidebar (Right) */}
        <AISidebar />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
