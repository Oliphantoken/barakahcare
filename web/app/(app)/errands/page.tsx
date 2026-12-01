"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import ErrandCard, { ErrandSummary } from "../../components/ErrandCard";
import { API_BASE_URL } from "@/app/lib/api";

const hiddenStatuses = ["Completed", "Cancelled", "Paused"];

export default function MarketPage() {
    const [errands, setErrands] = useState<ErrandSummary[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    
    useEffect(() => {
        async function checkUser() {
            try {
                const response = await fetch(`${API_BASE_URL}/me`, {
                    credentials: "include",
                });

                if (!response.ok) {
                    router.replace("/auth?mode=login");
                }
                else return response;
            } catch { router.replace("/"); }
        }

        checkUser();
        
        async function loadErrands() {
            try {
                const response = await fetch(`${API_BASE_URL}/errands`, {
                    credentials: "include",
                });

                if (!response.ok) {
                    throw new Error("Could not load the errands.");
                }

                const data: ErrandSummary[] = await response.json();
                setErrands(data);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Could not load the errands."
                );
            } finally {
                setLoading(false);
            }
        }

        loadErrands();
    }, []);

    const visibleErrands = errands.filter(
        (errand) => !hiddenStatuses.includes(errand.status)
    );

    return (
        <div className="max-w-3xl">
            <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="eyebrow">Your neighbourhood</p>
                    <h1 className="mt-2">Explore errands</h1>
                    <p className="lead mt-2">
                        Find something you can help with today.
                    </p>
                </div>
                <Link href="/errands/new" className="btn-primary btn-auto">
                    Post errand
                </Link>
            </header>

            {loading && <p className="lead">Loading all errands...</p>}

            {error && <p className="notice-error">{error}</p>}

            {!loading && !error && visibleErrands.length === 0 && (
                <div className="card text-center">
                    <h2>No open errands right now</h2>
                    <p className="lead mt-2">
                        Check back soon, or post one of your own.
                    </p>
                </div>
            )}

            <div className="flex flex-col gap-4">
                {visibleErrands.map((errand) => (
                    <ErrandCard key={errand.id} errand={errand} />
                ))}
            </div>
        </div>
    );
}