import { useMemo, useState } from 'react';
import { formatDate } from '../lib/format';
import { VALID_CATEGORIES, VALID_SEVERITIES, VALID_STATUSES } from '../lib/storage';
import type { Complaint } from '../types';
import { LeafletMap } from './LeafletMap';
import { SafeImage } from './SafeImage';
import { SeverityBadge, StatusBadge } from './StatusBadge';

interface ComplaintsViewProps {
  complaints: Complaint[];
  onTrackComplaint: (id: string) => void;
}

type ViewMode = 'grid' | 'table' | 'map';
const PAGE_SIZE = 6;

export function ComplaintsView({ complaints, onTrackComplaint }: ComplaintsViewProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return complaints.filter((c) => {
      if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (severityFilter !== 'All' && c.severity !== severityFilter) return false;
      if (q) {
        const hay = `${c.id} ${c.roadName} ${c.description} ${c.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [complaints, search, categoryFilter, statusFilter, severityFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const resetFilters = () => {
    setSearch('');
    setCategoryFilter('All');
    setStatusFilter('All');
    setSeverityFilter('All');
    setPage(1);
  };

  return (
    <div className="fmr-fade-in">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-[1.75rem] font-extrabold tracking-[-0.02em] text-[#0F172A]">
            Public Complaints Directory
          </h1>
          <p className="mt-1 text-[0.95rem] text-[#475569]">
            Browse, filter, and map submitted road damage reports across the city.
          </p>
        </div>
        <div
          role="group"
          aria-label="Complaints view mode"
          className="inline-flex rounded-[6px] border border-[#E2E8F0] bg-[#F8FAFC] p-[3px]"
        >
          {(['grid', 'table', 'map'] as ViewMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setViewMode(mode)}
              className={`min-h-[38px] rounded-[4px] px-3.5 text-[0.86rem] font-semibold capitalize transition-colors ${
                viewMode === mode
                  ? 'bg-white text-[#1D4ED8] shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Filter Toolbar */}
      <section className="fmr-card mb-5 p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]">
          <div>
            <label
              htmlFor="filter-search"
              className="mb-1 block text-[0.8rem] font-semibold text-[#475569]"
            >
              Search
            </label>
            <input
              id="filter-search"
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search ID, road name, or keywords..."
              className="min-h-[42px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[0.9rem] focus:border-[#1D4ED8] focus:outline-none focus:ring-3 focus:ring-[#1D4ED8]/15"
            />
          </div>

          <div>
            <label
              htmlFor="filter-category"
              className="mb-1 block text-[0.8rem] font-semibold text-[#475569]"
            >
              Category
            </label>
            <select
              id="filter-category"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="min-h-[42px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-2.5 text-[0.9rem] focus:border-[#1D4ED8] focus:outline-none"
            >
              <option value="All">All Categories</option>
              {VALID_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-status"
              className="mb-1 block text-[0.8rem] font-semibold text-[#475569]"
            >
              Status
            </label>
            <select
              id="filter-status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="min-h-[42px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-2.5 text-[0.9rem] focus:border-[#1D4ED8] focus:outline-none"
            >
              <option value="All">All Statuses</option>
              {VALID_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-severity"
              className="mb-1 block text-[0.8rem] font-semibold text-[#475569]"
            >
              Severity
            </label>
            <select
              id="filter-severity"
              value={severityFilter}
              onChange={(e) => {
                setSeverityFilter(e.target.value);
                setPage(1);
              }}
              className="min-h-[42px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-2.5 text-[0.9rem] focus:border-[#1D4ED8] focus:outline-none"
            >
              <option value="All">All Severities</option>
              {VALID_SEVERITIES.map((sev) => (
                <option key={sev} value={sev}>
                  {sev}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[42px] w-full whitespace-nowrap rounded-[6px] border border-[#CBD5E1] bg-white px-4 text-[0.86rem] font-semibold text-[#0F172A] hover:bg-[#F8FAFC] lg:w-auto"
            >
              Reset
            </button>
          </div>
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="fmr-card px-6 py-12 text-center">
          <h2 className="font-heading text-[1.08rem] font-bold text-[#0F172A]">
            No matching complaints
          </h2>
          <p className="mt-1 text-[0.9rem] text-[#64748B]">
            Try clearing your filters or searching a different road name.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex min-h-[40px] items-center rounded-[6px] bg-[#1D4ED8] px-4 text-[0.86rem] font-semibold text-white hover:bg-[#1E40AF]"
          >
            Clear All Filters
          </button>
        </div>
      ) : viewMode === 'map' ? (
        <div className="fmr-card p-[22px]">
          <LeafletMap
            mode="overview"
            complaints={filtered}
            onTrackComplaint={onTrackComplaint}
            heightClass="h-[500px]"
            ariaLabel="Filtered complaints map"
          />
          <p className="mt-3 text-[0.84rem] text-[#64748B] tabular-nums">
            Showing {filtered.length} complaint pin(s) matching current filters.
          </p>
        </div>
      ) : viewMode === 'table' ? (
        <div className="fmr-card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse bg-white text-left text-[0.9rem]">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[0.78rem] font-semibold uppercase tracking-[0.04em] text-[#475569]">
                  <th className="whitespace-nowrap px-4 py-3">ID</th>
                  <th className="px-4 py-3">Road / Landmark</th>
                  <th className="whitespace-nowrap px-4 py-3">Category</th>
                  <th className="whitespace-nowrap px-4 py-3">Severity</th>
                  <th className="whitespace-nowrap px-4 py-3">Status</th>
                  <th className="whitespace-nowrap px-4 py-3">Date</th>
                  <th className="whitespace-nowrap px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((c) => (
                  <tr
                    key={c.id}
                    className="border-b border-[#E2E8F0] last:border-b-0 hover:bg-[#F8FAFC]"
                  >
                    <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-[#0F2744] tabular-nums">
                      {c.id}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-[#0F172A]">{c.roadName}</td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-[#475569]">{c.category}</td>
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
                      <button
                        type="button"
                        onClick={() => onTrackComplaint(c.id)}
                        className="font-semibold text-[#1D4ED8] hover:underline"
                      >
                        Track →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-[18px] md:grid-cols-2">
          {paginated.map((c) => (
            <article key={c.id} className="fmr-card flex flex-col gap-3 p-[18px]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-heading text-[1.05rem] font-extrabold text-[#0F2744] tabular-nums">
                    {c.id}
                  </span>
                  <div className="mt-0.5 text-[0.8rem] text-[#64748B]">
                    {c.category} · <span className="tabular-nums">{formatDate(c.createdAt)}</span>
                  </div>
                </div>
                <div className="flex flex-wrap justify-end gap-1.5">
                  <SeverityBadge severity={c.severity} />
                  <StatusBadge status={c.status} />
                </div>
              </div>

              {c.photos[0] && (
                <SafeImage
                  photoRef={c.photos[0]}
                  alt={`${c.category} at ${c.roadName}`}
                  className="h-[175px] w-full rounded-[10px] border border-[#E2E8F0] object-cover"
                />
              )}

              <div>
                <h2 className="font-heading text-[1.04rem] font-bold text-[#0F172A]">
                  {c.roadName}
                </h2>
                <p className="mt-1 line-clamp-2 text-[0.88rem] text-[#475569]">
                  {c.description}
                </p>
              </div>

              <div className="mt-auto flex items-center justify-between border-t border-[#E2E8F0] pt-3">
                <span className="text-[0.78rem] text-[#64748B] tabular-nums">
                  {c.lat.toFixed(4)}, {c.lng.toFixed(4)}
                </span>
                <button
                  type="button"
                  onClick={() => onTrackComplaint(c.id)}
                  className="text-[0.86rem] font-semibold text-[#1D4ED8] hover:underline"
                >
                  Track Report →
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {viewMode !== 'map' && filtered.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-[0.88rem] text-[#475569]">
          <span className="tabular-nums">
            Showing {(safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} complaints
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="min-h-[38px] rounded-[6px] border border-[#CBD5E1] bg-white px-3.5 text-[0.84rem] font-semibold text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-45"
            >
              Previous
            </button>
            <span className="px-2 font-semibold text-[#0F172A] tabular-nums">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="min-h-[38px] rounded-[6px] border border-[#CBD5E1] bg-white px-3.5 text-[0.84rem] font-semibold text-[#0F172A] hover:bg-[#F8FAFC] disabled:opacity-45"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
