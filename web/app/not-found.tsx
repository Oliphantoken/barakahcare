import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-4 px-6 text-center">
      <p className="eyebrow">Error 404</p>
      <h1>We can&apos;t find that page.</h1>
      <p className="lead">
        The page may have moved, or the link may be wrong. Let&apos;s get you
        back on track.
      </p>

      <div className="mt-4 flex flex-col gap-3">
        <Link href="/dashboard" className="btn-primary">
          Back to home
        </Link>
        <Link href="/" className="link-quiet">
          Go to the welcome page
        </Link>
      </div>
    </main>
  );
}