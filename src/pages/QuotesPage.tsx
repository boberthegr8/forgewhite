import { useState, ChangeEvent } from 'react';
import { useAppStore } from '../lib/store';
import { FileText, Plus, Check, X, FileUp } from 'lucide-react';

export function QuotesPage() {
  const { quotes, contacts, addQuote, updateQuote, acceptQuote, currentUser, userRole, viewFilter, users } = useAppStore();
  const [isModalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({ contactId: '', amount: '', desc: '', expiry: '', items: '', notes: '', pdfUrl: null as string | null });

  const effectiveUserId = userRole === 'admin' ? viewFilter : currentUser.id;
  const scopedQuotes = effectiveUserId === 'all' ? quotes : quotes.filter(q => (q.ownerId || 1) === effectiveUserId);
  const scopedContacts = effectiveUserId === 'all' ? contacts : contacts.filter(c => (c.ownerId || 1) === effectiveUserId);

  const fmt = (n: number) => '$' + Number(n).toLocaleString();

  const handleSave = () => {
    if (!formData.contactId || !formData.amount) return;
    const contact = contacts.find(c => c.id === parseInt(formData.contactId));
    if (!contact) return;

    addQuote({
      contactId: parseInt(formData.contactId),
      client: `${contact.first} ${contact.last}`,
      company: contact.company,
      desc: formData.desc,
      amount: Number(formData.amount),
      items: formData.items,
      notes: formData.notes,
      expiry: formData.expiry,
      status: 'draft',
      date: new Date().toISOString().slice(0, 10),
      pdfUrl: formData.pdfUrl
    });
    setModalOpen(false);
    setFormData({ contactId: '', amount: '', desc: '', expiry: '', items: '', notes: '', pdfUrl: null });
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setFormData({ ...formData, pdfUrl: url });
    }
  };

  return (
    <div className="flex flex-col h-full bg-win-bg p-6 overflow-y-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
           <FileText className="w-5 h-5 text-win-accent" />
           <span className="text-xl font-semibold">Quotes</span>
        </div>
        <button className="win-btn win-btn-primary flex items-center gap-2" onClick={() => setModalOpen(true)}>
          <Plus className="w-4 h-4" /> New Quote
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {scopedQuotes.map(q => {
          const owner = users.find(u => u.id === (q.ownerId || 1));
          return (
          <div key={q.id} className="bg-win-surface border border-win-border rounded-[4px] p-5 shadow-sm flex flex-col gap-3">
            <div className="flex justify-between items-start">
              <div className="font-semibold px-0">{q.client}</div>
              <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${
                q.status === 'accepted' ? 'bg-[#dff6dd] text-[#107c10]' :
                q.status === 'rejected' ? 'bg-[#fde7e9] text-[#d13438]' :
                q.status === 'sent' ? 'bg-[#e5f1fb] text-win-accent' : // sent
                'bg-[#f3f3f3] text-win-text-sec' // draft
              }`}>
                {q.status}
              </span>
            </div>
            <div className="text-sm text-win-text-sec">{q.company}</div>
            
            {userRole === 'admin' && owner && (
              <div className="text-[10px] text-win-text-sec mt-[-4px]">
                Created by: {owner.first} {owner.last}
              </div>
            )}

            <div className="text-sm border-l-2 border-[#e5e5e5] pl-3 py-1 my-1 text-win-text-sec italic">{q.desc || 'No description'}</div>
            
            {q.pdfUrl && (
              <a href={q.pdfUrl} target="_blank" rel="noreferrer" className="text-xs text-win-accent hover:underline flex items-center gap-1">
                <FileUp className="w-3 h-3" /> View Uploaded PDF
              </a>
            )}

            <div className="mt-auto pt-4 border-t border-win-border flex justify-between items-center">
              <div className="font-semibold text-lg">{fmt(q.amount)}</div>
              
              <div className="flex gap-2">
                {q.status === 'draft' && (
                  <button className="win-btn win-btn-default px-2 py-1 flex items-center gap-1" onClick={() => updateQuote(q.id, {status: 'sent'})}>
                    <Check className="w-3 h-3" /> Mark Sent
                  </button>
                )}
                {q.status === 'sent' && (
                  <div className="flex gap-2">
                    <button className="win-btn win-btn-default px-2 py-1 text-[#d13438] hover:bg-[#fde7e9] hover:border-[#d13438]" title="Reject" onClick={() => updateQuote(q.id, {status: 'rejected'})}>
                      <X className="w-3 h-3" />
                    </button>
                    <button className="win-btn win-btn-default px-2 py-1 text-[#107c10] hover:bg-[#dff6dd] hover:border-[#107c10] flex gap-1 items-center" title="Accept to pipeline" onClick={() => acceptQuote(q.id)}>
                       <Check className="w-3 h-3" /> Accept
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
          );
        })}
        {scopedQuotes.length === 0 && <div className="text-win-text-sec col-span-3">No quotes yet. Create one!</div>}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-win-surface border border-win-border rounded-[8px] w-[500px] max-w-full shadow-lg flex flex-col">
            <div className="px-6 py-4 border-b border-win-border flex justify-between items-center text-lg font-semibold">
              Create New Quote
              <button onClick={() => setModalOpen(false)} className="text-win-text-sec hover:text-win-text text-xl">&times;</button>
            </div>
            <div className="p-6 flex flex-col gap-4">
              <label className="flex flex-col gap-1 text-xs font-semibold">Client
                <select className="win-input" value={formData.contactId} onChange={e => setFormData({...formData, contactId: e.target.value})}>
                  <option value="">-- Choose client --</option>
                  {contacts.map(c => <option key={c.id} value={c.id}>{c.first} {c.last} - {c.company}</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold">Description
                <input className="win-input" value={formData.desc} onChange={e => setFormData({...formData, desc: e.target.value})} placeholder="Project description" />
              </label>
              <div className="grid grid-cols-2 gap-4">
                <label className="flex flex-col gap-1 text-xs font-semibold">Amount ($)
                  <input type="number" className="win-input" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} placeholder="e.g. 15000" />
                </label>
                <label className="flex flex-col gap-1 text-xs font-semibold">Valid Until
                  <input type="date" className="win-input" value={formData.expiry} onChange={e => setFormData({...formData, expiry: e.target.value})} />
                </label>
              </div>
              <label className="flex flex-col gap-1 text-xs font-semibold">Line Items
                <textarea className="win-input h-20 resize-y" value={formData.items} onChange={e => setFormData({...formData, items: e.target.value})} placeholder="Line items..."></textarea>
              </label>
              <label className="flex flex-col gap-1 text-xs font-semibold">Upload PDF Quote (Optional)
                <input type="file" className="block w-full text-sm text-slate-500
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-[4px] file:border-0
                  file:text-sm file:font-semibold
                  file:bg-win-accent file:text-white
                  hover:file:bg-win-accent-hover cursor-pointer" accept=".pdf" onChange={handleFileUpload} />
              </label>
            </div>
            <div className="px-6 py-4 flex justify-end gap-2 border-t border-win-border bg-[#fbfbfb] rounded-b-[8px]">
              <button className="win-btn win-btn-default" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="win-btn win-btn-primary" onClick={handleSave}>Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
