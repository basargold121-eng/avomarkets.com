import { CheckCircle2, Download, MoreVertical, Share, Smartphone, X } from 'lucide-react';
import type { PWAInstallState } from '../hooks/usePWAInstall';

interface InstallAppBannerProps {
  pwa: PWAInstallState;
  isDay: boolean;
  dismissed: boolean;
  onDismiss: () => void;
  onInstallClick: () => void;
}

export function InstallAppBanner({
  pwa,
  isDay,
  dismissed,
  onDismiss,
  onInstallClick,
}: InstallAppBannerProps) {
  if (pwa.justInstalled) {
    return (
      <div
        role="status"
        className={`rounded-2xl border px-4 py-3 flex items-center gap-3 ${
          isDay
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
            : 'bg-[#0e2638] border-[#22c997]/40 text-white'
        }`}
      >
        <CheckCircle2 className="w-5 h-5 text-[#22c997] shrink-0" />
        <div className="min-w-0 text-[13.5px] font-semibold">
          AVO Markets has been added to your home screen.
        </div>
      </div>
    );
  }

  if (pwa.isInstalled || dismissed) {
    return null;
  }

  return (
    <section
      aria-label="Install AVO Markets app"
      className={`rounded-[18px] border p-3.5 sm:p-4 transition-colors ${
        isDay
          ? 'bg-white border-slate-200 shadow-[0_6px_20px_rgba(15,23,42,0.06)]'
          : 'bg-gradient-to-r from-[#112250] to-[#0d1a3d] border-[#274285] shadow-[0_10px_28px_rgba(2,7,22,0.35)]'
      }`}
    >
      <div className="flex items-start sm:items-center gap-3">
        <div
          className={`w-12 h-12 rounded-xl overflow-hidden shrink-0 border bg-[#060e26] shadow-md ${
            isDay ? 'border-slate-200' : 'border-white/15'
          }`}
        >
          <img
            src="/icons/icon-192.png"
            alt="AVO Markets"
            className="w-full h-full object-cover"
            width={48}
            height={48}
          />
        </div>

        <div className="min-w-0 flex-1 pt-0.5 sm:pt-0">
          <div
            className={`text-[14.5px] sm:text-[15px] font-extrabold leading-tight ${
              isDay ? 'text-[#0a1224]' : 'text-white'
            }`}
          >
            Install AVO Markets
          </div>
          <p
            className={`mt-0.5 text-[12px] sm:text-[12.5px] leading-snug ${
              isDay ? 'text-slate-600' : 'text-[#9bb0d6]'
            }`}
          >
            Add to your home screen for quick access.
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onInstallClick}
            className="px-4 py-2.5 rounded-xl bg-[#1d6dff] hover:bg-[#1557d6] active:scale-[0.98] text-white text-[13px] font-bold inline-flex items-center gap-1.5 transition-all shadow-[0_6px_16px_rgba(29,109,255,0.32)] whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Install App</span>
          </button>

          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss install banner"
            className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors ${
              isDay
                ? 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                : 'text-[#8ea2c7] hover:bg-white/10 hover:text-white'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss install banner"
          className={`sm:hidden w-8 h-8 -mr-1 -mt-0.5 rounded-lg inline-flex items-center justify-center shrink-0 transition-colors ${
            isDay
              ? 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
              : 'text-[#8ea2c7] hover:bg-white/10 hover:text-white'
          }`}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <button
        type="button"
        onClick={onInstallClick}
        className="sm:hidden mt-3 w-full py-2.5 rounded-xl bg-[#1d6dff] hover:bg-[#1557d6] active:scale-[0.99] text-white text-[13px] font-bold inline-flex items-center justify-center gap-2 transition-all shadow-[0_6px_16px_rgba(29,109,255,0.32)]"
      >
        <Download className="w-4 h-4" />
        <span>Install App</span>
      </button>
    </section>
  );
}

interface InstallGuideModalProps {
  open: boolean;
  isIOS: boolean;
  isDay: boolean;
  onClose: () => void;
}

export function InstallGuideModal({
  open,
  isIOS,
  isDay,
  onClose,
}: InstallGuideModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="install-guide-title"
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-sm rounded-2xl border p-5 sm:p-6 shadow-2xl ${
          isDay
            ? 'bg-white border-slate-200 text-[#0a1224]'
            : 'bg-[#0e1a3a] border-[#24396b] text-white'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-xl overflow-hidden shrink-0 border bg-[#060e26] shadow-md ${
                isDay ? 'border-slate-200' : 'border-white/15'
              }`}
            >
              <img
                src="/icons/icon-192.png"
                alt="AVO Markets"
                className="w-full h-full object-cover"
                width={48}
                height={48}
              />
            </div>
            <div>
              <h2
                id="install-guide-title"
                className={`text-[16px] font-extrabold leading-tight ${
                  isDay ? 'text-[#0a1224]' : 'text-white'
                }`}
              >
                Install AVO Markets
              </h2>
              <p
                className={`text-[12px] mt-0.5 ${
                  isDay ? 'text-slate-500' : 'text-[#8ea2c7]'
                }`}
              >
                Add to your home screen
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close install instructions"
            className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors ${
              isDay
                ? 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                : 'text-[#8ea2c7] hover:bg-white/10 hover:text-white'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <ol
          className={`mt-5 space-y-3 text-[13px] leading-relaxed ${
            isDay ? 'text-slate-700' : 'text-slate-200'
          }`}
        >
          {isIOS ? (
            <>
              <li className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-full bg-[#1d6dff]/15 text-[#4da3ff] text-[12px] font-bold inline-flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>
                  Tap the <strong className="font-semibold">Share</strong> button{' '}
                  <Share className="w-3.5 h-3.5 inline -mt-0.5 mx-0.5 text-[#4da3ff]" />{' '}
                  in your Safari toolbar.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-full bg-[#1d6dff]/15 text-[#4da3ff] text-[12px] font-bold inline-flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span>
                  Scroll down and tap{' '}
                  <strong className="font-semibold">Add to Home Screen</strong>.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-full bg-[#1d6dff]/15 text-[#4da3ff] text-[12px] font-bold inline-flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <span>
                  Tap <strong className="font-semibold">Add</strong> in the top
                  corner to place the AVO Markets app on your home screen.
                </span>
              </li>
            </>
          ) : (
            <>
              <li className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-full bg-[#1d6dff]/15 text-[#4da3ff] text-[12px] font-bold inline-flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>
                  Open your browser menu{' '}
                  <MoreVertical className="w-3.5 h-3.5 inline -mt-0.5 text-[#4da3ff]" />{' '}
                  in the top corner.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-full bg-[#1d6dff]/15 text-[#4da3ff] text-[12px] font-bold inline-flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span>
                  Tap <strong className="font-semibold">Install app</strong> or{' '}
                  <strong className="font-semibold">Add to Home screen</strong>.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-6 h-6 rounded-full bg-[#1d6dff]/15 text-[#4da3ff] text-[12px] font-bold inline-flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <span className="inline-flex items-center gap-1.5 flex-wrap">
                  Confirm to add the{' '}
                  <strong className="font-semibold">AVO Markets</strong> app
                  with logo <Smartphone className="w-3.5 h-3.5 inline text-[#22c997]" />
                </span>
              </li>
            </>
          )}
        </ol>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full py-2.5 rounded-xl bg-[#1d6dff] hover:bg-[#1557d6] text-white text-[13.5px] font-bold transition-colors"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
