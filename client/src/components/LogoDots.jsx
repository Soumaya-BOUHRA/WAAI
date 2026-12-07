/**
 * Small decorative rendition of the WAAI mark: four turquoise dots light up
 * one after another, then the amber dot glows once. Purely decorative.
 *
 * The animation is driven by CSS (see `.logo-dots` in App.css) and only runs
 * when `waai-motion-ready` is present, so reduced-motion users and
 * `?motion=off` simply see the five static dots.
 */
export default function LogoDots({ className = '', size = 'sm' }) {
  return (
    <span
      className={`logo-dots logo-dots-${size} ${className}`.trim()}
      aria-hidden="true"
    >
      <i />
      <i />
      <i />
      <i />
      <i className="amber" />
    </span>
  )
}
