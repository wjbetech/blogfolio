import styles from "./ProjectDetail.module.css";

// Each illustration fits the same 24-pixel grid. Keep the outline dark and
// the highlights bright so the small details survive a palette change.
const art = {
  "cabin-chat": (
    <>
      <path d="M15 6V3h4v7l4 4v2h-2v6H3v-6H1v-2L11 4h2Z" />
      <path fill="#cf7850" d="M4 14l8-8 8 8v7H4zM16 4h2v5h-2z" />
      <path fill="#ffa85e" d="M4 15h16v1H4zm0 3h16v1H4z" />
      <path d="M5 15h5v5H5zm8 0h5v7h-5zM7 11h10v2H7z" />
      <path fill="#ffe18a" d="M6 16h3v3H6zm8 0h3v5h-3z" />
      <path fill="#75b897" d="M2 14h2v-2h2v-2h2V8h2V6h4v2h2v2h2v2h2v2h2v1h-3v-2h-2v-2h-2V9h-2V7h-2v2H9v2H7v2H5v2H2z" />
    </>
  ),
  picme: (
    <>
      <path d="M2 5h6V3h8v2h6v2h1v7h-2v2h-4v-1h-2v6h-2v1H8v-2H7v-3h3v2h2v-4H7v1H3v-2H1V7h1Z" />
      <path fill="#9aabdb" d="M2 7h2V6h4v7H6v2H4v-2H2zm14-1h4v1h2v6h-2v2h-2v-2h-2zM8 5h2V4h5v2h2v8h-3v6h-1v1H9v-1H8v-2h1v2h4v-6H7V7h1Z" />
      <path fill="#e99aab" d="M3 8h3v5H4v-1H3zm15 0h3v4h-1v1h-2z" />
      <path fill="#dbe3ff" d="M9 6h6v1H9zm4 7h1v4h-1Z" />
      <path d="M8 10h2v2H8zm6 0h2v2h-2z" />
    </>
  ),
  atomology: (
    <>
      <g fill="none" stroke="var(--link)" strokeWidth="1.25">
        {[0, 60, 120].map(angle => <ellipse key={angle} cx="12" cy="12" rx="4" ry="11" transform={`rotate(${angle} 12 12)`} />)}
      </g>
      <path fill="#f29b38" d="M10 9h4v1h1v4h-1v1h-4v-1H9v-4h1z" />
      <path fill="var(--headline)" d="M9 1h3v3H9zm10 13h3v3h-3zM3 16h3v3H3z" />
    </>
  ),
  wordweb: (
    <>
      <path fill="none" stroke="var(--headline)" d="m4 6 8 6 7-8m-7 8 8 6m-8-6-7 7" />
      <path fill="#ed8665" d="M1 3h7v5H5v2L3 8H1z" />
      <path fill="#6fc7ab" d="M16 1h7v5h-3l-2 2V6h-2zM1 17h7v5H1z" />
      <path fill="#8dabe4" d="M16 16h7v5h-2v2l-2-2h-3z" />
      <path d="M8 8h8v8H8z" />
      <path fill="#ffd465" d="M9 9h6v6H9z" />
    </>
  ),
  orbit: (
    <>
      <path d="M8 3h8v2h3v3h2v8h-2v3h-3v2H8v-2H5v-3H3V8h2V5h3Z" />
      <path fill="#968ce2" d="M8 5h8v1h2v2h1v8h-1v2h-2v1H8v-1H6v-2H5V8h1V6h2z" />
      <path fill="#ddd4ff" d="M8 6h6v1H9v1H8v2H6V8h2z" />
      <path fill="#ffd279" d="M0 15h2v2h4v-1h4v-2h4v-2h3v-2h3V8h2V6h-2V5h4v5h-2v2h-3v2h-3v2h-4v2H8v1H1v-1H0z" />
    </>
  ),
  wowcomps: (
    <>
      <path d="M2 3h6V2h8v1h6v10h-2v3h-2v2h-2v2h-2v2h-4v-2H8v-2H6v-2H4v-3H2z" />
      <path fill="#f2b655" d="M3 4h6V3h6v1h6v8h-2v3h-2v2h-2v2h-2v2h-2v-2H9v-2H7v-2H5v-3H3z" />
      <path fill="#5473ba" d="M5 6h5V5h4v1h5v5h-2v3h-2v2h-2v2h-2v-2H9v-2H7v-3H5z" />
      <path fill="#fbe5a4" d="M11 6h2v3h3v2h-3v4h-2v-4H8V9h3z" />
    </>
  ),
  astutr: (
    <>
      <path d="M2 4h20v16H2z" />
      <path fill="#89d7bf" d="M3 5h18v14H3z" />
      <path d="M4 6h16v12H4z" />
      <path fill="none" stroke="#89d7bf" strokeWidth="1.4" d="M5 12h4l2-4 2 8 2-4h4" />
    </>
  )
};

export default function ProjectMark({ slug }: { slug: string }) {
  const drawing = art[slug as keyof typeof art];
  if (!drawing) return null;

  return (
    <span className={styles.mark} aria-hidden="true">
      <svg viewBox="0 0 24 24" shapeRendering="crispEdges" fill="#192637">{drawing}</svg>
    </span>
  );
}
