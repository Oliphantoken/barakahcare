"use client"
import { useEffect, useState } from "react";
import { API_BASE_URL } from "../lib/api";

type HealthResponse = {
    status: string,
    database: string,
    timestamp: string
};


// Calls http://localhost:5202/health
// Stores the response
// Shows the API status
// Shows an error message if the API is unavailable
export default function HealthPage() {
    const [health, setHealth] = useState<HealthResponse | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadHealth() {
            try {
                const response = await fetch(`${API_BASE_URL}/health`);

                if (!response.ok) {
                    throw new Error(`API returned status ${response.status}`);
                }

                const data: HealthResponse = await response.json();
                setHealth(data);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Could not connect to the API."
                );
            } finally {
                setLoading(false);
            }
        }

        loadHealth();
    }, []);

    if (loading) { return <p>Loading health status...</p>; }
    if (error) { return <p style={{ color: "red" }}>Error: {error}</p>; }

    return (
        <main style={{ padding: "2rem" }}>
            <h1>Barakah API Health</h1>
            <p> <strong>Status:</strong> {health?.status} </p>
            <p> <strong>Database:</strong> {health?.database} </p>
            <p> <strong>Checked at:</strong> {health?.timestamp} </p>
        </main>
    );
}
    