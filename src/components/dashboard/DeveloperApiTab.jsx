import { useState, useEffect } from "react";
import { developer } from "../../utils/api";

// ─── UTILITY HELPERS ──────────────────────────────────────────────

/**
 * Masks an API key for safe presentation (e.g. lmb_live_8f39••••••••••••••••).
 */
function maskKey(keyStr) {
  if (!keyStr || typeof keyStr !== "string") return "••••••••••••••••••••••••";
  if (keyStr.length <= 12) return keyStr.slice(0, 4) + "••••••••";
  const prefix = keyStr.slice(0, 10);
  return `${prefix}${"•".repeat(Math.min(24, Math.max(12, keyStr.length - 10)))}`;
}

/**
 * Masks a webhook secret.
 */
function maskSecret(secretStr) {
  if (!secretStr || typeof secretStr !== "string") return "whsec_••••••••••••••••";
  const prefix = secretStr.slice(0, 8);
  return `${prefix}${"•".repeat(Math.min(20, Math.max(12, secretStr.length - 8)))}`;
}

export default function DeveloperApiTab() {
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Navigation: "overview" | "keys" | "sandbox" | "reference" | "quickstart"
  const [activeSubTab, setActiveSubTab] = useState("keys");

  // Key Visibility toggles (keyed by id)
  const [revealedKeys, setRevealedKeys] = useState({});
  const [revealedSecrets, setRevealedSecrets] = useState({});

  // Environment filter for Keys tab ("all" | "test" | "live")
  const [keyEnvFilter, setKeyEnvFilter] = useState("all");

  // Sandbox Environment ("test" | "live")
  const [sandboxEnv, setSandboxEnv] = useState("test");

  // Sandbox Action / Endpoint Selector ("create" | "get" | "list" | "release" | "dispute")
  const [sandboxAction, setSandboxAction] = useState("create");

  // Create Key Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [keyName, setKeyName] = useState("");
  const [keyEnv, setKeyEnv] = useState("test");
  const [newKeyData, setNewKeyData] = useState(null);
  const [creating, setCreating] = useState(false);

  // Webhook Modal
  const [webhookModalKey, setWebhookModalKey] = useState(null);
  const [webhookUrlInput, setWebhookUrlInput] = useState("");
  const [savingWebhook, setSavingWebhook] = useState(false);
  const [testingWebhook, setTestingWebhook] = useState(false);
  const [webhookTestResult, setWebhookTestResult] = useState(null);

  // Sandbox Forms
  const [sandboxKey, setSandboxKey] = useState("");
  
  // 1. Create Form
  const [sandboxForm, setSandboxForm] = useState({
    title: "Website Development Contract",
    amount: "250",
    currency: "USD",
    buyerEmail: "client@company.com",
    sellerEmail: "freelancer@agency.com",
    inspectionPeriodDays: 3,
  });

  // 2. Get Form
  const [sandboxGetId, setSandboxGetId] = useState("15");

  // 3. List Form
  const [sandboxListQuery, setSandboxListQuery] = useState({
    page: 1,
    limit: 20,
    status: "",
  });

  // 4. Release Form
  const [sandboxReleaseForm, setSandboxReleaseForm] = useState({
    id: "15",
    reason: "Deliverables approved and accepted by buyer",
  });

  // 5. Dispute Form
  const [sandboxDisputeForm, setSandboxDisputeForm] = useState({
    id: "15",
    reason: "Delivered work does not match agreed specifications",
    evidenceUrl: "https://yourapp.com/evidence/case_15.pdf",
  });

  const [sandboxLoading, setSandboxLoading] = useState(false);
  const [sandboxResponse, setSandboxResponse] = useState(null);
  const [sandboxSnippetTab, setSandboxSnippetTab] = useState("curl"); // "curl" | "fetch"

  // API Reference Selected Endpoint
  const [selectedEndpoint, setSelectedEndpoint] = useState("post-escrows");

  // Quickstart Snippet Language
  const [codeLang, setCodeLang] = useState("curl"); // "curl" | "node" | "python" | "php"
  const [copied, setCopied] = useState("");

  const copyToClipboard = (text, label) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(""), 2000);
  };

  const toggleRevealKey = (id) => {
    setRevealedKeys((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleRevealSecret = (id) => {
    setRevealedSecrets((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const fetchKeys = async () => {
    setLoading(true);
    try {
      const { data } = await developer.getKeys();
      const list = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
      setKeys(list);
      if (list.length > 0 && !sandboxKey) {
        const testKey = list.find((k) => k.environment === "test") || list[0];
        setSandboxKey(testKey.publicKey);
      }
    } catch (e) {
      console.error("Failed to load API keys:", e);
      setKeys([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const { data } = await developer.getKeys();
        if (isMounted) {
          const list = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
          setKeys(list);
          if (list.length > 0) {
            const testKey = list.find((k) => k.environment === "test") || list[0];
            setSandboxKey(testKey.publicKey);
          }
        }
      } catch (e) {
        console.error("Failed to load API keys:", e);
        if (isMounted) setKeys([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  // Filter keys according to active sandbox env
  const keysForSandbox = keys.filter((k) => k.environment === sandboxEnv);

  const handleCreateKey = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const { data, error } = await developer.createKey(keyName || "Default App", keyEnv);
      if (error) {
        alert(error);
        return;
      }
      const keyObj = data?.data || data;
      setNewKeyData(keyObj);
      fetchKeys();
    } catch (err) {
      alert(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleRevokeKey = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to revoke this API key? External platforms using this key will immediately receive 401 Unauthorized."
      )
    ) {
      return;
    }
    try {
      await developer.revokeKey(id);
      fetchKeys();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSaveWebhook = async (e) => {
    e.preventDefault();
    if (!webhookModalKey) return;
    setSavingWebhook(true);
    try {
      const { error } = await developer.updateWebhook(webhookModalKey.id, webhookUrlInput);
      if (error) {
        alert(error);
        return;
      }
      setWebhookModalKey(null);
      fetchKeys();
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingWebhook(false);
    }
  };

  const handleTestWebhook = async (id) => {
    setTestingWebhook(true);
    setWebhookTestResult(null);
    try {
      const { data, error } = await developer.testWebhook(id);
      if (error) {
        setWebhookTestResult({ success: false, message: error });
      } else {
        setWebhookTestResult({
          success: true,
          message: `Test ping dispatched successfully. HTTP Status: ${data?.result?.status || 200}`,
        });
      }
    } catch (err) {
      setWebhookTestResult({ success: false, message: err.message });
    } finally {
      setTestingWebhook(false);
    }
  };

  const handleRunSandbox = async (e) => {
    e.preventDefault();
    if (!sandboxKey) {
      alert("Please select an active API key or generate one first.");
      return;
    }
    setSandboxLoading(true);
    setSandboxResponse(null);

    // Dynamic API Base URL resolution via environment or fallback
    const apiBase = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

    let url = "";
    let method = "POST";
    let body = null;

    try {
      if (sandboxAction === "create") {
        url = `${apiBase}/v1/escrows`;
        method = "POST";
        body = JSON.stringify({
          title: sandboxForm.title,
          amount: parseFloat(sandboxForm.amount),
          currency: sandboxForm.currency,
          buyerEmail: sandboxForm.buyerEmail,
          sellerEmail: sandboxForm.sellerEmail,
          inspectionPeriodDays: parseInt(sandboxForm.inspectionPeriodDays, 10),
        });
      } else if (sandboxAction === "get") {
        const idOrCode = (sandboxGetId || "").trim();
        if (!idOrCode) throw new Error("Transaction ID or Txn Code is required.");
        url = `${apiBase}/v1/escrows/${encodeURIComponent(idOrCode)}`;
        method = "GET";
      } else if (sandboxAction === "list") {
        const params = new URLSearchParams();
        if (sandboxListQuery.page) params.set("page", sandboxListQuery.page);
        if (sandboxListQuery.limit) params.set("limit", sandboxListQuery.limit);
        if (sandboxListQuery.status) params.set("status", sandboxListQuery.status);
        url = `${apiBase}/v1/escrows?${params.toString()}`;
        method = "GET";
      } else if (sandboxAction === "release") {
        const idOrCode = (sandboxReleaseForm.id || "").trim();
        if (!idOrCode) throw new Error("Transaction ID is required to release funds.");
        url = `${apiBase}/v1/escrows/${encodeURIComponent(idOrCode)}/release`;
        method = "POST";
        body = JSON.stringify({
          reason: sandboxReleaseForm.reason || "Approved by buyer",
        });
      } else if (sandboxAction === "dispute") {
        const idOrCode = (sandboxDisputeForm.id || "").trim();
        if (!idOrCode) throw new Error("Transaction ID is required to dispute.");
        url = `${apiBase}/v1/escrows/${encodeURIComponent(idOrCode)}/dispute`;
        method = "POST";
        body = JSON.stringify({
          reason: sandboxDisputeForm.reason || "Dispute raised via API",
          evidenceUrl: sandboxDisputeForm.evidenceUrl || null,
        });
      }

      const headers = {
        "Authorization": `Bearer ${sandboxKey}`,
      };
      if (body) {
        headers["Content-Type"] = "application/json";
      }

      const response = await fetch(url, {
        method,
        headers,
        body,
      });

      const data = await response.json();
      setSandboxResponse({
        status: response.status,
        statusText: response.statusText || (response.ok ? "OK" : "Bad Request"),
        ok: response.ok,
        data,
      });

      // If a deal was created successfully, auto-fill the transaction ID for the other action forms!
      if (sandboxAction === "create" && response.ok && data?.data?.id) {
        const newId = String(data.data.id);
        setSandboxGetId(newId);
        setSandboxReleaseForm((prev) => ({ ...prev, id: newId }));
        setSandboxDisputeForm((prev) => ({ ...prev, id: newId }));
      }
    } catch (err) {
      setSandboxResponse({
        status: 0,
        statusText: "Error",
        ok: false,
        data: {
          error: {
            code: "REQUEST_FAILED",
            message: err.message || "Failed to complete request.",
          },
        },
      });
    } finally {
      setSandboxLoading(false);
    }
  };

  const filteredKeys = keys.filter((k) => {
    if (keyEnvFilter === "all") return true;
    return k.environment === keyEnvFilter;
  });

  return (
    <div style={{ animation: "fadeIn .2s ease", maxWidth: 1200, margin: "0 auto" }}>
      {/* ─── HEADER ─── */}
      <div
        style={{
          marginBottom: 24,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 16,
        }}
      >
        <div>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: "#e8edf5",
              color: "#001637",
              padding: "4px 10px",
              borderRadius: 8,
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: "0.04em",
              marginBottom: 8,
            }}
          >
            <span className="msym" style={{ fontSize: 16, color: "#006c47" }}>
              api
            </span>
            B2B TRANSACTIONS API
          </div>
          <h2 style={{ fontSize: 26, fontWeight: 800, color: "#001637", margin: 0, letterSpacing: "-0.02em" }}>
            Developer Platform & API Integration
          </h2>
          <p style={{ color: "#555b68", fontSize: 14.5, margin: "6px 0 0", maxWidth: 720, lineHeight: 1.5 }}>
            Incorporate Lumbrr’s transaction infrastructure into marketplaces, e-commerce stores, freelance platforms, and
            custom applications.
          </p>
        </div>

        <button
          onClick={() => {
            setKeyName("");
            setKeyEnv("test");
            setNewKeyData(null);
            setShowCreateModal(true);
          }}
          style={{
            background: "#006c47",
            color: "#fff",
            border: "none",
            borderRadius: 10,
            padding: "11px 22px",
            fontSize: 14,
            fontWeight: 700,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            boxShadow: "0 4px 14px rgba(0,108,71,0.25)",
            transition: "transform 0.15s ease, background 0.15s ease",
          }}
        >
          <span className="msym" style={{ fontSize: 18 }}>
            add_key
          </span>
          Generate API Key
        </button>
      </div>

      {/* ─── PRIMARY SUB-NAVIGATION ─── */}
      <div
        style={{
          display: "flex",
          gap: 4,
          borderBottom: "1px solid #e2e8f0",
          marginBottom: 24,
          overflowX: "auto",
          paddingBottom: 2,
        }}
      >
        {[
          { id: "overview", label: "API Overview", icon: "dashboard" },
          { id: "keys", label: "API Keys & Webhooks", icon: "vpn_key" },
          { id: "sandbox", label: "Interactive Sandbox", icon: "play_circle" },
          { id: "reference", label: "API Reference", icon: "menu_book" },
          { id: "quickstart", label: "Quick Start Guide", icon: "code" },
        ].map((tab) => {
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              style={{
                padding: "11px 18px",
                border: "none",
                borderBottom: isActive ? "2.5px solid #006c47" : "2.5px solid transparent",
                background: "transparent",
                color: isActive ? "#001637" : "#64748b",
                fontWeight: isActive ? 700 : 500,
                fontSize: 14,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 8,
                whiteSpace: "nowrap",
                transition: "color 0.15s, border-color 0.15s",
              }}
            >
              <span className="msym" style={{ fontSize: 18, color: isActive ? "#006c47" : "inherit" }}>
                {tab.icon}
              </span>
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* ─── TAB 1: API OVERVIEW ─────────────────────────────────────────── */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {activeSubTab === "overview" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {/* Banner Hero */}
          <div
            style={{
              background: "linear-gradient(135deg, #001637 0%, #002b66 100%)",
              borderRadius: 16,
              padding: "28px 32px",
              color: "#fff",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div style={{ position: "relative", zIndex: 2, maxWidth: 680 }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  background: "rgba(255,255,255,0.12)",
                  padding: "4px 10px",
                  borderRadius: 6,
                  fontSize: 12,
                  fontWeight: 700,
                  marginBottom: 12,
                  color: "#82f9be",
                }}
              >
                <span className="msym" style={{ fontSize: 16 }}>
                  verified_user
                </span>
                PRODUCTION-GRADE TRANSACTION INFRASTRUCTURE
              </div>
              <h3 style={{ fontSize: 24, fontWeight: 800, margin: "0 0 10px", color: "#fff", letterSpacing: "-0.01em" }}>
                B2B Transaction Engine for Any Platform
              </h3>
              <p style={{ fontSize: 14.5, lineHeight: 1.6, color: "rgba(255,255,255,0.85)", margin: "0 0 20px" }}>
                Automate milestone funding, programmatic releases, dispute handling, and real-time webhook
                notifications with simple, authenticated REST endpoints.
              </p>

              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <button
                  onClick={() => setActiveSubTab("sandbox")}
                  style={{
                    background: "#006c47",
                    color: "#fff",
                    border: "none",
                    borderRadius: 8,
                    padding: "10px 18px",
                    fontWeight: 700,
                    fontSize: 13.5,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <span className="msym" style={{ fontSize: 18 }}>
                    play_arrow
                  </span>
                  Open Interactive Sandbox
                </button>

                <button
                  onClick={() => setActiveSubTab("reference")}
                  style={{
                    background: "rgba(255,255,255,0.12)",
                    color: "#fff",
                    border: "1px solid rgba(255,255,255,0.2)",
                    borderRadius: 8,
                    padding: "10px 18px",
                    fontWeight: 700,
                    fontSize: 13.5,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <span className="msym" style={{ fontSize: 18 }}>
                    menu_book
                  </span>
                  Explore API Reference
                </button>
              </div>
            </div>
          </div>

          {/* Value Props Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16 }}>
            {[
              {
                icon: "lock_clock",
                title: "Automated Milestone Controls",
                desc: "Funds are verified through our payment partner and released upon buyer approval or review completion.",
              },
              {
                icon: "currency_exchange",
                title: "Multi-Currency Ready",
                desc: "Supports USD, NGN, GBP, and EUR with instant real-time currency conversion rates.",
              },
              {
                icon: "webhook",
                title: "HMAC Signed Webhooks",
                desc: "Receive instantaneous webhook dispatches for deal creation, funding, release, and disputes.",
              },
              {
                icon: "gavel",
                title: "Arbitration & Disputes",
                desc: "Trigger programmatic disputes with evidence URLs backed by the Lumbrr mediation team.",
              },
            ].map((card, i) => (
              <div
                key={i}
                style={{
                  background: "#fff",
                  borderRadius: 14,
                  border: "1px solid #e2e8f0",
                  padding: "20px",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.02)",
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    background: "#e8edf5",
                    color: "#001637",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginBottom: 14,
                  }}
                >
                  <span className="msym" style={{ fontSize: 22, color: "#006c47" }}>
                    {card.icon}
                  </span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 16, color: "#001637", marginBottom: 6 }}>{card.title}</div>
                <p style={{ fontSize: 13, color: "#64748b", margin: 0, lineHeight: 1.5 }}>{card.desc}</p>
              </div>
            ))}
          </div>

          {/* Integration Lifecycle Steps */}
          <div
            style={{
              background: "#fff",
              borderRadius: 16,
              border: "1px solid #e2e8f0",
              padding: "24px 28px",
            }}
          >
            <h4 style={{ fontSize: 17, fontWeight: 800, color: "#001637", margin: "0 0 16px" }}>
              Standard Integration Flow
            </h4>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
              {[
                {
                  step: "01",
                  title: "Create Transaction",
                  desc: "Call POST /api/v1/escrows with buyer/seller emails, amount, and milestone parameters.",
                },
                {
                  step: "02",
                  title: "Direct Buyer Checkout",
                  desc: "Redirect your buyer to the returned paymentUrl (Paystack/Card/Bank) to fund the transaction.",
                },
                {
                  step: "03",
                  title: "Webhook Notification",
                  desc: "Your server receives escrow.created / escrow.funded webhooks to unlock work/shipment.",
                },
                {
                  step: "04",
                  title: "Release Payout",
                  desc: "Call POST /api/v1/escrows/{id}/release to disburse funds to the seller once verified.",
                },
              ].map((st, idx) => (
                <div
                  key={idx}
                  style={{
                    background: "#f8fafc",
                    borderRadius: 12,
                    border: "1px solid #e2e8f0",
                    padding: "16px",
                    position: "relative",
                  }}
                >
                  <div style={{ fontSize: 11, fontWeight: 800, color: "#006c47", letterSpacing: "0.08em" }}>
                    STEP {st.step}
                  </div>
                  <div style={{ fontSize: 14.5, fontWeight: 700, color: "#001637", margin: "4px 0 6px" }}>
                    {st.title}
                  </div>
                  <div style={{ fontSize: 12.5, color: "#64748b", lineHeight: 1.45 }}>{st.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* ─── TAB 2: API KEYS & WEBHOOKS ─────────────────────────────────── */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {activeSubTab === "keys" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {/* Filter & Subheader Strip */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 12,
            }}
          >
            <div style={{ display: "flex", gap: 8 }}>
              {[
                { id: "all", label: "All Keys" },
                { id: "test", label: "Sandbox (Test)" },
                { id: "live", label: "Production (Live)" },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setKeyEnvFilter(f.id)}
                  style={{
                    padding: "6px 14px",
                    borderRadius: 8,
                    border: "1px solid",
                    borderColor: keyEnvFilter === f.id ? "#001637" : "#cbd5e1",
                    background: keyEnvFilter === f.id ? "#001637" : "#fff",
                    color: keyEnvFilter === f.id ? "#fff" : "#475569",
                    fontSize: 12.5,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div style={{ fontSize: 13, color: "#64748b", display: "flex", alignItems: "center", gap: 6 }}>
              <span className="msym" style={{ fontSize: 18, color: "#006c47" }}>
                shield
              </span>
              Standard Rate Limit: <strong>120 requests/minute</strong>
            </div>
          </div>

          {loading ? (
            <div style={{ padding: "48px", textAlign: "center", color: "#64748b" }}>Loading API Credentials...</div>
          ) : filteredKeys.length === 0 ? (
            <div
              style={{
                background: "#fff",
                border: "1px solid #e2e8f0",
                borderRadius: 16,
                padding: "48px 24px",
                textAlign: "center",
              }}
            >
              <span className="msym" style={{ fontSize: 48, color: "#cbd5e1", display: "block", marginBottom: 12 }}>
                vpn_key
              </span>
              <div style={{ fontWeight: 800, fontSize: 18, color: "#001637", marginBottom: 6 }}>
                No {keyEnvFilter !== "all" ? keyEnvFilter.toUpperCase() : ""} API Keys Found
              </div>
              <p style={{ color: "#64748b", fontSize: 14, maxWidth: 440, margin: "0 auto 20px" }}>
                Generate your API key credentials to integrate Lumbrr transactions into your external checkout or app.
              </p>
              <button
                onClick={() => {
                  setKeyName("");
                  setKeyEnv("test");
                  setNewKeyData(null);
                  setShowCreateModal(true);
                }}
                style={{
                  background: "#006c47",
                  color: "#fff",
                  border: "none",
                  borderRadius: 10,
                  padding: "10px 24px",
                  fontSize: 14,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Generate API Key
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {filteredKeys.map((k) => {
                const isLive = k.environment === "live";
                const isRevealed = !!revealedKeys[k.id];
                const isSecretRevealed = !!revealedSecrets[k.id];
                const displayKey = isRevealed ? k.publicKey : maskKey(k.publicKey);

                return (
                  <div
                    key={k.id}
                    style={{
                      background: "#fff",
                      border: "1px solid #e2e8f0",
                      borderRadius: 16,
                      padding: "22px 24px",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
                    }}
                  >
                    {/* Key Header */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        flexWrap: "wrap",
                        gap: 12,
                        marginBottom: 16,
                      }}
                    >
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <span style={{ fontWeight: 800, fontSize: 16.5, color: "#001637" }}>{k.name}</span>
                          <span
                            style={{
                              fontSize: 11,
                              fontWeight: 800,
                              padding: "3px 9px",
                              borderRadius: 12,
                              background: isLive ? "#dcfce7" : "#e0f2fe",
                              color: isLive ? "#15803d" : "#0369a1",
                              letterSpacing: "0.03em",
                            }}
                          >
                            {isLive ? "LIVE ENVIRONMENT" : "TEST ENVIRONMENT"}
                          </span>
                        </div>
                        <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>
                          Created: {new Date(k.createdAt).toLocaleDateString()} · Rate Limit:{" "}
                          <strong>{k.rateLimitPerMin || 120} requests/minute</strong>
                        </div>
                      </div>

                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          onClick={() => {
                            setWebhookModalKey(k);
                            setWebhookUrlInput(k.webhookUrl || "");
                            setWebhookTestResult(null);
                          }}
                          style={{
                            background: "#f8fafc",
                            color: "#001637",
                            border: "1px solid #cbd5e1",
                            borderRadius: 8,
                            padding: "6px 12px",
                            fontSize: 13,
                            fontWeight: 600,
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                          }}
                        >
                          <span className="msym" style={{ fontSize: 16, color: "#006c47" }}>
                            webhook
                          </span>
                          {k.webhookUrl ? "Configure Webhook" : "Set Webhook"}
                        </button>

                        <button
                          onClick={() => handleRevokeKey(k.id)}
                          style={{
                            background: "transparent",
                            color: "#dc2626",
                            border: "1px solid #fecaca",
                            borderRadius: 8,
                            padding: "6px 12px",
                            fontSize: 13,
                            fontWeight: 600,
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <span className="msym" style={{ fontSize: 16 }}>
                            delete
                          </span>
                          Revoke
                        </button>
                      </div>
                    </div>

                    {/* Public Key Display (Masked by default) */}
                    <div
                      style={{
                        background: "#f8fafc",
                        borderRadius: 10,
                        padding: "12px 16px",
                        border: "1px solid #e2e8f0",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 12,
                        flexWrap: "wrap",
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 11, fontWeight: 800, color: "#64748b", letterSpacing: "0.04em" }}>
                          {isLive ? "LIVE PUBLIC API KEY" : "SANDBOX PUBLIC API KEY"}
                        </div>
                        <div
                          style={{
                            fontFamily: "Consolas, monospace",
                            fontSize: 13.5,
                            color: "#001637",
                            fontWeight: 700,
                            marginTop: 3,
                          }}
                        >
                          {displayKey}
                        </div>
                      </div>

                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          onClick={() => toggleRevealKey(k.id)}
                          style={{
                            background: "#fff",
                            border: "1px solid #cbd5e1",
                            borderRadius: 6,
                            padding: "6px 10px",
                            fontSize: 12,
                            fontWeight: 600,
                            color: "#475569",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <span className="msym" style={{ fontSize: 16 }}>
                            {isRevealed ? "visibility_off" : "visibility"}
                          </span>
                          {isRevealed ? "Hide" : "Reveal"}
                        </button>

                        <button
                          onClick={() => copyToClipboard(k.publicKey, `key-${k.id}`)}
                          style={{
                            background: "#001637",
                            color: "#fff",
                            border: "none",
                            borderRadius: 6,
                            padding: "6px 12px",
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          <span className="msym" style={{ fontSize: 16 }}>
                            content_copy
                          </span>
                          {copied === `key-${k.id}` ? "Copied!" : "Copy Key"}
                        </button>
                      </div>
                    </div>

                    {/* Webhook Status Strip */}
                    {k.webhookUrl && (
                      <div
                        style={{
                          marginTop: 12,
                          fontSize: 12.5,
                          color: "#334155",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 8,
                          background: "#f1f5f9",
                          padding: "10px 14px",
                          borderRadius: 8,
                          flexWrap: "wrap",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span className="msym" style={{ fontSize: 18, color: "#006c47" }}>
                            check_circle
                          </span>
                          <span>
                            Active Webhook Endpoint: <strong>{k.webhookUrl}</strong>
                          </span>
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ fontSize: 11, color: "#64748b" }}>
                            Signing Secret:{" "}
                            <code>
                              {isSecretRevealed ? k.webhookSecret : maskSecret(k.webhookSecret)}
                            </code>
                          </span>
                          <button
                            onClick={() => toggleRevealSecret(k.id)}
                            style={{
                              background: "transparent",
                              border: "none",
                              cursor: "pointer",
                              color: "#006c47",
                              fontSize: 11,
                              fontWeight: 700,
                            }}
                          >
                            {isSecretRevealed ? "Hide" : "Show"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* ─── TAB 3: INTERACTIVE SANDBOX ─────────────────────────────────── */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {activeSubTab === "sandbox" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {/* Environment Selector Strip */}
          <div
            style={{
              background: "#fff",
              borderRadius: 14,
              border: "1px solid #e2e8f0",
              padding: "16px 20px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 14,
            }}
          >
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#64748b", letterSpacing: "0.05em" }}>
                TARGET ENVIRONMENT
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                {[
                  { id: "test", label: "Sandbox (Test)", badge: "TEST ENVIRONMENT", color: "#0284c7" },
                  { id: "live", label: "Production (Live)", badge: "LIVE ENVIRONMENT", color: "#16a34a" },
                ].map((env) => (
                  <button
                    key={env.id}
                    onClick={() => {
                      setSandboxEnv(env.id);
                      const matching = keys.find((k) => k.environment === env.id);
                      if (matching) setSandboxKey(matching.publicKey);
                    }}
                    style={{
                      padding: "8px 16px",
                      borderRadius: 8,
                      border: sandboxEnv === env.id ? `2px solid ${env.color}` : "1px solid #cbd5e1",
                      background: sandboxEnv === env.id ? "#f8fafc" : "#fff",
                      color: sandboxEnv === env.id ? "#001637" : "#64748b",
                      fontWeight: 700,
                      fontSize: 13,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: sandboxEnv === env.id ? env.color : "#cbd5e1",
                      }}
                    />
                    {env.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Warning / Indicator */}
            {sandboxEnv === "live" ? (
              <div
                style={{
                  background: "#fffbeb",
                  border: "1px solid #fef3c7",
                  padding: "10px 14px",
                  borderRadius: 8,
                  fontSize: 12.5,
                  color: "#92400e",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  maxWidth: 500,
                }}
              >
                <span className="msym" style={{ fontSize: 18, color: "#d97706" }}>
                  warning
                </span>
                <span>
                  <strong>Live requests may create real transactions</strong> and affect real user accounts.
                </span>
              </div>
            ) : (
              <div
                style={{
                  background: "#f0fdf4",
                  border: "1px solid #bbf7d0",
                  padding: "10px 14px",
                  borderRadius: 8,
                  fontSize: 12.5,
                  color: "#15803d",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <span className="msym" style={{ fontSize: 18, color: "#16a34a" }}>
                  science
                </span>
                <span>
                  <strong>Sandbox Active:</strong> Simulated requests will not create or modify real financial records.
                </span>
              </div>
            )}
          </div>

          {/* Action / Endpoint Selector Strip */}
          <div
            style={{
              background: "#fff",
              borderRadius: 14,
              border: "1px solid #e2e8f0",
              padding: "14px 20px",
              display: "flex",
              alignItems: "center",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 800, color: "#64748b", textTransform: "uppercase" }}>
              Action:
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {[
                { id: "create", method: "POST", label: "Create Escrow", path: "/api/v1/escrows" },
                { id: "get", method: "GET", label: "Get Escrow Details", path: "/api/v1/escrows/:id" },
                { id: "list", method: "GET", label: "List Escrows", path: "/api/v1/escrows" },
                { id: "release", method: "POST", label: "Release Funds", path: "/api/v1/escrows/:id/release" },
                { id: "dispute", method: "POST", label: "Raise Dispute", path: "/api/v1/escrows/:id/dispute" },
              ].map((act) => {
                const isSelected = sandboxAction === act.id;
                return (
                  <button
                    key={act.id}
                    onClick={() => {
                      setSandboxAction(act.id);
                      setSandboxResponse(null);
                    }}
                    style={{
                      padding: "7px 14px",
                      borderRadius: 8,
                      border: isSelected ? "1.5px solid #001637" : "1px solid #cbd5e1",
                      background: isSelected ? "#001637" : "#fff",
                      color: isSelected ? "#fff" : "#334155",
                      fontWeight: 700,
                      fontSize: 12.5,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      transition: "all 0.15s ease",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "monospace",
                        fontSize: 10,
                        fontWeight: 800,
                        padding: "1px 5px",
                        borderRadius: 4,
                        background: isSelected
                          ? act.method === "POST"
                            ? "#006c47"
                            : "#0284c7"
                          : "#f1f5f9",
                        color: isSelected ? "#fff" : "#475569",
                      }}
                    >
                      {act.method}
                    </span>
                    {act.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sandbox Main Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: 24 }}>
            {/* Form Column */}
            <div
              style={{
                background: "#fff",
                borderRadius: 16,
                border: "1px solid #e2e8f0",
                padding: "24px",
                boxShadow: "0 2px 10px rgba(0,0,0,0.02)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <h3 style={{ fontSize: 17, fontWeight: 800, color: "#001637", margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
                  <span className="msym" style={{ color: "#006c47" }}>
                    tune
                  </span>
                  {sandboxAction === "create" && "Test Escrow Creation Request"}
                  {sandboxAction === "get" && "Fetch Escrow Details"}
                  {sandboxAction === "list" && "List Platform Escrows"}
                  {sandboxAction === "release" && "Programmatically Release Funds"}
                  {sandboxAction === "dispute" && "Raise Escrow Dispute"}
                </h3>

                <span
                  style={{
                    fontFamily: "monospace",
                    fontSize: 11.5,
                    fontWeight: 700,
                    background: "#e8edf5",
                    color: "#001637",
                    padding: "3px 8px",
                    borderRadius: 6,
                  }}
                >
                  {sandboxAction === "create" && "POST /api/v1/escrows"}
                  {sandboxAction === "get" && "GET /api/v1/escrows/:id"}
                  {sandboxAction === "list" && "GET /api/v1/escrows"}
                  {sandboxAction === "release" && "POST /api/v1/escrows/:id/release"}
                  {sandboxAction === "dispute" && "POST /api/v1/escrows/:id/dispute"}
                </span>
              </div>

              <form onSubmit={handleRunSandbox} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, color: "#475569", display: "block", marginBottom: 4 }}>
                    Select {sandboxEnv === "live" ? "Live" : "Sandbox"} API Key
                  </label>
                  {keysForSandbox.length === 0 ? (
                    <div style={{ fontSize: 12, color: "#dc2626", background: "#fef2f2", padding: "8px 12px", borderRadius: 8 }}>
                      No {sandboxEnv.toUpperCase()} keys generated. Go to <strong>API Keys & Webhooks</strong> to create one.
                    </div>
                  ) : (
                    <select
                      value={sandboxKey}
                      onChange={(e) => setSandboxKey(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        borderRadius: 8,
                        border: "1px solid #cbd5e1",
                        fontSize: 13,
                        background: "#fff",
                      }}
                    >
                      {keysForSandbox.map((k) => (
                        <option key={k.id} value={k.publicKey}>
                          {k.name} ({k.environment}) - {maskKey(k.publicKey)}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                {/* ─── ACTION 1: CREATE ─── */}
                {sandboxAction === "create" && (
                  <>
                    <div>
                      <label style={{ fontSize: 12, fontWeight: 700, color: "#475569", display: "block", marginBottom: 4 }}>
                        Transaction Title
                      </label>
                      <input
                        type="text"
                        value={sandboxForm.title}
                        onChange={(e) => setSandboxForm({ ...sandboxForm, title: e.target.value })}
                        style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13.5 }}
                        required
                      />
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                      <div>
                        <label style={{ fontSize: 12, fontWeight: 700, color: "#475569", display: "block", marginBottom: 4 }}>
                          Amount
                        </label>
                        <input
                          type="number"
                          step="any"
                          value={sandboxForm.amount}
                          onChange={(e) => setSandboxForm({ ...sandboxForm, amount: e.target.value })}
                          style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13.5 }}
                          required
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 12, fontWeight: 700, color: "#475569", display: "block", marginBottom: 4 }}>
                          Currency
                        </label>
                        <select
                          value={sandboxForm.currency}
                          onChange={(e) => setSandboxForm({ ...sandboxForm, currency: e.target.value })}
                          style={{
                            width: "100%",
                            padding: "10px 12px",
                            borderRadius: 8,
                            border: "1px solid #cbd5e1",
                            fontSize: 13.5,
                            background: "#fff",
                          }}
                        >
                          <option value="USD">USD ($)</option>
                          <option value="NGN">NGN (₦)</option>
                          <option value="GBP">GBP (£)</option>
                          <option value="EUR">EUR (€)</option>
                        </select>
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                      <div>
                        <label style={{ fontSize: 12, fontWeight: 700, color: "#475569", display: "block", marginBottom: 4 }}>
                          Buyer Email
                        </label>
                        <input
                          type="email"
                          value={sandboxForm.buyerEmail}
                          onChange={(e) => setSandboxForm({ ...sandboxForm, buyerEmail: e.target.value })}
                          style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13.5 }}
                          required
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 12, fontWeight: 700, color: "#475569", display: "block", marginBottom: 4 }}>
                          Seller Email
                        </label>
                        <input
                          type="email"
                          value={sandboxForm.sellerEmail}
                          onChange={(e) => setSandboxForm({ ...sandboxForm, sellerEmail: e.target.value })}
                          style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13.5 }}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label style={{ fontSize: 12, fontWeight: 700, color: "#475569", display: "block", marginBottom: 4 }}>
                        Inspection Period (Days)
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="30"
                        value={sandboxForm.inspectionPeriodDays}
                        onChange={(e) => setSandboxForm({ ...sandboxForm, inspectionPeriodDays: e.target.value })}
                        style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13.5 }}
                        required
                      />
                    </div>
                  </>
                )}

                {/* ─── ACTION 2: GET DETAILS ─── */}
                {sandboxAction === "get" && (
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, color: "#475569", display: "block", marginBottom: 4 }}>
                      Transaction ID or Txn Code
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 15 or TXN-API-1790636607689-9259"
                      value={sandboxGetId}
                      onChange={(e) => setSandboxGetId(e.target.value)}
                      style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13.5 }}
                      required
                    />
                    <div style={{ fontSize: 11.5, color: "#64748b", marginTop: 4 }}>
                      Enter the numerical ID (e.g. <code>15</code>) or the generated transaction code.
                    </div>
                  </div>
                )}

                {/* ─── ACTION 3: LIST ─── */}
                {sandboxAction === "list" && (
                  <>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                      <div>
                        <label style={{ fontSize: 12, fontWeight: 700, color: "#475569", display: "block", marginBottom: 4 }}>
                          Status Filter
                        </label>
                        <select
                          value={sandboxListQuery.status}
                          onChange={(e) => setSandboxListQuery({ ...sandboxListQuery, status: e.target.value })}
                          style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13, background: "#fff" }}
                        >
                          <option value="">All Statuses</option>
                          <option value="pending">pending</option>
                          <option value="funded">funded</option>
                          <option value="inprogress">inprogress</option>
                          <option value="completed">completed</option>
                          <option value="disputed">disputed</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: 12, fontWeight: 700, color: "#475569", display: "block", marginBottom: 4 }}>
                          Limit
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="100"
                          value={sandboxListQuery.limit}
                          onChange={(e) => setSandboxListQuery({ ...sandboxListQuery, limit: parseInt(e.target.value, 10) || 20 })}
                          style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13.5 }}
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* ─── ACTION 4: RELEASE ─── */}
                {sandboxAction === "release" && (
                  <>
                    <div>
                      <label style={{ fontSize: 12, fontWeight: 700, color: "#475569", display: "block", marginBottom: 4 }}>
                        Transaction ID to Release
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 15 or TXN-API-1790636607689-9259"
                        value={sandboxReleaseForm.id}
                        onChange={(e) => setSandboxReleaseForm({ ...sandboxReleaseForm, id: e.target.value })}
                        style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13.5 }}
                        required
                      />
                    </div>

                    <div>
                      <label style={{ fontSize: 12, fontWeight: 700, color: "#475569", display: "block", marginBottom: 4 }}>
                        Release Approval Reason
                      </label>
                      <input
                        type="text"
                        value={sandboxReleaseForm.reason}
                        onChange={(e) => setSandboxReleaseForm({ ...sandboxReleaseForm, reason: e.target.value })}
                        style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13.5 }}
                        required
                      />
                    </div>
                  </>
                )}

                {/* ─── ACTION 5: DISPUTE ─── */}
                {sandboxAction === "dispute" && (
                  <>
                    <div>
                      <label style={{ fontSize: 12, fontWeight: 700, color: "#475569", display: "block", marginBottom: 4 }}>
                        Transaction ID to Dispute
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 15"
                        value={sandboxDisputeForm.id}
                        onChange={(e) => setSandboxDisputeForm({ ...sandboxDisputeForm, id: e.target.value })}
                        style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13.5 }}
                        required
                      />
                    </div>

                    <div>
                      <label style={{ fontSize: 12, fontWeight: 700, color: "#475569", display: "block", marginBottom: 4 }}>
                        Dispute Reason
                      </label>
                      <input
                        type="text"
                        value={sandboxDisputeForm.reason}
                        onChange={(e) => setSandboxDisputeForm({ ...sandboxDisputeForm, reason: e.target.value })}
                        style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13.5 }}
                        required
                      />
                    </div>

                    <div>
                      <label style={{ fontSize: 12, fontWeight: 700, color: "#475569", display: "block", marginBottom: 4 }}>
                        Evidence URL (Optional)
                      </label>
                      <input
                        type="url"
                        placeholder="https://storage.yourapp.com/evidence.pdf"
                        value={sandboxDisputeForm.evidenceUrl}
                        onChange={(e) => setSandboxDisputeForm({ ...sandboxDisputeForm, evidenceUrl: e.target.value })}
                        style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 13.5 }}
                      />
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  disabled={sandboxLoading || keysForSandbox.length === 0}
                  style={{
                    background: "#001637",
                    color: "#fff",
                    border: "none",
                    borderRadius: 10,
                    padding: "12px",
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: keysForSandbox.length === 0 ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    marginTop: 6,
                    opacity: keysForSandbox.length === 0 ? 0.6 : 1,
                  }}
                >
                  <span className="msym" style={{ fontSize: 18 }}>
                    send
                  </span>
                  {sandboxLoading ? "Executing Request..." : `Execute ${sandboxAction === "create" || sandboxAction === "release" || sandboxAction === "dispute" ? "POST" : "GET"}`}
                </button>
              </form>

              {/* Code preview snippet selector */}
              <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid #e2e8f0" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: "#64748b" }}>EQUIVALENT REQUEST SNIPPET</span>
                  <div style={{ display: "flex", gap: 6 }}>
                    {["curl", "fetch"].map((sn) => (
                      <button
                        key={sn}
                        type="button"
                        onClick={() => setSandboxSnippetTab(sn)}
                        style={{
                          background: sandboxSnippetTab === sn ? "#001637" : "#f1f5f9",
                          color: sandboxSnippetTab === sn ? "#fff" : "#475569",
                          border: "none",
                          borderRadius: 4,
                          padding: "2px 8px",
                          fontSize: 11,
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        {sn.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <pre
                  style={{
                    background: "#0b132b",
                    borderRadius: 8,
                    padding: "12px 14px",
                    color: "#38bdf8",
                    fontFamily: "Consolas, monospace",
                    fontSize: 12,
                    margin: 0,
                    overflowX: "auto",
                    lineHeight: 1.45,
                  }}
                >
                  {sandboxAction === "create" &&
                    (sandboxSnippetTab === "curl"
                      ? `curl -X POST https://api.lumbrr.com/api/v1/escrows \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "title": "${sandboxForm.title}",
    "amount": ${sandboxForm.amount || 250},
    "currency": "${sandboxForm.currency}",
    "buyerEmail": "${sandboxForm.buyerEmail}",
    "sellerEmail": "${sandboxForm.sellerEmail}",
    "inspectionPeriodDays": ${sandboxForm.inspectionPeriodDays || 3}
  }'`
                      : `const res = await fetch("https://api.lumbrr.com/api/v1/escrows", {
  method: "POST",
  headers: {
    "Authorization": "Bearer YOUR_API_KEY",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    title: "${sandboxForm.title}",
    amount: ${sandboxForm.amount || 250},
    currency: "${sandboxForm.currency}",
    buyerEmail: "${sandboxForm.buyerEmail}",
    sellerEmail: "${sandboxForm.sellerEmail}",
    inspectionPeriodDays: ${sandboxForm.inspectionPeriodDays || 3}
  })
});
const data = await res.json();`)}

                  {sandboxAction === "get" &&
                    (sandboxSnippetTab === "curl"
                      ? `curl -X GET https://api.lumbrr.com/api/v1/escrows/${sandboxGetId || ":id"} \\
  -H "Authorization: Bearer YOUR_API_KEY"`
                      : `const res = await fetch("https://api.lumbrr.com/api/v1/escrows/${sandboxGetId || ":id"}", {
  method: "GET",
  headers: { "Authorization": "Bearer YOUR_API_KEY" }
});
const data = await res.json();`)}

                  {sandboxAction === "list" &&
                    (sandboxSnippetTab === "curl"
                      ? `curl -X GET "https://api.lumbrr.com/api/v1/escrows?page=1&limit=20" \\
  -H "Authorization: Bearer YOUR_API_KEY"`
                      : `const res = await fetch("https://api.lumbrr.com/api/v1/escrows?page=1&limit=20", {
  method: "GET",
  headers: { "Authorization": "Bearer YOUR_API_KEY" }
});
const data = await res.json();`)}

                  {sandboxAction === "release" &&
                    (sandboxSnippetTab === "curl"
                      ? `curl -X POST https://api.lumbrr.com/api/v1/escrows/${sandboxReleaseForm.id || ":id"}/release \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{ "reason": "${sandboxReleaseForm.reason}" }'`
                      : `const res = await fetch("https://api.lumbrr.com/api/v1/escrows/${sandboxReleaseForm.id || ":id"}/release", {
  method: "POST",
  headers: {
    "Authorization": "Bearer YOUR_API_KEY",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({ reason: "${sandboxReleaseForm.reason}" })
});
const data = await res.json();`)}

                  {sandboxAction === "dispute" &&
                    (sandboxSnippetTab === "curl"
                      ? `curl -X POST https://api.lumbrr.com/api/v1/escrows/${sandboxDisputeForm.id || ":id"}/dispute \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "reason": "${sandboxDisputeForm.reason}",
    "evidenceUrl": "${sandboxDisputeForm.evidenceUrl}"
  }'`
                      : `const res = await fetch("https://api.lumbrr.com/api/v1/escrows/${sandboxDisputeForm.id || ":id"}/dispute", {
  method: "POST",
  headers: {
    "Authorization": "Bearer YOUR_API_KEY",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    reason: "${sandboxDisputeForm.reason}",
    evidenceUrl: "${sandboxDisputeForm.evidenceUrl}"
  })
});
const data = await res.json();`)}
                </pre>
              </div>
            </div>

            {/* Response Column */}
            <div
              style={{
                background: "#0b132b",
                borderRadius: 16,
                border: "1px solid #1c2541",
                padding: "20px",
                display: "flex",
                flexDirection: "column",
                minHeight: 440,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 12,
                  paddingBottom: 10,
                  borderBottom: "1px solid #1c2541",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 800, color: "#82f9be", letterSpacing: "0.05em" }}>
                    HTTP RESPONSE
                  </span>
                  {sandboxResponse && (
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 800,
                        padding: "2px 8px",
                        borderRadius: 4,
                        background: sandboxResponse.ok ? "#006c47" : "#991b1b",
                        color: "#fff",
                      }}
                    >
                      HTTP {sandboxResponse.status} {sandboxResponse.statusText}
                    </span>
                  )}
                </div>

                {sandboxResponse && (
                  <button
                    onClick={() =>
                      copyToClipboard(JSON.stringify(sandboxResponse.data, null, 2), "json-sandbox-res")
                    }
                    style={{
                      background: "rgba(255,255,255,0.12)",
                      color: "#fff",
                      border: "none",
                      borderRadius: 6,
                      padding: "4px 10px",
                      fontSize: 11.5,
                      cursor: "pointer",
                    }}
                  >
                    {copied === "json-sandbox-res" ? "Copied!" : "Copy JSON"}
                  </button>
                )}
              </div>

              {/* Response Body Inspector */}
              <div
                style={{
                  flex: 1,
                  overflow: "auto",
                  fontFamily: "Consolas, monospace",
                  fontSize: 12.5,
                  color: "#94a3b8",
                  whiteSpace: "pre-wrap",
                }}
              >
                {sandboxResponse ? (
                  <>
                    {/* Live Payment URL Banner if available */}
                    {sandboxResponse.data?.data?.paymentUrl && (
                      <div
                        style={{
                          background: "rgba(0,108,71,0.2)",
                          border: "1px solid #006c47",
                          borderRadius: 8,
                          padding: "12px 14px",
                          marginBottom: 14,
                          color: "#82f9be",
                        }}
                      >
                        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4, display: "flex", alignItems: "center", gap: 6 }}>
                          <span className="msym" style={{ fontSize: 16 }}>
                            open_in_new
                          </span>
                          Checkout Payment Session Generated:
                        </div>
                        <a
                          href={sandboxResponse.data.data.paymentUrl}
                          target="_blank"
                          rel="noreferrer"
                          style={{
                            color: "#fff",
                            textDecoration: "underline",
                            wordBreak: "break-all",
                            fontSize: 12,
                          }}
                        >
                          {sandboxResponse.data.data.paymentUrl}
                        </a>
                      </div>
                    )}

                    {/* Network Error Friendly Alert */}
                    {sandboxResponse.networkError && (
                      <div
                        style={{
                          background: "rgba(220,38,38,0.2)",
                          border: "1px solid #dc2626",
                          borderRadius: 8,
                          padding: "12px 14px",
                          marginBottom: 14,
                          color: "#fca5a5",
                        }}
                      >
                        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 4 }}>
                          Unable to connect to the API
                        </div>
                        <div style={{ fontSize: 12 }}>
                          Please verify that the Lumbrr backend server is active and the API base URL is properly
                          reachable.
                        </div>
                      </div>
                    )}

                    {JSON.stringify(sandboxResponse.data, null, 2)}
                  </>
                ) : (
                  <div
                    style={{
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#64748b",
                      textAlign: "center",
                      padding: "40px 20px",
                    }}
                  >
                    <span className="msym" style={{ fontSize: 36, marginBottom: 8, opacity: 0.5 }}>
                      terminal
                    </span>
                    <div>Fill in the parameters and click <strong>Execute Request</strong> to view real-time API responses.</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* ─── TAB 4: API REFERENCE ───────────────────────────────────────── */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {activeSubTab === "reference" && (
        <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 24, alignItems: "flex-start" }}>
          {/* Left Navigation of Real Endpoints */}
          <div
            style={{
              background: "#fff",
              borderRadius: 14,
              border: "1px solid #e2e8f0",
              padding: "16px",
              boxShadow: "0 2px 6px rgba(0,0,0,0.02)",
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 800, color: "#64748b", letterSpacing: "0.06em", marginBottom: 10 }}>
              ESCROWS API (v1)
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {[
                { id: "post-escrows", method: "POST", path: "/api/v1/escrows", label: "Create Escrow" },
                { id: "get-escrows", method: "GET", path: "/api/v1/escrows", label: "List Escrows" },
                { id: "get-escrow-id", method: "GET", path: "/api/v1/escrows/{id}", label: "Get Escrow by ID" },
                { id: "post-release", method: "POST", path: "/api/v1/escrows/{id}/release", label: "Release Funds" },
                { id: "post-dispute", method: "POST", path: "/api/v1/escrows/{id}/dispute", label: "Dispute Escrow" },
              ].map((ep) => {
                const isSelected = selectedEndpoint === ep.id;
                return (
                  <button
                    key={ep.id}
                    onClick={() => setSelectedEndpoint(ep.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      width: "100%",
                      padding: "8px 10px",
                      borderRadius: 8,
                      border: isSelected ? "1px solid #cbd5e1" : "1px solid transparent",
                      background: isSelected ? "#f1f5f9" : "transparent",
                      color: isSelected ? "#001637" : "#475569",
                      fontWeight: isSelected ? 700 : 500,
                      fontSize: 12.5,
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "monospace",
                        fontSize: 10,
                        fontWeight: 800,
                        padding: "2px 5px",
                        borderRadius: 4,
                        background: ep.method === "POST" ? "#006c47" : "#0284c7",
                        color: "#fff",
                      }}
                    >
                      {ep.method}
                    </span>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {ep.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div style={{ fontSize: 11, fontWeight: 800, color: "#64748b", letterSpacing: "0.06em", margin: "20px 0 10px" }}>
              AUTHENTICATION
            </div>
            <div style={{ fontSize: 12, color: "#64748b", lineHeight: 1.5, background: "#f8fafc", padding: "10px", borderRadius: 8 }}>
              Pass your API key in every request:
              <code style={{ display: "block", marginTop: 4, color: "#001637", fontSize: 11 }}>
                Authorization: Bearer YOUR_API_KEY
              </code>
            </div>
          </div>

          {/* Right Endpoint Documentation View */}
          <div
            style={{
              background: "#fff",
              borderRadius: 16,
              border: "1px solid #e2e8f0",
              padding: "28px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
            }}
          >
            {/* 1. POST /api/v1/escrows */}
            {selectedEndpoint === "post-escrows" && (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <span style={{ background: "#006c47", color: "#fff", padding: "4px 8px", borderRadius: 6, fontSize: 12, fontWeight: 800 }}>
                    POST
                  </span>
                  <span style={{ fontFamily: "monospace", fontSize: 18, fontWeight: 700, color: "#001637" }}>
                    /api/v1/escrows
                  </span>
                </div>
                <p style={{ color: "#475569", fontSize: 14, lineHeight: 1.5, margin: "0 0 20px" }}>
                  Create a new multi-milestone or single milestone B2B escrow transaction. Automatically calculates standard
                  3.5% commission fees and generates a hosted Paystack payment checkout session for the buyer.
                </p>

                <h4 style={{ fontSize: 14, fontWeight: 800, color: "#001637", margin: "20px 0 8px" }}>Request Body</h4>
                <div style={{ border: "1px solid #e2e8f0", borderRadius: 10, overflow: "hidden", marginBottom: 20 }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, textAlign: "left" }}>
                    <thead style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                      <tr>
                        <th style={{ padding: "8px 12px", color: "#475569" }}>Field</th>
                        <th style={{ padding: "8px 12px", color: "#475569" }}>Type</th>
                        <th style={{ padding: "8px 12px", color: "#475569" }}>Required</th>
                        <th style={{ padding: "8px 12px", color: "#475569" }}>Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "8px 12px", fontFamily: "monospace", fontWeight: 700 }}>title</td>
                        <td style={{ padding: "8px 12px", color: "#64748b" }}>string</td>
                        <td style={{ padding: "8px 12px", color: "#006c47", fontWeight: 700 }}>Yes</td>
                        <td style={{ padding: "8px 12px" }}>Contract or deal title (e.g. Website Contract)</td>
                      </tr>
                      <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "8px 12px", fontFamily: "monospace", fontWeight: 700 }}>amount</td>
                        <td style={{ padding: "8px 12px", color: "#64748b" }}>number</td>
                        <td style={{ padding: "8px 12px", color: "#006c47", fontWeight: 700 }}>Yes</td>
                        <td style={{ padding: "8px 12px" }}>Total deal value (&gt; 0)</td>
                      </tr>
                      <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "8px 12px", fontFamily: "monospace", fontWeight: 700 }}>currency</td>
                        <td style={{ padding: "8px 12px", color: "#64748b" }}>string</td>
                        <td style={{ padding: "8px 12px", color: "#64748b" }}>No (USD)</td>
                        <td style={{ padding: "8px 12px" }}>USD, NGN, GBP, or EUR</td>
                      </tr>
                      <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "8px 12px", fontFamily: "monospace", fontWeight: 700 }}>buyerEmail</td>
                        <td style={{ padding: "8px 12px", color: "#64748b" }}>string</td>
                        <td style={{ padding: "8px 12px", color: "#006c47", fontWeight: 700 }}>Yes</td>
                        <td style={{ padding: "8px 12px" }}>Email of paying party (auto-provisions shadow account)</td>
                      </tr>
                      <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "8px 12px", fontFamily: "monospace", fontWeight: 700 }}>sellerEmail</td>
                        <td style={{ padding: "8px 12px", color: "#64748b" }}>string</td>
                        <td style={{ padding: "8px 12px", color: "#006c47", fontWeight: 700 }}>Yes</td>
                        <td style={{ padding: "8px 12px" }}>Email of provider/vendor party</td>
                      </tr>
                      <tr>
                        <td style={{ padding: "8px 12px", fontFamily: "monospace", fontWeight: 700 }}>inspectionPeriodDays</td>
                        <td style={{ padding: "8px 12px", color: "#64748b" }}>number</td>
                        <td style={{ padding: "8px 12px", color: "#64748b" }}>No (3)</td>
                        <td style={{ padding: "8px 12px" }}>Review window before auto-approval (1-30 days)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <h4 style={{ fontSize: 14, fontWeight: 800, color: "#001637", margin: "20px 0 8px" }}>
                  Response Example (201 Created)
                </h4>
                <pre style={{ background: "#0b132b", borderRadius: 10, padding: "16px", color: "#38bdf8", fontFamily: "Consolas, monospace", fontSize: 12.5, overflowX: "auto" }}>
{`{
  "success": true,
  "message": "Escrow transaction created successfully.",
  "data": {
    "id": 142,
    "txnCode": "TXN-API-1727568291042-4912",
    "reference": "API-ESC-142-1727568291042-a8c1",
    "title": "Website Development Contract",
    "amount": 250,
    "currency": "USD",
    "status": "pending",
    "escrowFeeRate": "3.5%",
    "escrowFeeAmount": 8.75,
    "totalBuyerPays": 258.75,
    "paymentUrl": "https://checkout.paystack.com/3p08qwer12...",
    "buyer": { "id": 12, "email": "client@company.com" },
    "seller": { "id": 18, "email": "freelancer@agency.com" },
    "milestones": [
      { "id": 88, "title": "Milestone 1", "amount": 250, "status": "pending" }
    ]
  }
}`}
                </pre>
              </div>
            )}

            {/* 2. GET /api/v1/escrows */}
            {selectedEndpoint === "get-escrows" && (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <span style={{ background: "#0284c7", color: "#fff", padding: "4px 8px", borderRadius: 6, fontSize: 12, fontWeight: 800 }}>
                    GET
                  </span>
                  <span style={{ fontFamily: "monospace", fontSize: 18, fontWeight: 700, color: "#001637" }}>
                    /api/v1/escrows
                  </span>
                </div>
                <p style={{ color: "#475569", fontSize: 14, lineHeight: 1.5, margin: "0 0 20px" }}>
                  Retrieve a paginated list of all escrow deals created by this API key or partner platform.
                </p>

                <h4 style={{ fontSize: 14, fontWeight: 800, color: "#001637", margin: "20px 0 8px" }}>Query Parameters</h4>
                <div style={{ border: "1px solid #e2e8f0", borderRadius: 10, overflow: "hidden", marginBottom: 20 }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, textAlign: "left" }}>
                    <thead style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                      <tr>
                        <th style={{ padding: "8px 12px", color: "#475569" }}>Param</th>
                        <th style={{ padding: "8px 12px", color: "#475569" }}>Type</th>
                        <th style={{ padding: "8px 12px", color: "#475569" }}>Default</th>
                        <th style={{ padding: "8px 12px", color: "#475569" }}>Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "8px 12px", fontFamily: "monospace", fontWeight: 700 }}>page</td>
                        <td style={{ padding: "8px 12px", color: "#64748b" }}>integer</td>
                        <td style={{ padding: "8px 12px" }}>1</td>
                        <td style={{ padding: "8px 12px" }}>Page number</td>
                      </tr>
                      <tr style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "8px 12px", fontFamily: "monospace", fontWeight: 700 }}>limit</td>
                        <td style={{ padding: "8px 12px", color: "#64748b" }}>integer</td>
                        <td style={{ padding: "8px 12px" }}>20</td>
                        <td style={{ padding: "8px 12px" }}>Number of items per page (max 100)</td>
                      </tr>
                      <tr>
                        <td style={{ padding: "8px 12px", fontFamily: "monospace", fontWeight: 700 }}>status</td>
                        <td style={{ padding: "8px 12px", color: "#64748b" }}>string</td>
                        <td style={{ padding: "8px 12px" }}>all</td>
                        <td style={{ padding: "8px 12px" }}>Filter: pending, funded, inprogress, completed, disputed</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <h4 style={{ fontSize: 14, fontWeight: 800, color: "#001637", margin: "20px 0 8px" }}>Response (200 OK)</h4>
                <pre style={{ background: "#0b132b", borderRadius: 10, padding: "16px", color: "#38bdf8", fontFamily: "Consolas, monospace", fontSize: 12.5, overflowX: "auto" }}>
{`{
  "success": true,
  "count": 1,
  "data": [
    {
      "id": 142,
      "txnCode": "TXN-API-1727568291042-4912",
      "title": "Website Development Contract",
      "amount": 250,
      "currency": "USD",
      "status": "pending",
      "escrowFeeAmount": 8.75,
      "buyerEmail": "client@company.com",
      "sellerEmail": "freelancer@agency.com",
      "createdAt": "2026-09-28T22:00:00.000Z"
    }
  ]
}`}
                </pre>
              </div>
            )}

            {/* 3. GET /api/v1/escrows/{id} */}
            {selectedEndpoint === "get-escrow-id" && (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <span style={{ background: "#0284c7", color: "#fff", padding: "4px 8px", borderRadius: 6, fontSize: 12, fontWeight: 800 }}>
                    GET
                  </span>
                  <span style={{ fontFamily: "monospace", fontSize: 18, fontWeight: 700, color: "#001637" }}>
                    /api/v1/escrows/:id
                  </span>
                </div>
                <p style={{ color: "#475569", fontSize: 14, lineHeight: 1.5, margin: "0 0 20px" }}>
                  Retrieve real-time status, milestone tracking, and balance for a specific escrow by its numerical ID or
                  its txnCode (e.g. <code>TXN-API-...</code>).
                </p>

                <h4 style={{ fontSize: 14, fontWeight: 800, color: "#001637", margin: "20px 0 8px" }}>Response (200 OK)</h4>
                <pre style={{ background: "#0b132b", borderRadius: 10, padding: "16px", color: "#38bdf8", fontFamily: "Consolas, monospace", fontSize: 12.5, overflowX: "auto" }}>
{`{
  "success": true,
  "data": {
    "id": 142,
    "txnCode": "TXN-API-1727568291042-4912",
    "title": "Website Development Contract",
    "amount": 250,
    "currency": "USD",
    "status": "inprogress",
    "escrowFeeRate": "3.5%",
    "escrowFeeAmount": 8.75,
    "escrowBalance": 250,
    "releasedAmount": 0,
    "buyer": { "id": 12, "name": "Buyer Org", "email": "client@company.com" },
    "seller": { "id": 18, "name": "Agency Dev", "email": "freelancer@agency.com" },
    "milestones": [
      {
        "id": 88,
        "title": "Milestone 1",
        "amount": 250,
        "status": "pending",
        "isFunded": true
      }
    ]
  }
}`}
                </pre>
              </div>
            )}

            {/* 4. POST /api/v1/escrows/{id}/release */}
            {selectedEndpoint === "post-release" && (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <span style={{ background: "#006c47", color: "#fff", padding: "4px 8px", borderRadius: 6, fontSize: 12, fontWeight: 800 }}>
                    POST
                  </span>
                  <span style={{ fontFamily: "monospace", fontSize: 18, fontWeight: 700, color: "#001637" }}>
                    /api/v1/escrows/:id/release
                  </span>
                </div>
                <p style={{ color: "#475569", fontSize: 14, lineHeight: 1.5, margin: "0 0 20px" }}>
                  Programmatically release escrow funds to the seller upon satisfactory delivery or buyer acceptance.
                  Credits seller's wallet balance and sends an <code>escrow.released</code> webhook event.
                </p>

                <h4 style={{ fontSize: 14, fontWeight: 800, color: "#001637", margin: "20px 0 8px" }}>Request Body</h4>
                <pre style={{ background: "#0b132b", borderRadius: 10, padding: "14px", color: "#38bdf8", fontFamily: "Consolas, monospace", fontSize: 12.5 }}>
{`{
  "reason": "Milestone 1 approved by buyer on marketplace."
}`}
                </pre>

                <h4 style={{ fontSize: 14, fontWeight: 800, color: "#001637", margin: "20px 0 8px" }}>Response (200 OK)</h4>
                <pre style={{ background: "#0b132b", borderRadius: 10, padding: "16px", color: "#38bdf8", fontFamily: "Consolas, monospace", fontSize: 12.5, overflowX: "auto" }}>
{`{
  "success": true,
  "data": {
    "success": true,
    "transactionId": 142,
    "txnCode": "TXN-API-1727568291042-4912",
    "status": "completed",
    "releasedAmount": 250,
    "seller": { "id": 18, "email": "freelancer@agency.com" },
    "message": "Funds successfully released to seller."
  }
}`}
                </pre>
              </div>
            )}

            {/* 5. POST /api/v1/escrows/{id}/dispute */}
            {selectedEndpoint === "post-dispute" && (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <span style={{ background: "#006c47", color: "#fff", padding: "4px 8px", borderRadius: 6, fontSize: 12, fontWeight: 800 }}>
                    POST
                  </span>
                  <span style={{ fontFamily: "monospace", fontSize: 18, fontWeight: 700, color: "#001637" }}>
                    /api/v1/escrows/:id/dispute
                  </span>
                </div>
                <p style={{ color: "#475569", fontSize: 14, lineHeight: 1.5, margin: "0 0 20px" }}>
                  Raise a formal dispute on an active escrow deal. Freezes funds and opens an investigation with the
                  Lumbrr arbitration mediation team. Dispatches an <code>escrow.disputed</code> webhook event.
                </p>

                <h4 style={{ fontSize: 14, fontWeight: 800, color: "#001637", margin: "20px 0 8px" }}>Request Body</h4>
                <pre style={{ background: "#0b132b", borderRadius: 10, padding: "14px", color: "#38bdf8", fontFamily: "Consolas, monospace", fontSize: 12.5 }}>
{`{
  "reason": "Seller delivered incomplete deliverables that fail project specs.",
  "evidenceUrl": "https://storage.yourapp.com/evidence/case_9812.pdf"
}`}
                </pre>

                <h4 style={{ fontSize: 14, fontWeight: 800, color: "#001637", margin: "20px 0 8px" }}>Response (200 OK)</h4>
                <pre style={{ background: "#0b132b", borderRadius: 10, padding: "16px", color: "#38bdf8", fontFamily: "Consolas, monospace", fontSize: 12.5, overflowX: "auto" }}>
{`{
  "success": true,
  "data": {
    "success": true,
    "transactionId": 142,
    "txnCode": "TXN-API-1727568291042-4912",
    "status": "disputed",
    "reason": "Seller delivered incomplete deliverables...",
    "message": "Dispute opened. Lumbrr arbitration team has been alerted."
  }
}`}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* ─── TAB 5: QUICK START / INTEGRATION GUIDE ─────────────────────── */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {activeSubTab === "quickstart" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {/* Step 1 Card */}
          <div
            style={{
              background: "#fff",
              borderRadius: 16,
              border: "1px solid #e2e8f0",
              padding: "24px 28px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{ width: 24, height: 24, borderRadius: "50%", background: "#006c47", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800 }}>
                1
              </span>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: "#001637", margin: 0 }}>
                Authentication & Headers
              </h3>
            </div>
            <p style={{ color: "#475569", fontSize: 14, margin: "0 0 14px", lineHeight: 1.5 }}>
              All API requests must include your API Key via the standard <code>Authorization</code> header or the <code>X-API-Key</code> header.
            </p>

            <pre
              style={{
                background: "#0b132b",
                borderRadius: 10,
                padding: "14px 18px",
                color: "#38bdf8",
                fontFamily: "Consolas, monospace",
                fontSize: 13,
                margin: 0,
                overflowX: "auto",
              }}
            >
{`Authorization: Bearer YOUR_API_KEY
Content-Type: application/json`}
            </pre>
          </div>

          {/* Step 2 Card with Multi-language tabs */}
          <div
            style={{
              background: "#fff",
              borderRadius: 16,
              border: "1px solid #e2e8f0",
              padding: "24px 28px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{ width: 24, height: 24, borderRadius: "50%", background: "#006c47", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800 }}>
                2
              </span>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: "#001637", margin: 0 }}>
                Create an Escrow Deal (Code Examples)
              </h3>
            </div>
            <p style={{ color: "#475569", fontSize: 14, margin: "0 0 16px", lineHeight: 1.5 }}>
              Choose your language to see how to initialize an escrow agreement and obtain a buyer payment URL:
            </p>

            <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
              {[
                { id: "curl", label: "cURL" },
                { id: "node", label: "Node.js (Fetch)" },
                { id: "python", label: "Python (Requests)" },
                { id: "php", label: "PHP" },
              ].map((lang) => (
                <button
                  key={lang.id}
                  onClick={() => setCodeLang(lang.id)}
                  style={{
                    padding: "7px 16px",
                    borderRadius: 8,
                    border: "none",
                    background: codeLang === lang.id ? "#001637" : "#f1f5f9",
                    color: codeLang === lang.id ? "#fff" : "#475569",
                    fontSize: 12.5,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {lang.label}
                </button>
              ))}
            </div>

            <div style={{ background: "#0b132b", borderRadius: 12, padding: "18px 20px", position: "relative" }}>
              <button
                onClick={() => {
                  let codeText = "";
                  if (codeLang === "curl") {
                    codeText = `curl -X POST https://api.lumbrr.com/api/v1/escrows \\\n  -H "Authorization: Bearer YOUR_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "title": "Web Design Project",\n    "amount": 250,\n    "currency": "USD",\n    "buyerEmail": "client@company.com",\n    "sellerEmail": "freelancer@agency.com",\n    "inspectionPeriodDays": 3\n  }'`;
                  } else if (codeLang === "node") {
                    codeText = `const API_KEY = "YOUR_API_KEY";\n\nconst res = await fetch("https://api.lumbrr.com/api/v1/escrows", {\n  method: "POST",\n  headers: {\n    "Authorization": \`Bearer \${API_KEY}\`,\n    "Content-Type": "application/json"\n  },\n  body: JSON.stringify({\n    title: "Web Design Project",\n    amount: 250,\n    currency: "USD",\n    buyerEmail: "client@company.com",\n    sellerEmail: "freelancer@agency.com",\n    inspectionPeriodDays: 3\n  })\n});\n\nconst data = await res.json();\nconsole.log("Payment URL:", data.data?.paymentUrl);`;
                  } else if (codeLang === "python") {
                    codeText = `import requests\n\nAPI_KEY = "YOUR_API_KEY"\nurl = "https://api.lumbrr.com/api/v1/escrows"\nheaders = {\n    "Authorization": f"Bearer {API_KEY}",\n    "Content-Type": "application/json"\n}\npayload = {\n    "title": "Web Design Project",\n    "amount": 250,\n    "currency": "USD",\n    "buyerEmail": "client@company.com",\n    "sellerEmail": "freelancer@agency.com",\n    "inspectionPeriodDays": 3\n}\n\nresponse = requests.post(url, json=payload, headers=headers)\ndata = response.json()\nprint("Checkout URL:", data["data"]["paymentUrl"])`;
                  } else if (codeLang === "php") {
                    codeText = `<?php\n$apiKey = "YOUR_API_KEY";\n$ch = curl_init("https://api.lumbrr.com/api/v1/escrows");\ncurl_setopt($ch, CURLOPT_HTTPHEADER, [\n    "Authorization: Bearer " . $apiKey,\n    "Content-Type: application/json"\n]);\ncurl_setopt($ch, CURLOPT_POST, 1);\ncurl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([\n    "title" => "Web Design Project",\n    "amount" => 250,\n    "currency" => "USD",\n    "buyerEmail" => "client@company.com",\n    "sellerEmail" => "freelancer@agency.com",\n    "inspectionPeriodDays" => 3\n]));\ncurl_setopt($ch, CURLOPT_RETURNTRANSFER, true);\n$response = curl_exec($ch);\ncurl_close($ch);\necho $response;`;
                  }
                  copyToClipboard(codeText, "guide-code");
                }}
                style={{
                  position: "absolute",
                  top: 14,
                  right: 14,
                  background: "rgba(255,255,255,0.15)",
                  color: "#fff",
                  border: "none",
                  borderRadius: 6,
                  padding: "5px 12px",
                  fontSize: 11.5,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <span className="msym" style={{ fontSize: 14 }}>
                  content_copy
                </span>
                {copied === "guide-code" ? "Copied!" : "Copy Code"}
              </button>

              <pre
                style={{
                  margin: 0,
                  fontFamily: "Consolas, monospace",
                  fontSize: 13,
                  color: "#38bdf8",
                  overflowX: "auto",
                  lineHeight: 1.5,
                }}
              >
                {codeLang === "curl" &&
                  `curl -X POST https://api.lumbrr.com/api/v1/escrows \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "title": "Web Design Project",
    "amount": 250,
    "currency": "USD",
    "buyerEmail": "client@company.com",
    "sellerEmail": "freelancer@agency.com",
    "inspectionPeriodDays": 3
  }'`}

                {codeLang === "node" &&
                  `const API_KEY = "YOUR_API_KEY";

const res = await fetch("https://api.lumbrr.com/api/v1/escrows", {
  method: "POST",
  headers: {
    "Authorization": \`Bearer \${API_KEY}\`,
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    title: "Web Design Project",
    amount: 250,
    currency: "USD",
    buyerEmail: "client@company.com",
    sellerEmail: "freelancer@agency.com",
    inspectionPeriodDays: 3
  })
});

const data = await res.json();
console.log("Payment URL:", data.data?.paymentUrl);`}

                {codeLang === "python" &&
                  `import requests

API_KEY = "YOUR_API_KEY"
url = "https://api.lumbrr.com/api/v1/escrows"
headers = {
    "Authorization": f"Bearer {API_KEY}",
    "Content-Type": "application/json"
}
payload = {
    "title": "Web Design Project",
    "amount": 250,
    "currency": "USD",
    "buyerEmail": "client@company.com",
    "sellerEmail": "freelancer@agency.com",
    "inspectionPeriodDays": 3
}

response = requests.post(url, json=payload, headers=headers)
data = response.json()
print("Checkout URL:", data["data"]["paymentUrl"])`}

                {codeLang === "php" &&
                  `<?php
$apiKey = "YOUR_API_KEY";
$ch = curl_init("https://api.lumbrr.com/api/v1/escrows");
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    "Authorization: Bearer " . $apiKey,
    "Content-Type: application/json"
]);
curl_setopt($ch, CURLOPT_POST, 1);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
    "title" => "Web Design Project",
    "amount" => 250,
    "currency" => "USD",
    "buyerEmail" => "client@company.com",
    "sellerEmail" => "freelancer@agency.com",
    "inspectionPeriodDays" => 3
]));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$response = curl_exec($ch);
curl_close($ch);
echo $response;`}
              </pre>
            </div>
          </div>

          {/* Step 3: Webhook Verification */}
          <div
            style={{
              background: "#fff",
              borderRadius: 16,
              border: "1px solid #e2e8f0",
              padding: "24px 28px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{ width: 24, height: 24, borderRadius: "50%", background: "#006c47", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800 }}>
                3
              </span>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: "#001637", margin: 0 }}>
                Verifying HMAC-SHA256 Webhook Signatures
              </h3>
            </div>
            <p style={{ color: "#475569", fontSize: 14, margin: "0 0 14px", lineHeight: 1.5 }}>
              Lumbrr sends an <code>X-Lumbrr-Signature</code> header containing <code>t=timestamp,v1=signature</code> with every webhook payload. Compute an HMAC-SHA256 hash using your Webhook Secret to ensure authenticity:
            </p>

            <pre
              style={{
                background: "#0b132b",
                borderRadius: 10,
                padding: "16px",
                color: "#38bdf8",
                fontFamily: "Consolas, monospace",
                fontSize: 12.5,
                margin: 0,
                overflowX: "auto",
                lineHeight: 1.45,
              }}
            >
{`const crypto = require("crypto");

function verifyLumbrrWebhook(rawBody, signatureHeader, webhookSecret) {
  // Extract timestamp & signature
  const parts = Object.fromEntries(signatureHeader.split(",").map(p => p.split("=")));
  const timestamp = parts.t;
  const signature = parts.v1;

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(\`\${timestamp}.\${rawBody}\`)
    .digest("hex");

  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}`}
            </pre>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* ─── MODAL: GENERATE KEY ─────────────────────────────────────────── */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {showCreateModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.6)",
            zIndex: 300,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 20,
              width: "100%",
              maxWidth: 480,
              overflow: "hidden",
              boxShadow: "0 25px 60px rgba(0,0,0,0.25)",
            }}
          >
            <div
              style={{
                background: "#001637",
                padding: "20px 24px",
                color: "#fff",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div style={{ fontWeight: 800, fontSize: 18 }}>Generate API Key Pair</div>
              <button
                onClick={() => setShowCreateModal(false)}
                style={{ background: "transparent", border: "none", color: "#fff", cursor: "pointer", fontSize: 18 }}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: "24px" }}>
              {newKeyData ? (
                <div>
                  <div
                    style={{
                      background: "#f0fdf4",
                      border: "1px solid #bbf7d0",
                      borderRadius: 12,
                      padding: "16px",
                      marginBottom: 20,
                    }}
                  >
                    <div
                      style={{
                        fontWeight: 800,
                        color: "#166534",
                        fontSize: 15,
                        marginBottom: 4,
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <span className="msym" style={{ fontSize: 20 }}>
                        check_circle
                      </span>
                      Key Pair Generated Successfully!
                    </div>
                    <div style={{ fontSize: 12.5, color: "#15803d", lineHeight: 1.4 }}>
                      Copy your Secret Key now. For security reasons, it will not be displayed again.
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 20 }}>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 800, color: "#64748b" }}>PUBLIC KEY / CLIENT ID</div>
                      <div
                        style={{
                          fontFamily: "monospace",
                          fontSize: 12.5,
                          background: "#f8fafc",
                          padding: "8px 12px",
                          borderRadius: 8,
                          border: "1px solid #e2e8f0",
                          marginTop: 4,
                          wordBreak: "break-all",
                          fontWeight: 700,
                        }}
                      >
                        {newKeyData.publicKey}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: 11, fontWeight: 800, color: "#64748b" }}>SECRET KEY (DO NOT SHARE)</div>
                      <div
                        style={{
                          fontFamily: "monospace",
                          fontSize: 12.5,
                          background: "#f8fafc",
                          padding: "8px 12px",
                          borderRadius: 8,
                          border: "1px solid #e2e8f0",
                          marginTop: 4,
                          wordBreak: "break-all",
                          color: "#006c47",
                          fontWeight: 700,
                        }}
                      >
                        {newKeyData.secretKey}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: 11, fontWeight: 800, color: "#64748b" }}>WEBHOOK SIGNING SECRET</div>
                      <div
                        style={{
                          fontFamily: "monospace",
                          fontSize: 12.5,
                          background: "#f8fafc",
                          padding: "8px 12px",
                          borderRadius: 8,
                          border: "1px solid #e2e8f0",
                          marginTop: 4,
                          wordBreak: "break-all",
                        }}
                      >
                        {newKeyData.webhookSecret}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setShowCreateModal(false)}
                    style={{
                      width: "100%",
                      height: 44,
                      borderRadius: 10,
                      background: "#001637",
                      color: "#fff",
                      fontWeight: 700,
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    I Have Safely Stored My Keys
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCreateKey} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <div>
                    <label style={{ fontSize: 13, fontWeight: 700, color: "#001637", display: "block", marginBottom: 6 }}>
                      Application / Integration Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. My E-commerce Marketplace"
                      value={keyName}
                      onChange={(e) => setKeyName(e.target.value)}
                      style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 14 }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: 13, fontWeight: 700, color: "#001637", display: "block", marginBottom: 6 }}>
                      Environment
                    </label>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                      {[
                        { id: "test", label: "Sandbox (Test)", desc: "For testing & development" },
                        { id: "live", label: "Production (Live)", desc: "For real financial flows" },
                      ].map((env) => (
                        <div
                          key={env.id}
                          onClick={() => setKeyEnv(env.id)}
                          style={{
                            border: keyEnv === env.id ? "2px solid #006c47" : "1px solid #e2e8f0",
                            borderRadius: 10,
                            padding: "12px",
                            cursor: "pointer",
                            background: keyEnv === env.id ? "#f0fdf4" : "#fff",
                          }}
                        >
                          <div style={{ fontWeight: 700, fontSize: 13, color: keyEnv === env.id ? "#006c47" : "#001637" }}>
                            {env.label}
                          </div>
                          <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{env.desc}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={creating}
                    style={{
                      width: "100%",
                      height: 46,
                      borderRadius: 10,
                      background: "#006c47",
                      color: "#fff",
                      fontWeight: 700,
                      border: "none",
                      cursor: "pointer",
                      marginTop: 8,
                    }}
                  >
                    {creating ? "Generating Credentials..." : "Generate Key Pair"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* ─── MODAL: WEBHOOK CONFIGURATION ───────────────────────────────── */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {webhookModalKey && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.6)",
            zIndex: 300,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 20,
              width: "100%",
              maxWidth: 480,
              overflow: "hidden",
              boxShadow: "0 25px 60px rgba(0,0,0,0.25)",
            }}
          >
            <div
              style={{
                background: "#001637",
                padding: "18px 24px",
                color: "#fff",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div style={{ fontWeight: 800, fontSize: 16 }}>Webhook Settings: {webhookModalKey.name}</div>
              <button
                onClick={() => setWebhookModalKey(null)}
                style={{ background: "transparent", border: "none", color: "#fff", cursor: "pointer", fontSize: 18 }}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: "24px" }}>
              <form onSubmit={handleSaveWebhook} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 700, color: "#001637", display: "block", marginBottom: 6 }}>
                    Webhook Destination URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://yourapp.com/api/webhooks/lumbrr"
                    value={webhookUrlInput}
                    onChange={(e) => setWebhookUrlInput(e.target.value)}
                    style={{ width: "100%", padding: "10px 14px", borderRadius: 8, border: "1px solid #cbd5e1", fontSize: 14 }}
                  />
                  <div style={{ fontSize: 11.5, color: "#64748b", marginTop: 6, lineHeight: 1.4 }}>
                    Events (<code>escrow.created</code>, <code>escrow.released</code>, <code>escrow.disputed</code>) will
                    be delivered via HTTPS POST with <code>X-Lumbrr-Signature</code> headers.
                  </div>
                </div>

                <div style={{ background: "#f8fafc", padding: "12px 14px", borderRadius: 8, border: "1px solid #e2e8f0" }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: "#64748b" }}>WEBHOOK SIGNING SECRET</div>
                  <div
                    style={{
                      fontFamily: "monospace",
                      fontSize: 12.5,
                      color: "#001637",
                      marginTop: 3,
                      wordBreak: "break-all",
                      fontWeight: 700,
                    }}
                  >
                    {webhookModalKey.webhookSecret || "whsec_..."}
                  </div>
                </div>

                {webhookTestResult && (
                  <div
                    style={{
                      padding: "10px 14px",
                      borderRadius: 8,
                      fontSize: 12.5,
                      background: webhookTestResult.success ? "#f0fdf4" : "#fef2f2",
                      color: webhookTestResult.success ? "#15803d" : "#991b1b",
                      border: `1px solid ${webhookTestResult.success ? "#bbf7d0" : "#fecaca"}`,
                    }}
                  >
                    {webhookTestResult.message}
                  </div>
                )}

                <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
                  {webhookModalKey.webhookUrl && (
                    <button
                      type="button"
                      onClick={() => handleTestWebhook(webhookModalKey.id)}
                      disabled={testingWebhook}
                      style={{
                        flex: 1,
                        height: 42,
                        borderRadius: 8,
                        border: "1px solid #cbd5e1",
                        background: "#fff",
                        fontWeight: 700,
                        fontSize: 13,
                        cursor: "pointer",
                      }}
                    >
                      {testingWebhook ? "Pinging..." : "Test Ping Webhook"}
                    </button>
                  )}

                  <button
                    type="submit"
                    disabled={savingWebhook}
                    style={{
                      flex: 1,
                      height: 42,
                      borderRadius: 8,
                      border: "none",
                      background: "#006c47",
                      color: "#fff",
                      fontWeight: 700,
                      fontSize: 13,
                      cursor: "pointer",
                    }}
                  >
                    {savingWebhook ? "Saving..." : "Save Configuration"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// TEMPORARILY DISABLED:
// Payment flow for other services is currently sandboxed.
// Do not remove this implementation; it will be restored later.
