import { BriefcaseMedical } from 'lucide-react';

interface HeaderProps {
  claimId?: string;
}
export function Header({ claimId }: HeaderProps) {
  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 z-50 sticky top-0">
      <div className="flex items-center gap-3">
        <BriefcaseMedical className="w-8 h-8 text-indigo-600" />
        <span className="text-xl font-bold text-slate-900 tracking-tight">
          Claim Review <span className="text-indigo-600">Pro</span>
        </span>
      </div>

      <div className="flex items-center gap-6">
        {claimId && (
          <div className="flex items-center bg-slate-100 rounded-full px-4 py-1.5">
            <span className="flex h-2 w-2 rounded-full bg-amber-500 mr-2"></span>
            <span className="text-sm font-medium text-slate-600">Claim ID: {claimId}</span>
          </div>
        )}
      </div>
    </header>
  );
}