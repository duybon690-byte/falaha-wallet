/** Offline stand-in for next/font/local: returns the CSS-variable class names the harness CSS defines. */
export default function localFont(opts: { variable?: string }) {
  const name = (opts.variable ?? "--font").replace(/^--/, "");
  return { className: `nf-${name}`, variable: `nf-${name}`, style: { fontFamily: name } };
}
