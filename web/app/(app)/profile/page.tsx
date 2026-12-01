"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { API_BASE_URL } from "@/app/lib/api";
import { useRouter } from "next/navigation";

type UserProfile = {
    id: string;
    displayName: string;
    city: string | null;
    email: string;
    isAvailableToHelp: boolean | null;
};

export default function ProfilePage() {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [displayName, setDisplayName] = useState("");
    const [city, setCity] = useState("");
    const [isAvailableToHelp, setIsAvailableToHelp] = useState(false);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const router = useRouter();

    useEffect(() => {
        
        async function loadProfile() {
            try {
                const response = await fetch(`${API_BASE_URL}/me`, {
                    credentials: "include",
                });

                if (!response.ok) {
                    setError("Could not load your profile.");
                    router.replace("/auth?mode=login")
                }

                const data = await response.json();

                setProfile(data);
                setDisplayName(data.displayName ?? "");
                setCity(data.city ?? "");
                setIsAvailableToHelp(data.isAvailableToHelp === true);
            } catch {
                setError("Could not load your profile.");
                router.replace("/auth?mode=login");
            } finally {
                setLoading(false);
            }
        }

        loadProfile();
    }, []);

    async function handleSave(event: React.SubmitEvent) {
        event.preventDefault();
        setSaving(true);
        setError(null);
        setSuccess(null);

        try {
            const response = await fetch(`${API_BASE_URL}/me/profile`, {
                method: "PATCH",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    displayName,
                    city,
                    isAvailableToHelp,
                }),
            });

            if (!response.ok) {
                const data = await response.json().catch(() => null);
                setError(data?.message ?? "Could not save your profile.");
                return;
            }

            setSuccess("Profile updated.");
        } catch {
            setError("Could not save your profile.");
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return <p className="lead">Loading profile...</p>;
    }

    if (!profile) {
        return (
            <div className="notice-error max-w-md">
                <p className="notice-title">Unable to load your profile</p>
                <p>{error ?? "You need to log in to view your profile."}</p>
                <Link href="/auth" className="link-quiet mt-3 inline-block">
                    Go to log in
                </Link>
            </div>
        );
    }

    return (
        <div className="max-w-5xl">
            <div className="page-grid">
                <section>
                    <p className="eyebrow">Your account</p>
                    <h1 className="mt-4">Profile settings</h1>
                    <p className="lead mt-3 max-w-xs">
                        Update how you appear to your neighbours and choose
                        whether you want to hear about new errands.
                    </p>
                    <p className="lead mt-4">Signed in as {profile.email}</p>
                </section>

                <section className="card p-6 md:p-8">
                    <form onSubmit={handleSave} className="flex flex-col gap-5">
                        <div className="field">
                            <label htmlFor="displayName" className="label">
                                Display name
                            </label>
                            <input
                                id="displayName"
                                value={displayName}
                                onChange={(event) => setDisplayName(event.target.value)}
                                className="input"
                                required
                            />
                        </div>

                        <div className="field">
                            <label htmlFor="city" className="label">
                                City
                            </label>
                            <input
                                id="city"
                                value={city}
                                onChange={(event) => setCity(event.target.value)}
                                className="input"
                            />
                        </div>

                        <label className="card-flat flex cursor-pointer items-start gap-3">
                            <input
                                type="checkbox"
                                checked={isAvailableToHelp}
                                onChange={(event) => setIsAvailableToHelp(event.target.checked)}
                                className="mt-1 h-4 w-4 accent-brand"
                            />
                            <span>
                                <span className="block text-sm font-semibold">
                                    I am available to help
                                </span>
                                <span className="lead block">
                                    Opt in to receive notifications about errands.
                                </span>
                            </span>
                        </label>

                        {error && (
                            <p role="alert" className="notice-error">
                                {error}
                            </p>
                        )}
                        {success && <p className="notice-success">{success}</p>}

                        <button type="submit" disabled={saving} className="btn-primary">
                            {saving ? "Saving..." : "Save changes"}
                        </button>
                    </form>
                </section>
            </div>
        </div>
    );
}