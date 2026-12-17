import { useState, useEffect, useRef, useCallback } from "react";
import { fs } from "../../tokens";
import { Btn, StatusBadge as SB, FormField as F } from "../../components/ui";
import { CATS, CURR } from "../../data/constants";
import KYC from "../../components/dashboard/KYCModal";
import PhoneVerifyModal from "../../components/dashboard/PhoneVerifyModal";
import ScopeModal from "../../components/dashboard/ScopeModal";
import ContractModal from "../../components/dashboard/ContractModal";
import AuditModal from "../../components/dashboard/AuditModal";
import DisputeModal from "../../components/dashboard/DisputeModal";
import SettingsTab from "../../components/dashboard/SettingsTab";
import WalletTab from "../../components/dashboard/WalletTab";
import SubscriptionsTab from "../../components/dashboard/SubscriptionsTab";
import DeveloperApiTab from "../../components/dashboard/DeveloperApiTab";
import PlatformWorkspaceTab from "../../components/dashboard/PlatformWorkspaceTab";
import PremiumFeatureTeasers from "../../components/dashboard/PremiumFeatureTeasers";
import ReviewModal from "../../components/dashboard/ReviewModal";
import SubmittedDeliverablesViewer from "../../components/dashboard/SubmittedDeliverablesViewer";
import { MilestoneDeadlineCountdown, TransactionDeadlinePill } from "../../components/dashboard/DeadlineBadge";
import { MoneyStateBadge } from "../../components/dashboard/MoneyStateBadge";
import { users, transactions, wallet } from "../../utils/api";
import { sseEmitter } from "../../utils/useSSE";

const TABS = [
  ["overview", "home", "Overview"],
  // ["services", "storefront", "Services"],
  ["transactions", "dashboard", "Transactions"],
  ["wallet", "account_balance_wallet", "Wallet"],
  ["payments", "receipt_long", "Payments"],
  ["workspace", "workspaces", "Workspace"],
  ["developer", "api", "Developer API"],
  ["kyc", "badge", "KYC"],
  ["disputes", "gavel", "Disputes"],
  ["settings", "manage_accounts", "Account"],
];

