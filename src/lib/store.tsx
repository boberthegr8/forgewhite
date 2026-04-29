import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { createClient } from '@supabase/supabase-js';

const SUPA_URL = 'https://zumamemyvczdmpswirjt.supabase.co';
const SUPA_KEY = 'sb_publishable_favqe0R1h3-xnSaoNGi-Iw_R8CVAlV6';
export const supabase = createClient(SUPA_URL, SUPA_KEY);
const ORG_ID = 'jk-hardware-001';

const ld = (k: string, d: any) => {
  try { return JSON.parse(localStorage.getItem('f2_' + k) || '') || d; }
  catch { return d; }
};
const sv = (k: string, v: any) => localStorage.setItem('f2_' + k, JSON.stringify(v));

export const initialData = {
  users: [
    { id: 1, first: 'Rob', last: 'Flagg', role: 'admin' },
    { id: 2, first: 'Driver', last: '1', role: 'driver' },
    { id: 3, first: 'Driver', last: '2', role: 'driver' },
    { id: 4, first: 'Foreman', last: 'Mike', role: 'foreman' },
  ],
  contacts: [
    { id: 1, first: 'Michael', last: 'Scott', email: 'm.scott@dundermifflin.com', company: 'Dunder Mifflin', phone: '', status: 'active', date: '2024-05-15', ts: Date.now() - 864e5 * 300, ownerId: 1 },
    { id: 2, first: 'Wayne', last: 'Young', email: 'wayne@beaverhome.ca', company: 'Beaver Home', phone: '705-555-0101', status: 'lead', date: '2026-02-03', ts: Date.now() - 864e5 * 70, ownerId: 1 },
  ],
  quotes: [],
  deals: [],
  todos: [],
  deliveries: [
    { id: 901, customer: 'George Masterville', address: 'Savannah Ridge Drive, Brantford', date: new Date().toISOString().slice(0,10), slot: 'priority-1', driver: 'Driver 1', hardware: '1 - Yes', call: 'Yes', comments: '', status: 'delivered', ownerId: 1 },
    { id: 902, customer: 'Adam - Boss', address: 'Burford Home Hardware', date: new Date().toISOString().slice(0,10), slot: 'priority-2', driver: 'Driver 1', hardware: '', call: '', comments: '', status: 'delivered', ownerId: 1 },
  ],
  activity: [],
  notes: [],
  punches: [],
  nid: 1000
};

interface CrmState {
  users: any[];
  currentUserId: number;
  viewFilter: number | 'all';
  contacts: any[];
  quotes: any[];
  deals: any[];
  todos: any[];
  deliveries: any[];
  activity: any[];
  notes: any[];
  punches: any[];
  nid: number;
}

interface AppContextType extends CrmState {
  setCurrentUserId: (id: number) => void;
  setViewFilter: (filter: number | 'all') => void;
  updateState: (updates: Partial<CrmState>) => void;
  addDelivery: (delivery: any) => void;
  editDelivery: (id: number, data: any) => void;
  deleteDelivery: (id: number) => void;
  addQuote: (quote: any) => void;
  updateQuote: (id: number, data: any) => void;
  acceptQuote: (id: number) => void;
  addContact: (contact: any) => void;
  addDealToDelivery: (deal: any, deliveryDate: string) => void;
  updateContact: (id: number, data: any) => void;
  addTodo: (todo: any) => void;
  toggleTodo: (id: number) => void;
  clockIn: (userId: number, note?: string) => void;
  clockOut: (userId: number, note?: string) => void;
  currentUser: any;
  userRole: string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CrmState>(() => ({
    users: ld('users', initialData.users),
    currentUserId: ld('currentUserId', 1),
    viewFilter: ld('viewFilter', 'all'),
    contacts: ld('contacts', initialData.contacts),
    quotes: ld('quotes', initialData.quotes),
    deals: ld('deals', initialData.deals),
    todos: ld('todos', initialData.todos),
    deliveries: ld('deliveries', initialData.deliveries),
    activity: ld('activity', initialData.activity),
    notes: ld('notes', initialData.notes),
    punches: ld('punches', initialData.punches),
    nid: ld('nid', initialData.nid),
  }));

  const pushToCloud = async (s: CrmState) => {
    try {
      await supabase.from('forge_state').upsert({
        org_id: ORG_ID,
        ...s,
        updated_at: new Date().toISOString()
      }, { onConflict: 'org_id' });
    } catch (e) {
      console.warn('Cloud sync failed:', e);
    }
  };

  const updateState = (updates: Partial<CrmState>) => {
    setState((prev) => {
      const next = { ...prev, ...updates };
      // Save to local storage
      Object.keys(updates).forEach(k => sv(k, next[k as keyof CrmState]));
      pushToCloud(next);
      return next;
    });
  };

  const setCurrentUserId = (id: number) => {
    sv('currentUserId', id);
    setState(s => ({ ...s, currentUserId: id }));
  };

  const setViewFilter = (filter: number | 'all') => {
    sv('viewFilter', filter);
    setState(s => ({ ...s, viewFilter: filter }));
  };

  const currentUser = state.users.find(u => u.id === state.currentUserId) || state.users[0];
  const userRole = currentUser.role;

  // Determine effective owner based on role and viewFilter
  const getOwnerId = () => {
    if (userRole === 'admin' && state.viewFilter !== 'all') {
      return state.viewFilter;
    }
    return currentUser.id;
  };

