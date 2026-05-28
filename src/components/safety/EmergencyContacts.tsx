'use client';

/**
 * GLYDN MODULE 2: EMERGENCY CONTACT MANAGEMENT INTERFACE
 * File: src/components/safety/EmergencyContacts.tsx
 * Strictly aligned with the 3-slot deterministic DB layout and dark-mode guidelines.
 */

import { useReducer, useCallback, useTransition, useEffect } from 'react';
import { ShieldCheck, Settings, AlertTriangle, CheckCircle2, Loader2, Save, X, Phone, Mail, MapPin } from 'lucide-react';
import { type EmergencyContact, type EmergencyContactRelationship } from '@/lib/safety/emergency-contacts';

// ─── Component Props ──────────────────────────────────────────────────────────

interface ActionResponse {
  success: boolean;
  error: string | null;
}

interface EmergencyContactsProps {
  passengerId: string;
  initialContacts: EmergencyContact[];
  // Executed on mutation pass to preserve decoupled architecture
  onUpsertSlot: (
    passengerId: string,
    contact: Omit<EmergencyContact, 'id' | 'user_id' | 'is_active' | 'created_at' | 'updated_at'>
  ) => Promise<ActionResponse>;
}

// ─── Form State & Invariants ──────────────────────────────────────────────────

interface SlotFormState {
  full_name: string;
  phone_number: string;
  email: string;
  physical_address: string;
  relationship: EmergencyContactRelationship;
  notify_by_sms: boolean;
  notify_by_email: boolean;
  notify_by_call: boolean;
}

const INITIAL_FORM = (contact?: EmergencyContact): SlotFormState => ({
  full_name: contact?.full_name ?? '',
  phone_number: contact?.phone_number ?? '+234',
  email: contact?.email ?? '',
  physical_address: contact?.physical_address ?? '',
  relationship: contact?.relationship ?? 'friend',
  notify_by_sms: contact?.notify_by_sms ?? true,
  notify_by_email: contact?.notify_by_email ?? false,
  notify_by_call: contact?.notify_by_call ?? true,
});

interface FormErrors {
  full_name?: string;
  phone_number?: string;
  email?: string;
}

function validateForm(form: SlotFormState): FormErrors {
  const errors: FormErrors = {};

  if (!form.full_name.trim() || form.full_name.trim().length < 2) {
    errors.full_name = 'Full name must be at least 2 characters.';
  }
  if (form.full_name.trim().length > 100) {
    errors.full_name = 'Full name must be under 100 characters.';
  }

  const e164Regex = /^\+234[0-9]{10}$/;
  if (!e164Regex.test(form.phone_number.replace(/\s/g, ''))) {
    errors.phone_number = 'Requires rigid E.164 verification layout: +234XXXXXXXXXX';
  }

  if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = 'Enter a valid email address representation.';
  }

  return errors;
}

// ─── Reducer Pipeline ─────────────────────────────────────────────────────────

type ComponentState = {
  contacts: EmergencyContact[];
  activeEditingSlot: 1 | 2 | 3 | null;
  form: SlotFormState;
  formErrors: FormErrors;
  submitError: string | null;
};

type ComponentAction =
  | { type: 'SET_CONTACTS'; contacts: EmergencyContact[] }
  | { type: 'OPEN_EDIT_SLOT'; slot: 1 | 2 | 3; contact?: EmergencyContact }
  | { type: 'CLOSE_EDIT' }
  | { type: 'SET_FIELD'; field: keyof SlotFormState; value: any }
  | { type: 'SET_FORM_ERRORS'; errors: FormErrors }
  | { type: 'MUTATION_SUCCESS'; updatedContact: EmergencyContact }
  | { type: 'MUTATION_FAIL'; error: string };

