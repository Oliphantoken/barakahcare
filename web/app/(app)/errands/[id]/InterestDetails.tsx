"use client";

import { API_BASE_URL } from "@/app/lib/api";
import { useEffect, useState } from "react";

type Interest = {
    id: number;
    ownerId: string;
    ownerName: string;
    message: string | null;
    createdAt: string;
    status: string;
};

type InterestDetailProps = {
    errandId: number;
};

const interestBadge: Record<string, string> = {
    Pending: "badge-pending",
    Accepted: "badge-accepted",
    Declined: "badge-declined",
};

export default function InterestDetails({ errandId }: InterestDetailProps) {
    const [interests, setInterests] = useState<Interest[]>([]);
    const [interestsLoading, setInterestsLoading] = useState(true);
    const [interestsError, setInterestsError] = useState<string | null>(null);
    const [handlingInterestId, setHandlingInterestId] = useState<number | null>(null);
    const [interestActionError, setInterestActionError] = useState<string | null>(null);

    async function loadInterests() {
        setInterestsLoading(true);
        setInterestsError(null);

        try {
            const response = await fetch(
                `${API_BASE_URL}/errands/${errandId}/interests`,
                {
                    credentials: "include",
                }
            );

            if (!response.ok) {
                throw new Error("Could not load interested responders.");
            }

            const data: Interest[] = await response.json();
            setInterests(data);
        } catch (err) {
            setInterestsError(
                err instanceof Error
                    ? err.message
                    : "Could not load interested responders."
            );
        } finally {
            setInterestsLoading(false);
        }
    }

    useEffect(() => {
        loadInterests();
    }, [errandId]);

    async function handleInterestAction(
        interestId: number,
        action: "accept" | "decline"
    ) {
        setInterestActionError(null);
        setHandlingInterestId(interestId);

        try {
            const response = await fetch(
                `${API_BASE_URL}/errands/${errandId}/interests/${interestId}/${action}`,
                {
                    method: "POST",
                    credentials: "include",
                }
            );

            if (!response.ok) {
                const data = await response.json().catch(() => null);

                setInterestActionError(
                    data?.message ??
                    data?.detail ??
                    "Could not update this interest. Please try again."
                );

                return;
            }

            await loadInterests();
        } catch {
            setInterestActionError(
                "Could not connect to the server. Please try again."
            );
        } finally {
            setHandlingInterestId(null);
        }
    }

    return (
        <section className="flex flex-col gap-3">
            <h2>Interested responders</h2>

            {interestsLoading && <p className="lead">Loading interested responders...</p>}

            {interestsError && <p className="notice-error">{interestsError}</p>}

            {interestActionError && (
                <p className="notice-error" role="alert">{interestActionError}</p>
            )}

            {!interestsLoading && !interestsError && interests.length === 0 && (
                <div className="notice">
                    <p className="notice-title">No offers yet</p>
                    <p>Review each offer before accepting. You choose who helps.</p>
                </div>
            )}

            {interests.map((interest) => (
                <div key={interest.id} className="interest-row">
                    <div>
                        <p className="font-medium">
                            {interest.ownerName ?? interest.ownerId}
                        </p>

                        {interest.message && (
                            <p className="lead mt-1">Message: {interest.message}</p>
                        )}

                        <p className="lead mt-1">
                            Interest sent{" "}
                            {new Date(interest.createdAt).toLocaleString()}
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <span className={interestBadge[interest.status] ?? "badge-pending"}>
                            {interest.status}
                        </span>

                        {interest.status === "Pending" && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => handleInterestAction(interest.id, "accept")}
                                    disabled={handlingInterestId === interest.id}
                                    className="btn-primary btn-auto"
                                >
                                    Accept
                                </button>

                                <button
                                    type="button"
                                    onClick={() => handleInterestAction(interest.id, "decline")}
                                    disabled={handlingInterestId === interest.id}
                                    className="btn-secondary btn-auto"
                                >
                                    Decline
                                </button>
                            </>
                        )}
                    </div>
                </div>
            ))}
        </section>
    );
}