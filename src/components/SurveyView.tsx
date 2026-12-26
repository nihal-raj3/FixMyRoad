import { useMemo, useState, type FormEvent } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CheckCircle2, Star } from 'lucide-react';
import { formatDate } from '../lib/format';
import { VALID_CATEGORIES, addSurveyResponse, getSurveyResponses } from '../lib/storage';
import type { ComplaintCategory, SurveyResponse } from '../types';

export function SurveyView() {
  const [responses, setResponses] = useState<SurveyResponse[]>(() => getSurveyResponses());
  const [area, setArea] = useState('');
  const [rating, setRating] = useState(3);
  const [topIssue, setTopIssue] = useState<ComplaintCategory>('Pothole');
  const [commuteMode, setCommuteMode] =
    useState<SurveyResponse['commuteMode']>('Two-Wheeler');
  const [frequency, setFrequency] = useState<SurveyResponse['frequency']>('Daily');
  const [comments, setComments] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const avgRating = useMemo(() => {
    if (responses.length === 0) return '0.0';
    const total = responses.reduce((sum, r) => sum + r.rating, 0);
    return (total / responses.length).toFixed(1);
  }, [responses]);

  const issueBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    VALID_CATEGORIES.forEach((cat) => {
      counts[cat] = 0;
    });
    responses.forEach((r) => {
      counts[r.topIssue] = (counts[r.topIssue] || 0) + 1;
    });
    return VALID_CATEGORIES.map((cat) => ({
      name: cat === 'Missing Manhole Cover' ? 'Manhole' : cat,
      fullName: cat,
      count: counts[cat],
    }));
  }, [responses]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!area.trim()) return;
    const updated = addSurveyResponse({
      area: area.trim(),
      rating,
      topIssue,
      commuteMode,
      frequency,
      comments: comments.trim(),
    });
    setResponses(updated);
    setArea('');
    setComments('');
    setRating(3);
    setSubmitted(true);
    window.setTimeout(() => setSubmitted(false), 4500);
  };

  return (
    <div className="fmr-fade-in">
      <div className="mb-6">
        <h1 className="font-heading text-[1.75rem] font-extrabold tracking-[-0.02em] text-[#0F172A]">
          Community Road Quality Survey
        </h1>
        <p className="mt-1 text-[0.95rem] text-[#475569]">
          Share neighborhood feedback to help municipal planners prioritize resurfacing projects.
        </p>
      </div>

      {submitted && (
        <div
          role="status"
          className="mb-5 flex items-center gap-2.5 rounded-[10px] border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-[0.92rem] text-[#166534]"
        >
          <CheckCircle2 size={18} />
          Thank you — your community feedback has been recorded in the live results below.
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <form onSubmit={handleSubmit} className="fmr-card p-[22px]">
          <h2 className="mb-4 font-heading text-[1.08rem] font-bold text-[#0F172A]">
            Submit Feedback
          </h2>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="survey-area"
                className="mb-1.5 block text-[0.88rem] font-semibold text-[#0F172A]"
              >
                Neighborhood / Ward <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="survey-area"
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g., Koramangala, Indiranagar, Jayanagar"
                required
                className="min-h-[44px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3.5 text-[0.94rem] focus:border-[#1D4ED8] focus:outline-none focus:ring-3 focus:ring-[#1D4ED8]/15"
              />
            </div>

            <div>
              <span className="mb-1.5 block text-[0.88rem] font-semibold text-[#0F172A]">
                Overall Road Condition Rating
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    aria-label={`Rate ${value} out of 5`}
                    className={`inline-flex min-h-[42px] items-center gap-1 rounded-[6px] border px-3.5 text-[0.88rem] font-semibold transition-colors ${
                      rating === value
                        ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
                        : 'border-[#CBD5E1] bg-white text-[#475569] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <Star
                      size={15}
                      className={value <= rating ? 'fill-[#D97706] text-[#D97706]' : 'text-[#CBD5E1]'}
                    />
                    <span className="tabular-nums">{value}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="survey-issue"
                  className="mb-1.5 block text-[0.88rem] font-semibold text-[#0F172A]"
                >
                  Most Urgent Concern
                </label>
                <select
                  id="survey-issue"
                  value={topIssue}
                  onChange={(e) => setTopIssue(e.target.value as ComplaintCategory)}
                  className="min-h-[44px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[0.94rem] focus:border-[#1D4ED8] focus:outline-none"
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
                  htmlFor="survey-mode"
                  className="mb-1.5 block text-[0.88rem] font-semibold text-[#0F172A]"
                >
                  Primary Commute Mode
                </label>
                <select
                  id="survey-mode"
                  value={commuteMode}
                  onChange={(e) =>
                    setCommuteMode(e.target.value as SurveyResponse['commuteMode'])
                  }
                  className="min-h-[44px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[0.94rem] focus:border-[#1D4ED8] focus:outline-none"
                >
                  <option value="Two-Wheeler">Two-Wheeler</option>
                  <option value="Car">Car</option>
                  <option value="Public Bus / Metro">Public Bus / Metro</option>
                  <option value="Walking / Cycling">Walking / Cycling</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="survey-freq"
                className="mb-1.5 block text-[0.88rem] font-semibold text-[#0F172A]"
              >
                Travel Frequency on Damaged Roads
              </label>
              <select
                id="survey-freq"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as SurveyResponse['frequency'])}
                className="min-h-[44px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[0.94rem] focus:border-[#1D4ED8] focus:outline-none"
              >
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
                <option value="Occasionally">Occasionally</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="survey-comments"
                className="mb-1.5 block text-[0.88rem] font-semibold text-[#0F172A]"
              >
                Additional Comments
              </label>
              <textarea
                id="survey-comments"
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Highlight stretches needing urgent resurfacing, lighting, or drain clearing..."
                className="min-h-[100px] w-full resize-y rounded-[6px] border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[0.94rem] focus:border-[#1D4ED8] focus:outline-none focus:ring-3 focus:ring-[#1D4ED8]/15"
              />
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[#1D4ED8] px-5 text-[0.92rem] font-semibold text-white transition-colors hover:bg-[#1E40AF]"
            >
              Submit Survey
            </button>
          </div>
        </form>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="fmr-card p-5">
              <div className="text-[0.8rem] font-medium text-[#64748B]">Total Responses</div>
              <div className="mt-1 font-heading text-[1.9rem] font-extrabold text-[#0F2744] tabular-nums">
                {responses.length}
              </div>
            </div>
            <div className="fmr-card p-5">
              <div className="text-[0.8rem] font-medium text-[#64748B]">Avg. Road Rating</div>
              <div className="mt-1 font-heading text-[1.9rem] font-extrabold text-[#1D4ED8] tabular-nums">
                {avgRating} <span className="text-[1rem] font-semibold text-[#64748B]">/ 5</span>
              </div>
            </div>
          </div>

          <section className="fmr-card p-[22px]">
            <h2 className="font-heading text-[1.08rem] font-bold text-[#0F172A]">
              Top Reported Concerns
            </h2>
            <div className="mt-4 h-[210px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={issueBreakdown}
                  margin={{ top: 8, right: 8, left: -20, bottom: 4 }}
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
                    labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName || ''}
                  />
                  <Bar dataKey="count" fill="#0F2744" radius={[5, 5, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="fmr-card p-[22px]">
            <h2 className="mb-3 font-heading text-[1.08rem] font-bold text-[#0F172A]">
              Recent Community Feedback
            </h2>
            <div className="space-y-3">
              {responses.slice(0, 4).map((r) => (
                <div
                  key={r.id}
                  className="rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[0.82rem]">
                    <strong className="text-[#0F172A]">{r.area}</strong>
                    <span className="text-[#64748B] tabular-nums">
                      Rating {r.rating}/5 · {formatDate(r.createdAt)}
                    </span>
                  </div>
                  <div className="mt-1 text-[0.78rem] text-[#475569]">
                    {r.topIssue} · {r.commuteMode} · {r.frequency}
                  </div>
                  {r.comments && (
                    <p className="mt-1.5 text-[0.86rem] text-[#475569]">{r.comments}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
