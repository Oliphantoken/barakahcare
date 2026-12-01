"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { API_BASE_URL } from "@/app/lib/api";

type RewardType = "Paid" | "Volunteering" | "Trading";

const currencies = [
  { code: "GBP", label: "£ GBP" },
  { code: "NGN", label: "NGN" },
  { code: "USD", label: "$ USD" },
  { code: "EUR", label: "€ EUR" },
  { code: "SAR", label: "SAR" },
  { code: "AED", label: "AED" },
];

export default function NewErrandPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("SelectCategory");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [rewardType, setRewardType] = useState<RewardType>("Volunteering");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("GBP");
  const [tradeOffer, setTradeOffer] = useState("");
  const [dueDateAndTime, setDueDateAndTime] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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
  }, []);


  function resetForm() {
    setTitle("");
    setCategory("SelectCategory");
    setDescription("");
    setLocation("");
    setRewardType("Volunteering");
    setAmount("");
    setCurrency("GBP");
    setTradeOffer("");
    setDueDateAndTime("");
    setError(null);
  }

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (category === "SelectCategory") {
      setError("Please select a category.");
      return;
    }

    if (!dueDateAndTime) {
      setError("Please choose when you need help.");
      return;
    }

    const dueDate = new Date(dueDateAndTime);

    if (dueDate.getTime() <= Date.now()) {
      setError("The due date and time must be in the future.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/errands`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          title,
          category,
          description,
          location,
          rewardType,
          amount:
            rewardType === "Paid" && amount !== ""
              ? Number(amount)
              : null,
          currency: rewardType === "Paid" ? currency : null,
          tradeOffer:
            rewardType === "Trading" ? tradeOffer : null,
          dueDateAndTime: dueDate.toISOString(),
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(
          data.message ?? "Could not create the errand. Please try again."
        );
        return;
      }

      resetForm();
      router.push("/errands/me");
    } catch {
      setError("Could not connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl">
      <Link href="/errands/me" className="back-link mb-6">
        ← My errands
      </Link>

      <div className="page-grid mt-6">
        <section>
          <p className="eyebrow">Ask for help</p>
          <h1 className="mt-4">Support, on your terms.</h1>
          <p className="lead mt-3 max-w-xs">
            Tell your neighbours what would make today easier. You review
            every offer before accepting.
          </p>
        </section>

        <section className="card p-6 md:p-8">
          <form
            onSubmit={handleSubmit}
            autoComplete="off"
            className="flex flex-col gap-5"
          >
            <div className="field">
              <label htmlFor="title" className="label">Title</label>
              <input
                id="title"
                name="title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="For example: Grocery delivery"
                className="input"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="category" className="label">Category</label>
              <select
                id="category"
                name="category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                required
                className="input"
              >
                <option value="SelectCategory" disabled>
                  Select a category
                </option>
                <option value="Cleaning">Cleaning</option>
                <option value="Shopping">Shopping</option>
                <option value="Babysitting">Babysitting</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="description" className="label">Description</label>
              <textarea
                id="description"
                name="description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Explain what help you need"
                required
                rows={4}
                className="input"
              />
            </div>

            <div className="field">
              <label htmlFor="location" className="label">Location</label>
              <input
                id="location"
                name="location"
                type="text"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="For example: London"
                className="input"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="rewardType" className="label">Reward type</label>
              <select
                id="rewardType"
                name="rewardType"
                value={rewardType}
                onChange={(event) =>
                  setRewardType(event.target.value as RewardType)
                }
                className="input"
              >
                <option value="Volunteering">Volunteering</option>
                <option value="Paid">Paid</option>
                <option value="Trading">Trading</option>
              </select>
            </div>

            {rewardType === "Paid" && (
              <div className="grid grid-cols-[8rem_1fr] gap-3">
                <div className="field">
                  <label htmlFor="currency" className="label">Currency</label>
                  <select
                    id="currency"
                    name="currency"
                    value={currency}
                    onChange={(event) => setCurrency(event.target.value)}
                    className="input"
                  >
                    {currencies.map((option) => (
                      <option key={option.code} value={option.code}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="amount" className="label">Amount</label>
                  <input
                    id="amount"
                    name="amount"
                    type="number"
                    min="0"
                    step="0.01"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    placeholder="For example: 15"
                    className="input"
                    required
                  />
                </div>
              </div>
            )}

            {rewardType === "Trading" && (
              <div className="field">
                <label htmlFor="tradeOffer" className="label">
                  What are you offering?
                </label>
                <input
                  id="tradeOffer"
                  name="tradeOffer"
                  type="text"
                  value={tradeOffer}
                  onChange={(event) => setTradeOffer(event.target.value)}
                  placeholder="For example: A homemade meal"
                  className="input"
                  required
                />
              </div>
            )}

            <div className="field">
              <label htmlFor="dueDateAndTime" className="label">Needed by</label>
              <input
                id="dueDateAndTime"
                name="dueDateAndTime"
                type="datetime-local"
                value={dueDateAndTime}
                onChange={(event) => setDueDateAndTime(event.target.value)}
                required
                className="input"
              />
            </div>

            {error && (
              <p role="alert" className="notice-error">
                {error}
              </p>
            )}

            <div className="notice">
              <p className="notice-title">You stay in control</p>
              <p>
                Review each offer before accepting. Your contact details are
                not shown publicly.
              </p>
            </div>

            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? "Posting errand..." : "Post errand"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}