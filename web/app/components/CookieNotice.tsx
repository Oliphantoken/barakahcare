"use client";

import { useEffect, useState } from "react";

const NOTICE_KEY = "barakah-cookie-notice-accepted";

export default function CookieNotice() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(NOTICE_KEY) !== "true") {
      setIsVisible(true);
    }
  }, []);

  function dismiss() {
    localStorage.setItem(NOTICE_KEY, "true");
    setIsVisible(false);
  }

  if (!isVisible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie notice"
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-2xl rounded-xl border border-neutral-200 bg-white p-4 shadow-lg"
    >
      <p className="text-ml text-neutral-700">
        Barakah Care uses essential cookies to keep you signed in and keep the
        app secure. We do <b>not</b> use advertising or tracking cookies.
        If you are using a private window or have third-party cookies blocked, <b>allow cookies</b> for this site.
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={dismiss}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
        >
          Got it
        </button>
      </div>
    </div>
  );
}