export default function ClientDashboard({
  user,
  onLogout,
  navigate,
  onUserUpdate,
}) {
  const [tab, setTab] = useState("overview");
  const [drawer, setDrawer] = useState(false);
  const [detail, setDetail] = useState(null);
  const [txs, setTxs] = useState([]);
  const [showNew, setShowNew] = useState(false);
  const [ns, setNs] = useState(1);
  const [nf, setNf] = useState({
    title: "",
    type: "software",
    amount: "",
    currency: "USD",
    counterparty: "",
    role: "buyer",
    days: "3",
    milestones: "2",
    agreed_deadline: "",
    agreed_duration: "",
  });
  const [scope, setScope] = useState(null);
  const [showKYC, setShowKYC] = useState(false);
  const [showPhoneVerify, setShowPhoneVerify] = useState(false);
  const [showAudit, setShowAudit] = useState(null);
  const [showDispute, setShowDispute] = useState(null);
  const [showContract, setShowContract] = useState(null);
  const [showScope, setShowScope] = useState(false);
  const [walletBalance, setWalletBalance] = useState(0);
  const [showReview, setShowReview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [showRevisionInput, setShowRevisionInput] = useState(null);
  const [revisionReason, setRevisionReason] = useState("");
  const [revisionDetails, setRevisionDetails] = useState("");

  /* Transactions pagination & filters */
  const [txPage, setTxPage] = useState(1);
  const [txFilter, setTxFilter] = useState("All");
  const TXS_PER_PAGE = 6;

  const phoneDone = !!user?.phone && !!user?.phone_verified;

  const _fetchRef = useRef(null);
  const fetchDashboardData = useCallback(async () => {
    const [txsRes, walletRes] = await Promise.all([
      transactions.list(),
      wallet.get(),
    ]);
    if (txsRes.data) {
      setTxs(
        txsRes.data.map((t) => ({
          ...t,
          id: t.txn_code || `TXN-${t.id}`,
          realId: t.id,
          cat: t.category || "software",
          type: CATS.find((c) => c.id === t.category)?.label || "Software Dev",
          other: user.id === t.buyer_id ? t.seller_name : t.buyer_name,
          date: new Date(t.created_at).toLocaleDateString("en", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
          amount: parseFloat(t.amount) || 0,
        })),
      );
    }
    if (walletRes.data) {
      const bal =
        walletRes.data.available_balance !== undefined
          ? parseFloat(walletRes.data.available_balance)
          : parseFloat(walletRes.data.balance) || 0;
      setWalletBalance(bal);
    }
  }, [user]);

  // Debounced version — collapses rapid-fire SSE + manual calls into one fetch
  // after a short delay, preventing race conditions that cause stale milestone state.
  const debouncedFetch = useCallback(() => {
    if (_fetchRef.current) clearTimeout(_fetchRef.current);
    _fetchRef.current = setTimeout(() => {
      fetchDashboardData();
    }, 400);
  }, [fetchDashboardData]);

  const [kycStatus, setKycStatus] = useState("none");

  const checkKYC = useCallback(async () => {
    try {
      const { data } = await users.getKYCStatus();
      if (data) {
        setKycStatus(data.govt_id_status || "none");
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      await fetchDashboardData();
    };
    load();
  }, [fetchDashboardData]);

  useEffect(() => {
    if (user) {
      const loadKyc = async () => {
        await checkKYC();
      };
      loadKyc();
    }
  }, [user, showKYC, checkKYC]);

  // ── SSE: auto-refresh on server-side events ──────────────────────────────
  useEffect(() => {
    // Use debounced fetch for SSE events so concurrent triggers collapse.
    const offTx = sseEmitter.on("transaction_update", debouncedFetch);
    const offWallet = sseEmitter.on("wallet_update", () =>
      wallet.get().then((r) => {
        if (r.data) setWalletBalance(parseFloat(r.data.balance) || 0);
      }),
    );
    const offKyc = sseEmitter.on("kyc_update", checkKYC);
    const offDisp = sseEmitter.on("dispute_update", debouncedFetch);
    return () => {
      offTx();
      offWallet();
      offKyc();
      offDisp();
      if (_fetchRef.current) clearTimeout(_fetchRef.current);
    };
  }, [debouncedFetch, checkKYC]);

  const hn = (k) => (e) => setNf((p) => ({ ...p, [k]: e.target.value }));
  const switchTab = (k) => {
    setTab(k);
    setDetail(null);
    setDrawer(false);
    fetchDashboardData();
  };

  const createTx = async () => {
    if (submitting) return;
    setSubmitting(true);

    const targetMilestones = parseInt(nf.milestones) || 1;
    let finalScope = scope ? { ...scope } : null;

    if (finalScope) {
      const existingM = Array.isArray(finalScope.milestones)
        ? finalScope.milestones
        : [];
      const expandedM = [];
      for (let i = 0; i < targetMilestones; i++) {
        if (existingM[i]) {
          expandedM.push(existingM[i]);
        } else {
          expandedM.push({
            name: `Milestone ${i + 1}`,
            description: `Deliverable inspection and milestone approval phase ${i + 1}`,
            timeline: `Phase ${i + 1}`,
          });
        }
      }
      finalScope.milestones = expandedM;
    }

    const { error } = await transactions.create({
      title: nf.title || finalScope?.title || "New Project",
      category: nf.type,
      amount: parseFloat(nf.amount) || 0,
      currency: nf.currency,
      counterparty: nf.counterparty,
      role: nf.role,
      milestones_count: targetMilestones,
      review_days: parseInt(nf.days) || 3,
      scope_json: finalScope || null,
      ai_estimated_timeline: finalScope?.timeline || null,
      agreed_duration: nf.agreed_duration || null,
      agreed_deadline: nf.agreed_deadline
        ? new Date(nf.agreed_deadline).toISOString()
        : finalScope?.agreed_deadline
          ? new Date(finalScope.agreed_deadline).toISOString()
          : null,
      revision_policy: finalScope?.revisions || null,
    });
    setSubmitting(false);
    if (error) {
      alert(error);
      return;
    }
    fetchDashboardData();
    setShowNew(false);
    setNs(1);
    setScope(null);
    setNf({
      title: "",
      type: "software",
      amount: "",
      currency: "USD",
      counterparty: "",
      role: "buyer",
      days: "3",
      milestones: "2",
      agreed_deadline: "",
      agreed_duration: "",
    });
  };

  const payments = txs.map((t) => {
    const totalAmount = parseFloat(t.amount) || 0;
    const escrowBalance = parseFloat(t.escrow_balance || 0);
    const releasedAmount = parseFloat(t.released_amount || 0);
    const hasMilestones = Array.isArray(t.milestones) && t.milestones.length > 0;
    const hasExplicitFunded = hasMilestones && t.milestones.some((m) => m.is_funded !== undefined);

    const paid =
      t.status === "completed"
        ? totalAmount
        : hasExplicitFunded
          ? t.milestones
              .filter((m) => !!m.is_funded)
              .reduce((s, m) => s + parseFloat(m.amount || 0), 0)
          : Math.min(totalAmount, escrowBalance + releasedAmount);

    const remaining = Math.max(0, totalAmount - paid);

    let status = "in_progress";
    if (t.status === "completed") {
      status = "completed";
    } else if ((t.milestones || []).some((m) => m.status === "due")) {
      status = "due";
    }

    return {
      id: t.id,
      realId: t.realId,
      serviceTitle: t.title,
      vendor: t.other,
      plan: "gold",
      totalAmount,
      currency: t.currency || "USD",
      startDate: t.date,
      dueDate: (() => {
        if (t.agreed_deadline) {
          const parts = String(t.agreed_deadline)
            .split("T")[0]
            .split(" ")[0]
            .split("-");
          if (parts.length === 3) {
            const [y, m, d] = parts.map(Number);
            return new Date(y, m - 1, d).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            });
          }
          return new Date(t.agreed_deadline).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          });
        }
        return new Date(
          new Date(t.created_at).getTime() +
            (t.review_days || 3) * 24 * 60 * 60 * 1000,
        ).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
      })(),
      status,
      paid,
      remaining,
      milestones: (t.milestones || []).map((m) => ({
        id: m.id,
        label: m.title,
        amount: parseFloat(m.amount) || 0,
        status: m.status,
        is_funded: !!m.is_funded,
      })),
    };
  });

  const activeTxs = txs.filter(
    (t) => !["completed", "cancelled"].includes(t.status),
  );
  const activeCount = activeTxs.length;
  const totalValue = activeTxs.reduce((s, t) => {
    const eb = parseFloat(t.escrow_balance);
    if (!isNaN(eb) && eb > 0) return s + eb;
    const fundedM = (t.milestones || []).filter((m) =>
      ["paid", "submitted", "approved", "rejected"].includes(m.status),
    );
    const fundedAmt = fundedM.reduce(
      (sum, m) => sum + (parseFloat(m.amount) || 0),
      0,
    );
    const rel = parseFloat(t.released_amount) || 0;
    return s + Math.max(0, fundedAmt - rel);
  }, 0);
  const duePayments = payments.filter(
    (p) => p.status === "due" || p.milestones?.some((m) => m.status === "due"),
  ).length;

  return (
    <div
      style={{ background: "#f8fafc", minHeight: "100dvh", paddingBottom: 80 }}
    >
      {/* Overlay */}
      <div
        className={"dash-overlay" + (drawer ? " show" : "")}
        onClick={() => setDrawer(false)}
      />

      {/* Side Drawer */}
      <aside className={"dash-drawer" + (drawer ? " open" : "")}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 18px",
            height: 64,
            borderBottom: "1px solid #e2e8f0",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              cursor: "pointer",
            }}
            onClick={() => switchTab("overview")}
          >
            <img
              src="/logo2.png"
              alt="Lumbrr"
              style={{
                height: 34,
                width: "auto",
                objectFit: "contain",
                display: "block",
              }}
            />
            <span
              style={{
                fontSize: 10.5,
                background: "#eff6ff",
                color: "#1d4ed8",
                border: "1px solid #bfdbfe",
                borderRadius: 999,
                padding: "2px 9px",
                fontWeight: 700,
                letterSpacing: "0.02em",
              }}
            >
              Client
            </span>
          </div>
          <button
            onClick={() => setDrawer(false)}
            style={{
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: 8,
              cursor: "pointer",
              display: "flex",
              padding: 5,
            }}
          >
            <span className="msym" style={{ fontSize: 20, color: "#475569" }}>
              close
            </span>
          </button>
        </div>
        <div
          style={{
            margin: "14px 12px 6px",
            padding: "12px 14px",
            borderRadius: 12,
            background: "#f8fafc",
            border: "1px solid #e2e8f0",
            display: "flex",
            alignItems: "center",
            gap: 12,
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 11,
              background: "linear-gradient(135deg, #001637, #172b4d)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              fontSize: 15,
              color: "#fff",
              flexShrink: 0,
              boxShadow: "0 2px 6px rgba(0,22,55,0.18)",
            }}
          >
            {user?.name ? user.name[0].toUpperCase() : "C"}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 13.5, color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {user?.name || "Client"}
            </div>
            <div style={{ fontSize: 11.5, color: "#006c47", fontWeight: 600 }}>
              Client Account
            </div>
          </div>
        </div>
        <nav style={{ flex: 1, overflowY: "auto", padding: "8px 10px" }}>
          {TABS.map(([k, icon, label]) => (
            <button
              key={k}
              onClick={() => switchTab(k)}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: 11,
                padding: "10px 12px",
                borderRadius: 10,
                border: "none",
                cursor: "pointer",
                background: tab === k ? "#001637" : "transparent",
                color: tab === k ? "#fff" : "#475569",
                fontWeight: tab === k ? 600 : 500,
                fontSize: 13.5,
                marginBottom: 3,
                transition: "all .15s ease",
                textAlign: "left",
                boxShadow: tab === k ? "0 2px 6px rgba(0,22,55,0.16)" : "none",
              }}
            >
              <span
                className="msym"
                style={{ fontSize: 19, color: tab === k ? "#82f9be" : "#64748b" }}
              >
                {icon}
              </span>
              {label}
              {k === "payments" && duePayments > 0 && (
                <span
                  style={{
                    marginLeft: "auto",
                    background: "#ef4444",
                    color: "#fff",
                    borderRadius: 999,
                    fontSize: 10.5,
                    fontWeight: 700,
                    padding: "2px 7px",
                  }}
                >
                  {duePayments}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div
          style={{
            padding: "12px 8px",
            borderTop: "1px solid #e9e7eb",
            flexShrink: 0,
          }}
        >
          <button
            onClick={onLogout}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "11px 14px",
              borderRadius: 10,
              border: "1px solid #fecaca",
              background: "transparent",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 600,
              color: "#ba1a1a",
            }}
          >
            <span className="msym" style={{ fontSize: 18 }}>
              logout
            </span>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Top Bar */}
      <header
        className="dash-header"
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 clamp(14px,3vw,28px)",
          height: 66,
          gap: 12,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            flex: 1,
            minWidth: 0,
          }}
        >
          <button
            className="mob-menu-btn"
            onClick={() => setDrawer((v) => !v)}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 38,
              height: 38,
              borderRadius: 10,
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              cursor: "pointer",
              color: "#001637",
              flexShrink: 0,
            }}
          >
            <span className="msym" style={{ fontSize: 22 }}>
              {drawer ? "close" : "menu"}
            </span>
          </button>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              cursor: "pointer",
              flexShrink: 0,
            }}
            onClick={() => switchTab("overview")}
          >
            <img
              src="/logo2.png"
              alt="Lumbrr"
              style={{
                height: 40,
                width: "auto",
                objectFit: "contain",
                display: "block",
              }}
            />
          </div>
          <div
            className="dash-tabs"
            style={{
              display: "flex",
              gap: 4,
              marginLeft: 12,
              padding: "4px",
              background: "#f1f5f9",
              borderRadius: 11,
              border: "1px solid #e2e8f0",
              overflow: "hidden",
            }}
          >
            {TABS.map(([k, , l]) => (
              <button
                key={k}
                onClick={() => switchTab(k)}
                className={`dash-tab-btn ${tab === k ? "active" : ""}`}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            flexShrink: 0,
          }}
        >
          {/* Services topbar button commented out for now
          <button
            onClick={() => navigate("services")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: "#ffffff",
              color: "#0f172a",
              border: "1px solid #cbd5e1",
              borderRadius: 10,
              cursor: "pointer",
              fontWeight: 600,
              fontSize: 13,
              padding: "8px 13px",
              whiteSpace: "nowrap",
              transition: "all .15s ease",
              boxShadow: "0 1px 2px rgba(15,23,42,.04)",
            }}
          >
            <span className="msym" style={{ fontSize: 17, color: "#475569" }}>
              storefront
            </span>
            <span style={{ display: "none" }} id="svc-lbl">
              Services
            </span>
          </button>
          */}
          <button
            onClick={onLogout}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: "#fef2f2",
              color: "#dc2626",
              border: "1px solid #fecaca",
              borderRadius: 10,
              cursor: "pointer",
              fontWeight: 600,
              fontSize: 13,
              padding: "8px 13px",
              whiteSpace: "nowrap",
              transition: "all .15s ease",
            }}
          >
            <span className="msym" style={{ fontSize: 17 }}>
              logout
            </span>
            <span style={{ display: "none" }} className="desk-only">
              Sign Out
            </span>
          </button>
          <button
            onClick={() => setShowNew(true)}
            className="btn-accent"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: "#006c47",
              color: "#fff",
              border: "none",
              borderRadius: 10,
              cursor: "pointer",
              fontWeight: 600,
              fontSize: 13,
              padding: "9px 15px",
              whiteSpace: "nowrap",
              boxShadow: "0 2px 6px rgba(0,108,71,0.22)",
              transition: "all .15s ease",
            }}
          >
            <span className="msym" style={{ fontSize: 18 }}>
              add
            </span>
            <span style={{ display: "none" }} id="new-lbl">
              New Transaction
            </span>
          </button>
        </div>
      </header>

      <main
        style={{
          maxWidth: 1220,
          margin: "0 auto",
          padding: "clamp(18px,3vw,28px) clamp(14px,3vw,24px)",
        }}
      >
        {/* ── OVERVIEW ── */}
        {tab === "overview" && (
          <div>
            <div style={{ marginBottom: 24 }}>
              <h1
                style={{
                  fontSize: "clamp(22px,3vw,28px)",
                  fontWeight: 800,
                  color: "#0f172a",
                  letterSpacing: "-0.025em",
                  marginBottom: 4,
                }}
              >
                Welcome back, {user?.name?.split(" ")[0] || "Client"}
              </h1>
              <p style={{ color: "#64748b", fontSize: 14 }}>
                Here's a summary of your transaction activity.
              </p>
            </div>
            {/* Stats */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))",
                gap: 16,
                marginBottom: 24,
              }}
            >
              {[
                {
                  icon: "dashboard",
                  label: "Active Deals",
                  value: activeCount,
                  color: "#001637",
                  bg: "#eff6ff",
                },
                {
                  icon: "payments",
                  label: "Total Funded",
                  value: "$" + totalValue.toLocaleString(),
                  color: "#006c47",
                  bg: "#ecfdf5",
                },
                {
                  icon: "account_balance_wallet",
                  label: "Wallet Balance",
                  value: "$" + walletBalance.toLocaleString(),
                  color: "#1d4ed8",
                  bg: "#eff6ff",
                },
                {
                  icon: "receipt_long",
                  label: "Due Payments",
                  value: duePayments,
                  color: "#dc2626",
                  bg: "#fef2f2",
                },
              ].map((s) => (
                <div
                  key={s.label}
                  className="dash-kpi-card"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    minWidth: 0,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: 12,
                      background: s.bg,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      border: `1px solid ${s.color}18`,
                    }}
                  >
                    <span
                      className="msym"
                      style={{ fontSize: 22, color: s.color }}
                    >
                      {s.icon}
                    </span>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: "#64748b",
                        marginBottom: 4,
                        textTransform: "uppercase",
                        letterSpacing: ".05em",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {s.label}
                    </div>
                    <div
                      className="dash-num"
                      style={{
                        fontSize: "clamp(18px,4vw,24px)",
                        fontWeight: 800,
                        color: s.color,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {s.value}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Soft-Gated Premium Feature Teasers (only for non-subscribed users) */}
            <PremiumFeatureTeasers navigate={navigate} />

            {/* Recent Transactions */}
            <div
              className="dash-card"
              style={{
                padding: "22px 24px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 16,
                  paddingBottom: 12,
                  borderBottom: "1px solid #f1f5f9",
                }}
              >
                <h2 style={{ fontSize: 16, fontWeight: 700, color: "#0f172a", letterSpacing: "-0.01em" }}>
                  Recent Transactions
                </h2>
                <Btn
                  variant="ghost"
                  style={{ fontSize: 13, color: "#006c47", fontWeight: 600 }}
                  onClick={() => switchTab("transactions")}
                >
                  View all →
                </Btn>
              </div>
              {txs.length === 0 ? (
                <div
                  style={{
                    textAlign: "center",
                    padding: "32px 0",
                    color: "#64748b",
                    fontSize: 13.5,
                  }}
                >
                  No recent transactions.
                </div>
              ) : (
                txs.slice(0, 4).map((tx, idx) => (
                  <div
                    key={tx.id}
                    className="dash-row"
                    onClick={() => {
                      setDetail(tx);
                      switchTab("transactions");
                    }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "13px 10px",
                      margin: "0 -10px",
                      borderRadius: 10,
                      borderBottom: idx < Math.min(txs.length, 4) - 1 ? "1px solid #f1f5f9" : "none",
                      cursor: "pointer",
                    }}
                  >
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 12 }}
                    >
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: 10,
                          background:
                            CATS.find((c) => c.id === tx.cat)?.color + "18",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <span
                          className="msym"
                          style={{
                            fontSize: 19,
                            color: CATS.find((c) => c.id === tx.cat)?.color,
                          }}
                        >
                          {tx.cat === "software"
                            ? "code"
                            : tx.cat === "mobile"
                              ? "smartphone"
                              : tx.cat === "web"
                                ? "language"
                                : tx.cat === "uiux"
                                  ? "palette"
                                  : "cloud"}
                        </span>
                      </div>
                      <div>
                        <div
                          style={{
                            fontWeight: 600,
                            fontSize: 14,
                            color: "#0f172a",
                          }}
                        >
                          {tx.title}
                        </div>
                        <div style={{ fontSize: 12.5, color: "#64748b", marginTop: 2 }}>
                          {tx.other} · {tx.date}
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div
                        className="dash-num"
                        style={{
                          fontWeight: 700,
                          fontSize: 14.5,
                          color: "#0f172a",
                          marginBottom: 4,
                        }}
                      >
                        ${tx.amount.toLocaleString()}
                      </div>
                      <SB status={tx.status} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ── SERVICES (Commented out for now — preserved for later) ── */}
        {/* {tab === "services" && (
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
                flexWrap: "wrap",
                gap: 12,
                marginBottom: 22,
              }}
            >
              <div>
                <h1
                  style={{
                    fontSize: "clamp(20px,3vw,26px)",
                    fontWeight: 800,
                    color: "#0f172a",
                    letterSpacing: "-0.025em",
                    marginBottom: 4,
                  }}
                >
                  Start a Transaction by Service Category
                </h1>
                <p style={{ color: "#64748b", fontSize: 14 }}>
                  Pick a technology service category to invite your provider, define milestones, and fund securely through our payment partner.
                </p>
              </div>
              <button
                onClick={() => navigate("services")}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  background: "#ffffff",
                  color: "#0f172a",
                  border: "1px solid #cbd5e1",
                  borderRadius: 10,
                  padding: "9px 14px",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                  boxShadow: "0 1px 2px rgba(15,23,42,.04)",
                }}
              >
                <span className="msym" style={{ fontSize: 17, color: "#475569" }}>
                  open_in_new
                </span>
                Public Services Page
              </button>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
                gap: 14,
              }}
            >
              {CATS.map((cat) => {
                const iconMap = {
                  software: "code",
                  mobile: "smartphone",
                  web: "language",
                  uiux: "palette",
                  cyber: "security",
                  cloud: "cloud",
                  ai: "smart_toy",
                  it: "support_agent",
                  data: "analytics",
                  docs: "description",
                };
                return (
                  <div
                    key={cat.id}
                    className="dash-kpi-card"
                    onClick={() => {
                      setNf((p) => ({ ...p, type: cat.id }));
                      setShowNew(true);
                    }}
                    style={{
                      cursor: "pointer",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      gap: 14,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div
                        style={{
                          width: 42,
                          height: 42,
                          borderRadius: 11,
                          background: `${cat.color}16`,
                          border: `1px solid ${cat.color}28`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <span
                          className="msym"
                          style={{ fontSize: 21, color: cat.color }}
                        >
                          {iconMap[cat.id] || "work"}
                        </span>
                      </div>
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: 14.5,
                          color: "#0f172a",
                          lineHeight: 1.3,
                        }}
                      >
                        {cat.label}
                      </div>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        paddingTop: 10,
                        borderTop: "1px solid #f1f5f9",
                        fontSize: 12.5,
                        fontWeight: 600,
                        color: "#006c47",
                      }}
                    >
                      <span>Invite your provider</span>
                      <span className="msym" style={{ fontSize: 16 }}>
                        arrow_forward
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )} */}

        {/* ── TRANSACTIONS ── */}
        {tab === "transactions" && (
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
                flexWrap: "wrap",
                gap: 10,
              }}
            >
              <h1
                style={{
                  fontSize: "clamp(18px,3vw,22px)",
                  fontWeight: 700,
                  color: "#001637",
                }}
              >
                My Transactions
              </h1>
              <Btn variant="accent" onClick={() => setShowNew(true)}>
                <span className="msym" style={{ fontSize: 16 }}>
                  add
                </span>{" "}
                New Transaction
              </Btn>
            </div>
            {(() => {
              const filteredTxs = txs.filter((t) => {
                if (txFilter === "All") return true;
                if (txFilter === "Active")
                  return !["completed", "cancelled"].includes(t.status);
                if (txFilter === "Completed") return t.status === "completed";
                if (txFilter === "Disputed") return t.status === "disputed";
                if (txFilter === "Revision") return t.status === "revision";
                return true;
              });
              const totalTxPages = Math.ceil(filteredTxs.length / TXS_PER_PAGE) || 1;
              const paginatedTxs = filteredTxs.slice(
                (txPage - 1) * TXS_PER_PAGE,
                txPage * TXS_PER_PAGE,
              );

              return (
                <>
                  {/* Status Filter Chips */}
                  {txs.length > 0 && (
                    <div
                      style={{
                        display: "flex",
                        gap: 8,
                        flexWrap: "wrap",
                        marginBottom: 18,
                      }}
                    >
                      {["All", "Active", "Completed", "Disputed", "Revision"].map(
                        (f) => {
                          const count =
                            f === "All"
                              ? txs.length
                              : f === "Active"
                                ? txs.filter(
                                    (t) =>
                                      !["completed", "cancelled"].includes(
                                        t.status,
                                      ),
                                  ).length
                                : txs.filter(
                                    (t) => t.status === f.toLowerCase(),
                                  ).length;
                          const isSel = txFilter === f;
                          return (
                            <button
                              key={f}
                              onClick={() => {
                                setTxFilter(f);
                                setTxPage(1);
                              }}
                              style={{
                                fontSize: 12.5,
                                padding: "7px 14px",
                                borderRadius: 999,
                                border: isSel
                                  ? "1.5px solid #006c47"
                                  : "1px solid #e2e8f0",
                                background: isSel ? "#006c47" : "#ffffff",
                                color: isSel ? "#fff" : "#475569",
                                fontWeight: isSel ? 600 : 500,
                                cursor: "pointer",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 6,
                                transition: "all 0.15s ease",
                                boxShadow: isSel
                                  ? "0 2px 6px rgba(0,108,71,0.2)"
                                  : "0 1px 2px rgba(15,23,42,0.03)",
                              }}
                            >
                              {f}
                              {count > 0 && (
                                <span
                                  style={{
                                    fontSize: 10.5,
                                    background: isSel
                                      ? "rgba(255,255,255,0.25)"
                                      : "#f1f5f9",
                                    color: isSel ? "#fff" : "#64748b",
                                    padding: "1px 7px",
                                    borderRadius: 999,
                                    fontWeight: 700,
                                  }}
                                >
                                  {count}
                                </span>
                              )}
                            </button>
                          );
                        },
                      )}
                    </div>
                  )}

                  {filteredTxs.length === 0 ? (
                    <div
                      className="dash-card"
                      style={{
                        textAlign: "center",
                        padding: 48,
                        color: "#64748b",
                      }}
                    >
                      {txs.length === 0
                        ? "No transactions yet."
                        : `No ${txFilter.toLowerCase()} transactions found.`}
                    </div>
                  ) : (
                    paginatedTxs.map((tx) => (
                <div
                  key={tx.id}
                  onClick={() => setDetail(detail?.id === tx.id ? null : tx)}
                  style={{
                    padding: "18px 20px",
                    marginBottom: 12,
                    cursor: "pointer",
                  }}
                  className="dash-card"
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: 10,
                      flexWrap: "wrap",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: 15,
                          color: "#001637",
                          marginBottom: 4,
                        }}
                      >
                        {tx.title}
                      </div>
                      <div style={{ fontSize: 12.5, color: "#75777f", marginBottom: (tx.agreed_deadline || tx.ai_estimated_timeline) ? 6 : 0 }}>
                        {tx.id} · {tx.type} · {tx.other} · {tx.date}
                      </div>
                      {(tx.agreed_deadline || tx.ai_estimated_timeline || (typeof tx.scope_json === "object" && tx.scope_json?.agreed_deadline)) && (
                        <TransactionDeadlinePill
                          deadline={tx.agreed_deadline || (typeof tx.scope_json === "object" ? tx.scope_json?.agreed_deadline : null)}
                          timeline={tx.ai_estimated_timeline || (typeof tx.scope_json === "object" ? tx.scope_json?.timeline : null)}
                          status={tx.status}
                          style={{ marginTop: 2 }}
                        />
                      )}
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <div
                        style={{
                          fontWeight: 800,
                          fontSize: 16,
                          color: "#001637",
                        }}
                      >
                        {tx.currency} {tx.amount.toLocaleString()}
                      </div>
                      <SB status={tx.status} />
                      <div style={{ marginTop: 4 }}><MoneyStateBadge tx={tx} /></div>
                    </div>
                  </div>
                  {detail?.id === tx.id && (
                    <div
                      style={{
                        marginTop: 14,
                        paddingTop: 14,
                        borderTop: "1px solid #f0f0f0",
                        display: "flex",
                        flexDirection: "column",
                        gap: 10,
                      }}
                    >
                      {/* Milestone Checkpoint Progression Roadmap */}
                      {Array.isArray(tx.milestones) && tx.milestones.length > 0 && (
                        <div
                          style={{
                            background: "#f8fafc",
                            border: "1px solid #e2e8f0",
                            borderRadius: 12,
                            padding: "14px 16px",
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              marginBottom: 12,
                            }}
                          >
                            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                              <span className="msym" style={{ fontSize: 18, color: "#4f46e5" }}>
                                timeline
                              </span>
                              <span style={{ fontSize: 13, fontWeight: 700, color: "#1e293b" }}>
                                Checkpoint Progression Roadmap
                              </span>
                            </div>
                            <span style={{ fontSize: 11.5, color: "#64748b", fontWeight: 600 }}>
                              {tx.milestones.filter((m) => ["approved", "completed"].includes(m.status) || (m.status === "paid" && ((Array.isArray(m.submissions) && m.submissions.length > 0) || m.deliverable_note))).length} of {tx.milestones.length} Completed
                            </span>
                          </div>

                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: `repeat(auto-fit, minmax(${Math.min(200, Math.max(160, Math.floor(100 / Math.max(1, tx.milestones.length))))}px, 1fr))`,
                              gap: 10,
                            }}
                          >
                            {tx.milestones.map((m, idx) => {
                              const hasSubmissions = (Array.isArray(m.submissions) && m.submissions.length > 0) || Boolean(m.deliverable_note);
                              const isDone = (["approved", "completed"].includes(m.status) && hasSubmissions) || (m.status === "approved");
                              const isPaidPendingSubmission = m.status === "paid" && !hasSubmissions;
                              const isSubmitted = m.status === "submitted";
                              const isRevision = m.status === "rejected";
                              const isCurrent = ["inprogress", "due", "upcoming"].includes(m.status) || isPaidPendingSubmission;

                              let statusBg = "#f1f5f9";
                              let statusColor = "#64748b";
                              let statusText = "Upcoming";

                              if (isDone) {
                                statusBg = "#dcfce7";
                                statusColor = "#15803d";
                                statusText = "Completed";
                              } else if (isSubmitted) {
                                statusBg = "#e0f2fe";
                                statusColor = "#0369a1";
                                statusText = "Under Review";
                              } else if (isRevision) {
                                statusBg = "#ffedd5";
                                statusColor = "#c2410c";
                                statusText = "Revision Requested";
                              } else if (isPaidPendingSubmission) {
                                statusBg = "#ede9fe";
                                statusColor = "#6d28d9";
                                statusText = "Paid · Awaiting Submission";
                              } else if (isCurrent) {
                                statusBg = "#ede9fe";
                                statusColor = "#6d28d9";
                                statusText = "Awaiting Submission";
                              }

                              return (
                                <div
                                  key={m.id || idx}
                                  style={{
                                    background: "#ffffff",
                                    border: `1.5px solid ${isCurrent ? "#c4b5fd" : isDone ? "#bbf7d0" : "#e2e8f0"}`,
                                    borderRadius: 10,
                                    padding: "10px 12px",
                                    position: "relative",
                                    boxShadow: isCurrent ? "0 2px 8px rgba(124, 58, 237, 0.08)" : "none",
                                  }}
                                >
                                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                                    <span style={{ fontSize: 11, fontWeight: 700, color: "#64748b" }}>
                                      Phase {idx + 1}
                                    </span>
                                    {m.expected_project_progress != null && (
                                      <span
                                        style={{
                                          fontSize: 10.5,
                                          fontWeight: 700,
                                          color: isDone ? "#15803d" : "#7c3aed",
                                          background: isDone ? "#f0fdf4" : "#f5f3ff",
                                          border: `1px solid ${isDone ? "#bbf7d0" : "#ddd6fe"}`,
                                          borderRadius: 6,
                                          padding: "1px 6px",
                                        }}
                                      >
                                        🎯 {m.expected_project_progress}%
                                      </span>
                                    )}
                                  </div>
                                  <div style={{ fontSize: 12.5, fontWeight: 700, color: "#0f172a", marginBottom: 6, lineHeight: 1.3 }}>
                                    {m.title || `Milestone ${idx + 1}`}
                                  </div>
                                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 4 }}>
                                    <span
                                      style={{
                                        fontSize: 10.5,
                                        fontWeight: 600,
                                        background: statusBg,
                                        color: statusColor,
                                        borderRadius: 4,
                                        padding: "2px 6px",
                                      }}
                                    >
                                      {statusText}
                                    </span>
                                    {m.amount > 0 && (
                                      <span style={{ fontSize: 11, fontWeight: 700, color: "#334155" }}>
                                        ${Number(m.amount).toLocaleString()}
                                      </span>
                                    )}
                                  </div>

                                  {/* Milestone Deadline & Live Countdown */}
                                  <MilestoneDeadlineCountdown
                                    dueDate={
                                      m.due_date ||
                                      m.dueDate ||
                                      (typeof tx.scope_json === "object" ? tx.scope_json?.milestones?.[idx]?.due_date : null) ||
                                      (idx === tx.milestones.length - 1 ? tx.agreed_deadline : null)
                                    }
                                    timeline={
                                      m.ai_suggested_timeline ||
                                      m.timeline ||
                                      (typeof tx.scope_json === "object" ? tx.scope_json?.milestones?.[idx]?.timeline : null)
                                    }
                                    status={m.status}
                                    hasSubmission={hasSubmissions}
                                    reviewDays={tx.review_days || 3}
                                  />
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Submitted Deliverables & Files Viewer */}
                      <SubmittedDeliverablesViewer tx={tx} />

                      {/* Submitted Deliverable Review Action Box */}
                      {tx.status === "inspection" && (
                        <div
                          style={{
                            background: "#f0fdf4",
                            border: "1px solid #bbf7d0",
                            borderRadius: 10,
                            padding: "12px 14px",
                            fontSize: 13,
                            color: "#166534",
                            width: "100%",
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div
                            style={{
                              fontWeight: 700,
                              fontSize: 14,
                              color: "#15803d",
                              marginBottom: 8,
                              display: "flex",
                              alignItems: "center",
                              gap: 6,
                            }}
                          >
                            <span className="msym" style={{ fontSize: 18 }}>
                              assignment_turned_in
                            </span>
                            Deliverable Submitted for Your Review
                          </div>

                          <div
                            style={{
                              display: "flex",
                              gap: 8,
                              flexWrap: "wrap",
                            }}
                          >
                            <Btn
                              variant="green"
                              style={{ fontSize: 13 }}
                              onClick={async (e) => {
                                e.stopPropagation();
                                const submittedM = (
                                  tx.milestones || []
                                ).find((m) => m.status === "submitted");
                                if (submittedM) {
                                  if (
                                    window.confirm(
                                      `Approve milestone "${submittedM.title || "Deliverable"}"?\n\n(Funded amounts remain allocated until all deliverables are completed and you choose to release them.)`,
                                    )
                                  ) {
                                    const res =
                                      await transactions.updateMilestoneStatus(
                                        submittedM.id,
                                        "approved",
                                      );
                                    if (res.error) alert(res.error);
                                    else fetchDashboardData();
                                  }
                                } else {
                                  if (
                                    window.confirm(
                                      "Approve submitted work?\n\n(Funds will be ready for your release.)",
                                    )
                                  ) {
                                    const res = await transactions.updateStatus(
                                      tx.realId,
                                      "approved",
                                    );
                                    if (res.error) alert(res.error);
                                    else fetchDashboardData();
                                  }
                                }
                              }}
                            >
                              <span className="msym" style={{ fontSize: 16 }}>
                                check_circle
                              </span>{" "}
                              {tx.milestones?.some(
                                (m) => m.status === "submitted",
                              )
                                ? "Approve Milestone"
                                : "Approve Work"}
                            </Btn>

                            <Btn
                              variant="outline"
                              style={{
                                fontSize: 13,
                                borderColor: "#d97706",
                                color: "#b45309",
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setShowRevisionInput(
                                  showRevisionInput === tx.id ? null : tx.id,
                                );
                              }}
                            >
                              <span className="msym" style={{ fontSize: 16 }}>
                                refresh
                              </span>{" "}
                              Request Revision
                            </Btn>
                          </div>

                          {showRevisionInput === tx.id && (
                            <div
                              style={{
                                marginTop: 12,
                                background: "#fffbeb",
                                border: "1px solid #fcd34d",
                                borderRadius: 8,
                                padding: "12px 14px",
                              }}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div
                                style={{
                                  fontWeight: 700,
                                  fontSize: 13,
                                  color: "#92400e",
                                  marginBottom: 6,
                                }}
                              >
                                Describe Requested Revisions:
                              </div>
                              <input
                                type="text"
                                placeholder="Reason (e.g., Mobile responsive issue)"
                                value={revisionReason}
                                onChange={(e) =>
                                  setRevisionReason(e.target.value)
                                }
                                style={{
                                  width: "100%",
                                  borderRadius: 6,
                                  border: "1px solid #d97706",
                                  padding: "8px 10px",
                                  fontSize: 12.5,
                                  marginBottom: 8,
                                  boxSizing: "border-box",
                                }}
                              />
                              <textarea
                                placeholder="Specific details of what needs to be fixed or changed..."
                                value={revisionDetails}
                                onChange={(e) =>
                                  setRevisionDetails(e.target.value)
                                }
                                rows={3}
                                style={{
                                  width: "100%",
                                  borderRadius: 6,
                                  border: "1px solid #d97706",
                                  padding: "8px 10px",
                                  fontSize: 12.5,
                                  fontFamily: "inherit",
                                  marginBottom: 8,
                                  boxSizing: "border-box",
                                }}
                              />
                              <div
                                style={{
                                  display: "flex",
                                  gap: 6,
                                  justifyContent: "flex-end",
                                }}
                              >
                                <Btn
                                  variant="outline"
                                  style={{ fontSize: 12, padding: "5px 12px" }}
                                  onClick={() => setShowRevisionInput(null)}
                                >
                                  Cancel
                                </Btn>
                                <Btn
                                  variant="accent"
                                  style={{ fontSize: 12, padding: "5px 14px" }}
                                  onClick={async () => {
                                    if (!revisionDetails.trim()) {
                                      alert(
                                        "Please provide details for the revision request.",
                                      );
                                      return;
                                    }
                                    const submittedM = (
                                      tx.milestones || []
                                    ).find((m) => m.status === "submitted");
                                    let res;
                                    if (submittedM) {
                                      res =
                                        await transactions.updateMilestoneStatus(
                                          submittedM.id,
                                          "rejected",
                                          {
                                            reason:
                                              revisionReason ||
                                              "Revision Requested",
                                            details: revisionDetails,
                                            deliverable_note: revisionDetails,
                                          },
                                        );
                                    } else {
                                      // No submitted milestone — use transaction-level revision transition
                                      res = await transactions.updateStatus(
                                        tx.realId,
                                        "revision",
                                        {
                                          reason:
                                            revisionReason ||
                                            "Revision Requested",
                                          details: revisionDetails,
                                        },
                                      );
                                    }
                                    if (res.error) alert(res.error);
                                    else {
                                      setShowRevisionInput(null);
                                      setRevisionReason("");
                                      setRevisionDetails("");
                                      fetchDashboardData();
                                    }
                                  }}
                                >
                                  Send Revision Request →
                                </Btn>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Approved & Release Escrow Action Box */}
                      {tx.status === "approved" && (
                        <div
                          style={{
                            background: "#f0fdf4",
                            border: "1px solid #86efac",
                            borderRadius: 10,
                            padding: "14px 16px",
                            fontSize: 13,
                            color: "#166534",
                            width: "100%",
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div
                            style={{
                              fontWeight: 700,
                              fontSize: 14,
                              color: "#15803d",
                              marginBottom: 6,
                              display: "flex",
                              alignItems: "center",
                              gap: 6,
                            }}
                          >
                            <span className="msym" style={{ fontSize: 18 }}>
                              verified
                            </span>
                            All Deliverables Approved
                          </div>
                          <div
                            style={{
                              fontSize: 12.5,
                              color: "#374151",
                              marginBottom: 12,
                              lineHeight: 1.5,
                            }}
                          >
                            All project deliverables have been reviewed and approved. If you are satisfied with the completed project, you can now release the funded amount (${Number(tx.escrow_balance || tx.amount || 0).toLocaleString()}) to the service provider.
                          </div>
                          <div
                            style={{
                              display: "flex",
                              gap: 8,
                              flexWrap: "wrap",
                            }}
                          >
                            <Btn
                              variant="green"
                              style={{ fontSize: 13, fontWeight: 700 }}
                              onClick={async (e) => {
                                e.stopPropagation();
                                if (
                                  window.confirm(
                                    `Release $${Number(tx.escrow_balance || tx.amount || 0).toLocaleString()} to ${tx.seller_name || "the provider"}? This will complete the transaction.`,
                                  )
                                ) {
                                  const res = await transactions.releaseEscrow(
                                    tx.realId,
                                  );
                                  if (res.error) alert(res.error);
                                  else {
                                    alert(
                                      "Funds released successfully! Transaction marked as completed.",
                                    );
                                    fetchDashboardData();
                                  }
                                }
                              }}
                            >
                              <span className="msym" style={{ fontSize: 16 }}>
                                payments
                              </span>{" "}
                              Release Funds to Provider
                            </Btn>
                          </div>
                        </div>
                      )}

                      <div
                        style={{ display: "flex", gap: 8, flexWrap: "wrap" }}
                      >
                        <Btn
                          variant="outline"
                          style={{ fontSize: 13 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowContract(tx);
                          }}
                        >
                          📄 Contract
                        </Btn>
                        <Btn
                          variant="teal"
                          style={{ fontSize: 13 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowAudit(tx);
                          }}
                        >
                          🤖 AI Audit
                        </Btn>
                        {!["completed", "cancelled", "disputed"].includes(
                          tx.status,
                        ) && (
                          <Btn
                            variant="red"
                            style={{ fontSize: 13 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setShowDispute(tx);
                            }}
                          >
                            ⚠️ Dispute
                          </Btn>
                        )}
                        {tx.status === "completed" && (
                          <Btn
                            variant="green"
                            style={{ fontSize: 13 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              setShowReview(tx);
                            }}
                          >
                            ⭐ Reviews & Ratings
                          </Btn>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}

            {/* Bottom Pagination Controls */}
            {totalTxPages > 1 && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginTop: 16,
                  padding: "12px 16px",
                  background: "#fff",
                  borderRadius: 12,
                  border: "1px solid #e9e7eb",
                  flexWrap: "wrap",
                  gap: 10,
                }}
              >
                <div style={{ fontSize: 12.5, color: "#75777f", fontWeight: 500 }}>
                  Showing {(txPage - 1) * TXS_PER_PAGE + 1}–
                  {Math.min(txPage * TXS_PER_PAGE, filteredTxs.length)} of{" "}
                  {filteredTxs.length} transactions
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <button
                    onClick={() => setTxPage((p) => Math.max(1, p - 1))}
                    disabled={txPage === 1}
                    style={{
                      padding: "5px 10px",
                      borderRadius: 6,
                      border: "1px solid #e9e7eb",
                      background: txPage === 1 ? "#f9f9f9" : "#fff",
                      color: txPage === 1 ? "#c5c6cf" : "#001637",
                      cursor: txPage === 1 ? "default" : "pointer",
                      fontSize: 12,
                      fontWeight: 600,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <span className="msym" style={{ fontSize: 16 }}>
                      chevron_left
                    </span>
                    Prev
                  </button>
                  {Array.from({ length: totalTxPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => setTxPage(p)}
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 6,
                        border:
                          txPage === p
                            ? "1.5px solid #006c47"
                            : "1px solid #e9e7eb",
                        background: txPage === p ? "#006c47" : "#fff",
                        color: txPage === p ? "#fff" : "#44474e",
                        fontWeight: txPage === p ? 700 : 500,
                        fontSize: 12,
                        cursor: "pointer",
                      }}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    onClick={() => setTxPage((p) => Math.min(totalTxPages, p + 1))}
                    disabled={txPage === totalTxPages}
                    style={{
                      padding: "5px 10px",
                      borderRadius: 6,
                      border: "1px solid #e9e7eb",
                      background: txPage === totalTxPages ? "#f9f9f9" : "#fff",
                      color: txPage === totalTxPages ? "#c5c6cf" : "#001637",
                      cursor: txPage === totalTxPages ? "default" : "pointer",
                      fontSize: 12,
                      fontWeight: 600,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    Next
                    <span className="msym" style={{ fontSize: 16 }}>
                      chevron_right
                    </span>
                  </button>
                </div>
              </div>
            )}
          </>
        );
      })()}
    </div>
  )}

        {/* ── WALLET ── */}
        {tab === "wallet" && (
          <WalletTab
            user={user}
            balance={walletBalance}
            onBalanceChange={setWalletBalance}
            activeTxs={activeTxs}
          />
        )}

        {/* ── PAYMENTS (subscribed services) ── */}
        {tab === "payments" && (
          <SubscriptionsTab
            user={user}
            payments={payments}
            onPaymentSuccess={fetchDashboardData}
          />
        )}

        {/* ── WORKSPACE (Phase 1-4) ── */}
        {tab === "workspace" && (
          <PlatformWorkspaceTab user={user} role="client" transactions={txs} />
        )}

        {/* ── DEVELOPER API ── */}
        {tab === "developer" && (
          <DeveloperApiTab user={user} />
        )}

        {/* ── KYC ── */}
        {tab === "kyc" && (
          <div
            style={{
              background: "#fff",
              border: "1px solid #e9e7eb",
              borderRadius: 14,
              padding: "clamp(16px,4vw,28px)",
            }}
          >
            <h2
              style={{
                fontSize: "clamp(18px,3vw,22px)",
                fontWeight: 700,
                color: "#001637",
                marginBottom: 6,
              }}
            >
              Identity Verification (KYC)
            </h2>
            <p style={{ color: "#75777f", fontSize: 13.5, marginBottom: 20 }}>
              Verify your identity to unlock higher transaction limits and trust
              badges.
            </p>
            {[
              {
                label: "Email Verified",
                icon: "mail",
                status: user?.is_verified ? "approved" : "none",
                action: null,
              },
              {
                label: "Phone Number",
                icon: "phone",
                status: phoneDone ? "approved" : "none",
                action: () => setShowPhoneVerify(true),
              },
              {
                label: "Government ID",
                icon: "badge",
                status: kycStatus,
                action: () => setShowKYC(true),
              },
            ].map((v) => (
              <div
                key={v.label}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "16px 18px",
                  background: "#f9f9fb",
                  borderRadius: 12,
                  border: "1px solid #e9e7eb",
                  marginBottom: 10,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 10,
                      background:
                        v.status === "approved"
                          ? "#f0fdf4"
                          : v.status === "pending"
                            ? "#fffbe6"
                            : v.status === "rejected"
                              ? "#fff5f5"
                              : "#f5f3f6",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <span
                      className="msym"
                      style={{
                        fontSize: 20,
                        color:
                          v.status === "approved"
                            ? "#006c47"
                            : v.status === "pending"
                              ? "#d97706"
                              : v.status === "rejected"
                                ? "#dc2626"
                                : "#75777f",
                      }}
                    >
                      {v.icon}
                    </span>
                  </div>
                  <div>
                    <span
                      style={{
                        fontWeight: 600,
                        fontSize: 14,
                        color: "#001637",
                      }}
                    >
                      {v.label}
                    </span>
                    {v.status === "pending" && (
                      <div style={{ fontSize: 11.5, color: "#d97706" }}>
                        Submitted — awaiting admin review
                      </div>
                    )}
                    {v.status === "rejected" && (
                      <div style={{ fontSize: 11.5, color: "#dc2626" }}>
                        Verification rejected — please try again
                      </div>
                    )}
                  </div>
                </div>
                {v.status === "approved" ? (
                  <span
                    style={{
                      fontSize: 11.5,
                      fontWeight: 700,
                      color: "#006c47",
                      background: "#f0fdf4",
                      padding: "3px 10px",
                      borderRadius: 20,
                    }}
                  >
                    ✓ Verified
                  </span>
                ) : v.status === "pending" ? (
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 8 }}
                  >
                    <span
                      style={{
                        fontSize: 11.5,
                        fontWeight: 700,
                        color: "#d97706",
                        background: "#fffbe6",
                        border: "1px solid #fef08a",
                        padding: "3px 10px",
                        borderRadius: 20,
                      }}
                    >
                      ⏳ Pending
                    </span>
                    <Btn
                      variant="outline"
                      style={{ fontSize: 12, padding: "5px 10px" }}
                      onClick={v.action}
                    >
                      View Status
                    </Btn>
                  </div>
                ) : v.status === "rejected" ? (
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 8 }}
                  >
                    <span
                      style={{
                        fontSize: 11.5,
                        fontWeight: 700,
                        color: "#dc2626",
                        background: "#fff5f5",
                        border: "1px solid #fecaca",
                        padding: "3px 10px",
                        borderRadius: 20,
                      }}
                    >
                      ✕ Rejected
                    </span>
                    <Btn
                      variant="outline"
                      style={{ fontSize: 12, padding: "5px 10px" }}
                      onClick={v.action}
                    >
                      Try Again
                    </Btn>
                  </div>
                ) : (
                  <Btn
                    variant="outline"
                    style={{ fontSize: 12, padding: "6px 12px" }}
                    onClick={v.action}
                  >
                    Verify Now
                  </Btn>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── DISPUTES ── */}
        {tab === "disputes" && (
          <div
            style={{
              background: "#fff",
              border: "1px solid #e9e7eb",
              borderRadius: 14,
              padding: "clamp(16px,4vw,28px)",
            }}
          >
            <h2
              style={{
                fontSize: "clamp(18px,3vw,22px)",
                fontWeight: 700,
                color: "#001637",
                marginBottom: 6,
              }}
            >
              Dispute Center
            </h2>
            <p style={{ color: "#75777f", fontSize: 13.5, marginBottom: 20 }}>
              AI-assisted resolution with binding arbitration.
            </p>
            {txs.filter((t) => t.status === "disputed").length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "32px",
                  color: "#75777f",
                  fontSize: 14,
                  background: "#f9f9fb",
                  borderRadius: 12,
                }}
              >
                <span
                  className="msym"
                  style={{ fontSize: 36, display: "block", marginBottom: 10 }}
                >
                  check_circle
                </span>
                No active disputes.
              </div>
            ) : (
              txs
                .filter((t) => t.status === "disputed")
                .map((tx) => (
                  <div
                    key={tx.id}
                    style={{
                      border: "1.5px solid #fecaca",
                      borderRadius: 12,
                      padding: "14px 16px",
                      background: "#fff5f5",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 12,
                      marginBottom: 10,
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: 14,
                          color: "#dc2626",
                          marginBottom: 3,
                        }}
                      >
                        {tx.title}
                      </div>
                      <div style={{ fontSize: 12.5, color: "#75777f" }}>
                        {tx.id} · ${tx.amount.toLocaleString()} · {tx.other}
                      </div>
                    </div>
                    <Btn
                      variant="red"
                      style={{ fontSize: 13 }}
                      onClick={() => setShowDispute(tx)}
                    >
                      View / Update
                    </Btn>
                  </div>
                ))
            )}
          </div>
        )}

        {/* ── SETTINGS ── */}
        {tab === "settings" && (
          <SettingsTab
            user={user}
            onUserUpdate={onUserUpdate}
            onLogout={onLogout}
          />
        )}
      </main>

      {/* NEW TRANSACTION MODAL */}
      {showNew && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,.5)",
            zIndex: 500,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            backdropFilter: "blur(4px)",
          }}
          onClick={(e) => e.target === e.currentTarget && setShowNew(false)}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 20,
              width: "100%",
              maxWidth: 560,
              maxHeight: "90vh",
              overflowY: "auto",
              boxShadow: "0 24px 60px rgba(0,0,0,.25)",
              animation: "fadeUp .25s ease",
            }}
          >
            <div
              style={{
                background: "linear-gradient(135deg,#001637,#172b4d)",
                padding: "18px 20px",
                color: "#fff",
                position: "sticky",
                top: 0,
                zIndex: 1,
                borderRadius: "20px 20px 0 0",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>
                    New Transaction
                  </div>
                  <div style={{ fontSize: 12, opacity: 0.6, marginTop: 2 }}>
                    Step {ns} of 3 —{" "}
                    {["Project Details", "Parties & Terms", "Review"][ns - 1]}
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowNew(false);
                    setNs(1);
                  }}
                  style={{
                    background: "rgba(255,255,255,.12)",
                    border: "none",
                    color: "#fff",
                    borderRadius: "50%",
                    width: 30,
                    height: 30,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <span className="msym" style={{ fontSize: 18 }}>
                    close
                  </span>
                </button>
              </div>
              <div style={{ display: "flex", gap: 5, marginTop: 12 }}>
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    style={{
                      flex: 1,
                      height: 3,
                      borderRadius: 2,
                      background: ns >= n ? "#0ea5e9" : "rgba(255,255,255,.18)",
                      transition: "background .2s",
                    }}
                  />
                ))}
              </div>
            </div>
            <div style={{ padding: "18px 16px" }}>
              {ns === 1 && (
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 14 }}
                >
                  <Btn
                    variant="teal"
                    style={{ width: "100%", fontSize: 13 }}
                    onClick={() => setShowScope(true)}
                  >
                    <span className="msym" style={{ fontSize: 16 }}>
                      smart_toy
                    </span>
                    Use AI Scope Generator
                  </Btn>
                  {scope && (
                    <div
                      style={{
                        background: "#f0fdf4",
                        border: "1px solid #99f6e4",
                        borderRadius: 9,
                        padding: "10px 12px",
                        fontSize: 13,
                        color: "#005235",
                      }}
                    >
                      ✓ Scope applied: <strong>{scope.title}</strong>
                    </div>
                  )}
                  <F label="Project Title" req>
                    <input
                      style={fs}
                      placeholder="e.g. E-commerce Backend"
                      value={nf.title || scope?.title || ""}
                      onChange={hn("title")}
                    />
                  </F>
                  <div>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#44474e",
                        marginBottom: 8,
                      }}
                    >
                      Service Category *
                    </div>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(5,1fr)",
                        gap: 5,
                      }}
                    >
                      {CATS.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => setNf((p) => ({ ...p, type: c.id }))}
                          style={{
                            border: `1.5px solid ${nf.type === c.id ? c.color : "#e4e2e5"}`,
                            borderRadius: 8,
                            padding: "7px 3px",
                            cursor: "pointer",
                            textAlign: "center",
                            background:
                              nf.type === c.id ? c.color + "12" : "#fff",
                            transition: "all .15s",
                          }}
                        >
                          <div
                            style={{
                              fontSize: 8.5,
                              fontWeight: 600,
                              color: nf.type === c.id ? c.color : "#75777f",
                            }}
                          >
                            {c.label}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 90px",
                      gap: 10,
                    }}
                  >
                    <F label="Project Value" req>
                      <input
                        style={fs}
                        type="number"
                        min="0.01"
                        step="any"
                        placeholder="0.00"
                        value={nf.amount}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === "" || parseFloat(val) >= 0)
                            hn("amount")(e);
                        }}
                      />
                    </F>
                    <F label="Currency">
                      <select
                        style={fs}
                        value={nf.currency}
                        onChange={hn("currency")}
                      >
                        {CURR.map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    </F>
                  </div>
                  <F label="Milestones">
                    <select
                      style={fs}
                      value={nf.milestones}
                      onChange={hn("milestones")}
                    >
                      {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                        <option key={n} value={n}>
                          {n} milestone{n > 1 ? "s" : ""}
                        </option>
                      ))}
                    </select>
                  </F>
                </div>
              )}
              {ns === 2 && (
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 14 }}
                >
                  <F label="Vendor/Provider Email" req>
                    <input
                      style={fs}
                      type="email"
                      placeholder="vendor@company.com"
                      value={nf.counterparty}
                      onChange={hn("counterparty")}
                    />
                  </F>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 10,
                    }}
                  >
                    <F label="Project Deadline" req>
                      <input
                        style={fs}
                        type="date"
                        min={new Date().toISOString().split("T")[0]}
                        value={nf.agreed_deadline}
                        onChange={hn("agreed_deadline")}
                      />
                    </F>
                    <F label="Review Period">
                      <select style={fs} value={nf.days} onChange={hn("days")}>
                        {[1, 2, 3, 5, 7, 10, 14].map((d) => (
                          <option key={d} value={d}>
                            {d} {d === 1 ? "day" : "days"}
                          </option>
                        ))}
                      </select>
                    </F>
                  </div>
                  <div
                    style={{
                      background: "#f0fdf4",
                      border: "1px solid #99f6e4",
                      borderRadius: 8,
                      padding: "10px 12px",
                      fontSize: 13,
                      color: "#005235",
                    }}
                  >
                    The vendor will receive an email invitation to join this
                    transaction.
                  </div>
                </div>
              )}
              {ns === 3 && (
                <div>
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: 14,
                      color: "#001637",
                      marginBottom: 12,
                    }}
                  >
                    Review & Confirm
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 8,
                      marginBottom: 14,
                    }}
                  >
                    {[
                      ["Title", nf.title || scope?.title || ""],
                      [
                        "Category",
                        CATS.find((c) => c.id === nf.type)?.label || "",
                      ],
                      [
                        "Value",
                        nf.currency +
                          " " +
                          parseFloat(nf.amount || 0).toLocaleString(),
                      ],
                      ["Milestones", "" + nf.milestones],
                      [
                        "Deadline",
                        nf.agreed_deadline
                          ? (() => {
                              const parts = String(nf.agreed_deadline)
                                .split("-")
                                .map(Number);
                              return new Date(
                                parts[0],
                                parts[1] - 1,
                                parts[2],
                              ).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              });
                            })()
                          : "Flexible / Not set",
                      ],
                      ["Review", nf.days + " days"],
                      ["Vendor", nf.counterparty || ""],
                    ].map(([k, v]) => (
                      <div
                        key={k}
                        style={{
                          background: "#f5f3f6",
                          borderRadius: 8,
                          padding: "9px 11px",
                        }}
                      >
                        <div
                          style={{
                            fontSize: 10,
                            fontWeight: 700,
                            textTransform: "uppercase",
                            letterSpacing: ".06em",
                            color: "#75777f",
                            marginBottom: 2,
                          }}
                        >
                          {k}
                        </div>
                        <div
                          style={{
                            fontSize: 13,
                            fontWeight: 600,
                            color: "#001637",
                          }}
                        >
                          {v || "—"}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: 18,
                  gap: 10,
                }}
              >
                <Btn
                  variant="outline"
                  onClick={() =>
                    ns > 1 ? setNs((p) => p - 1) : setShowNew(false)
                  }
                >
                  {ns === 1 ? "Cancel" : "Back"}
                </Btn>
                <Btn
                  variant="accent"
                  onClick={() => (ns < 3 ? setNs((p) => p + 1) : createTx())}
                  disabled={
                    submitting ||
                    (ns === 1 && (!(nf.title || scope?.title) || !nf.amount))
                  }
                >
                  {ns < 3
                    ? "Continue"
                    : submitting
                      ? "Creating…"
                      : "Create Transaction"}
                </Btn>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {showKYC && (
        <KYC
          user={user}
          onClose={() => setShowKYC(false)}
          onComplete={(tier) => {
            setShowKYC(false);
            if (onUserUpdate) onUserUpdate({ ...user, kyc_tier: tier });
            checkKYC();
          }}
        />
      )}
      {showPhoneVerify && (
        <PhoneVerifyModal
          onClose={() => setShowPhoneVerify(false)}
          onVerified={async () => {
            setShowPhoneVerify(false);
            const { data } = await users.getProfile();
            if (data && onUserUpdate) onUserUpdate(data);
          }}
        />
      )}
      {showAudit && (
        <AuditModal
          tx={showAudit}
          onClose={() => setShowAudit(null)}
          onApprove={async () => {
            const res = await transactions.updateStatus(
              showAudit.realId,
              "approved",
            );
            if (res?.error) {
              alert(res.error);
              return;
            }
            fetchDashboardData();
          }}
          onRevision={async () => {
            const res = await transactions.updateStatus(
              showAudit.realId,
              "revision",
            );
            if (res?.error) {
              alert(res.error);
              return;
            }
            fetchDashboardData();
          }}
        />
      )}
      {showDispute && (
        <DisputeModal
          tx={showDispute}
          onClose={() => setShowDispute(null)}
          onSubmit={() => {
            fetchDashboardData();
          }}
        />
      )}
      {showContract && (
        <ContractModal
          tx={showContract}
          scope={showContract?.scope_json || scope}
          user={user}
          onClose={() => setShowContract(null)}
          onScopeUpdated={(updatedTx) => {
            if (updatedTx) setShowContract(updatedTx);
            fetchDashboardData();
          }}
        />
      )}
      {showScope && (
        <ScopeModal
          catLabel={CATS.find((c) => c.id === nf.type)?.label || "Software"}
          currentAmount={nf.amount}
          onClose={() => setShowScope(false)}
          onApply={(s) => {
            setScope(s);
            setNf((p) => ({
              ...p,
              title: s.title || p.title,
              milestones: String(
                s.milestones_count || s.milestones?.length || 2,
              ),
              days: String(s.review_days || 3),
              amount: s.amount ? String(s.amount) : p.amount,
            }));
          }}
        />
      )}
      {showReview && (
        <ReviewModal
          tx={showReview}
          onClose={() => setShowReview(null)}
          onSubmit={fetchDashboardData}
        />
      )}

      {/* Mobile Bottom Nav */}
      <nav
        className="mbb"
        style={{
          display: "none",
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          background: "#fbf9fc",
          borderTop: "1px solid #c5c6cf",
          justifyContent: "space-around",
          alignItems: "center",
          height: 66,
          padding: "0 4px",
        }}
      >
        {TABS.slice(0, 5).map(([k, icon, label]) => (
          <button
            key={k}
            onClick={() => switchTab(k)}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 2,
              padding: "5px 6px",
              color: tab === k ? "#001637" : "#44474e",
              flex: 1,
              borderTop:
                tab === k ? "2px solid #001637" : "2px solid transparent",
            }}
          >
            <span
              className="msym"
              style={{ fontSize: 22, color: tab === k ? "#001637" : "#75777f" }}
            >
              {icon}
            </span>
            <span
              style={{
                fontSize: 9.5,
                fontWeight: tab === k ? 700 : 500,
                whiteSpace: "nowrap",
              }}
            >
              {label}
            </span>
          </button>
        ))}
      </nav>
    </div>
  );
}
