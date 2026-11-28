import Link from "next/link";

export type ErrandSummary = {
  id: number;
  title: string;
  category: string;
  location: string;
  rewardType: string;
  amount: number | null;
  tradeOffer: string | null;
  status: string;
  dueDateAndTime: string | null;
  ownerName?: string | null;
  isOwner?: boolean;
  createdAt?: string | null;
};

const statusBadge: Record<string, string> = {
  Todo: "badge-todo",
  Matched: "badge-matched",
  Completed: "badge-completed",
  Paused: "badge-pending",
  Cancelled: "badge-declined",
};

function rewardText(errand: ErrandSummary) {
  if (errand.rewardType === "Paid" && errand.amount !== null) {
    return `£${errand.amount}`;
  }
  if (errand.rewardType === "Trading") {
    return errand.tradeOffer;
  }
  return "Volunteer help";
}

export default function ErrandCard({ errand }: { errand: ErrandSummary }) {
  return (
    <article className="card flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">{errand.category}</p>
          <h2 className="mt-1">{errand.title}</h2>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          {errand.isOwner && <span className="badge-accepted">Your errand</span>}
          <span className={statusBadge[errand.status] ?? "badge-todo"}>
            {errand.status}
          </span>
        </div>
      </div>

      <dl className="detail-list">
        {errand.ownerName !== undefined && (
          <>
            <dt>Posted by</dt>
            <dd>{errand.ownerName ?? "Unknown user"}</dd>
          </>
        )}
        <dt>Area</dt>
        <dd>{errand.location}</dd>
        <dt>When</dt>
        <dd>
          {errand.dueDateAndTime !== null
            ? new Date(errand.dueDateAndTime).toLocaleString()
            : "Whenever you can"}
        </dd>
        <dt>Reward</dt>
        <dd>{rewardText(errand)}</dd>
      </dl>

      <div>
        <Link href={`/errands/${errand.id}`} className="btn-secondary btn-auto">
          View details
        </Link>
      </div>
    </article>
  );
}