/**
 * PRD §13.2 Mandatory 9-State Money Vocabulary (FIN-001) &
 * PRD §13.4 Provider Safeguarded vs. Unfunded Split (FUND-002).
 *
 * Strictly enforces FIN-001: "Safeguarded" never appears before funding is verified.
 */

export function deriveMoneyState(tx) {
  if (!tx) return { key: "promised", label: "Promised", bg: "#f1f5f9", color: "#475569" };
  const s = String(tx.status || "").toLowerCase();
  const fundedAmt = parseFloat(tx.funded_amount ?? tx.escrow_funded ?? 0) || 0;
  const releasedAmt = parseFloat(tx.released_amount ?? 0) || 0;
  const totalAmt = parseFloat(tx.amount ?? 0) || 0;

  if (s === "refunded" || s === "cancelled") {
    return { key: "refunded", label: "Refunded", bg: "#fef2f2", color: "#b91c1c" };
  }
  if (s === "paid_out" || s === "closed") {
    return { key: "paid_out", label: "Paid out", bg: "#ecfdf5", color: "#047857" };
  }
  if (s === "completed" || s === "released" || (totalAmt > 0 && releasedAmt >= totalAmt)) {
    return { key: "released", label: "Released", bg: "#ecfdf5", color: "#047857" };
  }
  if (s === "approved" || s === "settling") {
    return { key: "eligible_for_release", label: "Eligible for release", bg: "#e0f2fe", color: "#0369a1" };
  }
  if (s === "in_progress" || s === "inspection" || s === "audit" || s === "submitted" || s === "disputed") {
    return { key: "allocated", label: "Allocated", bg: "#eef2ff", color: "#4338ca" };
  }
  if (s === "funded" || s === "active" || fundedAmt > 0) {
    return { key: "safeguarded", label: "Safeguarded", bg: "#ecfdf5", color: "#065f46" };
  }
  if (s === "funding_pending" || s === "initiated") {
    return { key: "initiated", label: "Initiated", bg: "#fffbeb", color: "#b45309" };
  }
  return { key: "promised", label: "Promised", bg: "#f1f5f9", color: "#475569" };
}

export function MoneyStateBadge({ tx }) {
  const meta = deriveMoneyState(tx);
  return (
    <span
      title={`Funds Status: ${meta.label}`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        fontSize: 10.5,
        fontWeight: 700,
        padding: "2px 8px",
        borderRadius: 999,
        background: meta.bg,
        color: meta.color,
        border: `1px solid ${meta.color}26`,
        letterSpacing: "0.02em",
      }}
    >
      <span style={{ width: 5, height: 5, borderRadius: "50%", background: meta.color }} />
      {meta.label}
    </span>
  );
}

export function FundingSplitPill({ tx }) {
  if (!tx) return null;
  const total = parseFloat(tx.amount) || 0;
  const s = String(tx.status || "").toLowerCase();
  const isFundedState = [
    "funded",
    "active",
    "in_progress",
    "inspection",
    "audit",
    "submitted",
    "approved",
    "completed",
    "released",
    "closed",
    "disputed",
  ].includes(s);

  const rawFunded = parseFloat(tx.funded_amount ?? tx.escrow_funded ?? NaN);
  const safeguarded = Number.isFinite(rawFunded)
    ? Math.min(total, Math.max(0, rawFunded))
    : isFundedState
      ? total
      : 0;
  const unfunded = Math.max(0, total - safeguarded);
  const curr = tx.currency || "USD";

  return (
    <div
      title="Safeguarded funds vs. unfunded commitments"
      style={{
        display: "inline-flex",
        flexWrap: "wrap",
        gap: 6,
        marginTop: 4,
        fontSize: 11,
        fontWeight: 600,
      }}
    >
      <span style={{ color: "#065f46", background: "#ecfdf5", padding: "2px 7px", borderRadius: 6 }}>
        Safeguarded: {curr} {safeguarded.toLocaleString(undefined, { maximumFractionDigits: 2 })}
      </span>
      <span style={{ color: "#92400e", background: "#fffbeb", padding: "2px 7px", borderRadius: 6 }}>
        Unfunded: {curr} {unfunded.toLocaleString(undefined, { maximumFractionDigits: 2 })}
      </span>
    </div>
  );
}
