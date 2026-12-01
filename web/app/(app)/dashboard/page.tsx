"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { API_BASE_URL } from "@/app/lib/api";


type CurrentUser = {
    displayName: string;
    city: string;
    id: string;
    email: string;
};

function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
}

const categories = ["Cleaning", "Shopping", "Babysitting"];

export default function DashboardPage() {
    const [user, setUser] = useState<CurrentUser | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        async function loadUser() {
            try {
                const response = await fetch(`${API_BASE_URL}/me`, {
                    credentials: "include",
                });

                if (!response.ok) {
                    router.replace("/auth?mode=login");
                }
                const data: CurrentUser = await response.json();
                setUser(data);
            } catch (err) {
                console.log( "===================> " + err );
                setError(
                    err instanceof Error ? err.message : "Could not load your account."
                );
                router.replace("/auth?mode=login");
            } finally {
                setLoading(false);
            }
        }

        loadUser();
    }, []);

    async function handleLogout() {
        await fetch(`${API_BASE_URL}/logout`, {
            method: "POST",
            credentials: "include",
        });
        setUser(null);
        router.push("/");
    }

    if (loading) {
        return <p className="lead">Loading your account...</p>;
    }

    if (error) {
        return (
            <div className="notice-error max-w-md">
                <p className="notice-title">Access denied</p>
                <p>{error}</p>
                <Link href="/auth" className="link-quiet mt-3 inline-block">
                    Go to log in
                </Link>
            </div>
        );
    }

    return (
        <div className="flex max-w-2xl flex-col gap-8">
            <header>
                {user?.city && <p className="eyebrow">{user.city}</p>}
                <h1 className="mt-2">
                    {getGreeting()}, {user?.displayName}
                </h1>
                <p className="lead mt-2">What would make today a little easier?</p>
            </header>

            <section className="flex flex-col gap-3">
                <Link href="/errands/new" className="tile-primary">
                    <p className="tile-title">I Need Help</p>
                    <p className="tile-sub">A helping hand, on your terms.</p>
                </Link>

                <div className="grid gap-3 sm:grid-cols-2">
                    <Link href="/errands" className="tile-peach">
                        <p className="tile-title">I Want to Earn</p>
                        <p className="tile-sub">Turn skills into income.</p>
                    </Link>

                    <Link href="/errands" className="tile-sage">
                        <p className="tile-title">I Want to Volunteer</p>
                        <p className="tile-sub">Make time meaningful.</p>
                    </Link>
                </div>
            </section>

            <section className="flex flex-col gap-3">
                <h2>Support for your everyday</h2>
                <div className="grid grid-cols-3 gap-3">
                    {categories.map((category) => (
                        <Link key={category} href="/errands/new" className="chip">
                            {category}
                        </Link>
                    ))}
                </div>

                <Link href="/errands/me" className="card-flat block">
                    <p className="font-semibold">My errands</p>
                    <p className="lead">
                        See the requests you posted and who has offered to help.
                    </p>
                </Link>
            </section>

            <div>
                <button
                    type="button"
                    onClick={handleLogout}
                    className="btn-secondary btn-auto"
                >
                    Log out
                </button>
            </div>
        </div>
    );
}