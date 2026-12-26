import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-28 sm:px-8">
      <p className="text-sm font-medium text-brand-blue">
        404
      </p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight">Page not found.</h1>
      <p className="mt-4 max-w-xl text-slate-600">
        The page you are looking for does not exist or has moved.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex rounded-full bg-white px-6 py-3 text-sm font-semibold text-navy-950 transition hover:bg-slate-200"
      >
        Back to home
      </Link>
    </section>
  );
}
