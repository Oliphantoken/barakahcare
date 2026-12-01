"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ErrandCard, { ErrandSummary } from "../../../components/ErrandCard";
import { API_BASE_URL } from "@/app/lib/api";
import { useRouter } from "next/navigation";

export default function ErrandsPage() {
  const [errands, setErrands] = useState<ErrandSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function loadErrands() {
      try {
        const response = await fetch(`${API_BASE_URL}/errands?isMine=true`, {
          credentials: "include",
        });

        if (!response.ok) {
          if(response.status == 401)
            router.replace("/auth?mode=login")
          throw new Error("Could not load your errands.");
        }

        const data: ErrandSummary[] = await response.json();
        setErrands(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Could not load your errands."
        );
      } finally {
        setLoading(false);
      }
    }

    loadErrands();
  }, []);

  return (
    <div className="max-w-3xl">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">My activity</p>
          <h1 className="mt-2">My errands</h1>
        </div>
        <Link href="/errands/new" className="btn-primary btn-auto">
          Post errand
        </Link>
      </header>

      {loading && <p className="lead">Loading your errands...</p>}

      {error && <p className="notice-error">{error}</p>}

      {!loading && !error && errands.length === 0 && (
        <div className="card text-center">
          <h2>No errands yet</h2>
          <p className="lead mt-2">
            You have not posted any errands yet. Ask for a helping hand, on
            your terms.
          </p>
          <Link href="/errands/new" className="btn-primary btn-auto mt-4">
            Post your first errand
          </Link>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {errands.map((errand) => (
          <ErrandCard key={errand.id} errand={errand} />
        ))}
      </div>
    </div>
  );
}