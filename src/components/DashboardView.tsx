import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, PlusCircle, Search } from 'lucide-react';
import { formatDate, getStatusHex } from '../lib/format';
import { VALID_CATEGORIES, VALID_STATUSES, getStats } from '../lib/storage';
import type { Complaint, RouteId } from '../types';
import { LeafletMap } from './LeafletMap';
import { SeverityBadge, StatusBadge } from './StatusBadge';

interface DashboardViewProps {
  complaints: Complaint[];
  onNavigate: (route: RouteId) => void;
  onTrackComplaint: (id: string) => void;
}

export function DashboardView({
  complaints,
  onNavigate,
  onTrackComplaint,
}: DashboardViewProps) {
  const stats = getStats(complaints);

  const statusChartData = VALID_STATUSES.map((status) => ({
    name: status,
    count: stats.byStatus[status],
    color: getStatusHex(status),
  }));

  const categoryChartData = VALID_CATEGORIES.map((category) => ({
    name: category === 'Missing Manhole Cover' ? 'Manhole' : category,
    fullName: category,
    count: stats.byCategory[category],
  }));

  const kpiCards = [
    { label: 'Total Reports', value: stats.total, color: '#0F2744' },
    { label: 'Pending Review', value: stats.pendingReview, color: '#1D4ED8' },
    { label: 'Verified', value: stats.verified, color: '#6D28D9' },
    { label: 'Acknowledged', value: stats.acknowledged, color: '#0F766E' },
    { label: 'In Progress', value: stats.inProgress, color: '#B45309' },
    { label: 'Resolved', value: stats.resolved, color: '#15803D' },
  ];

  return (
    <div className="fmr-fade-in">
      {/* Compact Civic Hero Banner */}
      <section className="mb-6 rounded-[14px] bg-[#0F2744] p-6 text-white shadow-[0_2px_10px_rgba(9,26,48,0.16)] sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="max-w-2xl">
            <h1 className="font-heading text-[1.65rem] font-extrabold leading-tight tracking-[-0.02em] text-white sm:text-[1.95rem]">
              City Road Maintenance Dashboard
            </h1>
            <p className="mt-2 text-[0.95rem] text-[#CBD5E1]">
              Monitor citizen-reported road damage across wards, verify field repair progress, and
              help prioritize critical safety hazards.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('report')}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-[6px] bg-[#1D4ED8] px-4 text-[0.92rem] font-semibold text-white transition-colors hover:bg-[#1E40AF]"
            >
              <PlusCircle size={18} />
              Report Damage
            </button>
            <button
              type="button"
              onClick={() => onNavigate('track')}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-[6px] border border-white/25 bg-white/10 px-4 text-[0.92rem] font-semibold text-white transition-colors hover:bg-white/20"
            >
              <Search size={18} />
              Track Complaint
            </button>
          </div>
        </div>
      </section>

      {/* KPI Grid */}
      <section
        aria-label="Complaint Statistics"
        className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6"
      >
        {kpiCards.map((item) => (
          <div key={item.label} className="fmr-card px-4 py-4">
            <div className="text-[0.8rem] font-medium text-[#64748B]">{item.label}</div>
            <div
              className="mt-1 font-heading text-[1.75rem] font-extrabold leading-tight tabular-nums"
              style={{ color: item.color }}
            >
              {item.value}
            </div>
          </div>
        ))}
      </section>

      {/* Charts Row */}
      <section className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="fmr-card p-[22px]">
          <h2 className="font-heading text-[1.08rem] font-bold text-[#0F172A]">
            Reports by Workflow Status
          </h2>
          <p className="mt-0.5 text-[0.84rem] text-[#64748B]">
            Distribution across municipal verification stages
          </p>
          <div className="mt-4 h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={statusChartData}
                margin={{ top: 8, right: 8, left: -18, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#475569' }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F1F5F9' }}
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #E2E8F0',
                    fontSize: 13,
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={42}>
                  {statusChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="fmr-card p-[22px]">
          <h2 className="font-heading text-[1.08rem] font-bold text-[#0F172A]">
            Reports by Damage Category
          </h2>
          <p className="mt-0.5 text-[0.84rem] text-[#64748B]">
            Volume of road hazard types submitted by citizens
          </p>
          <div className="mt-4 h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryChartData}
                margin={{ top: 8, right: 8, left: -18, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#475569' }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F1F5F9' }}
                  formatter={(value) => [value, 'Reports']}
                  labelFormatter={(_, payload) =>
                    payload?.[0]?.payload?.fullName || ''
                  }
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #E2E8F0',
                    fontSize: 13,
                  }}
                />
                <Bar dataKey="count" fill="#1D4ED8" radius={[6, 6, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* City-wide Map + Recent Table */}
      <section className="mb-6 fmr-card p-[22px]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-[1.08rem] font-bold text-[#0F172A]">
              Live Reported Hazard Map
            </h2>
            <p className="mt-0.5 text-[0.84rem] text-[#64748B]">
              Click any pin to inspect status and jump directly to tracking details
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('complaints')}
            className="inline-flex items-center gap-1 text-[0.86rem] font-semibold text-[#1D4ED8] hover:underline"
          >
            View All Complaints
            <ArrowRight size={15} />
          </button>
        </div>
        <LeafletMap
          mode="overview"
          complaints={complaints}
          onTrackComplaint={onTrackComplaint}
          heightClass="h-[360px]"
          ariaLabel="City-wide road damage map"
        />
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.8rem] text-[#475569]">
          {VALID_STATUSES.map((status) => (
            <span key={status} className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: getStatusHex(status) }}
              />
              {status}
            </span>
          ))}
        </div>
      </section>

      <section className="fmr-card overflow-hidden p-[22px]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-[1.08rem] font-bold text-[#0F172A]">
            Recent Complaints
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('complaints')}
            className="text-[0.86rem] font-semibold text-[#1D4ED8] hover:underline"
          >
            Browse Directory →
          </button>
        </div>
        <div className="overflow-x-auto rounded-[10px] border border-[#E2E8F0]">
          <table className="w-full border-collapse bg-white text-left text-[0.9rem]">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[0.78rem] font-semibold uppercase tracking-[0.04em] text-[#475569]">
                <th className="whitespace-nowrap px-4 py-3">ID</th>
                <th className="px-4 py-3">Location</th>
                <th className="whitespace-nowrap px-4 py-3">Category</th>
                <th className="whitespace-nowrap px-4 py-3">Severity</th>
                <th className="whitespace-nowrap px-4 py-3">Status</th>
                <th className="whitespace-nowrap px-4 py-3">Submitted</th>
                <th className="whitespace-nowrap px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {complaints.slice(0, 6).map((c) => (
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
      </section>
    </div>
  );
}
