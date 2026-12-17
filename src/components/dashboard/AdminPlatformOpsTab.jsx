import { useState, useEffect, useCallback } from "react";
import { T, fs } from "../../tokens";
import { Btn, Badge } from "../../components/ui";
import { platform } from "../../utils/api";

const SUBTABS = [
  { id: "executive", label: "Executive, Staff & Support", icon: "monitoring" },
  { id: "approvals", label: "Approvals & Fees", icon: "fact_check" },
  { id: "finance", label: "Reconciliation & Ledger", icon: "account_balance" },
  { id: "compliance", label: "Compliance & Risk", icon: "shield" },
  { id: "audit", label: "Audit & Webhooks", icon: "policy" },
  { id: "markets", label: "Global Markets", icon: "public" },
];

const cardStyle = {
  background: "#ffffff",
  border: `1px solid ${T.gray200 || "#e2e8f0"}`,
  borderRadius: 12,
  padding: 20,
  marginBottom: 18,
};

const inputStyle = {
  width: "100%",
  padding: "9px 12px",
  borderRadius: 8,
  border: `1px solid ${T.gray300 || "#cbd5e1"}`,
  fontSize: 13,
  fontFamily: fs.body,
  boxSizing: "border-box",
};

const labelStyle = {
  display: "block",
  fontSize: 12,
  fontWeight: 600,
  color: T.gray600 || "#475569",
  marginBottom: 4,
};

