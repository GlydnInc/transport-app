'use client';
import React, { useState, useTransition } from 'react';
import { Users, Save, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface Contact {
  slot: number;
  full_name: string;
  phone_number: string;
  email: string;
  physical_address: string;
  notify_by_sms: boolean;
  notify_by_email: boolean;
  notify_by_call: boolean;
}

interface EmergencyContactsProps {
  passengerId: string;
  initialContacts: Contact[];
  onUpsertSlot: (updated: Contact) => void;
}

export default function EmergencyContacts({ passengerId, initialContacts, onUpsertSlot }: EmergencyContactsProps) {
  const [isPending, startTransition] = useTransition();
  const [activeSlot, setActiveSlot] = useState<number>(1);
  
  const findSlot = (s: number) => initialContacts.find((c) => c.slot === s) || {
    slot: s,
    full_name: '',
    phone_number: '',
    email: '',
    physical_address: '',
    notify_by_sms: true,
    notify_by_email: true,
    notify_by_call: false,
  };

  const [formData, setFormData] = useState<Contact>(findSlot(1));

  const changeSlot = (s: number) => {
    setActiveSlot(s);
    setFormData(findSlot(s));
  };

  const handleCommit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.full_name || !formData.phone_number) {
      alert('Missing core fields: Full name and phone number required.');
      return;
    }

    startTransition(async () => {
      const supabase = await createClient() as any;
      try {
        const { data, error } = await supabase.rpc('upsert_emergency_contact', {
          p_user_id:      passengerId,
          p_slot:         formData.slot,
          p_full_name:    formData.full_name,
          p_phone:        formData.phone_number,
          p_email:        formData.email,
          p_address:      formData.physical_address,
          p_relationship: 'Configured Network Node',
          p_notify_sms:   formData.notify_by_sms,
          p_notify_email: formData.notify_by_email,
          p_notify_call:  formData.notify_by_call,
        });

        if (error) throw error;
        onUpsertSlot(formData);
        alert(`Emergency node successfully committed to Slot ${formData.slot}.`);
      } catch (err: any) {
        alert(`Database execution fault: ${err.message}`);
      }
    });
  };

  return (
    <div className="w-full bg-[#090d16] border border-neutral-800 rounded-xl p-5 shadow-xl">
      <div className="flex items-center gap-2 border-b border-neutral-800 pb-3 mb-4">
        <Users className="h-4 w-4 text-purple-400" />
        <h2 className="font-mono text-xs font-bold uppercase tracking-widest text-slate-200">
          Crisis Communication Stream Allocation
        </h2>
      </div>

      <div className="flex gap-2 mb-4">
        {[1, 2, 3].map((s) => {
          const isFilled = initialContacts.some((c) => c.slot === s && c.full_name);
          return (
            <button
              key={s}
              type="button"
              onClick={() => changeSlot(s)}
              className={`flex-1 py-1.5 rounded font-mono text-[11px] font-bold uppercase tracking-wider border transition-all ${
                activeSlot === s
                  ? 'bg-purple-600/10 border-purple-500 text-purple-400'
                  : 'bg-neutral-900/60 border-neutral-800 text-slate-400 hover:border-neutral-700'
              }`}
            >
              <div className="flex items-center justify-center gap-1">
                Slot {s} {isFilled && <CheckCircle2 className="h-3 w-3 text-emerald-500" />}
              </div>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleCommit} className="space-y-3 font-mono text-xs text-slate-300">
        <div>
          <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Full Identity Name</label>
          <input
            type="text"
            value={formData.full_name}
            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
            className="w-full bg-[#0f172a] border border-neutral-800 rounded px-3 py-2 text-slate-200 focus:outline-none focus:border-purple-500"
          />
        </div>
        <div>
          <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Secure Routing Phone</label>
          <input
            type="text"
            value={formData.phone_number}
            onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
            className="w-full bg-[#0f172a] border border-neutral-800 rounded px-3 py-2 text-slate-200 focus:outline-none focus:border-purple-500"
          />
        </div>
        <div>
          <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Alert Endpoint Email</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full bg-[#0f172a] border border-neutral-800 rounded px-3 py-2 text-slate-200 focus:outline-none focus:border-purple-500"
          />
        </div>
        <div>
          <label className="block text-[10px] text-slate-400 uppercase tracking-wider mb-1">Physical Verification Address</label>
          <input
            type="text"
            value={formData.physical_address}
            onChange={(e) => setFormData({ ...formData, physical_address: e.target.value })}
            className="w-full bg-[#0f172a] border border-neutral-800 rounded px-3 py-2 text-slate-200 focus:outline-none focus:border-purple-500"
          />
        </div>

        <div className="pt-2 grid grid-cols-3 gap-2 border-t border-neutral-900 text-[10px] font-bold text-slate-400 uppercase tracking-wide">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.notify_by_sms}
              onChange={(e) => setFormData({ ...formData, notify_by_sms: e.target.checked })}
              className="accent-purple-500"
            /> SMS Stream
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.notify_by_email}
              onChange={(e) => setFormData({ ...formData, notify_by_email: e.target.checked })}
              className="accent-purple-500"
            /> Email Alert
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.notify_by_call}
              onChange={(e) => setFormData({ ...formData, notify_by_call: e.target.checked })}
              className="accent-purple-500"
            /> Voice Call
          </label>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full mt-4 flex items-center justify-center gap-2 bg-purple-600/10 hover:bg-purple-600/20 text-purple-400 border border-purple-500/40 py-2.5 rounded font-bold uppercase tracking-widest text-[11px] transition-all"
        >
          <Save className="h-3.5 w-3.5" />
          {isPending ? 'Syncing Cluster Endpoint...' : 'Commit Contact Node Configuration'}
        </button>
      </form>
    </div>
  );
}