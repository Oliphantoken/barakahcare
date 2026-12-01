"use client"

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import MyInterestDetails from "./MyInterestDetails";
import InterestDetails from "./InterestDetails";
import { API_BASE_URL } from "@/app/lib/api";


//Describes the shape of data, like a DTO
type Errand = {
    id: number;
    title: string;
    category: string;
    description: string;
    location: string;
    dueDateAndTime: string | null;
    rewardType: string;
    amount: number | null;
    tradeOffer: string | null;
    status: string;
    ownerName: string;
    isOwner: boolean;
    createdAt: string;
}

const statusBadge: Record<string, string> = {
    Todo: "badge-todo",
    Matched: "badge-matched",
    Completed: "badge-completed",
    Paused: "badge-pending",
    Cancelled: "badge-declined",
};

export default function ErrandDetails() {
    const [errand, setErrand] = useState<Errand>();
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    const [interestError, setInterestError] = useState<string | null>(null);
    const [interestLoading, setInterestLoading] = useState(false);
    const [interestSuccess, setInterestSuccess] = useState<string | null>(null);
    const [completeLoading, setCompleteLoading] = useState(false);
    const [completeError, setCompleteError] = useState<string | null>(null);

    const router = useRouter();
    const params = useParams();   //Get id from the URL input parameters
    const id = Number(params.id);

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
            } catch { router.replace("/auth?mode=register"); }
        }

        checkUser();

        if (!Number.isInteger(id) || id <= 0) {
            setError("Invalid errand ID");
            setLoading(false);
            return;
        }

        loadErrand(id);
    }, [id]);

    async function loadErrand(idnumber: number) {
        try {
            //fetch credentials if valid TODO: redirect to /auth page
            const response = await fetch(`${API_BASE_URL}/errands/${idnumber}`, { credentials: "include" });
            if (!response.ok) { throw new Error("The errand couldn't be loaded.") }

            const data: Errand = await response.json();
            setErrand(data);
        } catch (err) { setError(err instanceof Error ? err.message : "Couldn't load this errand."); }
        finally { setLoading(false); }
    }

    async function handleExpressInterest() {
        try {
            setInterestError(null);
            setInterestSuccess(null);
            setInterestLoading(true);
            const response = await fetch(`${API_BASE_URL}/errands/${id}/interests`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    message: "",
                })
            });

            if (!response.ok) {
                const data = await response.json();
                setInterestError(
                    data?.message ??
                    data?.detail ??
                    "Could not express interest in the errand. Please try again."
                );
                return;
            }
            setInterestSuccess("Amazing! You have expressed interest in this errand!");
        } catch {
            setInterestError("Could not connect to the server. Please try again.");
        } finally {
            setInterestLoading(false);
        }
    }

    async function handleCompleteErrand() {
        setCompleteLoading(true);
        setCompleteError(null);
        setLoading(true);

        try {
            const response = await fetch(`${API_BASE_URL}/errands/${id}/complete`, {
                method: "POST",
                credentials: "include",
            }
            );

            if (!response.ok) {
                const data = await response.json().catch(() => null);
                setCompleteError(data?.message ?? "Could not complete errand.");
                return;
            }

            await loadErrand(id);
        } catch {
            setCompleteError("Could not mark the errand complete.");
        } finally {
            setCompleteLoading(false);
            setLoading(false);
        }
    }

    function rewardText(e: Errand) {
        if (e.rewardType === "Paid" && e.amount !== null) return `£${e.amount}`;
        if (e.rewardType === "Trading") return e.tradeOffer;
        return "Volunteer help";
    }

    return (
        <div className="max-w-5xl">
            <div className="mb-6 flex flex-wrap gap-5">
                <Link href="/errands" className="back-link">← Explore errands</Link>
                <Link href="/errands/me" className="back-link">My errands</Link>
            </div>

            {loading && <p className="lead">Loading your errand...</p>}
            {error && <p className="notice-error">{error}</p>}

            {!loading && !error && errand != null && (
                <div className="page-grid">
                    <section>
                        <span className={statusBadge[errand.status] ?? "badge-todo"}>
                            {errand.status}
                        </span>
                        <h1 className="mt-4">{errand.title}</h1>
                        <p className="lead mt-3">
                            {errand.category} · Posted by {errand.ownerName}
                        </p>
                    </section>

                    <section className="flex flex-col gap-4">
                        <div className="card flex flex-col gap-5">
                            <dl className="detail-list">
                                <dt>Area</dt>
                                <dd>{errand.location}</dd>
                                <dt>When</dt>
                                <dd>
                                    {errand.dueDateAndTime
                                        ? new Date(errand.dueDateAndTime).toLocaleString()
                                        : "No due date set"}
                                </dd>
                                <dt>Reward</dt>
                                <dd>{rewardText(errand)}</dd>
                                <dt>Posted</dt>
                                <dd>{new Date(errand.createdAt).toLocaleString()}</dd>
                            </dl>

                            <div>
                                <p className="eyebrow">Description</p>
                                <p className="mt-1 text-sm">{errand.description}</p>
                            </div>
                        </div>

                        {errand.isOwner && errand.status === "Matched" && (
                            <div className="flex flex-col gap-3">
                                <div className="notice">
                                    <p className="notice-title">You stay in control</p>
                                    <p>Once the help is done, mark the errand as completed.</p>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleCompleteErrand}
                                    disabled={completeLoading}
                                    className="btn-primary"
                                >
                                    {completeLoading ? "Completing..." : "Mark as completed"}
                                </button>

                                {completeError && (
                                    <p className="notice-error" role="alert">{completeError}</p>
                                )}
                            </div>
                        )}

                        {!errand.isOwner && errand.status === "Todo" && (
                            <div className="flex flex-col gap-3">
                                <button
                                    type="button"
                                    onClick={handleExpressInterest}
                                    disabled={interestLoading || interestSuccess !== null}
                                    className="btn-primary"
                                >
                                    {interestLoading
                                        ? "Sending interest..."
                                        : interestSuccess
                                            ? "Interest sent"
                                            : "I can help"}
                                </button>

                                {interestError && (
                                    <p className="notice-error" role="alert">{interestError}</p>
                                )}

                                {interestSuccess && (
                                    <p className="notice-success">{interestSuccess}</p>
                                )}
                            </div>
                        )}
                    </section>
                </div>
            )}

            {/* Interest sections sit under the right-hand column */}
            {errand != null && (
                <div className="page-grid mt-8">
                    <div className="hidden md:block" />
                    <div>
                        {errand.isOwner ? (
                            <InterestDetails errandId={errand.id} />
                        ) : (
                            <MyInterestDetails
                                key={interestSuccess ?? "no-interest-yet"}
                                errandId={errand.id}
                            />
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}