export default function AdminPlatformOpsTab() {
  const [sub, setSub] = useState("executive");
  const [banner, setBanner] = useState(null);
  const [loading, setLoading] = useState(false);

  // Executive Metrics (§20.3), Staff Roles (#21), Support View-As (#15), Notification Logs (#18)
  const [execMetrics, setExecMetrics] = useState(null);
  const [staffUsers, setStaffUsers] = useState([]);
  const [availableRoles, setAvailableRoles] = useState([]);
  const [supportForm, setSupportForm] = useState({ userId: "", justification: "" });
  const [supportViewData, setSupportViewData] = useState(null);
  const [notifLogs, setNotifLogs] = useState([]);

  // Approvals & Fees
  const [approvals, setApprovals] = useState([]);
  const [approvalFilter, setApprovalFilter] = useState("pending");
  const [feePolicies, setFeePolicies] = useState([]);
  const [feeForm, setFeeForm] = useState({
    scope_type: "global",
    scope_value: "*",
    fee_type: "platform_fee",
    percentage_bps: "250",
    fixed_minor: "0",
    payer_mode: "client",
    reason: "",
  });

  // Reconciliation, Ledger, Refunds, Settlements, Stuck Tx
  const [ledgerVerify, setLedgerVerify] = useState(null);
  const [reconCases, setReconCases] = useState([]);
  const [reconForm, setReconForm] = useState({
    currency: "USD",
    partner_reported_balance_minor: "0",
  });
  const [settlements, setSettlements] = useState([]);
  const [stuckTxs, setStuckTxs] = useState([]);
  const [refunds, setRefunds] = useState([]);
  const [refundForm, setRefundForm] = useState({
    transaction_id: "",
    recipient_client_id: "",
    principal_minor: "",
    currency: "USD",
    reason_code: "mutual_cancellation",
    reason_note: "",
  });

  // Compliance, Risk, Comms Oversight, Dispute SLA
  const [complianceCases, setComplianceCases] = useState([]);
  const [caseForm, setCaseForm] = useState({
    case_type: "edd",
    user_id: "",
    transaction_id: "",
    summary: "",
    risk_score: "70",
  });
  const [riskForm, setRiskForm] = useState({
    amountMinor: "1200000",
    currency: "USD",
    milestonesCount: "1",
    timelineDays: "7",
    accountAgeDays: "10",
    priorDisputeCount: "0",
  });
  const [riskResult, setRiskResult] = useState(null);
  const [commsForm, setCommsForm] = useState({ txId: "", justification: "" });
  const [commsResult, setCommsResult] = useState(null);
  const [slaBreaches, setSlaBreaches] = useState([]);

  // Audit & Webhooks
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditVerify, setAuditVerify] = useState(null);
  const [auditFilter, setAuditFilter] = useState({ resource_type: "", action: "" });
  const [webhookDlq, setWebhookDlq] = useState([]);

  // Global Markets
  const [markets, setMarkets] = useState([]);
  const [marketForm, setMarketForm] = useState({
    country_code: "GB",
    currency: "GBP",
    data_residency_region: "eu-west-2",
    local_tax_rate_bps: "2000",
    requires_qualified_esign: false,
    adr_provider: "CEDR",
    status: "pilot",
  });

  const notify = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 5000);
  };

  const loadApprovalsAndFees = useCallback(async () => {
    setLoading(true);
    const [appRes, feeRes] = await Promise.all([
      platform.listApprovals(approvalFilter),
      platform.listFeePolicies(),
    ]);
    setLoading(false);
    if (appRes.data) setApprovals(appRes.data.approvals || []);
    if (feeRes.data) setFeePolicies(feeRes.data.policies || []);
    if (appRes.error) notify("error", appRes.error);
  }, [approvalFilter]);

  const loadFinance = useCallback(async () => {
    setLoading(true);
    const [rc, st, stuck, ref] = await Promise.all([
      platform.listReconciliationCases("open"),
      platform.listSettlements("all"),
      platform.getStuckTransactions(5),
      platform.listRefunds("pending_approval"),
    ]);
    setLoading(false);
    if (rc.data) setReconCases(rc.data.cases || []);
    if (st.data) setSettlements(st.data.settlements || []);
    if (stuck.data) setStuckTxs(stuck.data.stuckTransactions || []);
    if (ref.data) setRefunds(ref.data.refunds || []);
  }, []);

  const loadCompliance = useCallback(async () => {
    setLoading(true);
    const [cc, sla] = await Promise.all([
      platform.listComplianceCases("open"),
      platform.listSlaBreachedDisputes(10),
    ]);
    setLoading(false);
    if (cc.data) setComplianceCases(cc.data.cases || []);
    if (sla.data) setSlaBreaches(sla.data.breachedDisputes || []);
  }, []);

  const loadAuditAndWebhooks = useCallback(async () => {
    setLoading(true);
    const [logsRes, dlqRes] = await Promise.all([
      platform.getAuditLogs({ ...auditFilter, limit: 50 }),
      platform.listWebhookDlq("open"),
    ]);
    setLoading(false);
    if (logsRes.data) setAuditLogs(logsRes.data.logs || []);
    if (dlqRes.data) setWebhookDlq(dlqRes.data.events || []);
  }, [auditFilter]);

  const loadMarkets = useCallback(async () => {
    setLoading(true);
    const res = await platform.listMarkets();
    setLoading(false);
    if (res.data) setMarkets(res.data.markets || []);
  }, []);

  const loadExecutiveAndSupport = useCallback(async () => {
    setLoading(true);
    const [mRes, sRes, nRes] = await Promise.all([
      platform.getExecutiveMetrics(),
      platform.listStaffUsers(),
      platform.listNotificationLogs(30),
    ]);
    setLoading(false);
    if (mRes.data) setExecMetrics(mRes.data);
    if (sRes.data) {
      setStaffUsers(sRes.data.users || []);
      setAvailableRoles(sRes.data.availableRoles || []);
    }
    if (nRes.data) setNotifLogs(nRes.data.logs || []);
  }, []);

  useEffect(() => {
    if (sub === "executive") loadExecutiveAndSupport();
    else if (sub === "approvals") loadApprovalsAndFees();
    else if (sub === "finance") loadFinance();
    else if (sub === "compliance") loadCompliance();
    else if (sub === "audit") loadAuditAndWebhooks();
    else if (sub === "markets") loadMarkets();
  }, [sub, loadExecutiveAndSupport, loadApprovalsAndFees, loadFinance, loadCompliance, loadAuditAndWebhooks, loadMarkets]);

  // Handlers
  const handleDecideApproval = async (id, decision) => {
    const reason = window.prompt(`Enter reason for ${decision}:`, decision === "approved" ? "Verified against policy" : "Insufficient justification");
    if (reason === null) return;
    const { error } = await platform.decideApproval(id, decision, reason);
    if (error) return notify("error", error);
    notify("success", `Approval #${id} marked ${decision}.`);
    loadApprovalsAndFees();
  };

  const handleProposeFee = async (e) => {
    e.preventDefault();
    const { error } = await platform.proposeFeePolicy({
      ...feeForm,
      percentage_bps: Number(feeForm.percentage_bps),
      fixed_minor: Number(feeForm.fixed_minor),
    });
    if (error) return notify("error", error);
    notify("success", "Fee policy proposal submitted to dual-control approval queue.");
    setFeeForm((f) => ({ ...f, reason: "" }));
    loadApprovalsAndFees();
  };

  const handleVerifyLedger = async () => {
    const { data, error } = await platform.verifyLedgerChain();
    if (error) return notify("error", error);
    setLedgerVerify(data);
    notify(data?.valid ? "success" : "error", data?.valid ? `Ledger chain valid (${data.checkedCount ?? 0} entries verified).` : "Ledger chain mismatch detected!");
  };

  const handleRunRecon = async (e) => {
    e.preventDefault();
    const { data, error } = await platform.runReconciliation({
      currency: reconForm.currency,
      partner_reported_balance_minor: Number(reconForm.partner_reported_balance_minor),
    });
    if (error) return notify("error", error);
    notify(
      "success",
      data?.matched
        ? `Reconciliation matched (${data.currency}, ledger: ${data.ledgerLiabilityMinor} minor).`
        : `Reconciliation discrepancy opened (diff: ${data?.differenceMinor ?? 0} minor).`
    );
    loadFinance();
  };

  const handleResolveRecon = async (id) => {
    const reasonCode = window.prompt("Enter resolution reason code:", "timing_difference_cleared");
    if (!reasonCode) return;
    const { error } = await platform.resolveReconciliationCase(id, reasonCode);
    if (error) return notify("error", error);
    notify("success", `Reconciliation case #${id} resolved.`);
    loadFinance();
  };

  const handleCreateRefund = async (e) => {
    e.preventDefault();
    const { error } = await platform.createRefundRequest({
      transaction_id: Number(refundForm.transaction_id),
      recipient_client_id: Number(refundForm.recipient_client_id),
      principal_minor: Number(refundForm.principal_minor),
      currency: refundForm.currency,
      reason_code: refundForm.reason_code,
      reason_note: refundForm.reason_note,
    });
    if (error) return notify("error", error);
    notify("success", "Refund request created and queued for dual-control approval.");
    loadFinance();
  };

  const handleExecuteRefund = async (id) => {
    if (!window.confirm(`Execute approved refund #${id}?`)) return;
    const { error } = await platform.executeRefund(id);
    if (error) return notify("error", error);
    notify("success", `Refund #${id} executed.`);
    loadFinance();
  };

  const handleEvaluateRisk = async (e) => {
    e.preventDefault();
    const { data, error } = await platform.evaluateRisk({
      amountMinor: Number(riskForm.amountMinor),
      currency: riskForm.currency,
      milestonesCount: Number(riskForm.milestonesCount),
      timelineDays: Number(riskForm.timelineDays),
      accountAgeDays: Number(riskForm.accountAgeDays),
      priorDisputeCount: Number(riskForm.priorDisputeCount),
    });
    if (error) return notify("error", error);
    setRiskResult(data);
  };

  const handleOpenCompliance = async (e) => {
    e.preventDefault();
    const { error } = await platform.openComplianceCase({
      case_type: caseForm.case_type,
      user_id: caseForm.user_id ? Number(caseForm.user_id) : undefined,
      transaction_id: caseForm.transaction_id ? Number(caseForm.transaction_id) : undefined,
      summary: caseForm.summary,
      risk_score: Number(caseForm.risk_score),
    });
    if (error) return notify("error", error);
    notify("success", "Compliance case opened.");
    setCaseForm((c) => ({ ...c, summary: "" }));
    loadCompliance();
  };

  const handleLiftHold = async (id) => {
    const note = window.prompt("Enter compliance clearance note:", "EDD documents verified");
    if (!note) return;
    const { error } = await platform.liftComplianceHold(id, note);
    if (error) return notify("error", error);
    notify("success", `Compliance case #${id} hold lifted.`);
    loadCompliance();
  };

  const handleInspectComms = async (e) => {
    e.preventDefault();
    const { data, error } = await platform.inspectComms(
      Number(commsForm.txId),
      commsForm.justification
    );
    if (error) return notify("error", error);
    setCommsResult(data);
    notify("success", "Oversight inspection logged and messages retrieved.");
  };

  const handleVerifyAudit = async () => {
    const { data, error } = await platform.verifyAuditChain();
    if (error) return notify("error", error);
    setAuditVerify(data);
    notify(data?.valid ? "success" : "error", data?.valid ? `Audit hash chain valid (${data.checkedCount ?? 0} logs).` : "Audit chain tampering detected!");
  };

  const handleReplayDlq = async (id) => {
    const note = window.prompt("Replay note:", "Manual ops replay");
    if (note === null) return;
    const { error } = await platform.replayWebhookDlq(id, note);
    if (error) return notify("error", error);
    notify("success", `Webhook DLQ #${id} marked replayed.`);
    loadAuditAndWebhooks();
  };

  const handleUpsertMarket = async (e) => {
    e.preventDefault();
    const { error } = await platform.upsertMarketConfig({
      ...marketForm,
      local_tax_rate_bps: Number(marketForm.local_tax_rate_bps),
    });
    if (error) return notify("error", error);
    notify("success", `Market ${marketForm.country_code} saved.`);
    loadMarkets();
  };

  const handleChangeStaffRole = async (userId, nextRole) => {
    const reason = window.prompt(`Reason for changing User #${userId} to "${nextRole}":`, "Role assignment review");
    if (!reason) return;
    const { error } = await platform.updateStaffRole(userId, nextRole, reason);
    if (error) return notify("error", error);
    notify("success", `User #${userId} role updated to ${nextRole} (audit-logged).`);
    loadExecutiveAndSupport();
  };

  const handleSupportViewAs = async (e) => {
    e.preventDefault();
    const { data, error } = await platform.supportViewAs(
      Number(supportForm.userId),
      supportForm.justification
    );
    if (error) return notify("error", error);
    setSupportViewData(data);
    notify("success", `Read-only View-As snapshot loaded for User #${supportForm.userId} (audit-logged).`);
  };

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "20px 16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22, fontFamily: fs.head, color: T.navy || "#0B2545" }}>
            Platform Operations Console
          </h2>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: T.gray500 || "#64748b" }}>
            Dual-control approvals, double-entry ledger verification, safeguarding reconciliation, compliance holds, hash-chained audit logs, and market registry.
          </p>
        </div>
        {loading && <Badge color="#0ea5e9">Syncing...</Badge>}
      </div>

      {banner && (
        <div
          style={{
            padding: "10px 14px",
            borderRadius: 8,
            marginBottom: 16,
            fontSize: 13,
            fontWeight: 600,
            background: banner.type === "error" ? "#fef2f2" : "#ecfdf5",
            color: banner.type === "error" ? "#b91c1c" : "#047857",
            border: `1px solid ${banner.type === "error" ? "#fecaca" : "#a7f3d0"}`,
          }}
        >
          {banner.text}
        </div>
      )}

      {/* Sub-tabs */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
        {SUBTABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setSub(t.id)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 14px",
              borderRadius: 8,
              border: `1px solid ${sub === t.id ? "#0B2545" : "#e2e8f0"}`,
              background: sub === t.id ? "#0B2545" : "#ffffff",
              color: sub === t.id ? "#ffffff" : "#334155",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 17 }}>{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>

      {/* 0. EXECUTIVE METRICS (§20.3), STAFF ROLES (#21), SUPPORT VIEW-AS (#15), NOTIFICATIONS (#18) */}
      {sub === "executive" && (
        <div>
          <div style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 16 }}>Executive Financial Metrics</h3>
              <Btn variant="secondary" style={{ fontSize: 12, padding: "5px 10px" }} onClick={loadExecutiveAndSupport}>Refresh</Btn>
            </div>
            {execMetrics ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: 12 }}>
                <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, padding: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#64748b" }}>GROSS TRANSACTION VOLUME (GTV)</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: "#0B2545", marginTop: 4 }}>${Number(execMetrics.gtvUsd || 0).toLocaleString()}</div>
                  <div style={{ fontSize: 11, color: "#64748b" }}>Not platform revenue</div>
                </div>
                <div style={{ background: "#ecfdf5", border: "1px solid #a7f3d0", borderRadius: 10, padding: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#065f46" }}>GROSS PLATFORM REVENUE</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: "#065f46", marginTop: 4 }}>${Number(execMetrics.grossPlatformRevenueUsd || 0).toLocaleString()}</div>
                  <div style={{ fontSize: 11, color: "#047857" }}>Fees before costs</div>
                </div>
                <div style={{ background: "#ecfdf5", border: "1px solid #a7f3d0", borderRadius: 10, padding: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#065f46" }}>NET PLATFORM REVENUE</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: "#065f46", marginTop: 4 }}>${Number(execMetrics.netPlatformRevenueUsd || 0).toLocaleString()}</div>
                  <div style={{ fontSize: 11, color: "#047857" }}>After processing/FX/losses</div>
                </div>
                <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, padding: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#64748b" }}>SAFEGUARDED FUNDS</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: "#0B2545", marginTop: 4 }}>${Number(execMetrics.safeguardedFundsUsd || 0).toLocaleString()}</div>
                  <div style={{ fontSize: 11, color: "#64748b" }}>Awaiting settlement: ${Number(execMetrics.awaitingSettlementUsd || 0).toLocaleString()}</div>
                </div>
                <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#b91c1c" }}>DISPUTED & REFUNDS</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: "#b91c1c", marginTop: 4 }}>{execMetrics.disputedCount || 0} (${Number(execMetrics.disputedValueUsd || 0).toLocaleString()})</div>
                  <div style={{ fontSize: 11, color: "#b91c1c" }}>Refunds: ${Number(execMetrics.totalRefundsUsd || 0).toLocaleString()}</div>
                </div>
              </div>
            ) : (
              <p style={{ fontSize: 13, color: "#64748b" }}>Loading executive metrics...</p>
            )}
          </div>

          <div style={cardStyle}>
            <h3 style={{ margin: "0 0 12px", fontSize: 16 }}>Staff & Permission Management</h3>
            <div style={{ overflowX: "auto", maxHeight: 280 }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid #e2e8f0", textAlign: "left", color: "#64748b" }}>
                    <th style={{ padding: 6 }}>ID</th>
                    <th style={{ padding: 6 }}>User</th>
                    <th style={{ padding: 6 }}>Current Role</th>
                    <th style={{ padding: 6 }}>2FA</th>
                    <th style={{ padding: 6 }}>Assign Role</th>
                  </tr>
                </thead>
                <tbody>
                  {staffUsers.slice(0, 25).map((u) => (
                    <tr key={u.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: 6 }}>#{u.id}</td>
                      <td style={{ padding: 6 }}>{u.name} ({u.email})</td>
                      <td style={{ padding: 6 }}><Badge>{u.role}</Badge></td>
                      <td style={{ padding: 6 }}>{u.two_factor_enabled ? "On" : "Off"}</td>
                      <td style={{ padding: 6 }}>
                        <select
                          defaultValue={u.role}
                          onChange={(e) => {
                            if (e.target.value !== u.role) handleChangeStaffRole(u.id, e.target.value);
                          }}
                          style={{ ...inputStyle, width: "auto", padding: "4px 8px", fontSize: 12 }}
                        >
                          {availableRoles.map((r) => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 16 }}>
            <div style={cardStyle}>
              <h3 style={{ margin: "0 0 10px", fontSize: 15 }}>Customer Support — Read-Only View-As</h3>
              <form onSubmit={handleSupportViewAs} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <input type="number" placeholder="Target User ID" value={supportForm.userId} onChange={(e) => setSupportForm({ ...supportForm, userId: e.target.value })} style={inputStyle} required />
                <input placeholder="Mandatory written justification (audit-logged)" value={supportForm.justification} onChange={(e) => setSupportForm({ ...supportForm, justification: e.target.value })} style={inputStyle} required />
                <Btn type="submit">Open Read-Only Snapshot</Btn>
              </form>
              {supportViewData && (
                <pre style={{ marginTop: 10, background: "#f8fafc", padding: 10, borderRadius: 8, fontSize: 11, maxHeight: 220, overflow: "auto" }}>
                  {JSON.stringify(supportViewData, null, 2)}
                </pre>
              )}
            </div>

            <div style={cardStyle}>
              <h3 style={{ margin: "0 0 10px", fontSize: 15 }}>Notification Delivery Logs ({notifLogs.length})</h3>
              <div style={{ maxHeight: 260, overflowY: "auto", fontSize: 12 }}>
                {notifLogs.map((n) => (
                  <div key={n.id} style={{ padding: "6px 0", borderBottom: "1px solid #f1f5f9" }}>
                    <strong>{n.type}</strong> → {n.email || `User #${n.user_id}`} · {n.is_read ? "Read" : "Delivered"} · {n.created_at ? new Date(n.created_at).toLocaleString() : ""}
                  </div>
                ))}
                {notifLogs.length === 0 && <p style={{ color: "#64748b" }}>No notification logs yet.</p>}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1. APPROVALS & FEES */}
      {sub === "approvals" && (
        <div>
          <div style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 16 }}>Dual-Control Approval Queue (Maker-Checker)</h3>
              <select
                value={approvalFilter}
                onChange={(e) => setApprovalFilter(e.target.value)}
                style={{ ...inputStyle, width: "auto" }}
              >
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            {approvals.length === 0 ? (
              <p style={{ fontSize: 13, color: "#64748b", margin: 0 }}>No {approvalFilter} approval requests.</p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid #e2e8f0", textAlign: "left", color: "#64748b" }}>
                      <th style={{ padding: 8 }}>ID</th>
                      <th style={{ padding: 8 }}>Action Type</th>
                      <th style={{ padding: 8 }}>Requested By</th>
                      <th style={{ padding: 8 }}>Status</th>
                      <th style={{ padding: 8 }}>Payload</th>
                      <th style={{ padding: 8 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {approvals.map((a) => (
                      <tr key={a.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: 8 }}>#{a.id}</td>
                        <td style={{ padding: 8, fontWeight: 600 }}>{a.action_type}</td>
                        <td style={{ padding: 8 }}>User #{a.requested_by}</td>
                        <td style={{ padding: 8 }}><Badge>{a.status}</Badge></td>
                        <td style={{ padding: 8, maxWidth: 280, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {typeof a.payload === "string" ? a.payload : JSON.stringify(a.payload)}
                        </td>
                        <td style={{ padding: 8, display: "flex", gap: 6 }}>
                          {a.status === "pending" && (
                            <>
                              <Btn variant="green" style={{ padding: "4px 10px", fontSize: 12 }} onClick={() => handleDecideApproval(a.id, "approved")}>Approve</Btn>
                              <Btn variant="red" style={{ padding: "4px 10px", fontSize: 12 }} onClick={() => handleDecideApproval(a.id, "rejected")}>Reject</Btn>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div style={cardStyle}>
            <h3 style={{ margin: "0 0 12px", fontSize: 16 }}>Fee Policies & Propose Change</h3>
            <form onSubmit={handleProposeFee} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12, marginBottom: 16 }}>
              <div>
                <label style={labelStyle}>Scope Type</label>
                <select value={feeForm.scope_type} onChange={(e) => setFeeForm({ ...feeForm, scope_type: e.target.value })} style={inputStyle}>
                  <option value="global">Global</option>
                  <option value="currency">Currency</option>
                  <option value="country">Country</option>
                  <option value="organisation">Organisation</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Scope Value</label>
                <input value={feeForm.scope_value} onChange={(e) => setFeeForm({ ...feeForm, scope_value: e.target.value })} style={inputStyle} placeholder="* or USD" required />
              </div>
              <div>
                <label style={labelStyle}>Percentage (bps, 250 = 2.5%)</label>
                <input type="number" value={feeForm.percentage_bps} onChange={(e) => setFeeForm({ ...feeForm, percentage_bps: e.target.value })} style={inputStyle} required />
              </div>
              <div>
                <label style={labelStyle}>Fixed Fee (minor units)</label>
                <input type="number" value={feeForm.fixed_minor} onChange={(e) => setFeeForm({ ...feeForm, fixed_minor: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Payer Mode</label>
                <select value={feeForm.payer_mode} onChange={(e) => setFeeForm({ ...feeForm, payer_mode: e.target.value })} style={inputStyle}>
                  <option value="client">Client</option>
                  <option value="provider">Provider</option>
                  <option value="split">Split</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Justification</label>
                <input value={feeForm.reason} onChange={(e) => setFeeForm({ ...feeForm, reason: e.target.value })} style={inputStyle} placeholder="Reason for policy change" required />
              </div>
              <div style={{ display: "flex", alignItems: "flex-end" }}>
                <Btn type="submit" style={{ width: "100%" }}>Propose Policy</Btn>
              </div>
            </form>

            <div style={{ fontSize: 13, color: "#475569" }}>
              <strong>Active / Historical Policies ({feePolicies.length}):</strong>
              {feePolicies.slice(0, 10).map((p) => (
                <div key={p.id} style={{ padding: "8px 0", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                  <span>#{p.id} · {p.scope_type}:{p.scope_value} · {(Number(p.percentage_bps || 0) / 100).toFixed(2)}% + {p.fixed_minor || 0} minor ({p.payer_mode})</span>
                  <Badge>{p.status || "active"}</Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. RECONCILIATION & LEDGER */}
      {sub === "finance" && (
        <div>
          <div style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 16 }}>Double-Entry Ledger Integrity</h3>
                <p style={{ margin: "4px 0 0", fontSize: 12, color: "#64748b" }}>
                  Verifies SHA-256 hash chain across immutable ledger journals.
                </p>
              </div>
              <Btn onClick={handleVerifyLedger}>Verify Ledger Chain</Btn>
            </div>
            {ledgerVerify && (
              <pre style={{ marginTop: 12, background: "#f8fafc", padding: 10, borderRadius: 8, fontSize: 12, overflowX: "auto" }}>
                {JSON.stringify(ledgerVerify, null, 2)}
              </pre>
            )}
          </div>

          <div style={cardStyle}>
            <h3 style={{ margin: "0 0 12px", fontSize: 16 }}>Run Safeguarding Reconciliation</h3>
            <form onSubmit={handleRunRecon} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 14 }}>
              <div>
                <label style={labelStyle}>Currency</label>
                <select value={reconForm.currency} onChange={(e) => setReconForm({ ...reconForm, currency: e.target.value })} style={inputStyle}>
                  <option value="USD">USD</option>
                  <option value="NGN">NGN</option>
                  <option value="GBP">GBP</option>
                  <option value="EUR">EUR</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Partner Reported Balance (minor units)</label>
                <input type="number" value={reconForm.partner_reported_balance_minor} onChange={(e) => setReconForm({ ...reconForm, partner_reported_balance_minor: e.target.value })} style={inputStyle} required />
              </div>
              <div style={{ display: "flex", alignItems: "flex-end" }}>
                <Btn type="submit">Run Reconciliation</Btn>
              </div>
            </form>
            <div style={{ fontSize: 13 }}>
              <strong>Open Reconciliation Discrepancies ({reconCases.length}):</strong>
              {reconCases.map((c) => (
                <div key={c.id} style={{ padding: "8px 0", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span>Case #{c.id} · {c.currency} · Diff: {c.difference_minor} minor · Age: {c.ageingBucket || "0-1 days"} ({c.status})</span>
                  <Btn variant="green" style={{ padding: "4px 10px", fontSize: 12 }} onClick={() => handleResolveRecon(c.id)}>Resolve</Btn>
                </div>
              ))}
            </div>
          </div>

          <div style={cardStyle}>
            <h3 style={{ margin: "0 0 12px", fontSize: 16 }}>Refund Operations (Dual-Control)</h3>
            <form onSubmit={handleCreateRefund} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10, marginBottom: 14 }}>
              <div>
                <label style={labelStyle}>Transaction ID</label>
                <input type="number" value={refundForm.transaction_id} onChange={(e) => setRefundForm({ ...refundForm, transaction_id: e.target.value })} style={inputStyle} required />
              </div>
              <div>
                <label style={labelStyle}>Client User ID</label>
                <input type="number" value={refundForm.recipient_client_id} onChange={(e) => setRefundForm({ ...refundForm, recipient_client_id: e.target.value })} style={inputStyle} required />
              </div>
              <div>
                <label style={labelStyle}>Principal (minor)</label>
                <input type="number" value={refundForm.principal_minor} onChange={(e) => setRefundForm({ ...refundForm, principal_minor: e.target.value })} style={inputStyle} required />
              </div>
              <div>
                <label style={labelStyle}>Currency</label>
                <input value={refundForm.currency} onChange={(e) => setRefundForm({ ...refundForm, currency: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Reason Code</label>
                <input value={refundForm.reason_code} onChange={(e) => setRefundForm({ ...refundForm, reason_code: e.target.value })} style={inputStyle} required />
              </div>
              <div style={{ display: "flex", alignItems: "flex-end" }}>
                <Btn type="submit">Request Refund</Btn>
              </div>
            </form>
            {refunds.map((r) => (
              <div key={r.id} style={{ padding: "8px 0", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13 }}>
                <span>Refund #{r.id} · Tx #{r.transaction_id} · {r.principal_minor} {r.currency} · {r.reason_code} ({r.status})</span>
                <Btn variant="green" style={{ padding: "4px 10px", fontSize: 12 }} onClick={() => handleExecuteRefund(r.id)}>Execute</Btn>
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16 }}>
            <div style={cardStyle}>
              <h3 style={{ margin: "0 0 10px", fontSize: 15 }}>Settlement Instructions ({settlements.length})</h3>
              {settlements.slice(0, 10).map((s) => (
                <div key={s.id} style={{ fontSize: 12, padding: "6px 0", borderBottom: "1px solid #f1f5f9" }}>
                  #{s.id} · Tx #{s.transaction_id} · {s.net_amount_minor} {s.currency} · <strong>{s.status}</strong>
                </div>
              ))}
              {settlements.length === 0 && <p style={{ fontSize: 12, color: "#64748b" }}>No settlement instructions yet.</p>}
            </div>
            <div style={cardStyle}>
              <h3 style={{ margin: "0 0 10px", fontSize: 15 }}>Stuck Transactions &gt; 5d ({stuckTxs.length})</h3>
              {stuckTxs.slice(0, 10).map((tx) => (
                <div key={tx.id} style={{ fontSize: 12, padding: "6px 0", borderBottom: "1px solid #f1f5f9" }}>
                  Tx #{tx.id} · {tx.title || tx.txn_code} · Status: <strong>{tx.status}</strong>
                </div>
              ))}
              {stuckTxs.length === 0 && <p style={{ fontSize: 12, color: "#64748b" }}>No SLA-breached stuck transactions.</p>}
            </div>
          </div>
        </div>
      )}

      {/* 3. COMPLIANCE & RISK */}
      {sub === "compliance" && (
        <div>
          <div style={cardStyle}>
            <h3 style={{ margin: "0 0 12px", fontSize: 16 }}>Transaction Risk Evaluator</h3>
            <form onSubmit={handleEvaluateRisk} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10 }}>
              <div>
                <label style={labelStyle}>Amount (minor)</label>
                <input type="number" value={riskForm.amountMinor} onChange={(e) => setRiskForm({ ...riskForm, amountMinor: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Currency</label>
                <input value={riskForm.currency} onChange={(e) => setRiskForm({ ...riskForm, currency: e.target.value.toUpperCase() })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Milestones</label>
                <input type="number" value={riskForm.milestonesCount} onChange={(e) => setRiskForm({ ...riskForm, milestonesCount: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Timeline (days)</label>
                <input type="number" value={riskForm.timelineDays} onChange={(e) => setRiskForm({ ...riskForm, timelineDays: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Account Age (days)</label>
                <input type="number" value={riskForm.accountAgeDays} onChange={(e) => setRiskForm({ ...riskForm, accountAgeDays: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Prior Disputes</label>
                <input type="number" value={riskForm.priorDisputeCount} onChange={(e) => setRiskForm({ ...riskForm, priorDisputeCount: e.target.value })} style={inputStyle} />
              </div>
              <div style={{ display: "flex", alignItems: "flex-end" }}>
                <Btn type="submit">Score Risk</Btn>
              </div>
            </form>
            {riskResult && (
              <pre style={{ marginTop: 12, background: "#f8fafc", padding: 10, borderRadius: 8, fontSize: 12 }}>
                {JSON.stringify(riskResult, null, 2)}
              </pre>
            )}
          </div>

          <div style={cardStyle}>
            <h3 style={{ margin: "0 0 12px", fontSize: 16 }}>Compliance / EDD Holds ({complianceCases.length} Open)</h3>
            <form onSubmit={handleOpenCompliance} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10, marginBottom: 14 }}>
              <div>
                <label style={labelStyle}>Case Type</label>
                <select value={caseForm.case_type} onChange={(e) => setCaseForm({ ...caseForm, case_type: e.target.value })} style={inputStyle}>
                  <option value="edd">EDD</option>
                  <option value="sanctions_pep">Sanctions / PEP</option>
                  <option value="sar_str">SAR / STR</option>
                  <option value="fraud_hold">Fraud Hold</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>User ID (opt)</label>
                <input type="number" value={caseForm.user_id} onChange={(e) => setCaseForm({ ...caseForm, user_id: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Tx ID (opt)</label>
                <input type="number" value={caseForm.transaction_id} onChange={(e) => setCaseForm({ ...caseForm, transaction_id: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Summary</label>
                <input value={caseForm.summary} onChange={(e) => setCaseForm({ ...caseForm, summary: e.target.value })} style={inputStyle} required />
              </div>
              <div style={{ display: "flex", alignItems: "flex-end" }}>
                <Btn type="submit">Open Hold</Btn>
              </div>
            </form>
            {complianceCases.map((c) => (
              <div key={c.id} style={{ padding: "8px 0", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13 }}>
                <span>#{c.id} · [{c.case_type}] {c.summary} (Score: {c.risk_score})</span>
                <Btn variant="green" style={{ padding: "4px 10px", fontSize: 12 }} onClick={() => handleLiftHold(c.id)}>Lift Hold</Btn>
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16 }}>
            <div style={cardStyle}>
              <h3 style={{ margin: "0 0 10px", fontSize: 15 }}>Audited Comms Oversight</h3>
              <form onSubmit={handleInspectComms} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <input type="number" placeholder="Transaction ID" value={commsForm.txId} onChange={(e) => setCommsForm({ ...commsForm, txId: e.target.value })} style={inputStyle} required />
                <input placeholder="Mandatory written justification" value={commsForm.justification} onChange={(e) => setCommsForm({ ...commsForm, justification: e.target.value })} style={inputStyle} required />
                <Btn type="submit">Inspect & Log Access</Btn>
              </form>
              {commsResult && (
                <pre style={{ marginTop: 10, background: "#f8fafc", padding: 8, borderRadius: 8, fontSize: 11, maxHeight: 200, overflow: "auto" }}>
                  {JSON.stringify(commsResult, null, 2)}
                </pre>
              )}
            </div>
            <div style={cardStyle}>
              <h3 style={{ margin: "0 0 10px", fontSize: 15 }}>Dispute SLA Breaches &gt; 10d ({slaBreaches.length})</h3>
              {slaBreaches.map((d) => (
                <div key={d.id} style={{ fontSize: 12, padding: "6px 0", borderBottom: "1px solid #f1f5f9" }}>
                  Dispute #{d.id} · Tx #{d.transaction_id} · Status: {d.status}
                </div>
              ))}
              {slaBreaches.length === 0 && <p style={{ fontSize: 12, color: "#64748b" }}>All open disputes within SLA.</p>}
            </div>
          </div>
        </div>
      )}

      {/* 4. AUDIT & WEBHOOKS */}
      {sub === "audit" && (
        <div>
          <div style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontSize: 16 }}>Immutable Hash-Chained Audit Log</h3>
              <div style={{ display: "flex", gap: 8 }}>
                <input placeholder="Resource type" value={auditFilter.resource_type} onChange={(e) => setAuditFilter({ ...auditFilter, resource_type: e.target.value })} style={{ ...inputStyle, width: 140 }} />
                <input placeholder="Action" value={auditFilter.action} onChange={(e) => setAuditFilter({ ...auditFilter, action: e.target.value })} style={{ ...inputStyle, width: 140 }} />
                <Btn onClick={loadAuditAndWebhooks}>Filter</Btn>
                <Btn variant="green" onClick={handleVerifyAudit}>Verify Hash Chain</Btn>
              </div>
            </div>
            {auditVerify && (
              <pre style={{ marginBottom: 12, background: "#f8fafc", padding: 10, borderRadius: 8, fontSize: 12 }}>
                {JSON.stringify(auditVerify, null, 2)}
              </pre>
            )}
            <div style={{ overflowX: "auto", maxHeight: 340 }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid #e2e8f0", textAlign: "left", color: "#64748b" }}>
                    <th style={{ padding: 6 }}>ID</th>
                    <th style={{ padding: 6 }}>Action</th>
                    <th style={{ padding: 6 }}>Resource</th>
                    <th style={{ padding: 6 }}>Actor</th>
                    <th style={{ padding: 6 }}>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map((l) => (
                    <tr key={l.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: 6 }}>#{l.id}</td>
                      <td style={{ padding: 6, fontWeight: 600 }}>{l.action}</td>
                      <td style={{ padding: 6 }}>{l.resource_type}#{l.resource_id}</td>
                      <td style={{ padding: 6 }}>{l.actor_role || "user"} #{l.actor_id}</td>
                      <td style={{ padding: 6 }}>{l.created_at ? new Date(l.created_at).toLocaleString() : ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {auditLogs.length === 0 && <p style={{ fontSize: 13, color: "#64748b" }}>No audit logs match filter.</p>}
            </div>
          </div>

          <div style={cardStyle}>
            <h3 style={{ margin: "0 0 12px", fontSize: 16 }}>Webhook Dead-Letter Queue ({webhookDlq.length} Open)</h3>
            {webhookDlq.length === 0 ? (
              <p style={{ fontSize: 13, color: "#64748b", margin: 0 }}>No failed webhooks in dead-letter queue.</p>
            ) : (
              webhookDlq.map((ev) => (
                <div key={ev.id} style={{ padding: "8px 0", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13 }}>
                  <span>DLQ #{ev.id} · {ev.provider} · {ev.event_id} · {ev.error_message}</span>
                  <Btn style={{ padding: "4px 10px", fontSize: 12 }} onClick={() => handleReplayDlq(ev.id)}>Mark Replayed</Btn>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 5. GLOBAL MARKETS */}
      {sub === "markets" && (
        <div style={cardStyle}>
          <h3 style={{ margin: "0 0 12px", fontSize: 16 }}>Global Market Expansion Registry</h3>
          <form onSubmit={handleUpsertMarket} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10, marginBottom: 16 }}>
            <div>
              <label style={labelStyle}>Country Code</label>
              <input value={marketForm.country_code} onChange={(e) => setMarketForm({ ...marketForm, country_code: e.target.value.toUpperCase() })} style={inputStyle} maxLength={2} required />
            </div>
            <div>
              <label style={labelStyle}>Currency</label>
              <input value={marketForm.currency} onChange={(e) => setMarketForm({ ...marketForm, currency: e.target.value.toUpperCase() })} style={inputStyle} maxLength={3} required />
            </div>
            <div>
              <label style={labelStyle}>Data Residency</label>
              <input value={marketForm.data_residency_region} onChange={(e) => setMarketForm({ ...marketForm, data_residency_region: e.target.value })} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Local Tax (bps)</label>
              <input type="number" value={marketForm.local_tax_rate_bps} onChange={(e) => setMarketForm({ ...marketForm, local_tax_rate_bps: e.target.value })} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>ADR Provider</label>
              <input value={marketForm.adr_provider} onChange={(e) => setMarketForm({ ...marketForm, adr_provider: e.target.value })} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Status</label>
              <select value={marketForm.status} onChange={(e) => setMarketForm({ ...marketForm, status: e.target.value })} style={inputStyle}>
                <option value="planned">Planned</option>
                <option value="pilot">Pilot</option>
                <option value="live">Live</option>
                <option value="paused">Paused</option>
              </select>
            </div>
            <div style={{ display: "flex", alignItems: "flex-end" }}>
              <Btn type="submit" style={{ width: "100%" }}>Save Market</Btn>
            </div>
          </form>

          {markets.length === 0 ? (
            <p style={{ fontSize: 13, color: "#64748b" }}>No markets configured yet.</p>
          ) : (
            markets.map((m) => (
              <div key={m.country_code} style={{ padding: "8px 0", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                <span><strong>{m.country_code}</strong> ({m.currency}) · Region: {m.data_residency_region} · Tax: {(Number(m.local_tax_rate_bps || 0) / 100).toFixed(2)}% · ADR: {m.adr_provider || "—"}</span>
                <Badge>{m.status}</Badge>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
