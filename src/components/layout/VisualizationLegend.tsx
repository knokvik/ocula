import { useMemo } from 'react';
import { useAlgorithmStore } from '../../store/useAlgorithmStore';
import { useAppStore } from '../../store/useAppStore';
import { ALGORITHM_REGISTRY } from '../../core/registry';

interface LegendItem {
  color: string;
  label: string;
  count: number;
}

function toTitleCase(value: string): string {
  return value
    .split(/[-_\s]+/g)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function VisualizationLegend() {
  const selectedAlgorithm = useAppStore((s) => s.selectedAlgorithm);
  const steps = useAlgorithmStore((s) => s.steps);
  const currentStepIndex = useAlgorithmStore((s) => s.currentStepIndex);
  const step = steps[currentStepIndex];

  const meta = ALGORITHM_REGISTRY.find((algo) => algo.type === selectedAlgorithm);
  const elementSummary = useMemo(() => {
    if (!step) return '';
    const counts: Record<string, number> = {};
    for (const element of step.elements) {
      counts[element.type] = (counts[element.type] || 0) + 1;
    }

    return Object.entries(counts)
      .map(([type, count]) => `${count} ${type}`)
      .join(', ');
  }, [step]);

  const legendItems = useMemo<LegendItem[]>(() => {
    if (!step) return [];

    const buckets = new Map<string, LegendItem>();
    for (const point of step.points) {
      const key = point.color.toLowerCase();
      const label =
        point.id.startsWith('centroid')
          ? 'Centroid'
          : point.id.startsWith('query')
            ? 'Query Point'
            : point.id.startsWith('mean')
              ? 'Mean'
              : point.label !== undefined
                ? `Class ${point.label}`
                : point.clusterId !== undefined
                  ? `Cluster ${point.clusterId}`
                  : 'Data Point';

      if (!buckets.has(key)) {
        buckets.set(key, { color: point.color, label, count: 0 });
      }
      const bucket = buckets.get(key);
      if (bucket) {
        bucket.count += 1;
      }
    }

    return [...buckets.values()]
      .sort((a, b) => b.count - a.count)
      .slice(0, 7);
  }, [step]);

  if (!step) return null;

  return (
    <div className="pointer-events-auto absolute right-2 top-2 sm:right-4 sm:top-4 z-20 w-[240px] rounded-lg border border-space-500/80 bg-space-900/78 backdrop-blur-md p-3">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-[11px] font-semibold tracking-wide uppercase text-space-200">Legend</h3>
        <span className="text-[10px] text-space-400">{toTitleCase(meta?.category ?? 'algorithm')}</span>
      </div>

      <div className="grid gap-1.5">
        {elementSummary && (
          <div className="text-[10px] text-space-400 pb-1 border-b border-space-600/70">
            {elementSummary}
          </div>
        )}

        {legendItems.length === 0 && (
          <p className="text-[11px] text-space-400">Run an algorithm to populate legend entries.</p>
        )}

        {legendItems.map((item, idx) => (
          <div key={`${item.color}-${idx}`} className="flex items-center justify-between rounded-md border border-space-600/80 bg-space-800/70 px-2 py-1.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
              <span className="text-[11px] text-space-200 truncate">{item.label}</span>
            </div>
            <span className="text-[10px] text-space-400 font-mono shrink-0">{item.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
