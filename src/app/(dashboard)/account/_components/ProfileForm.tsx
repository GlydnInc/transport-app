// src/app/(dashboard)/account/_components/ProfileForm.tsx
'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';

// ─── Emergency Contact Type ───────────────────────────────────────────────────

interface EmergencyContact {
  name:         string;
  relationship: string;
  phone:        string;
}

// ─── Props ────────────────────────────────────────────────────────────────────

interface ProfileFormProps {
  userId:           string;
  initialFullName:  string;
  initialPhone:     string;
  initialEmail:     string;
  initialEmergencyContacts?: EmergencyContact[];
}

// ─── Default three-slot emergency contact structure ────────────────────────────

const DEFAULT_CONTACTS: EmergencyContact[] = [
  { name: '', relationship: '', phone: '' },
  { name: '', relationship: '', phone: '' },
  { name: '', relationship: '', phone: '' },
];

// ─── Component ────────────────────────────────────────────────────────────────

export default function ProfileForm({
  userId,
  initialFullName,
  initialPhone,
  initialEmail,
  initialEmergencyContacts,
}: ProfileFormProps) {
  const [fullName, setFullName] = useState(initialFullName);
  const [phone, setPhone]       = useState(initialPhone);
  const [loading, setLoading]   = useState(false);
  const [success, setSuccess]   = useState(false);
  const [error, setError]       = useState<string | null>(null);

  // Always exactly three emergency contacts
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>(
    initialEmergencyContacts && initialEmergencyContacts.length === 3
      ? initialEmergencyContacts
      : DEFAULT_CONTACTS
  );

  function updateContact(index: number, field: keyof EmergencyContact, value: string): void {
    setEmergencyContacts((prev) => {
      const updated = [...prev] as EmergencyContact[];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    const supabase = await createClient();

    // Cast to any to bypass Supabase generated-type 'never' inference on partial updates
    const { error: updateError } = await (supabase as any)
      .from('profiles')
      .update({
        full_name:          fullName.trim(),
        phone:              phone.trim(),
        emergency_contacts: emergencyContacts,
        updated_at:         new Date().toISOString(),
      })
      .eq('id', userId);

    if (updateError) {
      setError((updateError as { message: string }).message);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  }

  return (
    <section className="space-y-6">
      <h2 className="text-base font-mono font-semibold text-slate-100">Profile</h2>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* ── Email — read only ─────────────────────────────────────────── */}
        <div className="space-y-1">
          <label className="text-sm font-medium text-slate-300">Email</label>
          <input
            type="email"
            value={initialEmail}
            disabled
            className="w-full rounded-md border border-slate-700 bg-slate-800/60 px-3 py-2 text-sm text-slate-400 cursor-not-allowed"
          />
          <p className="text-xs text-slate-500">Email cannot be changed here.</p>
        </div>

        {/* ── Full Name ─────────────────────────────────────────────────── */}
        <div className="space-y-1">
          <label htmlFor="fullName" className="text-sm font-medium text-slate-300">
            Full Name
          </label>
          <input
            id="fullName"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        {/* ── Phone ─────────────────────────────────────────────────────── */}
        <div className="space-y-1">
          <label htmlFor="phone" className="text-sm font-medium text-slate-300">
            Phone Number
          </label>
          <input
            id="phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+234 000 000 0000"
            className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        {/* ── Emergency Contacts (exactly 3 required) ───────────────────── */}
        <div className="space-y-3">
          <h3 className="text-sm font-mono font-semibold text-slate-300 border-b border-slate-700 pb-2">
            Emergency Contacts
          </h3>

          {emergencyContacts.map((contact, idx) => (
            <div
              key={idx}
              className="rounded-md border border-slate-700 bg-slate-800/40 p-4 space-y-3"
            >
              <p className="text-xs font-mono text-amber-500 uppercase tracking-widest">
                Contact {idx + 1}
              </p>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-400">Full Name</label>
                <input
                  type="text"
                  value={contact.name}
                  onChange={(e) => updateContact(idx, 'name', e.target.value)}
                  required
                  placeholder="Contact full name"
                  className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-400">Relationship</label>
                <input
                  type="text"
                  value={contact.relationship}
                  onChange={(e) => updateContact(idx, 'relationship', e.target.value)}
                  required
                  placeholder="e.g. Spouse, Sibling, Parent"
                  className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-400">Phone Number</label>
                <input
                  type="tel"
                  value={contact.phone}
                  onChange={(e) => updateContact(idx, 'phone', e.target.value)}
                  required
                  placeholder="+234 000 000 0000"
                  className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>
          ))}
        </div>

        {/* ── Status Messages ───────────────────────────────────────────── */}
        {error && (
          <p className="text-sm text-red-400 border border-red-500/30 bg-red-500/10 rounded-md px-3 py-2">
            {error}
          </p>
        )}

        {success && (
          <p className="text-sm text-emerald-400 border border-emerald-500/30 bg-emerald-500/10 rounded-md px-3 py-2">
            Profile updated successfully.
          </p>
        )}

        {/* ── Submit ───────────────────────────────────────────────────── */}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-400 transition-colors disabled:opacity-50 font-mono"
        >
          {loading ? 'Saving…' : 'Save Profile'}
        </button>

      </form>
    </section>
  );
}