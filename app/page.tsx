import Link from "next/link";

const linkButton =
  "inline-flex h-9 items-center justify-center rounded-lg border border-transparent px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
          Chain Map
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Supply chain mapping with risk scoring and AI summaries.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/login"
            className={`${linkButton} bg-primary text-primary-foreground hover:bg-primary/90`}
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className={`${linkButton} border border-border bg-background hover:bg-muted`}
          >
            Sign up
          </Link>
          <Link
            href="/dashboard"
            className={`${linkButton} hover:bg-muted`}
          >
            Go to app
          </Link>
        </div>
      </div>
    </div>
  );
}