function reducer(state: ComponentState, action: ComponentAction): ComponentState {
  switch (action.type) {
    case 'SET_CONTACTS':
      return { ...state, contacts: action.contacts };
    case 'OPEN_EDIT_SLOT':
      return {
        ...state,
        activeEditingSlot: action.slot,
        form: INITIAL_FORM(action.contact),
        formErrors: {},
        submitError: null,
      };
    case 'CLOSE_EDIT':
      return { ...state, activeEditingSlot: null, formErrors: {}, submitError: null };
    case 'SET_FIELD':
      return { ...state, form: { ...state.form, [action.field]: action.value }, formErrors: {} };
    case 'SET_FORM_ERRORS':
      return { ...state, formErrors: action.errors };
    case 'MUTATION_SUCCESS':
      const updatedList = [...state.contacts].filter((c) => c.slot !== action.updatedContact.slot);
      updatedList.push(action.updatedContact);
      return {
        ...state,
        contacts: updatedList,
        activeEditingSlot: null,
        submitError: null,
      };
    case 'MUTATION_FAIL':
      return { ...state, submitError: action.error };
    default:
      return state;
  }
}

// ─── Sub-Components ───────────────────────────────────────────────────────────

function ValidationGateBanner({ activeCount }: { activeCount: number }) {
  if (activeCount === 3) {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-emerald-800/60 bg-emerald-950/40 px-4 py-3">
        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
        <div>
          <p className="text-sm font-medium text-emerald-300">Safety requirement met</p>
          <p className="text-xs text-slate-400 mt-0.5">
            All 3 interactive diagnostic slots are verified. Security tracking is unlocked.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div role="alert" className="flex items-start gap-3 rounded-lg border border-amber-700/60 bg-amber-950/40 px-4 py-3">
      <AlertTriangle className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
      <div className="w-full">
        <p className="text-sm font-semibold text-amber-300">Booking Access Locked</p>
        <p className="text-xs text-slate-400 mt-0.5">
          Each profile is strictly required to populate all 3 emergency contact slots before dispatch.
        </p>
        <div className="mt-3 flex items-center gap-1.5">
          {[1, 2, 3].map((slotIndex) => (
            <div
              key={slotIndex}
              className={`h-1.5 w-full rounded-full transition-all duration-300 ${
                slotIndex <= activeCount ? 'bg-amber-400' : 'bg-slate-700'
              }`}
            />
          ))}
        </div>
        <p className="text-[10px] text-slate-500 mt-1.5 text-right font-mono">Allocation: {activeCount}/3 Slots</p>
      </div>
    </div>
  );
}

// ─── Main Interface Component ──────────────────────────────────────────────────

