import { useState, useEffect } from "react";
import { T } from "../../tokens";
import { Btn } from "../../components/ui";
import { transactions } from "../../utils/api";

import ScopeModal from "./ScopeModal";
import { getDeadlineCountdown } from "../../utils/deadline";

// ─── helper: parse JSON that may already be an object ───────────────
function parseScopeField(raw) {
  if (!raw) return null;
  if (typeof raw === "object") return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

// ─── small presentational helpers ───────────────────────────────────
const SectionHeader = ({ children }) => (
  <div
    style={{
      fontSize: 11,
      fontWeight: 800,
      letterSpacing: ".08em",
      textTransform: "uppercase",
      color: "#4338ca",
      marginTop: 22,
      marginBottom: 8,
      paddingBottom: 4,
      borderBottom: "1.5px solid #e0e7ff",
    }}
  >
    {children}
  </div>
);

const Item = ({ n, text }) => {
  const renderText =
    typeof text === "string"
      ? text
      : text && typeof text === "object"
        ? text.name
          ? `${text.name}${text.description ? ": " + text.description : ""}`
          : JSON.stringify(text)
        : String(text || "");
  return (
    <div
      style={{
        display: "flex",
        gap: 10,
        marginBottom: 7,
        alignItems: "flex-start",
        fontSize: 13,
        color: "#1e293b",
        lineHeight: 1.6,
      }}
    >
      <span
        style={{
          minWidth: 22,
          height: 22,
          borderRadius: "50%",
          background: "#4338ca",
          color: "#fff",
          fontWeight: 700,
          fontSize: 11,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          marginTop: 1,
        }}
      >
        {n}
      </span>
      <span>{renderText}</span>
    </div>
  );
};

const InfoRow = ({ label, value }) => (
  <div
    style={{
      display: "flex",
      gap: 6,
      marginBottom: 5,
      fontSize: 13,
      color: "#334155",
      lineHeight: 1.6,
    }}
  >
    <span
      style={{
        fontWeight: 700,
        minWidth: 180,
        flexShrink: 0,
        color: "#475569",
      }}
    >
      {label}:
    </span>
    <span>{value}</span>
  </div>
);

const MilestoneCard = ({ m, i }) => {
  const name = m.name || m.title || `Milestone ${i + 1}`;
  const desc = m.description || null;
  const aiTimeline = m.timeline || m.ai_suggested_timeline || null;
  const startDate =
    m.startDate || m.start_date
      ? new Date(m.startDate || m.start_date).toLocaleDateString()
      : null;
  const dueDate =
    m.dueDate || m.due_date
      ? new Date(m.dueDate || m.due_date).toLocaleDateString()
      : null;
  const progress = m.expected_project_progress;
  const mDeliverables = Array.isArray(m.deliverables) ? m.deliverables : [];
  const mCriteria = Array.isArray(m.acceptance_criteria) ? m.acceptance_criteria : [];

  return (
    <div
      style={{
        background: "#f8faff",
        border: "1px solid #e0e7ff",
        borderRadius: 10,
        padding: "12px 14px",
        marginBottom: 10,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: desc || aiTimeline || startDate || progress ? 8 : 0,
        }}
      >
        <span
          style={{
            width: 26,
            height: 26,
            borderRadius: "50%",
            background: "#4338ca",
            color: "#fff",
            fontWeight: 700,
            fontSize: 12,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {i + 1}
        </span>
        <span style={{ fontWeight: 700, fontSize: 13.5, color: "#1e293b" }}>
          {name}
        </span>
        {progress != null && (
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: "#7c3aed",
              background: "#ede9fe",
              borderRadius: 8,
              padding: "2px 8px",
              marginLeft: "auto",
              whiteSpace: "nowrap",
            }}
          >
            🎯 {progress}% Checkpoint
          </span>
        )}
      </div>
      {desc && (
        <div
          style={{
            fontSize: 12.5,
            color: "#475569",
            marginBottom: 5,
            paddingLeft: 36,
            lineHeight: 1.6,
          }}
        >
          {desc}
        </div>
      )}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "4px 18px",
          paddingLeft: 36,
        }}
      >
        {aiTimeline && (
          <span
            style={{
              fontSize: 11.5,
              color: "#4338ca",
              fontWeight: 600,
              background: "#eef2ff",
              borderRadius: 6,
              padding: "2px 8px",
            }}
          >
            🤖 AI Estimate: {aiTimeline}
          </span>
        )}
        {startDate && (
          <span
            style={{
              fontSize: 11.5,
              color: "#006c47",
              fontWeight: 600,
              background: "#f0fdf4",
              borderRadius: 6,
              padding: "2px 8px",
            }}
          >
            ▶ Start: {startDate}
          </span>
        )}
        {dueDate && (() => {
          const deadlineInfo = getDeadlineCountdown(m.dueDate || m.due_date);
          return (
            <span
              style={{
                fontSize: 11.5,
                color: deadlineInfo?.badgeColor || "#b45309",
                fontWeight: 600,
                background: deadlineInfo?.badgeBg || "#fffbeb",
                border: `1px solid ${deadlineInfo?.badgeBorder || "#fde68a"}`,
                borderRadius: 6,
                padding: "2px 8px",
              }}
            >
              ⏱ Due: {dueDate} {deadlineInfo ? `(${deadlineInfo.label.replace("⏰ ", "").replace("⚠️ ", "")})` : ""}
            </span>
          );
        })()}
      </div>
      {/* Checkpoint Deliverables */}
      {mDeliverables.length > 0 && (
        <div style={{ paddingLeft: 36, marginTop: 8 }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, color: "#6d28d9", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 4 }}>
            Expected Deliverables
          </div>
          {mDeliverables.map((d, idx) => (
            <div key={idx} style={{ fontSize: 12, color: "#374151", lineHeight: 1.6, paddingLeft: 8, display: "flex", gap: 6, alignItems: "flex-start" }}>
              <span style={{ color: "#7c3aed", flexShrink: 0 }}>•</span>
              <span>{typeof d === "string" ? d : d.name || d.description || JSON.stringify(d)}</span>
            </div>
          ))}
        </div>
      )}
      {/* Checkpoint Acceptance Criteria */}
      {mCriteria.length > 0 && (
        <div style={{ paddingLeft: 36, marginTop: 6 }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, color: "#0369a1", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 4 }}>
            Acceptance Criteria
          </div>
          {mCriteria.map((c, idx) => (
            <div key={idx} style={{ fontSize: 12, color: "#374151", lineHeight: 1.6, paddingLeft: 8, display: "flex", gap: 6, alignItems: "flex-start" }}>
              <span style={{ color: "#0369a1", flexShrink: 0 }}>✓</span>
              <span>{typeof c === "string" ? c : c.description || c.text || JSON.stringify(c)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ────────────────────────────────────────────────────────────────────
const ContractModal = ({ tx, scope, user, onClose, onScopeUpdated }) => {
  const [scopeOverride, setScopeOverride] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showScopeModal, setShowScopeModal] = useState(false);
  const [requestMsg, setRequestMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'success'|'error', text: '' }
  const [providerRequests, setProviderRequests] = useState([]);

  // Derive scope: manual override > tx.scope_json (DB) > tx.scope > scope prop
  const confirmedScope =
    scopeOverride ||
    parseScopeField(tx?.scope_json) ||
    parseScopeField(tx?.scope) ||
    parseScopeField(scope);

  useEffect(() => {
    // Fetch transaction history to check for provider contract change requests
    const txId = tx?.realId || tx?.id;
    if (txId) {
      transactions
        .getHistory(txId)
        .then(({ data }) => {
          if (Array.isArray(data)) {
            const reqs = data.filter(
              (e) => e.action === "contract_change_requested",
            );
            setProviderRequests(reqs);
          }
        })
        .catch((err) => console.error("Failed to load tx history:", err));
    }
  }, [tx]);

  // Role Detection: Determine if current viewer is Client (Buyer) vs Provider (Seller)
  const isClient = Boolean(
    (tx?.role &&
      (tx.role.toLowerCase() === "buyer" ||
        tx.role.toLowerCase() === "client")) ||
    (user && (user.role === "buyer" || user.role === "client")) ||
    (user?.id && tx?.buyer_id && user.id === tx.buyer_id),
  );
  const isProvider = !isClient;

  const handleSendChangeRequest = async () => {
    if (!requestMsg.trim()) return;
    setSubmitting(true);
    setFeedback(null);
    const txId = tx?.realId || tx?.id;
    try {
      const res = await transactions.requestScopeChanges(txId, requestMsg);
      if (res.error) {
        setFeedback({ type: "error", text: res.error });
      } else {
        setFeedback({
          type: "success",
          text: res.data?.message || "Change request sent to client!",
        });
        setShowForm(false);
        setRequestMsg("");
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Failed to send request.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleApplyNewScope = async (newScope) => {
    const txId = tx?.realId || tx?.id;
    if (!txId) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await transactions.confirmScope(txId, {
        scope_json: newScope,
      });
      if (res.error) {
        setFeedback({ type: "error", text: res.error });
      } else {
        const updatedTx = res.data?.transaction;
        const newConfirmed = parseScopeField(updatedTx?.scope_json) || newScope;
        setScopeOverride(newConfirmed);
        setFeedback({
          type: "success",
          text: "Contract scope successfully updated!",
        });
        setShowScopeModal(false);
        if (onScopeUpdated) {
          onScopeUpdated(
            updatedTx || {
              ...tx,
              scope_json: newScope,
              title: newScope.title || tx?.title,
              category: newScope.category || tx?.category,
            },
          );
        }
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Failed to update scope.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // ── Derived display values ─────────────────────────────────────
  const title = confirmedScope?.title || tx?.title || "Tech Services Project";
  const category =
    confirmedScope?.category ||
    tx?.type ||
    tx?.category ||
    "Software Development";
  const totalAmt =
    confirmedScope?.amount !== undefined && confirmedScope?.amount !== null
      ? parseFloat(confirmedScope.amount)
      : parseFloat(tx?.amount || 0);
  const amount = `${tx?.currency || "USD"} ${(totalAmt || 0).toLocaleString()}`;
  const buyerName =
    tx?.buyer_name ||
    (tx?.other && tx?.role === "seller" ? tx.other : "Client");
  const sellerName =
    tx?.seller_name ||
    (tx?.other && tx?.role === "buyer" ? tx.other : "Service Provider");

  const overview = confirmedScope?.overview || null;

  const deliverables =
    Array.isArray(confirmedScope?.deliverables) &&
    confirmedScope.deliverables.length
      ? confirmedScope.deliverables
      : null;
  const acceptance =
    Array.isArray(confirmedScope?.acceptance) &&
    confirmedScope.acceptance.length
      ? confirmedScope.acceptance
      : null;

  const milestones = (() => {
    if (
      Array.isArray(confirmedScope?.milestones) &&
      confirmedScope.milestones.length
    ) {
      return confirmedScope.milestones;
    }
    if (Array.isArray(tx?.milestones) && tx.milestones.length) {
      return tx.milestones.map((m) => ({
        name: m.title,
        description: m.description,
        timeline: m.ai_suggested_timeline,
        start_date: m.start_date,
        due_date: m.due_date,
        expected_project_progress: m.expected_project_progress,
        deliverables: m.deliverables,
        acceptance_criteria: m.acceptance_criteria,
      }));
    }
    return null;
  })();

  const aiTimeline =
    confirmedScope?.timeline || tx?.ai_estimated_timeline || null;
  const agreedDuration = tx?.agreed_duration || null;
  const agreedDeadline = tx?.agreed_deadline
    ? (() => {
        const parts = String(tx.agreed_deadline)
          .split("T")[0]
          .split(" ")[0]
          .split("-")
          .map(Number);
        if (parts.length === 3 && !parts.some(isNaN)) {
          return new Date(parts[0], parts[1] - 1, parts[2]).toLocaleDateString(
            "en-US",
            {
              month: "short",
              day: "numeric",
              year: "numeric",
            },
          );
        }
        return new Date(tx.agreed_deadline).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
      })()
    : null;
  const reviewDays = tx?.review_days || 3;
  const revisionTerms =
    tx?.revision_policy ||
    confirmedScope?.revisions ||
    "2 revisions included per milestone";

  const hasScope = !!confirmedScope;
  const currentStatus = (tx?.status || "pending").toLowerCase();
  const isPreWork = ["pending", "funded"].includes(currentStatus);
  const canRequestChanges = isPreWork;
  const canEditScope = isPreWork;

  // ── Render ──────────────────────────────────────────────────────
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,.6)",
        zIndex: 700,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        backdropFilter: "blur(4px)",
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        style={{
          background: T.white,
          borderRadius: 20,
          width: "100%",
          maxWidth: 640,
          maxHeight: "90vh",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 32px 80px rgba(0,0,0,.28)",
          animation: "fadeUp .3s ease",
        }}
      >
        {/* Header */}
        <div
          style={{
            background: "linear-gradient(135deg,#3730a3,#4338ca)",
            padding: "22px 26px",
            color: T.white,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexShrink: 0,
          }}
        >
          <div>
            <div
              style={{
                fontWeight: 800,
                fontSize: 17,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span className="msym" style={{ fontSize: 20 }}>
                description
              </span>
              Service Agreement
            </div>
            <div style={{ fontSize: 12, opacity: 0.7, marginTop: 3 }}>
              {title}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,.12)",
              border: "none",
              color: T.white,
              borderRadius: "50%",
              width: 30,
              height: 30,
              cursor: "pointer",
              fontSize: 16,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: "auto", padding: "24px 26px" }}>
          {/* Feedback message banner */}
          {feedback && (
            <div
              style={{
                background: feedback.type === "error" ? "#fef2f2" : "#f0fdf4",
                border: `1px solid ${feedback.type === "error" ? "#fecaca" : "#bbf7d0"}`,
                borderRadius: 10,
                padding: "12px 14px",
                fontSize: 13,
                color: feedback.type === "error" ? "#dc2626" : "#166534",
                marginBottom: 16,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span className="msym" style={{ fontSize: 18 }}>
                {feedback.type === "error" ? "error" : "check_circle"}
              </span>
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Provider Contract Change Request Notes Box */}
          {providerRequests.length > 0 && (
            <div
              style={{
                background: "#fff7ed",
                border: "1.5px solid #fdba74",
                borderRadius: 10,
                padding: "12px 14px",
                fontSize: 13,
                color: "#c2410c",
                marginBottom: 16,
                lineHeight: 1.6,
              }}
            >
              <div
                style={{
                  fontWeight: 700,
                  fontSize: 13.5,
                  marginBottom: 4,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <span className="msym" style={{ fontSize: 18 }}>
                  mark_email_unread
                </span>
                Provider Contract Change Request ({providerRequests.length})
              </div>
              {providerRequests.map((req, idx) => (
                <div
                  key={idx}
                  style={{ fontSize: 12.5, color: "#9a3412", marginTop: 4 }}
                >
                  • {req.note || req.metadata?.message || "Change requested"}{" "}
                  <span style={{ fontSize: 11, opacity: 0.8 }}>
                    ({new Date(req.created_at).toLocaleDateString()})
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Provider Change Request Form */}
          {showForm && (
            <div
              style={{
                background: "#fff7ed",
                border: "1.5px solid #fdba74",
                borderRadius: 12,
                padding: "14px 16px",
                marginBottom: 18,
                animation: "fadeUp .2s ease",
              }}
            >
              <div
                style={{
                  fontWeight: 700,
                  fontSize: 13.5,
                  color: "#c2410c",
                  marginBottom: 6,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <span className="msym" style={{ fontSize: 18 }}>
                  edit_note
                </span>
                Request Contract Scope Changes
              </div>
              <p
                style={{
                  fontSize: 12.5,
                  color: "#9a3412",
                  marginBottom: 10,
                  lineHeight: 1.5,
                }}
              >
                Describe what terms or deliverables you would like the client to
                modify before work begins.
              </p>
              <textarea
                rows={3}
                placeholder="e.g. Please extend milestone 2 target deadline by 3 days or clarify acceptance criteria for design assets..."
                value={requestMsg}
                onChange={(e) => setRequestMsg(e.target.value)}
                style={{
                  width: "100%",
                  borderRadius: 8,
                  border: "1px solid #fed7aa",
                  padding: "8px 10px",
                  fontSize: 13,
                  marginBottom: 10,
                  fontFamily: "inherit",
                  resize: "vertical",
                }}
              />
              <div
                style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}
              >
                <Btn
                  variant="outline"
                  style={{ fontSize: 12.5, padding: "6px 14px" }}
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </Btn>
                <Btn
                  variant="accent"
                  style={{ fontSize: 12.5, padding: "6px 16px" }}
                  disabled={submitting || !requestMsg.trim()}
                  onClick={handleSendChangeRequest}
                >
                  {submitting ? "Sending..." : "Submit Change Request →"}
                </Btn>
              </div>
            </div>
          )}

          {/* Notice banner */}
          <div
            style={{
              background: hasScope ? "#eef2ff" : "#fffbeb",
              border: `1px solid ${hasScope ? "#c7d2fe" : "#fde68a"}`,
              borderRadius: 10,
              padding: "11px 14px",
              fontSize: 13,
              color: hasScope ? "#3730a3" : "#92400e",
              lineHeight: 1.65,
              marginBottom: 20,
              display: "flex",
              alignItems: "flex-start",
              gap: 8,
            }}
          >
            <span
              className="msym"
              style={{
                fontSize: 16,
                verticalAlign: "middle",
                flexShrink: 0,
                marginTop: 1,
              }}
            >
              {hasScope ? "check_circle" : "info"}
            </span>
            <span>
              {hasScope
                ? "This contract reflects the confirmed AI-generated project scope agreed upon at transaction creation."
                : "No AI scope was attached to this transaction. The agreement shows standard transaction terms."}
            </span>
          </div>

          {/* ── PARTIES ── */}
          <SectionHeader>1. Parties &amp; Project</SectionHeader>
          <InfoRow label="Client" value={buyerName} />
          <InfoRow label="Service Provider" value={sellerName} />
          <InfoRow label="Project Title" value={title} />
          <InfoRow label="Category" value={category} />
          <InfoRow label="Transaction Value" value={amount} />

          {/* ── PROJECT OVERVIEW ── */}
          {overview && (
            <>
              <SectionHeader>2. Project Overview</SectionHeader>
              <p
                style={{
                  fontSize: 13,
                  color: "#334155",
                  lineHeight: 1.75,
                  margin: 0,
                }}
              >
                {overview}
              </p>
            </>
          )}

          {/* ── DELIVERABLES ── */}
          {deliverables ? (
            <>
              <SectionHeader>3. Confirmed Deliverables</SectionHeader>
              {deliverables.map((d, i) => (
                <Item key={i} n={i + 1} text={d} />
              ))}
            </>
          ) : (
            <>
              <SectionHeader>3. Deliverables</SectionHeader>
              <p
                style={{
                  fontSize: 13,
                  color: "#64748b",
                  fontStyle: "italic",
                  margin: 0,
                }}
              >
                Deliverables as described in the agreed project brief.
              </p>
            </>
          )}

          {/* ── ACCEPTANCE CRITERIA ── */}
          {acceptance ? (
            <>
              <SectionHeader>4. Acceptance Criteria</SectionHeader>
              {acceptance.map((a, i) => (
                <Item key={i} n={i + 1} text={a} />
              ))}
            </>
          ) : (
            <>
              <SectionHeader>4. Acceptance Criteria</SectionHeader>
              <p
                style={{
                  fontSize: 13,
                  color: "#64748b",
                  fontStyle: "italic",
                  margin: 0,
                }}
              >
                Work accepted upon satisfactory delivery per the agreed brief.
              </p>
            </>
          )}

          {/* ── MILESTONES ── */}
          <SectionHeader>5. Milestone Breakdown &amp; Schedule</SectionHeader>
          {milestones ? (
            milestones.map((m, i) => <MilestoneCard key={i} m={m} i={i} />)
          ) : (
            <p
              style={{
                fontSize: 13,
                color: "#64748b",
                fontStyle: "italic",
                margin: 0,
              }}
            >
              Milestones distributed equally across the project value.
            </p>
          )}

          {/* ── TIMELINE ── */}
          <SectionHeader>6. Project Timeline &amp; Deadlines</SectionHeader>
          {aiTimeline && (
            <div
              style={{
                background: "#eef2ff",
                border: "1px solid #c7d2fe",
                borderRadius: 9,
                padding: "10px 13px",
                marginBottom: 8,
                fontSize: 13,
              }}
            >
              <span style={{ fontWeight: 700, color: "#3730a3" }}>
                🤖 AI Estimated Timeline:
              </span>{" "}
              <span style={{ color: "#1e293b" }}>{aiTimeline}</span>
              <div style={{ fontSize: 11.5, color: "#6366f1", marginTop: 3 }}>
                This is an AI estimate only — not the final contractual
                deadline.
              </div>
            </div>
          )}
          {agreedDuration && (
            <InfoRow label="Agreed Contract Duration" value={agreedDuration} />
          )}
          {agreedDeadline && (
            <InfoRow label="Agreed Final Deadline" value={agreedDeadline} />
          )}
          {!agreedDeadline && !agreedDuration && (
            <InfoRow
              label="Agreed Deadline"
              value="Per milestone completion schedule (no fixed date set)"
            />
          )}
          <InfoRow
            label="Review Window"
            value={`${reviewDays} business days per milestone submission`}
          />

          {/* ── REVISION TERMS ── */}
          <SectionHeader>7. Revision Terms</SectionHeader>
          <div style={{ fontSize: 13, color: "#334155", lineHeight: 1.7 }}>
            <div>• {revisionTerms}</div>
            <div>
              • Revisions apply strictly to the agreed scope of work above.
            </div>
          </div>

          {/* ── PAYMENT TERMS ── */}
          <SectionHeader>8. Payment &amp; Settlement Terms</SectionHeader>
          <div style={{ fontSize: 13, color: "#334155", lineHeight: 1.7 }}>
            <div>
              • Funds of <strong>{amount}</strong> are verified through our
              payment partner and tracked according to the agreed milestone
              schedule.
            </div>
            <div>
              • Milestone funds are released to the Service Provider upon Client
              approval and verification.
            </div>
            <div>
              • Unresolved disputes are reviewed through Lumbrr&apos;s
              structured dispute resolution process.
            </div>
          </div>

          {/* ── GOVERNING LAW ── */}
          <SectionHeader>9. Governing Law</SectionHeader>
          <p
            style={{
              fontSize: 13,
              color: "#334155",
              lineHeight: 1.7,
              margin: 0,
            }}
          >
            This Agreement is binding between the Client and Service Provider
            upon mutual confirmation of the transaction.
          </p>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: "16px 26px",
            borderTop: `1px solid ${T.gray100}`,
            display: "flex",
            gap: 10,
            flexShrink: 0,
            flexWrap: "wrap",
          }}
        >
          <Btn variant="outline" onClick={onClose} style={{ flex: 1 }}>
            Close
          </Btn>

          {/* Client Role Footer (Close & Edit / Update Scope only before work starts) */}
          {isClient && canEditScope && (
            <Btn
              variant="teal"
              style={{ flex: 1.2 }}
              onClick={() => setShowScopeModal(true)}
            >
              <span className="msym" style={{ fontSize: 17 }}>
                smart_toy
              </span>
              Edit / Update Scope
            </Btn>
          )}

          {/* Provider Role Footer (2 Buttons: Close & Request Changes) */}
          {isProvider && canRequestChanges && (
            <Btn
              variant="outline"
              style={{
                flex: 1.2,
                border: "1px solid #d97706",
                color: "#b45309",
              }}
              onClick={() => setShowForm(!showForm)}
            >
              <span className="msym" style={{ fontSize: 17 }}>
                edit_note
              </span>
              {showForm ? "Cancel Request" : "Request Changes"}
            </Btn>
          )}
        </div>
      </div>

      {showScopeModal && (
        <ScopeModal
          catLabel={category}
          currentAmount={totalAmt}
          transactionId={tx?.realId || tx?.id}
          initialScope={confirmedScope}
          onClose={() => setShowScopeModal(false)}
          onApply={handleApplyNewScope}
        />
      )}
    </div>
  );
};

export default ContractModal;
