/** The app icon that sits next to the name. */
export function Logo({ size = 36 }: { size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element -- a tiny fixed icon
  return <img src="/icons/icon-192.png" alt="" width={size} height={size} />;
}
