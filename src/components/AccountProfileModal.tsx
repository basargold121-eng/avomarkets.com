import { LogOut, X } from 'lucide-react';
import { useAuth } from './AuthContext';

interface AccountProfileModalProps {
  open: boolean;
  onClose: () => void;
}

export function AccountProfileModal({ open, onClose }: AccountProfileModalProps) {
  const { user, logout } = useAuth();

  if (!open || !user) return null;

  const nameParts = user.fullName.trim().split(/\s+/).filter(Boolean);
  const initials =
    nameParts.length >= 2
      ? `${nameParts[0][0] || ''}${nameParts[1][0] || ''}`.toUpperCase()
      : user.fullName.trim().slice(0, 2).toUpperCase();

  const handleLogout = async () => {
    await logout();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#030817]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Trader account profile"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[24px] bg-[#111e42] border border-[#24396b] shadow-2xl p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-11 h-11 rounded-full bg-white text-[#07112c] font-extrabold text-[15px] inline-flex items-center justify-center shrink-0">
              {initials || 'AB'}
            </span>
            <div className="min-w-0">
              <h3 className="text-[18px] font-extrabold text-white truncate">
                {user.fullName}
              </h3>
              <p className="text-[13px] text-[#8ea2c7] truncate">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/15 inline-flex items-center justify-center text-slate-200 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-5 rounded-2xl bg-[#0a1533] border border-[#1b2e5b] p-4 grid grid-cols-2 gap-y-3 gap-x-4 text-[13px]">
          <div>
            <div className="text-[#8ea2c7] text-[11.5px]">Account type</div>
            <div className="font-bold text-white uppercase mt-0.5">
              {user.accountType}
            </div>
          </div>
          <div>
            <div className="text-[#8ea2c7] text-[11.5px]">Mode</div>
            <div className="font-bold text-[#22c997] capitalize mt-0.5">
              {user.mode} account
            </div>
          </div>
          <div>
            <div className="text-[#8ea2c7] text-[11.5px]">Country</div>
            <div className="font-bold text-white mt-0.5">{user.country}</div>
          </div>
          <div>
            <div className="text-[#8ea2c7] text-[11.5px]">Joined</div>
            <div className="font-bold text-white mt-0.5 tabular-nums">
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
          className="mt-5 w-full py-3 rounded-xl border border-rose-400/30 bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Log out</span>
        </button>
      </div>
    </div>
  );
}
