import "@/styles/routing.css";

// Illustrative demand profiles for reasoning, code generation, debugging and tool use.
// The path and the destination share a group so their highlight always agrees.
const routes = [
  { y: 27, path: "M91 78 C115 78 105 27 143 27", levels: [5, 8, 4, 6] },
  { y: 78, path: "M91 78 H143", levels: [9, 16, 11, 6] },
  { y: 129, path: "M91 78 C115 78 105 129 143 129", levels: [14, 20, 13, 17] },
];

export function RoutingDiagram() {
  return (
    <button
      type="button"
      className="hydra absolute top-1 right-3 w-16 rounded-lg min-[370px]:w-20 sm:static sm:w-1/4"
      disabled
      aria-label="HyDRA routing demo. Show another request"
      title="Route another request"
    >
      <svg viewBox="0 0 190 156" aria-hidden="true" fill="none" className="w-full">
        <defs>
          <pattern id="hydra-dots" width="9" height="9" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r=".9" fill="var(--color-ink-muted)" opacity=".3" />
          </pattern>
        </defs>
        <rect width="190" height="156" fill="url(#hydra-dots)" />
        <path d="M12 78H39" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="12" cy="78" r="8" fill="var(--color-surface)" stroke="currentColor" />
        <circle cx="12" cy="78" r="3.5" fill="currentColor" />
        <g transform="translate(65 78)" stroke="currentColor" strokeWidth="1.7">
          <rect x="-20" y="-20" width="40" height="40" rx="7" transform="rotate(45)" fill="var(--color-surface)" />
          <rect
            x="-20"
            y="-20"
            width="40"
            height="40"
            rx="7"
            transform="rotate(45)"
            fill="currentColor"
            opacity=".09"
          />
        </g>
        {routes.map(({ y, path, levels }, index) => (
          <g className="route" data-selected={index === 1 ? "" : undefined} key={y}>
            <path d={path} stroke="var(--color-ink-muted)" strokeDasharray="2 4" strokeWidth="1.4" opacity=".75" />
            <g className="signal" stroke="var(--color-live)" strokeLinecap="round">
              <path className="trace" d={path} pathLength="100" strokeWidth="2" />
              <path className="packet" d={path} pathLength="100" strokeWidth="5" />
              <path className="incoming" d="M12 78H38" pathLength="100" strokeWidth="5" />
            </g>
            <g transform={`translate(160 ${y})`}>
              <g className="model" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
                {Array.from({ length: index + 2 }, (_, layer) => (
                  <path
                    key={layer}
                    d="M-18 0 0-9 18 0 0 9Z"
                    transform={`translate(0 ${(index + 1 - layer * 2) * 3})`}
                    fill="var(--color-surface)"
                  />
                ))}
                <path d="M-6 0 0-3 6 0 0 3Z" transform={`translate(0 ${-3 * (index + 1)})`} fill="currentColor" />
              </g>
            </g>
            <g className="levels" fill="var(--color-live)">
              {levels.map((height, i) => (
                <rect key={i} x={54 + i * 6} y={87 - height} width="4" height={height} rx="1.8" />
              ))}
            </g>
          </g>
        ))}
      </svg>
    </button>
  );
}
