import { TopBar } from './TopBar';
import { LeftPanel } from './LeftPanel';
import { RightPanel } from './RightPanel';
import { useAppStore } from '../../store/useAppStore';
import { ShortcutsModal } from './ShortcutsModal';

export function AppLayout() {
  const collapsed = useAppStore((s) => s.leftPanelCollapsed);
  const toggleLeftPanel = useAppStore((s) => s.toggleLeftPanel);

  return (
    <div className="relative flex flex-col h-screen w-screen bg-space-900 text-white overflow-hidden">
      <TopBar />
      <div className="relative flex flex-1 min-h-0">
        {!collapsed && (
          <button
            onClick={toggleLeftPanel}
            className="sm:hidden absolute inset-0 bg-black/45 z-20"
            aria-label="Close controls panel"
          />
        )}

        <div
          className={`absolute sm:relative top-0 left-0 h-full z-30 sm:z-auto transition-all duration-300 ease-out ${
            collapsed
              ? '-translate-x-full sm:translate-x-0 sm:w-0 overflow-hidden'
              : 'translate-x-0 w-[90vw] max-w-[360px] sm:w-[360px] flex-shrink-0'
          }`}
        >
          <LeftPanel />
        </div>
        <div className="flex-1 min-w-0 relative z-10">
          <RightPanel />
        </div>
      </div>
      <ShortcutsModal />
    </div>
  );
}
