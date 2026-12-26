import { useEffect, useState, type FormEvent } from 'react';
import { Check, X } from 'lucide-react';
import { formatDateTime } from '../lib/format';
import {
  WORKFLOW_STEPS,
  getComplaintById,
  getPublicComplaint,
  isValidComplaintIdFormat,
} from '../lib/storage';
import type { Complaint, PublicComplaint } from '../types';
import { LeafletMap } from './LeafletMap';
import { SafeImage } from './SafeImage';
import { SeverityBadge, StatusBadge } from './StatusBadge';

interface TrackComplaintViewProps {
  complaints: Complaint[];
  initialComplaintId: string | null;
  onComplaintIdChange: (id: string) => void;
}

export function TrackComplaintView({
  complaints,
  initialComplaintId,
  onComplaintIdChange,
}: TrackComplaintViewProps) {
  const defaultId =
    initialComplaintId ||
    complaints.find((c) => c.id === 'FMR-00001')?.id ||
    complaints[0]?.id ||
    'FMR-00001';
  const [queryId, setQueryId] = useState(defaultId);
  const [activeComplaint, setActiveComplaint] = useState<PublicComplaint | null>(() => {
    const found = getComplaintById(defaultId);
    return found ? getPublicComplaint(found) : null;
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);

  const performLookup = (rawId: string, syncUrl = true) => {
    const trimmed = rawId.trim().toUpperCase();
    if (!trimmed) {
      setErrorMsg('Please enter a Complaint ID (for example: FMR-00001).');
      setActiveComplaint(null);
      return;
    }
    if (!isValidComplaintIdFormat(trimmed)) {
      setErrorMsg('Invalid Complaint ID format. Expected format is FMR-00001.');
      setActiveComplaint(null);
      return;
    }
    const found = complaints.find((c) => c.id.toUpperCase() === trimmed) || getComplaintById(trimmed);
    if (!found) {
      setErrorMsg(
        `No complaint found with ID "${trimmed}". Please verify the ID and try again.`
      );
      setActiveComplaint(null);
      return;
    }
    setErrorMsg(null);
    setActiveComplaint(getPublicComplaint(found));
    if (syncUrl) {
      onComplaintIdChange(found.id);
    }
  };

  useEffect(() => {
    if (initialComplaintId) {
      setQueryId(initialComplaintId);
      performLookup(initialComplaintId, false);
    } else if (activeComplaint) {
      // Refresh active complaint when admin updates status
      const updated = complaints.find((c) => c.id === activeComplaint.id);
      if (updated) {
        setActiveComplaint(getPublicComplaint(updated));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialComplaintId, complaints]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    performLookup(queryId);
  };

  const currentStepIndex = activeComplaint
    ? WORKFLOW_STEPS.indexOf(activeComplaint.status)
    : -1;

  const sampleIds = complaints.slice(0, 4).map((c) => c.id);

  return (
    <div className="fmr-fade-in">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-[1.75rem] font-extrabold tracking-[-0.02em] text-[#0F172A]">
            Track Your Complaint
          </h1>
          <p className="mt-1 text-[0.95rem] text-[#475569]">
            Check live municipal verification status, repair progress, and administrator remarks.
          </p>
        </div>
      </div>

      {/* Search Card */}
      <section className="fmr-card mb-6 p-[22px]">
        <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
          <div className="min-w-[240px] flex-1">
            <label
              htmlFor="track-id-input"
              className="mb-1.5 block text-[0.88rem] font-semibold text-[#0F172A]"
            >
              Enter your Complaint ID
            </label>
            <input
              id="track-id-input"
              type="text"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              placeholder="Example: FMR-00001"
              className="min-h-[44px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[0.94rem] text-[#0F172A] tabular-nums transition focus:border-[#1D4ED8] focus:outline-none focus:ring-3 focus:ring-[#1D4ED8]/15"
              required
            />
          </div>
          <button
            type="submit"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-[6px] bg-[#1D4ED8] px-5 text-[0.92rem] font-semibold text-white shadow-[0_1px_2px_rgba(15,23,42,0.05)] transition-colors hover:bg-[#1E40AF]"
          >
            Track Status
          </button>
        </form>

        {sampleIds.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.82rem] text-[#64748B]">
            <span>Sample IDs:</span>
            {sampleIds.map((id, idx) => (
              <span key={id} className="inline-flex items-center gap-2">
                {idx > 0 && <span aria-hidden="true">·</span>}
                <button
                  type="button"
                  onClick={() => {
                    setQueryId(id);
                    performLookup(id);
                  }}
                  className="font-semibold text-[#1D4ED8] tabular-nums hover:underline"
                >
                  {id}
                </button>
              </span>
            ))}
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[0.92rem] text-[#991B1B]"
          >
            {errorMsg}
          </div>
        )}
      </section>

      {activeComplaint && (
        <section>
          {/* Main Summary + 5-Step Progress Timeline */}
          <div className="fmr-card mb-5 p-[22px]">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="font-heading text-[1.35rem] font-extrabold text-[#0F2744] tabular-nums">
                  {activeComplaint.id}
                </span>
                <h2 className="mt-1 font-heading text-[1.2rem] font-bold text-[#0F172A]">
                  {activeComplaint.roadName}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <SeverityBadge severity={activeComplaint.severity} />
                <StatusBadge status={activeComplaint.status} />
              </div>
            </div>

            {activeComplaint.status === 'Rejected' && (
              <div className="mb-5 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3.5 text-[0.92rem] text-[#991B1B]">
                <strong>Complaint Rejected: </strong>
                {activeComplaint.rejectionReason || 'Invalid or duplicate report.'}
              </div>
            )}

            {/* 5-step Visual Progress Timeline */}
            {activeComplaint.status !== 'Rejected' && (
              <div
                aria-label="Complaint Progress Timeline"
                className="relative my-6 grid grid-cols-1 gap-3 md:grid-cols-5 md:gap-2.5"
              >
                <div className="fmr-stepper-line hidden md:block" aria-hidden="true" />
                {WORKFLOW_STEPS.map((step, idx) => {
                  const isCompleted =
                    idx < currentStepIndex ||
                    (activeComplaint.status === 'Resolved' && idx === currentStepIndex);
                  const isCurrent =
                    idx === currentStepIndex && activeComplaint.status !== 'Resolved';

                  return (
                    <div
                      key={step}
                      className="relative z-10 flex items-center gap-3 md:flex-col md:items-center md:gap-2 md:text-center"
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-[0.85rem] font-bold transition-colors ${
                          isCompleted
                            ? 'border-[#16A34A] bg-[#16A34A] text-white'
                            : isCurrent
                              ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white shadow-[0_0_0_4px_rgba(29,78,216,0.18)]'
                              : 'border-[#CBD5E1] bg-[#E2E8F0] text-[#475569]'
                        }`}
                      >
                        {isCompleted ? <Check size={16} strokeWidth={3} /> : idx + 1}
                      </div>
                      <span
                        className={`text-[0.82rem] font-semibold ${
                          isCompleted || isCurrent ? 'text-[#0F172A]' : 'text-[#475569]'
                        }`}
                      >
                        {step}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Metadata Grid */}
            <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[#E2E8F0] pt-4 sm:grid-cols-2">
              <div>
                <div className="text-[0.8rem] text-[#64748B]">Damage Category</div>
                <strong className="mt-0.5 block text-[0.95rem] font-semibold text-[#0F172A]">
                  {activeComplaint.category}
                </strong>
              </div>
              <div>
                <div className="text-[0.8rem] text-[#64748B]">Submission Date &amp; Time</div>
                <strong className="mt-0.5 block text-[0.95rem] font-semibold text-[#0F172A] tabular-nums">
                  {formatDateTime(activeComplaint.createdAt)}
                </strong>
              </div>
              <div className="sm:col-span-2">
                <div className="text-[0.8rem] text-[#64748B]">Description</div>
                <p className="mt-1 text-[0.94rem] leading-relaxed text-[#475569]">
                  {activeComplaint.description}
                </p>
              </div>
            </div>
          </div>

          {/* Two-Column Details Layout */}
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <article className="fmr-card p-[22px]">
              <h3 className="mb-3.5 font-heading text-[1.08rem] font-bold text-[#0F172A]">
                Status History &amp; Remarks
              </h3>
              <div className="ml-2 flex flex-col gap-3 border-l-2 border-[#CBD5E1] pl-[18px]">
                {activeComplaint.history
                  .slice()
                  .reverse()
                  .map((entry, idx) => (
                    <div
                      key={`${entry.status}-${entry.timestamp}-${idx}`}
                      className="relative rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-3"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute -left-[25px] top-4 h-3 w-3 rounded-full border-2 border-white bg-[#1D4ED8]"
                      />
                      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                        <StatusBadge status={entry.status} />
                        <span className="text-[0.8rem] text-[#64748B] tabular-nums">
                          {formatDateTime(entry.timestamp)}
                        </span>
                      </div>
                      <p className="text-[0.9rem] text-[#475569]">{entry.remarks}</p>
                    </div>
                  ))}
              </div>

              <h3 className="mb-3 mt-6 font-heading text-[1.08rem] font-bold text-[#0F172A]">
                Attached Photographs
              </h3>
              {activeComplaint.photos.length === 0 ? (
                <p className="text-[0.9rem] text-[#64748B]">No photographs attached.</p>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {activeComplaint.photos.map((photoRef, idx) => (
                    <button
                      key={`${photoRef}-${idx}`}
                      type="button"
                      onClick={() => setLightboxPhoto(photoRef)}
                      className="group overflow-hidden rounded-lg border border-[#E2E8F0] bg-white transition hover:border-[#1D4ED8]"
                      aria-label={`View complaint photograph ${idx + 1} full size`}
                    >
                      <SafeImage
                        photoRef={photoRef}
                        alt={`Complaint photograph ${idx + 1} for ${activeComplaint.id}`}
                        className="h-[150px] w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                    </button>
                  ))}
                </div>
              )}
            </article>

            <article className="fmr-card p-[22px]">
              <div className="mb-3">
                <h3 className="font-heading text-[1.08rem] font-bold text-[#0F172A]">
                  Geotagged Location
                </h3>
                <p className="mt-0.5 text-[0.85rem] text-[#64748B] tabular-nums">
                  {activeComplaint.lat.toFixed(5)}, {activeComplaint.lng.toFixed(5)}
                </p>
              </div>
              <LeafletMap
                mode="single"
                lat={activeComplaint.lat}
                lng={activeComplaint.lng}
                label={`${activeComplaint.id} — ${activeComplaint.roadName}`}
                heightClass="h-[360px]"
                ariaLabel={`Map showing location of ${activeComplaint.id}`}
              />
            </article>
          </div>
        </section>
      )}

      {/* Photo Lightbox Modal */}
      {lightboxPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Complaint Photograph Preview"
          onClick={() => setLightboxPhoto(null)}
          className="fixed inset-0 z-[2000] flex items-center justify-center bg-slate-900/75 p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-4 py-3">
              <span className="font-heading text-sm font-bold text-[#0F172A] tabular-nums">
                {activeComplaint?.id} — Photograph Evidence
              </span>
              <button
                type="button"
                aria-label="Close photograph preview"
                onClick={() => setLightboxPhoto(null)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:bg-[#E2E8F0]"
              >
                <X size={18} />
              </button>
            </div>
            <div className="bg-slate-950 p-2">
              <SafeImage
                photoRef={lightboxPhoto}
                alt="Expanded complaint evidence photograph"
                className="mx-auto max-h-[75vh] w-auto rounded object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
