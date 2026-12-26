import { useState, type FormEvent } from 'react';
import { Lock, LogOut, X } from 'lucide-react';
import { formatDate } from '../lib/format';
import {
  getAllowedNextStatuses,
  getStats,
  updateComplaintStatus,
} from '../lib/storage';
import type { Complaint, ComplaintStatus } from '../types';
import { SeverityBadge, StatusBadge } from './StatusBadge';

interface AdminViewProps {
  complaints: Complaint[];
  onDataChanged: () => void;
  onTrackComplaint: (id: string) => void;
}

const DEMO_CODE = 'ADMIN2026';

export function AdminView({
  complaints,
  onDataChanged,
  onTrackComplaint,
}: AdminViewProps) {
  const [authenticated, setAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Complaint | null>(null);
  const [nextStatus, setNextStatus] = useState<ComplaintStatus>('Verified');
  const [remarks, setRemarks] = useState('');
  const [modalError, setModalError] = useState<string | null>(null);
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  const stats = getStats(complaints);

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    if (passcode.trim().toUpperCase() === DEMO_CODE) {
      setAuthenticated(true);
      setLoginError(null);
    } else {
      setLoginError(`Invalid passcode. Use demo code "${DEMO_CODE}".`);
    }
  };

  const openModal = (complaint: Complaint) => {
    const allowed = getAllowedNextStatuses(complaint.status);
    if (allowed.length === 0) return;
    setEditing(complaint);
    setNextStatus(allowed[0]);
    setRemarks('');
    setModalError(null);
  };

  const handleSaveTransition = (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const res = updateComplaintStatus(editing.id, nextStatus, remarks);
    if (!res.ok) {
      setModalError(res.error);
      return;
    }
    setBannerMsg(`Updated ${editing.id} to "${nextStatus}".`);
    setEditing(null);
    onDataChanged();
    window.setTimeout(() => setBannerMsg(null), 4000);
  };

  if (!authenticated) {
    return (
      <div className="fmr-fade-in mx-auto mt-8 max-w-[460px]">
        <div className="fmr-card p-7">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
              <Lock size={20} />
            </div>
            <div>
              <h1 className="font-heading text-[1.25rem] font-extrabold text-[#0F172A]">
                Officer Console
              </h1>
              <p className="text-[0.84rem] text-[#64748B]">
                Verify reports and advance repair workflows
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-passcode"
                className="mb-1.5 block text-[0.88rem] font-semibold text-[#0F172A]"
              >
                Department Passcode
              </label>
              <input
                id="admin-passcode"
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter officer passcode"
                className="min-h-[44px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3.5 text-[0.94rem] focus:border-[#1D4ED8] focus:outline-none focus:ring-3 focus:ring-[#1D4ED8]/15"
              />
              <p className="mt-1.5 text-[0.8rem] text-[#64748B]">
                Demo passcode: <strong className="text-[#0F2744]">{DEMO_CODE}</strong>
              </p>
            </div>

            {loginError && (
              <div
                role="alert"
                className="rounded-[8px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[0.86rem] text-[#991B1B]"
              >
                {loginError}
              </div>
            )}

            <div className="flex flex-wrap gap-2.5">
              <button
                type="submit"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-[6px] bg-[#1D4ED8] px-4 text-[0.92rem] font-semibold text-white hover:bg-[#1E40AF]"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthenticated(true);
                  setLoginError(null);
                }}
                className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[#CBD5E1] bg-white px-4 text-[0.88rem] font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
              >
                Quick Demo Access
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="fmr-fade-in">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-[1.75rem] font-extrabold tracking-[-0.02em] text-[#0F172A]">
            Municipal Admin Console
          </h1>
          <p className="mt-1 text-[0.95rem] text-[#475569]">
            Review citizen contact details, verify hazards, and publish repair remarks.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAuthenticated(false)}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-[6px] border border-[#CBD5E1] bg-white px-4 text-[0.88rem] font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
        >
          <LogOut size={16} />
          Sign Out
        </button>
      </div>

      {bannerMsg && (
        <div
          role="status"
          className="mb-5 rounded-[10px] border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-[0.92rem] font-medium text-[#166534]"
        >
          {bannerMsg}
        </div>
      )}

      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="fmr-card p-4">
          <div className="text-[0.8rem] text-[#64748B]">Awaiting Review</div>
          <div className="mt-1 font-heading text-[1.6rem] font-extrabold text-[#1D4ED8] tabular-nums">
            {stats.pendingReview}
          </div>
        </div>
        <div className="fmr-card p-4">
          <div className="text-[0.8rem] text-[#64748B]">Verified / Ack.</div>
          <div className="mt-1 font-heading text-[1.6rem] font-extrabold text-[#6D28D9] tabular-nums">
            {stats.verified + stats.acknowledged}
          </div>
        </div>
        <div className="fmr-card p-4">
          <div className="text-[0.8rem] text-[#64748B]">In Progress</div>
          <div className="mt-1 font-heading text-[1.6rem] font-extrabold text-[#B45309] tabular-nums">
            {stats.inProgress}
          </div>
        </div>
        <div className="fmr-card p-4">
          <div className="text-[0.8rem] text-[#64748B]">Resolved</div>
          <div className="mt-1 font-heading text-[1.6rem] font-extrabold text-[#15803D] tabular-nums">
            {stats.resolved}
          </div>
        </div>
      </div>

      <section className="fmr-card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse bg-white text-left text-[0.88rem]">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[0.76rem] font-semibold uppercase tracking-[0.04em] text-[#475569]">
                <th className="whitespace-nowrap px-4 py-3">ID</th>
                <th className="px-4 py-3">Road &amp; Category</th>
                <th className="px-4 py-3">Reporter (Private)</th>
                <th className="whitespace-nowrap px-4 py-3">Severity</th>
                <th className="whitespace-nowrap px-4 py-3">Status</th>
                <th className="whitespace-nowrap px-4 py-3">Submitted</th>
                <th className="whitespace-nowrap px-4 py-3 text-right">Workflow</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((c) => {
                const allowed = getAllowedNextStatuses(c.status);
                return (
                  <tr
                    key={c.id}
                    className="border-b border-[#E2E8F0] last:border-b-0 hover:bg-[#F8FAFC]"
                  >
                    <td className="whitespace-nowrap px-4 py-3.5 font-semibold tabular-nums">
                      <button
                        type="button"
                        onClick={() => onTrackComplaint(c.id)}
                        className="text-[#1D4ED8] hover:underline"
                      >
                        {c.id}
                      </button>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-[#0F172A]">{c.roadName}</div>
                      <div className="text-[0.78rem] text-[#64748B]">{c.category}</div>
                    </td>
                    <td className="px-4 py-3.5 text-[#475569]">
                      <div>{c.reporterName || 'Anonymous'}</div>
                      {c.reporterPhone && (
                        <div className="text-[0.78rem] text-[#64748B] tabular-nums">
                          {c.reporterPhone}
                        </div>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <SeverityBadge severity={c.severity} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-[#64748B] tabular-nums">
                      {formatDate(c.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      {allowed.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => openModal(c)}
                          className="min-h-[34px] rounded-[6px] bg-[#0F2744] px-3 text-[0.8rem] font-semibold text-white hover:bg-[#16365D]"
                        >
                          Update Status
                        </button>
                      ) : (
                        <span className="text-[0.8rem] text-[#64748B]">Closed</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Update complaint status"
          onClick={() => setEditing(null)}
          className="fixed inset-0 z-[2000] flex items-center justify-center bg-slate-900/55 p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-[14px] bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div>
                <h2 className="font-heading text-[1.15rem] font-bold text-[#0F172A]">
                  Update Status — <span className="tabular-nums">{editing.id}</span>
                </h2>
                <p className="text-[0.82rem] text-[#64748B]">{editing.roadName}</p>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setEditing(null)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:bg-[#E2E8F0]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveTransition} className="space-y-4">
              <div className="flex items-center gap-2 text-[0.88rem] text-[#475569]">
                <span>Current status:</span>
                <StatusBadge status={editing.status} />
              </div>

              <div>
                <label
                  htmlFor="admin-next-status"
                  className="mb-1.5 block text-[0.88rem] font-semibold text-[#0F172A]"
                >
                  Next Allowed Status
                </label>
                <select
                  id="admin-next-status"
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value as ComplaintStatus)}
                  className="min-h-[44px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[0.94rem] focus:border-[#1D4ED8] focus:outline-none"
                >
                  {getAllowedNextStatuses(editing.status).map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="admin-remarks"
                  className="mb-1.5 block text-[0.88rem] font-semibold text-[#0F172A]"
                >
                  {nextStatus === 'Rejected'
                    ? 'Rejection Reason (Required)'
                    : 'Official Remarks'}
                </label>
                <textarea
                  id="admin-remarks"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  required={nextStatus === 'Rejected'}
                  placeholder={
                    nextStatus === 'Rejected'
                      ? 'Explain why this report is rejected (e.g., duplicate ticket).'
                      : 'Add inspection notes, assigned crew, or scheduled repair date...'
                  }
                  className="min-h-[100px] w-full resize-y rounded-[6px] border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[0.94rem] focus:border-[#1D4ED8] focus:outline-none focus:ring-3 focus:ring-[#1D4ED8]/15"
                />
              </div>

              {modalError && (
                <div
                  role="alert"
                  className="rounded-[8px] border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[0.86rem] text-[#991B1B]"
                >
                  {modalError}
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="min-h-[42px] rounded-[6px] border border-[#CBD5E1] bg-white px-4 text-[0.88rem] font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`min-h-[42px] rounded-[6px] px-5 text-[0.88rem] font-semibold text-white ${
                    nextStatus === 'Rejected'
                      ? 'bg-[#DC2626] hover:bg-[#B91C1C]'
                      : 'bg-[#1D4ED8] hover:bg-[#1E40AF]'
                  }`}
                >
                  Confirm {nextStatus}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
