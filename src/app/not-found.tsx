import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[640px] px-4 py-28 text-center">
      <p className="headline-xl text-[5rem] leading-none text-red">404</p>
      <h1 className="headline mt-4 text-[1.8rem]">यह खबर नहीं मिली</h1>
      <p className="mt-3 text-muted">हो सकता है लिंक बदल गया हो या खबर हटा दी गई हो।</p>
      <Link
        href="/"
        className="mt-8 inline-flex h-11 items-center rounded-full bg-red px-6 font-medium text-white transition-colors hover:bg-red-deep"
      >
        होमपेज पर जाएं
      </Link>
    </div>
  );
}
