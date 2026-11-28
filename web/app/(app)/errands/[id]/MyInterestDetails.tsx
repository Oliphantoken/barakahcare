"use client";

import { API_BASE_URL } from "@/app/lib/api";
import { useEffect, useState } from "react";

type MyInterest = {
    id: number;
    message: string | null;
    createdAt: string;
    status: string;
}

type InterestDetailProps = {
    errandId: number;
};

const interestBadge: Record<string, string> = {
    Pending: "badge-pending",
    Accepted: "badge-accepted",
    Declined: "badge-declined",
};

export default function MyInterestDetails({ errandId }: InterestDetailProps) {
    const [interest, setInterest] = useState<MyInterest | null>(null);
    const [interestLoading, setInterestLoading] = useState(true);
    const [interestError, setInterestError] = useState<string | null>(null);

    async function loadMyInterest() {
        setInterestLoading(true);
        setInterestError(null);

        try {
            const response = await fetch(
                `${API_BASE_URL}/errands/${errandId}/interests/me`,
                {
                    credentials: "include",
                }
            );

            // 404 simply means this user has not expressed interest yet
            if (response.status === 404) {
                setInterest(null);
                return;
            }

            if (!response.ok) {
                throw new Error("Could not load your interest.");
            }

            const data: MyInterest = await response.json();
            setInterest(data);
        } catch (err) {
            setInterestError(
                err instanceof Error
                    ? err.message
                    : "Could not load this interest."
            );
        } finally {
            setInterestLoading(false);
        }
    }

    useEffect(() => {
        loadMyInterest();
    }, [errandId]);

    if (interestLoading) {
        return <p className="lead">Loading interest...</p>;
    }

    if (interestError) {
        return <p className="notice-error">{interestError}</p>;
    }

    if (!interest) {
        return null;
    }

    return (
        <section className="flex flex-col gap-3">
            <h2>My interest</h2>

            <div className="interest-row">
                <div>
                    <p className="text-sm font-medium">
                        Interest sent{" "}
                        {new Date(interest.createdAt).toLocaleString()}
                    </p>

                    {interest.message && (
                        <p className="lead mt-1">Message: {interest.message}</p>
                    )}
                </div>

                <span className={interestBadge[interest.status] ?? "badge-pending"}>
                    {interest.status}
                </span>
            </div>
        </section>
    );
}