import { LogOut, X } from 'lucide-react';
import { useAuth } from './AuthContext';

interface AccountProfileModalProps {
  open: boolean;
  onClose: () => void;
}

export function AccountProfileModal({ open, onClose }: AccountProfileModalProps) {
  const { user, logout } = useAuth();

  if (!open || !user) return null;

  const initials = user.fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const handleLogout = async () => {
    await logout();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#061029]/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Trader account profile"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[24px] bg-white border border-slate-200 shadow-2xl p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-11 h-11 rounded-full bg-[#1a65ff] text-white font-bold text-[15px] inline-flex items-center justify-center shrink-0">
              {initials || 'A'}
            </span>
            <div className="min-w-0">
              <h3 className="text-[18px] font-extrabold text-[#091124] truncate">
                {user.fullName}
              </h3>
              <p className="text-[13px] text-slate-500 truncate">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 inline-flex items-center justify-center text-slate-600 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-5 rounded-2xl bg-[#f4f7fc] border border-[#e2e9f5] p-4 grid grid-cols-2 gap-y-3 gap-x-4 text-[13px]">
          <div>
            <div className="text-slate-500 text-[11.5px]">Account type</div>
            <div className="font-bold text-[#091124] uppercase mt-0.5">
              {user.accountType}
            </div>
          </div>
          <div>
            <div className="text-slate-500 text-[11.5px]">Mode</div>
            <div className="font-bold text-[#1a65ff] capitalize mt-0.5">
              {user.mode} account
            </div>
          </div>
          <div>
            <div className="text-slate-500 text-[11.5px]">Country</div>
            <div className="font-bold text-[#091124] mt-0.5">{user.country}</div>
          </div>
          <div>
            <div className="text-slate-500 text-[11.5px]">Joined</div>
            <div className="font-bold text-[#091124] mt-0.5 tabular-nums">
              {new Date(user.createdAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-5 w-full py-3 rounded-xl border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-700 text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Log out</span>
        </button>
      </div>
    </div>
  );
}
