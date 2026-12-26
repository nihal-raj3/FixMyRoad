import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { CheckCircle2, LocateFixed, Upload } from 'lucide-react';
import {
  VALID_CATEGORIES,
  VALID_SEVERITIES,
  addComplaint,
  compressImageFile,
  findDuplicateNearby,
} from '../lib/storage';
import type {
  Complaint,
  ComplaintCategory,
  ComplaintSeverity,
  CompressedPhoto,
} from '../types';
import { LeafletMap } from './LeafletMap';

interface ReportDamageViewProps {
  onSubmitted: (complaint: Complaint) => void;
  onTrackComplaint: (id: string) => void;
}

export function ReportDamageView({
  onSubmitted,
  onTrackComplaint,
}: ReportDamageViewProps) {
  const [category, setCategory] = useState<ComplaintCategory>('Pothole');
  const [severity, setSeverity] = useState<ComplaintSeverity>('High');
  const [roadName, setRoadName] = useState('');
  const [description, setDescription] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [reporterPhone, setReporterPhone] = useState('');
  const [lat, setLat] = useState<number | null>(12.9716);
  const [lng, setLng] = useState<number | null>(77.5946);
  const [photos, setPhotos] = useState<CompressedPhoto[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedComplaint, setSubmittedComplaint] = useState<Complaint | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const duplicateWarning =
    lat !== null && lng !== null ? findDuplicateNearby(category, lat, lng, 50) : null;

  const handlePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remainingSlots = 5 - photos.length;
    if (remainingSlots <= 0) {
      setErrorMsg('You can attach up to 5 photographs per report.');
      return;
    }

    setErrorMsg(null);
    const toProcess = files.slice(0, remainingSlots);
    const compressed: CompressedPhoto[] = [];

    for (const file of toProcess) {
      if (!file.type.startsWith('image/')) {
        setErrorMsg('Please select valid image files (JPEG, PNG, or WebP).');
        continue;
      }
      try {
        const result = await compressImageFile(file);
        compressed.push(result);
      } catch {
        setErrorMsg(`Could not process "${file.name}". Please try another photo.`);
      }
    }

    if (compressed.length > 0) {
      setPhotos((prev) => [...prev, ...compressed]);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setErrorMsg('Geolocation is not supported in this browser. Click on the map instead.');
      return;
    }
    setLocating(true);
    setErrorMsg(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude);
        setLng(pos.coords.longitude);
        setLocating(false);
      },
      () => {
        setErrorMsg(
          'Could not retrieve your GPS coordinates. Please click directly on the map to place the pin.'
        );
        setLocating(false);
      },
      { timeout: 8000 }
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!roadName.trim()) {
      setErrorMsg('Please enter the road name or nearest landmark.');
      return;
    }
    if (description.trim().length < 10) {
      setErrorMsg('Please provide a brief description (at least 10 characters).');
      return;
    }
    if (lat === null || lng === null) {
      setErrorMsg('Please pick the exact damage location on the map.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const created = await addComplaint(
        {
          category,
          severity,
          roadName,
          description,
          lat,
          lng,
          reporterName,
          reporterPhone,
        },
        photos
      );
      setSubmittedComplaint(created);
      onSubmitted(created);
      setRoadName('');
      setDescription('');
      setReporterName('');
      setReporterPhone('');
      setPhotos([]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit report.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedComplaint) {
    return (
      <div className="fmr-fade-in mx-auto max-w-2xl">
        <div className="fmr-card p-8 text-center">
          <CheckCircle2 size={46} className="mx-auto text-[#16A34A]" />
          <h1 className="mt-4 font-heading text-[1.6rem] font-extrabold text-[#0F172A]">
            Complaint Submitted Successfully
          </h1>
          <p className="mt-2 text-[0.95rem] text-[#475569]">
            Save your tracking reference ID below to follow verification and repair progress.
          </p>
          <div className="mx-auto my-5 max-w-xs rounded-[10px] border border-[#BFDBFE] bg-[#EFF6FF] px-6 py-4">
            <div className="text-[0.78rem] font-semibold uppercase tracking-[0.04em] text-[#1D4ED8]">
              Tracking ID
            </div>
            <div className="mt-1 font-heading text-[1.65rem] font-extrabold text-[#0F2744] tabular-nums">
              {submittedComplaint.id}
            </div>
          </div>
          <p className="text-[0.88rem] text-[#64748B]">
            Location: {submittedComplaint.roadName} ({submittedComplaint.lat.toFixed(5)},{' '}
            {submittedComplaint.lng.toFixed(5)})
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onTrackComplaint(submittedComplaint.id)}
              className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[#1D4ED8] px-5 text-[0.92rem] font-semibold text-white hover:bg-[#1E40AF]"
            >
              Track {submittedComplaint.id}
            </button>
            <button
              type="button"
              onClick={() => setSubmittedComplaint(null)}
              className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#CBD5E1] bg-white px-5 text-[0.92rem] font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
            >
              Submit Another Report
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fmr-fade-in">
      <div className="mb-6">
        <h1 className="font-heading text-[1.75rem] font-extrabold tracking-[-0.02em] text-[#0F172A]">
          Report Road Damage
        </h1>
        <p className="mt-1 text-[0.95rem] text-[#475569]">
          Pinpoint the hazard on the map, attach photographs, and submit a geotagged report.
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mb-5 rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[0.92rem] text-[#991B1B]"
        >
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <form onSubmit={handleSubmit} className="fmr-card p-[22px]">
          <h2 className="mb-4 font-heading text-[1.08rem] font-bold text-[#0F172A]">
            Damage Details
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="report-category"
                className="mb-1.5 block text-[0.88rem] font-semibold text-[#0F172A]"
              >
                Category <span className="text-[#DC2626]">*</span>
              </label>
              <select
                id="report-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
                className="min-h-[44px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[0.94rem] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-3 focus:ring-[#1D4ED8]/15"
              >
                {VALID_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="report-severity"
                className="mb-1.5 block text-[0.88rem] font-semibold text-[#0F172A]"
              >
                Severity <span className="text-[#DC2626]">*</span>
              </label>
              <select
                id="report-severity"
                value={severity}
                onChange={(e) => setSeverity(e.target.value as ComplaintSeverity)}
                className="min-h-[44px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[0.94rem] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-3 focus:ring-[#1D4ED8]/15"
              >
                {VALID_SEVERITIES.map((sev) => (
                  <option key={sev} value={sev}>
                    {sev}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="report-road"
                className="mb-1.5 block text-[0.88rem] font-semibold text-[#0F172A]"
              >
                Road Name / Landmark <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="report-road"
                type="text"
                value={roadName}
                onChange={(e) => setRoadName(e.target.value)}
                placeholder="e.g., MG Road near Metro Pillar 42"
                required
                className="min-h-[44px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3.5 text-[0.94rem] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-3 focus:ring-[#1D4ED8]/15"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="report-desc"
                className="mb-1.5 block text-[0.88rem] font-semibold text-[#0F172A]"
              >
                Description <span className="text-[#DC2626]">*</span>
              </label>
              <textarea
                id="report-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the size, depth, lane position, and safety impact..."
                required
                className="min-h-[110px] w-full resize-y rounded-[6px] border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[0.94rem] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-3 focus:ring-[#1D4ED8]/15"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-[0.88rem] font-semibold text-[#0F172A]">
                Photographs (up to 5)
              </label>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center rounded-[10px] border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-6 text-center transition hover:border-[#1D4ED8] hover:bg-[#EFF6FF]"
              >
                <Upload size={22} className="mb-2 text-[#1D4ED8]" />
                <span className="text-[0.9rem] font-semibold text-[#0F172A]">
                  Click to upload road damage photos
                </span>
                <span className="mt-0.5 text-[0.78rem] text-[#64748B]">
                  Automatically resized and saved locally in your browser
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoChange}
                className="hidden"
              />

              {photos.length > 0 && (
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {photos.map((photo, idx) => (
                    <div
                      key={`${photo.name}-${idx}`}
                      className="overflow-hidden rounded-[6px] border border-[#E2E8F0] bg-white"
                    >
                      <img
                        src={photo.dataUrl}
                        alt={`Upload preview ${idx + 1}`}
                        className="h-[100px] w-full object-cover"
                      />
                      <div className="flex items-center justify-between gap-1 px-2 py-1.5 text-[0.74rem] text-[#475569]">
                        <span className="truncate">{photo.sizeLabel}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setPhotos((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="rounded bg-[#FEE2E2] px-2 py-0.5 font-semibold text-[#B91C1C] hover:bg-[#FECACA]"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="report-name"
                className="mb-1.5 block text-[0.88rem] font-semibold text-[#0F172A]"
              >
                Your Name (Optional)
              </label>
              <input
                id="report-name"
                type="text"
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                placeholder="Kept private to officers"
                className="min-h-[44px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3.5 text-[0.94rem] text-[#0F172A] focus:border-[#1D4ED8] focus:outline-none focus:ring-3 focus:ring-[#1D4ED8]/15"
              />
            </div>

            <div>
              <label
                htmlFor="report-phone"
                className="mb-1.5 block text-[0.88rem] font-semibold text-[#0F172A]"
              >
                Phone Number (Optional)
              </label>
              <input
                id="report-phone"
                type="tel"
                value={reporterPhone}
                onChange={(e) => setReporterPhone(e.target.value)}
                placeholder="Kept private to officers"
                className="min-h-[44px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3.5 text-[0.94rem] text-[#0F172A] tabular-nums focus:border-[#1D4ED8] focus:outline-none focus:ring-3 focus:ring-[#1D4ED8]/15"
              />
            </div>
          </div>

          <p className="mt-3 text-[0.8rem] text-[#64748B]">
            Your contact details are never shown on public complaint views or tracking screens.
          </p>

          <button
            type="submit"
            disabled={submitting}
            className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center rounded-[6px] bg-[#1D4ED8] px-5 text-[0.94rem] font-semibold text-white transition-colors hover:bg-[#1E40AF] disabled:opacity-55 sm:w-auto"
          >
            {submitting ? 'Submitting Report...' : 'Submit Complaint'}
          </button>
        </form>

        <aside className="fmr-card p-[22px]">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-[1.08rem] font-bold text-[#0F172A]">
                Pick Geotagged Location
              </h2>
              <p className="mt-0.5 text-[0.84rem] text-[#64748B]">
                Click anywhere on the map to position the pin
              </p>
            </div>
            <button
              type="button"
              onClick={handleUseLocation}
              disabled={locating}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[0.82rem] font-semibold text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-60"
            >
              <LocateFixed size={15} />
              {locating ? 'Locating...' : 'Use GPS'}
            </button>
          </div>

          <LeafletMap
            mode="picker"
            lat={lat}
            lng={lng}
            onSelect={(nextLat, nextLng) => {
              setLat(nextLat);
              setLng(nextLng);
            }}
            heightClass="h-[360px]"
            ariaLabel="Click map to select road damage location"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-[0.84rem]">
            <span className="font-medium text-[#475569]">Selected Coordinates</span>
            <span className="font-semibold text-[#0F2744] tabular-nums">
              {lat !== null && lng !== null
                ? `${lat.toFixed(5)}, ${lng.toFixed(5)}`
                : 'Not selected'}
            </span>
          </div>

          {duplicateWarning && (
            <div className="mt-4 rounded-[10px] border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-[0.86rem] text-[#92400E]">
              <strong>Nearby open report detected:</strong>{' '}
              <button
                type="button"
                onClick={() => onTrackComplaint(duplicateWarning.id)}
                className="font-semibold text-[#1D4ED8] underline"
              >
                {duplicateWarning.id}
              </button>{' '}
              ({duplicateWarning.category} at {duplicateWarning.roadName}) is within 50m of this
              pin. You can track it instead or still submit if distinct.
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
