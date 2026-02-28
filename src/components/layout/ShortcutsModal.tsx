import { X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

const SHORTCUTS: Array<{ key: string; action: string }> = [
  { key: 'Space', action: 'Play/Pause timeline' },
  { key: 'R', action: 'Run algorithm' },
  { key: 'D', action: 'Regenerate dataset' },
  { key: 'P', action: 'Toggle controls panel' },
  { key: 'V', action: 'Toggle camera view' },
  { key: '← / →', action: 'Previous/next step' },
  { key: 'Home / End', action: 'Jump to first/last step' },
  { key: '?', action: 'Open/close shortcuts' },
  { key: 'Esc', action: 'Close shortcuts' },
];

export function ShortcutsModal() {
  const open = useAppStore((s) => s.shortcutsOpen);
  const setOpen = useAppStore((s) => s.setShortcutsOpen);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <button
        className="absolute inset-0 bg-black/55 backdrop-blur-sm"
        onClick={() => setOpen(false)}
        aria-label="Close keyboard shortcuts modal"
      />
      <div className="relative w-full max-w-xl rounded-xl border border-space-500 bg-space-800/95 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-space-600">
          <div>
            <h2 className="text-sm font-semibold text-white">Keyboard Shortcuts</h2>
            <p className="text-xs text-space-300 mt-0.5">Control playback and workflow without leaving the canvas.</p>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="p-1.5 rounded-md hover:bg-space-600 text-space-300 hover:text-white transition-colors"
            aria-label="Close keyboard shortcuts modal"
          >
            <X size={16} />
          </button>
        </div>
        <div className="p-4 grid gap-2">
          {SHORTCUTS.map((shortcut) => (
            <div key={shortcut.key} className="flex items-center justify-between rounded-lg border border-space-600/90 bg-space-700/60 px-3 py-2">
              <span className="text-xs text-space-200">{shortcut.action}</span>
              <kbd className="text-xs font-mono rounded border border-space-500 bg-space-800 px-2 py-0.5 text-cyan">
                {shortcut.key}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
