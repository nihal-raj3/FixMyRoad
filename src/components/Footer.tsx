import type { RouteId } from '../types';

interface FooterProps {
  onNavigate: (route: RouteId) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-auto bg-[#091A30] py-7 text-[0.86rem] text-[#CBD5E1]">
      <div className="mx-auto flex w-full max-w-[1240px] flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
        <div>
          <strong className="font-heading font-bold text-white">FixMyRoad</strong>
          <span> — Geotagged Community Road Damage Reporting Portal</span>
        </div>
        <div className="flex flex-wrap gap-5">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="text-[#E2E8F0] transition-colors hover:text-white hover:underline"
          >
            Dashboard
          </button>
          <button
            type="button"
            onClick={() => onNavigate('report')}
            className="text-[#E2E8F0] transition-colors hover:text-white hover:underline"
          >
            Report Damage
          </button>
          <button
            type="button"
            onClick={() => onNavigate('complaints')}
            className="text-[#E2E8F0] transition-colors hover:text-white hover:underline"
          >
            Public Complaints
          </button>
          <button
            type="button"
            onClick={() => onNavigate('survey')}
            className="text-[#E2E8F0] transition-colors hover:text-white hover:underline"
          >
            Community Survey
          </button>
        </div>
      </div>
    </footer>
  );
}
