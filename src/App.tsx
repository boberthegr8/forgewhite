import { useState, useEffect } from 'react';
import { AppProvider, useAppStore } from './lib/store';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { Dashboard } from './pages/Dashboard';
import { DeliveryBoard } from './pages/DeliveryBoard';
import { CalendarPage } from './pages/CalendarPage';
import { QuotesPage } from './pages/QuotesPage';
import { ContactsPage } from './pages/ContactsPage';
import { PipelinePage } from './pages/PipelinePage';
import { UsersPage } from './pages/UsersPage';
import { TodosPage } from './pages/TodosPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { PunchClockPage } from './pages/PunchClockPage';
import { PayrollPage } from './pages/PayrollPage';
import { WorkforcePage } from './pages/WorkforcePage';
import { GoogleOAuthProvider } from '@react-oauth/google';

const PAGE_ROLES: Record<string, string[]> = {
  dash: ['admin', 'sales', 'counter'],
  contacts: ['admin', 'sales', 'counter'],
  quotes: ['admin', 'sales', 'counter'],
  pipeline: ['admin', 'foreman', 'sales', 'counter'],
  todos: ['admin', 'foreman', 'driver', 'sales', 'counter'],
  delivery: ['admin', 'foreman', 'driver', 'sales', 'counter'],
  calendar: ['admin', 'foreman', 'sales', 'counter'],
  workforce: ['admin'],
  users: ['admin'],
  analytics: ['admin', 'sales'],
  payroll: ['admin'],
  punch: ['admin', 'foreman', 'driver', 'counter'],
};

function AppContent() {
  const [currentPage, setPage] = useState('dash');
  const { currentUser } = useAppStore();

  useEffect(() => {
    if (currentUser && currentUser.role) {
      const allowedRoles = PAGE_ROLES[currentPage];
      if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
        // Redirect to a default page depending on role
        if (currentUser.role === 'driver') {
          setPage('delivery');
        } else if (currentUser.role === 'foreman') {
          setPage('pipeline');
        } else {
          setPage('dash');
        }
      }
    }
  }, [currentUser, currentPage]);

  const renderPage = () => {
    switch (currentPage) {
      case 'dash': return <Dashboard />;
      case 'delivery': return <DeliveryBoard />;
      case 'calendar': return <CalendarPage />;
      case 'contacts': return <ContactsPage />;
      case 'quotes': return <QuotesPage />;
      case 'pipeline': return <PipelinePage />;
      case 'workforce': return <WorkforcePage />;
      case 'users': return <UsersPage />;
      case 'todos': return <TodosPage />;
      case 'analytics': return <AnalyticsPage />;
      case 'payroll': return <PayrollPage />;
      case 'punch': return <PunchClockPage />;
      default: return <Dashboard />;
    }
  };

  const getPageTitle = () => {
    const titles: Record<string, string> = {
      dash: 'Dashboard',
      delivery: 'Delivery Board',
      calendar: 'Calendar',
      contacts: 'Contacts',
      quotes: 'Quotes',
      pipeline: 'Pipeline',
      todos: 'To-do List',
      users: 'Users',
      analytics: 'Analytics',
      payroll: 'Payroll',
      punch: 'Punch Clock',
    };
    return titles[currentPage] || 'Dashboard';
  };

  return (
    <div className="flex h-screen bg-win-bg w-full overflow-hidden text-sm">
      <Sidebar currentPage={currentPage} setPage={setPage} />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar title={getPageTitle()} />
        <div className="flex-1 relative overflow-hidden">
          {renderPage()}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const clientId = (import.meta as any).env.VITE_GOOGLE_CLIENT_ID || "YOUR_GOOGLE_CLIENT_ID";
  return (
    <GoogleOAuthProvider clientId={clientId}>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </GoogleOAuthProvider>
  );
}