export function EmergencyContacts({ passengerId, initialContacts, onUpsertSlot }: EmergencyContactsProps) {
  const [isPending, startTransition] = useTransition();
  const [state, dispatch] = useReducer(reducer, {
    contacts: initialContacts,
    activeEditingSlot: null,
    form: INITIAL_FORM(),
    formErrors: {},
    submitError: null,
  });

  // Keep internal state aligned with server updates
  useEffect(() => {
    dispatch({ type: 'SET_CONTACTS', contacts: initialContacts });
  }, [initialContacts]);

  const activeContacts = state.contacts.filter((c) => c.is_active);
  const activeCount = activeContacts.length;

  const handleSaveSlot = useCallback(() => {
    const slot = state.activeEditingSlot;
    if (!slot) return;

    const errors = validateForm(state.form);
    if (Object.keys(errors).length > 0) {
      dispatch({ type: 'SET_FORM_ERRORS', errors });
      return;
    }

    if (!state.form.notify_by_sms && !state.form.notify_by_email && !state.form.notify_by_call) {
      dispatch({
        type: 'MUTATION_FAIL',
        error: 'Constraint violation: Minimum of one communication alert stream must be configured active.',
      });
      return;
    }

    const payload = {
      slot,
      full_name: state.form.full_name.trim(),
      phone_number: state.form.phone_number.replace(/\s/g, ''),
      email: state.form.email.trim(),
      physical_address: state.form.physical_address.trim() || null,
      relationship: state.form.relationship,
      notify_by_sms: state.form.notify_by_sms,
      notify_by_email: state.form.notify_by_email,
      notify_by_call: state.form.notify_by_call,
    };

    startTransition(async () => {
      const res = await onUpsertSlot(passengerId, payload);
      if (!res.success) {
        dispatch({ type: 'MUTATION_FAIL', error: res.error ?? 'Database execution fault on mapping context.' });
        return;
      }
      
      // Construct local representation safely
      const updatedContact: EmergencyContact = {
        id: Math.random().toString(), 
        user_id: passengerId,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        ...payload,
      };

      dispatch({ type: 'MUTATION_SUCCESS', updatedContact });
    });
  }, [state.form, state.activeEditingSlot, passengerId, onUpsertSlot]);

  return (
    <section aria-labelledby="ec-section-title" className="w-full space-y-5">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-5 w-5 text-amber-500" />
        <h2 id="ec-section-title" className="text-base font-semibold text-slate-200">
          Emergency Operational Slots
        </h2>
      </div>

      <ValidationGateBanner activeCount={activeCount} />

      <div className="space-y-4">
        {([1, 2, 3] as const).map((slotIndex) => {
          const contact = state.contacts.find((c) => c.slot === slotIndex && c.is_active);
          const isEditing = state.activeEditingSlot === slotIndex;

          return (
            <div
              key={slotIndex}
              className={`rounded-lg border px-4 py-4 transition-colors duration-200 ${
                contact ? 'border-slate-700/60 bg-slate-800/30' : 'border-dashed border-slate-800 bg-black/40'
              }`}
            >
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2 mb-3">
                <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500">
                  Slot 0{slotIndex} {contact ? '— Secure Configuration' : '— Unassigned'}
                </span>
                {!isEditing && (
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'OPEN_EDIT_SLOT', slot: slotIndex, contact })}
                    className="flex items-center gap-1 text-xs text-slate-400 hover:text-amber-400 transition-colors uppercase tracking-wider font-mono"
                  >
                    <Settings className="h-3 w-3" />
                    {contact ? 'Modify' : 'Assign'}
                  </button>
                )}
              </div>

              {isEditing ? (
                <div className="space-y-4 pt-1">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1">Full Name *</label>
                      <input
                        type="text"
                        value={state.form.full_name}
                        onChange={(e) => dispatch({ type: 'SET_FIELD', field: 'full_name', value: e.target.value })}
                        className={`w-full rounded-md border bg-slate-900/60 px-3 py-1.5 text-sm text-slate-200 placeholder-slate-600 outline-none focus:ring-1 ${
                          state.formErrors.full_name ? 'border-red-700 focus:ring-red-700/40' : 'border-slate-700 focus:ring-amber-700/30'
                        }`}
                        placeholder="Adaeze Okonkwo"
                      />
                      {state.formErrors.full_name && <p className="text-[11px] text-red-400 mt-1">{state.formErrors.full_name}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1">Phone Number (E.164) *</label>
                      <input
                        type="tel"
                        value={state.form.phone_number}
                        onChange={(e) => dispatch({ type: 'SET_FIELD', field: 'phone_number', value: e.target.value })}
                        className={`w-full rounded-md border bg-slate-900/60 px-3 py-1.5 text-sm text-slate-200 outline-none focus:ring-1 ${
                          state.formErrors.phone_number ? 'border-red-700 focus:ring-red-700/40' : 'border-slate-700 focus:ring-amber-700/30'
                        }`}
                        placeholder="+234XXXXXXXXXX"
                      />
                      {state.formErrors.phone_number && <p className="text-[11px] text-red-400 mt-1">{state.formErrors.phone_number}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1">Email Address</label>
                      <input
                        type="email"
                        value={state.form.email}
                        onChange={(e) => dispatch({ type: 'SET_FIELD', field: 'email', value: e.target.value })}
                        className={`w-full rounded-md border bg-slate-900/60 px-3 py-1.5 text-sm text-slate-200 outline-none focus:ring-1 ${
                          state.formErrors.email ? 'border-red-700 focus:ring-red-700/40' : 'border-slate-700'
                        }`}
                        placeholder="guardian@domain.com"
                      />
                      {state.formErrors.email && <p className="text-[11px] text-red-400 mt-1">{state.formErrors.email}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1">Relationship</label>
                      <select
                        value={state.form.relationship}
                        onChange={(e) => dispatch({ type: 'SET_FIELD', field: 'relationship', value: e.target.value })}
                        className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-slate-200 outline-none"
                      >
                        <option value="spouse">Spouse</option>
                        <option value="parent">Parent</option>
                        <option value="sibling">Sibling</option>
                        <option value="child">Child</option>
                        <option value="friend">Friend</option>
                        <option value="colleague">Colleague</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Physical Address</label>
                    <input
                      type="text"
                      value={state.form.physical_address}
                      onChange={(e) => dispatch({ type: 'SET_FIELD', field: 'physical_address', value: e.target.value })}
                      className="w-full rounded-md border border-slate-700 bg-slate-900/60 px-3 py-1.5 text-sm text-slate-200 outline-none"
                      placeholder="Lagos, Nigeria"
                    />
                  </div>

                  <div className="bg-slate-900/40 p-3 rounded-md border border-slate-800 space-y-2">
                    <p className="text-[11px] font-mono text-slate-500 uppercase tracking-wide">Active Alert Notification Streams</p>
                    <div className="flex flex-wrap gap-4 pt-1">
                      <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-slate-300">
                        <input
                          type="checkbox"
                          checked={state.form.notify_by_sms}
                          onChange={(e) => dispatch({ type: 'SET_FIELD', field: 'notify_by_sms', value: e.target.checked })}
                          className="rounded border-slate-700 bg-slate-900 accent-amber-500 h-3.5 w-3.5"
                        />
                        SMS Broadcast
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-slate-300">
                        <input
                          type="checkbox"
                          checked={state.form.notify_by_email}
                          onChange={(e) => dispatch({ type: 'SET_FIELD', field: 'notify_by_email', value: e.target.checked })}
                          className="rounded border-slate-700 bg-slate-900 accent-amber-500 h-3.5 w-3.5"
                        />
                        Email Alert
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-slate-300">
                        <input
                          type="checkbox"
                          checked={state.form.notify_by_call}
                          onChange={(e) => dispatch({ type: 'SET_FIELD', field: 'notify_by_call', value: e.target.checked })}
                          className="rounded border-slate-700 bg-slate-900 accent-amber-500 h-3.5 w-3.5"
                        />
                        Voice Core Escalation
                      </label>
                    </div>
                  </div>

                  {state.submitError && (
                    <div className="flex items-center gap-2 rounded border border-red-800/50 bg-red-950/40 px-3 py-2 text-xs text-red-300">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-red-400" />
                      <p>{state.submitError}</p>
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleSaveSlot}
                      disabled={isPending}
                      className="flex items-center gap-1.5 rounded bg-amber-600 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-500 disabled:opacity-40"
                    >
                      {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                      Commit Slot
                    </button>
                    <button
                      type="button"
                      onClick={() => dispatch({ type: 'CLOSE_EDIT' })}
                      disabled={isPending}
                      className="flex items-center gap-1 rounded border border-slate-700 px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200 disabled:opacity-40"
                    >
                      <X className="h-3.5 w-3.5" />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : contact ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-slate-300">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-slate-200">{contact.full_name}</p>
                    <p className="text-xs text-slate-400 capitalize">Relationship: {contact.relationship ?? 'unspecified'}</p>
                    
                    <div className="space-y-1 pt-2 font-mono text-[11px] text-slate-400">
                      <span className="flex items-center gap-1.5"><Phone className="h-3 w-3 text-slate-500" /> {contact.phone_number}</span>
                      {contact.email && <span className="flex items-center gap-1.5"><Mail className="h-3 w-3 text-slate-500" /> {contact.email}</span>}
                      {contact.physical_address && <span className="flex items-center gap-1.5"><MapPin className="h-3 w-3 text-slate-500" /> {contact.physical_address}</span>}
                    </div>
                  </div>

                  <div className="flex flex-col justify-end md:items-end gap-1 text-[11px] font-mono text-slate-500">
                    <p className="uppercase text-[10px] tracking-wide text-slate-400 mb-1">Configured Streams:</p>
                    <span className={contact.notify_by_sms ? 'text-emerald-400' : 'line-through'}>• SMS Telemetry Alert</span>
                    <span className={contact.notify_by_email ? 'text-emerald-400' : 'line-through'}>• Email Notification</span>
                    <span className={contact.notify_by_call ? 'text-emerald-400' : 'line-through'}>• Voice Call Route</span>
                  </div>
                </div>
              ) : (
                <div className="py-2 text-center">
                  <p className="text-xs font-mono text-slate-500">No telemetry route assigned to Slot 0{slotIndex}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default EmergencyContacts;
