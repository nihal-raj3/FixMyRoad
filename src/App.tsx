import { useCallback, useEffect, useState } from 'react';
import { AdminView } from './components/AdminView';
import { ComplaintsView } from './components/ComplaintsView';
import { DashboardView } from './components/DashboardView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ReportDamageView } from './components/ReportDamageView';
import { SurveyView } from './components/SurveyView';
import { TrackComplaintView } from './components/TrackComplaintView';
import { getComplaints, getStorageWarning } from './lib/storage';
import type { Complaint, RouteId } from './types';

function readRouteFromUrl(): { route: RouteId; complaintId: string | null } {
  const params = new URLSearchParams(window.location.search);
  const page = params.get('page');
  const id = params.get('id');
  const validRoutes: RouteId[] = [
    'dashboard',
    'report',
    'complaints',
    'track',
    'survey',
    'admin',
  ];
  const route =
    page && validRoutes.includes(page as RouteId) ? (page as RouteId) : 'track';
  return { route, complaintId: id };
}

const ROUTE_TITLES: Record<RouteId, string> = {
  dashboard: 'FixMyRoad — Dashboard',
  report: 'FixMyRoad — Report Damage',
  complaints: 'FixMyRoad — Public Complaints',
  track: 'FixMyRoad — Track Complaint',
  survey: 'FixMyRoad — Community Survey',
  admin: 'FixMyRoad — Admin Console',
};

export default function App() {
  const [initial] = useState(() => readRouteFromUrl());
  const [activeRoute, setActiveRoute] = useState<RouteId>(initial.route);
  const [trackedId, setTrackedId] = useState<string | null>(initial.complaintId);
  const [complaints, setComplaints] = useState<Complaint[]>(() => getComplaints());
  const [warning, setWarning] = useState<string>(() => getStorageWarning());

  const refreshComplaints = useCallback(() => {
    setComplaints(getComplaints());
    setWarning(getStorageWarning());
  }, []);

  const syncUrl = useCallback((route: RouteId, id?: string | null) => {
    const url = new URL(window.location.href);
    url.searchParams.set('page', route);
    if (route === 'track' && id) {
      url.searchParams.set('id', id);
    } else {
      url.searchParams.delete('id');
    }
    window.history.replaceState({}, '', url.toString());
  }, []);

  const handleNavigate = useCallback(
    (route: RouteId) => {
      setActiveRoute(route);
      syncUrl(route, route === 'track' ? trackedId : null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [syncUrl, trackedId]
  );

  const handleTrackComplaint = useCallback(
    (id: string) => {
      setTrackedId(id);
      setActiveRoute('track');
      syncUrl('track', id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [syncUrl]
  );

  const handleTrackIdChange = useCallback(
    (id: string) => {
      setTrackedId(id);
      syncUrl('track', id);
    },
    [syncUrl]
  );

  useEffect(() => {
    document.title = ROUTE_TITLES[activeRoute];
  }, [activeRoute]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F6F9] text-[#0F172A]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header activeRoute={activeRoute} onNavigate={handleNavigate} />

      <main id="main-content" className="flex-1 pb-12 pt-7">
        <div className="mx-auto w-full max-w-[1240px] px-4 sm:px-6">
          {warning && (
            <div
              role="alert"
              className="mb-5 rounded-[10px] border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-[0.9rem] text-[#92400E]"
            >
              {warning}
            </div>
          )}

          {activeRoute === 'track' && (
            <TrackComplaintView
              complaints={complaints}
              initialComplaintId={trackedId}
              onComplaintIdChange={handleTrackIdChange}
            />
          )}

          {activeRoute === 'dashboard' && (
            <DashboardView
              complaints={complaints}
              onNavigate={handleNavigate}
              onTrackComplaint={handleTrackComplaint}
            />
          )}

          {activeRoute === 'report' && (
            <ReportDamageView
              onSubmitted={() => refreshComplaints()}
              onTrackComplaint={handleTrackComplaint}
            />
          )}

          {activeRoute === 'complaints' && (
            <ComplaintsView
              complaints={complaints}
              onTrackComplaint={handleTrackComplaint}
            />
          )}

          {activeRoute === 'survey' && <SurveyView />}

          {activeRoute === 'admin' && (
            <AdminView
              complaints={complaints}
              onDataChanged={refreshComplaints}
              onTrackComplaint={handleTrackComplaint}
            />
          )}
        </div>
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
