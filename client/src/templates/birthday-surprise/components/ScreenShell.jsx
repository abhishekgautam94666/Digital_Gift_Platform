export default function ScreenShell({ bg = 'pl', children }) {
  return <section className={`screen ${bg}`}>{children}</section>
}