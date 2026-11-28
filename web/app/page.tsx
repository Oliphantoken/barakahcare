import Link from "next/link";
import LandingSlides from "./components/LandingSlides";

export default function LandingPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-8 px-6 py-10">
      <p className="text-lg font-semibold">BarakahCare</p>

      <LandingSlides />

      <div className="flex flex-col gap-3">
        <Link href="/auth?mode=register" className="btn-primary">
          Register
        </Link>
        <Link href="/auth" className="btn-secondary">
          Log in
        </Link>
      </div>
    </main>
  );
}