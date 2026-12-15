import Link from "next/link";

export function Wordmark({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="brand" aria-label="Aquiles, inicio">
      <span className="brand-mark" aria-hidden="true">
        <img src="/aquiles-logo.png" alt="" width={38} height={35} />
      </span>
      <span className="brand-word">AQUILES</span>
      <span className="brand-sub">salto</span>
    </Link>
  );
}
