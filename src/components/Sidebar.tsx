import { useState } from 'react';
import { useAppStore } from '../lib/store';
import { LayoutDashboard, Users, FileText, Trello, CheckSquare, Truck, BarChart2, Calendar, Clock, DollarSign } from 'lucide-react';

export function Sidebar({ currentPage, setPage }: { currentPage: string, setPage: (p: string) => void }) {
  const { users, currentUser, setCurrentUserId, todos, deliveries } = useAppStore();
  const [menuOpen, setMenuOpen] = useState(false);

  const getBadgeCount = (page: string) => {
    if (page === 'todos') return todos.filter(t => !t.done && (t.ownerId || 1) === currentUser.id).length;
    return 0;
  };

  const navItems = [
    { section: 'Main', roles: ['admin', 'foreman', 'sales', 'counter'] },
    { id: 'dash', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'sales', 'counter'] },
    { id: 'contacts', label: 'Contacts', icon: Users, roles: ['admin', 'sales', 'counter'] },
    { id: 'quotes', label: 'Quotes', icon: FileText, roles: ['admin', 'sales', 'counter'] },
    { id: 'pipeline', label: 'Pipeline', icon: Trello, roles: ['admin', 'foreman', 'sales', 'counter'] },
    { section: 'Ops', roles: ['admin', 'foreman', 'driver', 'sales', 'counter'] },
    { id: 'todos', label: 'To-do List', icon: CheckSquare, badge: true, roles: ['admin', 'foreman', 'driver', 'sales', 'counter'] },
    { id: 'delivery', label: 'Delivery', icon: Truck, roles: ['admin', 'foreman', 'driver', 'sales', 'counter'] },
    { id: 'calendar', label: 'Calendar', icon: Calendar, roles: ['admin', 'foreman', 'sales', 'counter'] },
    { id: 'workforce', label: 'Workforce', icon: Users, roles: ['admin'] },
    { id: 'users', label: 'Users', icon: Users, roles: ['admin'] },
    { id: 'analytics', label: 'Analytics', icon: BarChart2, roles: ['admin', 'sales'] },
    { id: 'payroll', label: 'Payroll', icon: DollarSign, roles: ['admin'] },
    { id: 'punch', label: 'Punch Clock', icon: Clock, roles: ['admin', 'foreman', 'driver', 'counter'] },
  ];

  return (
    <div className="w-[240px] bg-win-surface border-r border-win-border flex flex-col shrink-0 h-screen select-none">
      <div className="p-5 border-b border-win-border flex items-center gap-3">
        <div className="w-10 h-10 rounded-[4px] bg-win-accent flex items-center justify-center shrink-0">
          <Truck className="text-white w-6 h-6" />
        </div>
        <div className="leading-none">
          <div className="text-[18px] font-semibold text-win-text">Forge</div>
          <div className="text-[11px] text-win-text-sec mt-1 tracking-wider">V2.1414</div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-4 flex flex-col gap-1">
        {navItems.map((item, idx) => {
          if (item.roles && !item.roles.includes(currentUser.role)) return null;

          if (item.section) {
            // Check if there are any visible children under this section
            let hasVisibleChildren = false;
            for (let i = idx + 1; i < navItems.length; i++) {
              if (navItems[i].section) break; // Next section found
              if (navItems[i].roles && navItems[i].roles!.includes(currentUser.role)) {
                hasVisibleChildren = true;
                break;
              }
            }
            if (!hasVisibleChildren) return null;

            return <div key={idx} className="px-3 pt-4 pb-1 text-[11px] uppercase tracking-widest text-win-text-sec font-semibold">{item.section}</div>;
          }

          const Icon = item.icon!;
          const isActive = currentPage === item.id;
          const badge = item.badge ? getBadgeCount(item.id!) : 0;

          return (
            <div 
              key={item.id} 
              onClick={() => setPage(item.id!)}
              className={`flex items-center gap-3 px-3 py-[8px] mx-1 rounded-[4px] cursor-pointer text-[14px] transition-colors ${isActive ? 'bg-[#e5f1fb] text-win-accent relative' : 'text-win-text hover:bg-win-surface-hover'}`}
            >
              {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-[16px] bg-win-accent rounded-r-[2px]"></div>}
              <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.5 : 2} />
              <span className={isActive ? 'font-medium' : ''}>{item.label}</span>
              {badge > 0 && <span className="ml-auto text-[10px] bg-win-accent text-white px-2 py-0.5 rounded-full font-bold">{badge}</span>}
            </div>
          );
        })}
      </div>

      <div className="p-4 border-t border-win-border relative">
        <div className="flex items-center gap-3 cursor-pointer hover:bg-win-surface-hover p-2 rounded-[4px] -m-2" onClick={() => setMenuOpen(!menuOpen)}>
          <div className="w-8 h-8 rounded-[4px] bg-[#e5e5e5] flex items-center justify-center text-xs font-bold text-win-text">
            {currentUser.first[0]}{currentUser.last[0]}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-medium text-win-text truncate">{currentUser.first} {currentUser.last}</div>
            <div className="text-[11px] text-win-text-sec uppercase">{currentUser.role}</div>
          </div>
        </div>

        {menuOpen && (
          <div className="absolute bottom-[70px] left-2 right-2 bg-win-surface border border-win-border rounded-[4px] shadow-lg z-50 overflow-hidden">
            <div className="p-2 border-b border-win-border text-[11px] font-semibold text-win-text-sec uppercase">Switch User</div>
            {users.map(u => (
              <div 
                key={u.id} 
                onClick={() => { setCurrentUserId(u.id); setMenuOpen(false); }}
                className="flex items-center gap-3 p-2 hover:bg-[#f3f3f3] cursor-pointer"
              >
                <div className="w-7 h-7 rounded-[4px] bg-[#e5e5e5] flex items-center justify-center text-[10px] font-bold">
                  {u.first[0]}{u.last[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium">{u.first} {u.last}</div>
                  <div className="text-[10px] text-win-text-sec">{u.role}</div>
                </div>
                {currentUser.id === u.id && <div className="w-2 h-2 rounded-full bg-win-accent"></div>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
