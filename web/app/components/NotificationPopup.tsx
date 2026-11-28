"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { API_BASE_URL } from "../lib/api";

type Notification = {
    id: number;
    title: string;
    message: string;
    errandId: number;
    createdAt: string;
    isRead: boolean;
};

export default function NotificationPopup() {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [dismissingId, setDismissingId] = useState<number | null>(null);

    const loadNotifications = useCallback(async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/notifications`, {
                credentials: "include",
            });

            if (!response.ok) {
                return;
            }

            const data: Notification[] = await response.json();
            setNotifications(data);
        } catch {
            // Quietly ignore polling errors.
        }
    }, []);

    useEffect(() => {
        loadNotifications();

        //Call loadNotification every set interval
        const intervalId = setInterval(() => {
            loadNotifications();
        }, 10000);

        return () => clearInterval(intervalId);
    }, [loadNotifications]);

    const newestUnreadNotification = notifications.find(
        (notification) => !notification.isRead
    );

    async function markAsRead(notificationId: number) {
        setDismissingId(notificationId);

        try {
            await fetch(
                `${API_BASE_URL}/notifications/${notificationId}/read`,
                {
                    method: "POST",
                    credentials: "include",
                }
            );

            setNotifications((currentNotifications) =>
                currentNotifications.map((notification) =>
                    notification.id === notificationId
                        ? { ...notification, isRead: true }
                        : notification
                )
            );
        } catch {
            // Keep the popup visible if marking it read fails.
        } finally {
            setDismissingId(null);
        }
    }

    if (!newestUnreadNotification) {
        return null;
    }

    return (
        <div className="toast-wrap" role="status" aria-live="polite">
            <div className="toast">
                <p className="eyebrow">New notification</p>

                <h3 className="mt-1">{newestUnreadNotification.title}</h3>

                <p className="lead mt-1 text-ink">
                    {newestUnreadNotification.message}
                </p>

                <div className="mt-4 flex gap-3">
                    <Link
                        href={`/errands/${newestUnreadNotification.errandId}`}
                        onClick={() => markAsRead(newestUnreadNotification.id)}
                        className="btn-primary btn-auto"
                    >
                        View errand
                    </Link>

                    <button
                        type="button"
                        onClick={() => markAsRead(newestUnreadNotification.id)}
                        disabled={dismissingId === newestUnreadNotification.id}
                        className="btn-secondary btn-auto bg-surface"
                    >
                        Dismiss
                    </button>
                </div>
            </div>
        </div>
    );
}