  const addDelivery = (delivery: any) => {
    updateState({
      deliveries: [...state.deliveries, { ...delivery, id: state.nid + 1 }],
      nid: state.nid + 1
    });
  };

  const editDelivery = (id: number, data: any) => {
    updateState({
      deliveries: state.deliveries.map(d => d.id === id ? { ...d, ...data } : d)
    });
  };

  const deleteDelivery = (id: number) => {
    updateState({
      deliveries: state.deliveries.filter(d => d.id !== id)
    });
  };

  const addQuote = (quote: any) => {
    updateState({
      quotes: [{ ...quote, id: state.nid + 1, ts: Date.now(), ownerId: getOwnerId() }, ...state.quotes],
      nid: state.nid + 1
    });
  };

  const updateQuote = (id: number, data: any) => {
    updateState({
      quotes: state.quotes.map(q => q.id === id ? { ...q, ...data } : q)
    });
  };

  const acceptQuote = (id: number) => {
    const quote = state.quotes.find(q => q.id === id);
    if (!quote) return;
    
    // Update quote status
    const newQuotes = state.quotes.map(q => q.id === id ? { ...q, status: 'accepted' } : q);
    
    // Create new deal
    const newDeal = {
      id: state.nid + 1,
      quoteId: id,
      client: quote.client,
      company: quote.company,
      value: quote.amount,
      stage: 'Quoting',
      date: new Date().toISOString().slice(0, 10),
      todos: [],
      timeline: [{ id: state.nid + 2, name: 'Quote accepted', date: new Date().toISOString().slice(0, 10), type: 'milestone', done: true }],
      steps: [],
      truss: null,
      ts: Date.now(),
      ownerId: quote.ownerId || getOwnerId()
    };
    
    updateState({
      quotes: newQuotes,
      deals: [newDeal, ...state.deals],
      nid: state.nid + 2,
      activity: [{ txt: `Quote accepted \u2014 ${quote.client} moved to Pipeline`, ts: Date.now() }, ...state.activity]
    });
  };

  const addContact = (contact: any) => {
    updateState({
      contacts: [{ ...contact, id: state.nid + 1, ts: Date.now(), customFields: {}, ownerId: getOwnerId() }, ...state.contacts],
      nid: state.nid + 1
    });
  };

  const updateContact = (id: number, data: any) => {
    updateState({
      contacts: state.contacts.map(c => c.id === id ? { ...c, ...data } : c)
    });
  };

  const addDealToDelivery = (deal: any, deliveryDate: string) => {
    const newDelivery = {
      id: state.nid + 1,
      customer: deal.client,
      address: '', // Could be filled in by the user
      date: deliveryDate,
      slot: 'am',
      driver: '',
      hardware: '',
      call: '',
      comments: `From deal: ${deal.stage}`,
      status: 'scheduled',
      ownerId: deal.ownerId || getOwnerId()
    };

    updateState({
      deliveries: [...state.deliveries, newDelivery],
      nid: state.nid + 1,
      activity: [{ txt: `Delivery scheduled for ${deal.client}`, ts: Date.now() }, ...state.activity]
    });
  };

  const addTodo = (todo: any) => {
    updateState({
      todos: [{ ...todo, id: state.nid + 1, ts: Date.now(), done: false, ownerId: todo.ownerId || getOwnerId() }, ...state.todos],
      nid: state.nid + 1,
      activity: [{ txt: `Added a task: ${todo.title}`, ts: Date.now() }, ...state.activity]
    });
  };

  const toggleTodo = (id: number) => {
    updateState({
      todos: state.todos.map(t => t.id === id ? { ...t, done: !t.done } : t)
    });
  };

  const clockIn = (userId: number, note = '') => {
    updateState({
      punches: [{ id: state.nid + 1, userId, type: 'in', ts: Date.now(), time: new Date().toISOString(), note }, ...state.punches],
      nid: state.nid + 1
    });
  };

  const clockOut = (userId: number, note = '') => {
    updateState({
      punches: [{ id: state.nid + 1, userId, type: 'out', ts: Date.now(), time: new Date().toISOString(), note }, ...state.punches],
      nid: state.nid + 1
    });
  };

  useEffect(() => {
    const pullFromCloud = async () => {
      try {
        const { data, error } = await supabase.from('forge_state').select('*').eq('org_id', ORG_ID).single();
        if (data && !error) {
          const newState = {
            users: data.users || state.users,
            contacts: data.contacts || state.contacts,
            quotes: data.quotes || state.quotes,
            deals: data.deals || state.deals,
            todos: data.todos || state.todos,
            deliveries: data.deliveries || state.deliveries,
            activity: data.activity || state.activity,
            notes: data.notes || state.notes,
            punches: data.punches || state.punches,
            nid: data.nid || state.nid,
          };
          setState(prev => ({ ...prev, ...newState }));
          Object.keys(newState).forEach(k => sv(k, newState[k as keyof typeof newState]));
        }
      } catch (e) {
        console.warn('Cloud pull failed:', e);
      }
    };
    pullFromCloud();
  }, []);

  return (
    <AppContext.Provider value={{
      ...state,
      setCurrentUserId,
      setViewFilter,
      updateState,
      addDelivery,
      editDelivery,
      deleteDelivery,
      addQuote,
      updateQuote,
      acceptQuote,
      addContact,
      updateContact,
      addDealToDelivery,
      addTodo,
      toggleTodo,
      clockIn,
      clockOut,
      currentUser,
      userRole
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useAppStore = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppStore must be used within AppProvider');
  return context;
};
