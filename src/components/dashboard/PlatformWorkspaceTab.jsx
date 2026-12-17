import { useState, useEffect, useCallback } from "react";
import { T, fs } from "../../tokens";
import { Btn, Badge } from "../../components/ui";
import { platform } from "../../utils/api";

const SUBTABS = [
  { id: "org", label: "Organisations & Enterprise", icon: "corporate_fare" },
  { id: "agreements", label: "Agreements & PDF Certs", icon: "description" },
  { id: "retainers", label: "Retainers", icon: "autorenew" },
  { id: "timesheets", label: "Timesheets", icon: "schedule" },
  { id: "directory", label: "Directory, Trust & AI", icon: "hub" },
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

export default function PlatformWorkspaceTab({ user, role = "client", transactions = [] }) {
  const [sub, setSub] = useState("org");
  const [banner, setBanner] = useState(null);
  const [loading, setLoading] = useState(false);

  // Organisations & Enterprise
  const [orgs, setOrgs] = useState([]);
  const [selectedOrgId, setSelectedOrgId] = useState("");
  const [orgForm, setOrgForm] = useState({ name: "", org_type: role === "vendor" ? "provider_org" : "client_org", country: "NG", registration_number: "" });
  const [memberForm, setMemberForm] = useState({ user_id: "", role: "member", spend_limit_minor: "" });
  const [departments, setDepartments] = useState([]);
  const [deptForm, setDeptForm] = useState({ name: "", cost_centre_code: "", monthly_limit_minor: "", currency: "USD" });
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [poForm, setPoForm] = useState({ po_number: "", budget_code: "", amount_minor: "", currency: "USD", transaction_id: "" });
  const [ssoForm, setSsoForm] = useState({ protocol: "oidc", issuer_url: "", sso_url: "", allowed_domains: "" });

  // Agreements & PDF Certs
  const [selectedTxId, setSelectedTxId] = useState("");
  const [agreementHistory, setAgreementHistory] = useState(null);
  const [agreementForm, setAgreementForm] = useState({
    total_amount_minor: "100000",
    funding_model: "full",
    scope_summary: "",
    acceptance_criteria: "Deliverable passes acceptance review",
    diff_summary: "Initial scope version",
  });
  const [ruleCheckResult, setRuleCheckResult] = useState(null);
  const [certForm, setCertForm] = useState({ milestone_id: "1", milestone_title: "Milestone 1", amount_formatted: "$500.00", currency: "USD", provider_name: "" });
  const [invitations, setInvitations] = useState([]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [latestInviteToken, setLatestInviteToken] = useState(null);

  // Retainers
  const [retainers, setRetainers] = useState([]);
  const [retainerForm, setRetainerForm] = useState({
    provider_id: "",
    title: "",
    amount_minor: "50000",
    currency: "USD",
    cadence: "monthly",
    max_cycles: "6",
  });

  // Timesheets
  const [timesheets, setTimesheets] = useState([]);
  const [tsForm, setTsForm] = useState({
    transaction_id: "",
    week_start_date: new Date().toISOString().slice(0, 10),
    hours_logged: "20",
    hourly_rate_minor: "5000",
    weekly_cap_hours: "40",
    currency: "USD",
    notes: "",
  });

  // Directory, Trust & AI
  const [providers, setProviders] = useState([]);
  const [shortlist, setShortlist] = useState([]);
  const [dirSearch, setDirSearch] = useState({ category: "", skills: "" });
  const [profileForm, setProfileForm] = useState({
    headline: "",
    category: "software",
    skills: "React, Node.js",
    availability: "available",
    typical_rate_minor: "5000",
    currency: "USD",
  });
  const [trustProfile, setTrustProfile] = useState(null);
  const [aiBudget, setAiBudget] = useState(null);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiResult, setAiResult] = useState(null);

  const notify = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 5000);
  };

  // Pick default tx when available
  useEffect(() => {
    if (!selectedTxId && transactions.length > 0) {
      const firstId = transactions[0].realId || transactions[0].id;
      if (firstId && !Number.isNaN(Number(firstId))) {
        setSelectedTxId(String(firstId));
        setTsForm((prev) => ({ ...prev, transaction_id: prev.transaction_id || String(firstId) }));
      }
    }
  }, [transactions, selectedTxId]);

  const loadOrgs = useCallback(async () => {
    setLoading(true);
    const { data, error } = await platform.listOrganisations();
    setLoading(false);
    if (error) return notify("error", error);
    const list = data?.organisations || [];
    setOrgs(list);
    if (list.length > 0 && !selectedOrgId) {
      setSelectedOrgId(String(list[0].id));
    }
  }, [selectedOrgId]);

  const loadOrgDetails = useCallback(async (orgId) => {
    if (!orgId) return;
    const [dRes, pRes] = await Promise.all([
      platform.listDepartments(orgId),
      platform.listPurchaseOrders(orgId),
    ]);
    if (dRes.data) setDepartments(dRes.data.departments || []);
    if (pRes.data) setPurchaseOrders(pRes.data.purchaseOrders || []);
  }, []);

  const loadAgreements = useCallback(async (txId) => {
    if (!txId) return;
    setLoading(true);
    const [histRes, invRes] = await Promise.all([
      platform.getAgreementHistory(txId),
      platform.listInvitations(txId),
    ]);
    setLoading(false);
    if (histRes.error) return notify("error", histRes.error);
    setAgreementHistory(histRes.data);
    if (invRes.data) setInvitations(invRes.data.invitations || []);
  }, []);

  const loadRetainers = useCallback(async () => {
    setLoading(true);
    const { data, error } = await platform.listRetainers();
    setLoading(false);
    if (error) return notify("error", error);
    setRetainers(data?.retainers || []);
  }, []);

  const loadTimesheets = useCallback(async () => {
    setLoading(true);
    const { data, error } = await platform.listTimesheets();
    setLoading(false);
    if (error) return notify("error", error);
    setTimesheets(data?.timesheets || []);
  }, []);

  const loadDirectoryAndAi = useCallback(async () => {
    setLoading(true);
    const tasks = [platform.getAiBudget("all"), platform.searchProviders(dirSearch)];
    if (role === "client") tasks.push(platform.listShortlist());
    if (role === "vendor" && user?.id) tasks.push(platform.getProviderTrustProfile(user.id));
    const results = await Promise.all(tasks);
    setLoading(false);
    if (results[0]?.data) setAiBudget(results[0].data);
    if (results[1]?.data) setProviders(results[1].data.providers || []);
    if (role === "client" && results[2]?.data) setShortlist(results[2].data.shortlist || []);
    if (role === "vendor" && results[2]?.data) setTrustProfile(results[2].data);
  }, [dirSearch, role, user?.id]);

  useEffect(() => {
    if (sub === "org") loadOrgs();
    else if (sub === "agreements" && selectedTxId) loadAgreements(selectedTxId);
    else if (sub === "retainers") loadRetainers();
    else if (sub === "timesheets") loadTimesheets();
    else if (sub === "directory") loadDirectoryAndAi();
  }, [sub, selectedTxId, loadOrgs, loadAgreements, loadRetainers, loadTimesheets, loadDirectoryAndAi]);

  useEffect(() => {
    if (sub === "org" && selectedOrgId) loadOrgDetails(selectedOrgId);
  }, [sub, selectedOrgId, loadOrgDetails]);

  // Handlers
  const handleCreateOrg = async (e) => {
    e.preventDefault();
    const { data, error } = await platform.createOrganisation(orgForm);
    if (error) return notify("error", error);
    notify("success", `Organisation "${data?.name || orgForm.name}" created.`);
    setOrgForm((f) => ({ ...f, name: "", registration_number: "" }));
    loadOrgs();
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!selectedOrgId) return notify("error", "Select an organisation first.");
    const { error } = await platform.addOrganisationMember(selectedOrgId, {
      user_id: Number(memberForm.user_id),
      role: memberForm.role,
      spend_limit_minor: memberForm.spend_limit_minor ? Number(memberForm.spend_limit_minor) : undefined,
    });
    if (error) return notify("error", error);
    notify("success", "Member added to organisation.");
    setMemberForm({ user_id: "", role: "member", spend_limit_minor: "" });
  };

  const handleCreateDept = async (e) => {
    e.preventDefault();
    if (!selectedOrgId) return notify("error", "Select an organisation first.");
    const { error } = await platform.createDepartment({
      organisation_id: Number(selectedOrgId),
      name: deptForm.name,
      cost_centre_code: deptForm.cost_centre_code,
      monthly_limit_minor: deptForm.monthly_limit_minor ? Number(deptForm.monthly_limit_minor) : null,
      currency: deptForm.currency,
    });
    if (error) return notify("error", error);
    notify("success", "Department created.");
    setDeptForm({ name: "", cost_centre_code: "", monthly_limit_minor: "", currency: "USD" });
    loadOrgDetails(selectedOrgId);
  };

  const handleCreatePo = async (e) => {
    e.preventDefault();
    if (!selectedOrgId) return notify("error", "Select an organisation first.");
    const { error } = await platform.createPurchaseOrder({
      organisation_id: Number(selectedOrgId),
      po_number: poForm.po_number,
      budget_code: poForm.budget_code || null,
      amount_minor: Number(poForm.amount_minor),
      currency: poForm.currency,
      transaction_id: poForm.transaction_id ? Number(poForm.transaction_id) : null,
    });
    if (error) return notify("error", error);
    notify("success", `Purchase Order ${poForm.po_number} recorded.`);
    setPoForm({ po_number: "", budget_code: "", amount_minor: "", currency: "USD", transaction_id: "" });
    loadOrgDetails(selectedOrgId);
  };

  const handleSaveSso = async (e) => {
    e.preventDefault();
    if (!selectedOrgId) return notify("error", "Select an organisation first.");
    const { error } = await platform.upsertSsoConfig({
      organisation_id: Number(selectedOrgId),
      protocol: ssoForm.protocol,
      issuer_url: ssoForm.issuer_url,
      sso_url: ssoForm.sso_url,
      allowed_domains: ssoForm.allowed_domains.split(",").map((s) => s.trim()).filter(Boolean),
    });
    if (error) return notify("error", error);
    notify("success", "Enterprise SSO configuration saved.");
  };

  const handleCreateAgreementVersion = async (e) => {
    e.preventDefault();
    if (!selectedTxId) return notify("error", "Enter or select a transaction ID.");
    const totalMinor = Number(agreementForm.total_amount_minor);
    const { error } = await platform.createAgreementVersion({
      transaction_id: Number(selectedTxId),
      total_amount_minor: totalMinor,
      funding_model: agreementForm.funding_model,
      milestones: [
        {
          title: "Deliverable Milestone",
          amountMinor: totalMinor,
          criteria: [agreementForm.acceptance_criteria],
        },
      ],
      content: {
        scope: agreementForm.scope_summary,
        acceptance_criteria: agreementForm.acceptance_criteria,
      },
      diff_summary: agreementForm.diff_summary,
    });
    if (error) return notify("error", error);
    notify("success", "Immutable agreement version created.");
    loadAgreements(selectedTxId);
  };

  const handleCheckRules = async () => {
    const { data, error } = await platform.checkAgreementRules({
      scope: agreementForm.scope_summary,
      acceptance_criteria: agreementForm.acceptance_criteria,
    });
    if (error) return notify("error", error);
    setRuleCheckResult(data);
  };

  const handleAcceptAgreement = async (v) => {
    const { error } = await platform.acceptAgreementVersion(v.id, {
      content_hash: v.content_hash,
      consent_text: `I accept agreement version v${v.version_number} (hash ${v.content_hash})`,
    });
    if (error) return notify("error", error);
    notify("success", `Accepted agreement version v${v.version_number}.`);
    loadAgreements(selectedTxId);
  };

  const handleCreateInvitation = async (e) => {
    e.preventDefault();
    if (!selectedTxId) return notify("error", "Select a transaction first.");
    const { data, error } = await platform.createInvitation({
      transaction_id: Number(selectedTxId),
      invited_email: inviteEmail.trim(),
      expiry_days: 7,
    });
    if (error) return notify("error", error);
    setLatestInviteToken(data?.rawToken || data?.token || null);
    setInviteEmail("");
    notify("success", "Single-use provider invitation created (expires in 7 days).");
    loadAgreements(selectedTxId);
  };

  const handleRevokeInvitation = async (id) => {
    const { error } = await platform.revokeInvitation(id);
    if (error) return notify("error", error);
    notify("success", `Invitation #${id} revoked.`);
    loadAgreements(selectedTxId);
  };

  const handleDownloadCertPdf = async (e) => {
    e.preventDefault();
    if (!selectedTxId) return notify("error", "Select a transaction first.");
    const tx = transactions.find((t) => String(t.realId || t.id) === String(selectedTxId));
    const { error } = await platform.downloadMilestoneCertificatePdf(Number(certForm.milestone_id), {
      transaction_id: Number(selectedTxId),
      transaction_title: tx?.title || `Transaction #${selectedTxId}`,
      milestone_title: certForm.milestone_title,
      amount_formatted: certForm.amount_formatted,
      currency: certForm.currency,
      client_name: user?.name || "Client",
      provider_name: certForm.provider_name || tx?.other || "Provider",
    });
    if (error) return notify("error", error);
    notify("success", "Milestone Acceptance Certificate PDF downloaded.");
  };

  const handleCreateRetainer = async (e) => {
    e.preventDefault();
    const { error } = await platform.createRetainer({
      provider_id: Number(retainerForm.provider_id),
      title: retainerForm.title,
      amount_minor: Number(retainerForm.amount_minor),
      currency: retainerForm.currency,
      cadence: retainerForm.cadence,
      max_cycles: retainerForm.max_cycles ? Number(retainerForm.max_cycles) : null,
    });
    if (error) return notify("error", error);
    notify("success", "Retainer schedule created.");
    setRetainerForm((r) => ({ ...r, title: "" }));
    loadRetainers();
  };

  const handleRetainerStatus = async (id, status) => {
    const { error } = await platform.updateRetainerStatus(id, status, `Updated via workspace to ${status}`);
    if (error) return notify("error", error);
    notify("success", `Retainer #${id} marked ${status}.`);
    loadRetainers();
  };

  const handleSubmitTimesheet = async (e) => {
    e.preventDefault();
    const { error } = await platform.submitTimesheet({
      transaction_id: Number(tsForm.transaction_id),
      week_start_date: tsForm.week_start_date,
      hours_logged: Number(tsForm.hours_logged),
      hourly_rate_minor: Number(tsForm.hourly_rate_minor),
      weekly_cap_hours: tsForm.weekly_cap_hours ? Number(tsForm.weekly_cap_hours) : null,
      currency: tsForm.currency,
      notes: tsForm.notes,
    });
    if (error) return notify("error", error);
    notify("success", "Weekly timesheet submitted.");
    setTsForm((t) => ({ ...t, notes: "" }));
    loadTimesheets();
  };

  const handleReviewTimesheet = async (id, decision) => {
    const note = window.prompt(`Optional note for ${decision}:`, "") || "";
    const { error } = await platform.reviewTimesheet(id, decision, note);
    if (error) return notify("error", error);
    notify("success", `Timesheet #${id} ${decision}.`);
    loadTimesheets();
  };

  const handleSaveProviderProfile = async (e) => {
    e.preventDefault();
    const { error } = await platform.upsertProviderProfile({
      headline: profileForm.headline,
      category: profileForm.category,
      skills: profileForm.skills.split(",").map((s) => s.trim()).filter(Boolean),
      availability: profileForm.availability,
      typical_rate_minor: Number(profileForm.typical_rate_minor),
      currency: profileForm.currency,
    });
    if (error) return notify("error", error);
    notify("success", "Provider directory profile updated.");
    loadDirectoryAndAi();
  };

  const handleShortlist = async (providerId) => {
    const { error } = await platform.addToShortlist(providerId, "Shortlisted from workspace");
    if (error) return notify("error", error);
    notify("success", `Provider #${providerId} added to shortlist.`);
    loadDirectoryAndAi();
  };

  const handleRunAiAdvisory = async (e) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;
    const { data, error } = await platform.aiAdvisory({ feature: "scoping", input: aiPrompt });
    if (error) return notify("error", error);
    setAiResult(data);
    loadDirectoryAndAi();
  };

  return (
    <div style={{ maxWidth: 1120, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22, fontFamily: fs.head, color: T.navy || "#0B2545" }}>
            Platform Workspace
          </h2>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: T.gray500 || "#64748b" }}>
            Organisations, versioned agreements & PDF acceptance certificates, recurring retainers, weekly timesheets, provider directory, and advisory AI.
          </p>
        </div>
        {loading && <Badge color="#0ea5e9">Loading...</Badge>}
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
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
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

      {/* 1. ORGANISATIONS & ENTERPRISE */}
      {sub === "org" && (
        <div>
          <div style={cardStyle}>
            <h3 style={{ margin: "0 0 12px", fontSize: 16 }}>Create Organisation</h3>
            <form onSubmit={handleCreateOrg} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 10 }}>
              <div>
                <label style={labelStyle}>Organisation Name</label>
                <input value={orgForm.name} onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })} style={inputStyle} placeholder="Acme Tech Ltd" required />
              </div>
              <div>
                <label style={labelStyle}>Type</label>
                <select value={orgForm.org_type} onChange={(e) => setOrgForm({ ...orgForm, org_type: e.target.value })} style={inputStyle}>
                  <option value="client_org">Client Organisation</option>
                  <option value="provider_org">Provider Agency</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Country</label>
                <input value={orgForm.country} onChange={(e) => setOrgForm({ ...orgForm, country: e.target.value.toUpperCase() })} style={inputStyle} maxLength={2} />
              </div>
              <div>
                <label style={labelStyle}>Reg. Number (opt)</label>
                <input value={orgForm.registration_number} onChange={(e) => setOrgForm({ ...orgForm, registration_number: e.target.value })} style={inputStyle} placeholder="RC-123456" />
              </div>
              <div style={{ display: "flex", alignItems: "flex-end" }}>
                <Btn type="submit" style={{ width: "100%" }}>Create Org</Btn>
              </div>
            </form>
          </div>

          <div style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <h3 style={{ margin: 0, fontSize: 16 }}>Enterprise Controls</h3>
                <select value={selectedOrgId} onChange={(e) => setSelectedOrgId(e.target.value)} style={{ ...inputStyle, width: "auto" }}>
                  <option value="">-- Select Organisation ({orgs.length}) --</option>
                  {orgs.map((o) => (
                    <option key={o.id} value={o.id}>#{o.id} {o.name} ({o.org_type})</option>
                  ))}
                </select>
              </div>
              {selectedOrgId && (
                <Btn onClick={() => platform.downloadSpendReportCsv(selectedOrgId)}>
                  Download Spend Report (CSV)
                </Btn>
              )}
            </div>

            {selectedOrgId ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
                <div style={{ border: "1px solid #f1f5f9", borderRadius: 10, padding: 14 }}>
                  <h4 style={{ margin: "0 0 8px", fontSize: 14 }}>Add Team Member</h4>
                  <form onSubmit={handleAddMember} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <input type="number" placeholder="Target User ID" value={memberForm.user_id} onChange={(e) => setMemberForm({ ...memberForm, user_id: e.target.value })} style={inputStyle} required />
                    <select value={memberForm.role} onChange={(e) => setMemberForm({ ...memberForm, role: e.target.value })} style={inputStyle}>
                      <option value="member">Member</option>
                      <option value="approver">Approver</option>
                      <option value="finance">Finance</option>
                      <option value="admin">Admin</option>
                    </select>
                    <input type="number" placeholder="Spend limit (minor units, opt)" value={memberForm.spend_limit_minor} onChange={(e) => setMemberForm({ ...memberForm, spend_limit_minor: e.target.value })} style={inputStyle} />
                    <Btn type="submit">Add Member</Btn>
                  </form>
                </div>

                <div style={{ border: "1px solid #f1f5f9", borderRadius: 10, padding: 14 }}>
                  <h4 style={{ margin: "0 0 8px", fontSize: 14 }}>Departments ({departments.length})</h4>
                  <form onSubmit={handleCreateDept} style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 10 }}>
                    <input placeholder="Department name (e.g. Engineering)" value={deptForm.name} onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} style={inputStyle} required />
                    <input placeholder="Cost centre code (e.g. CC-100)" value={deptForm.cost_centre_code} onChange={(e) => setDeptForm({ ...deptForm, cost_centre_code: e.target.value })} style={inputStyle} required />
                    <input type="number" placeholder="Monthly cap (minor)" value={deptForm.monthly_limit_minor} onChange={(e) => setDeptForm({ ...deptForm, monthly_limit_minor: e.target.value })} style={inputStyle} />
                    <Btn type="submit">Create Department</Btn>
                  </form>
                  {departments.map((d) => (
                    <div key={d.id} style={{ fontSize: 12, padding: "4px 0", borderTop: "1px solid #f1f5f9" }}>
                      {d.name} ({d.cost_centre_code})
                    </div>
                  ))}
                </div>

                <div style={{ border: "1px solid #f1f5f9", borderRadius: 10, padding: 14 }}>
                  <h4 style={{ margin: "0 0 8px", fontSize: 14 }}>Purchase Orders ({purchaseOrders.length})</h4>
                  <form onSubmit={handleCreatePo} style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 10 }}>
                    <input placeholder="PO Number (e.g. PO-2026-01)" value={poForm.po_number} onChange={(e) => setPoForm({ ...poForm, po_number: e.target.value })} style={inputStyle} required />
                    <input type="number" placeholder="Amount (minor units)" value={poForm.amount_minor} onChange={(e) => setPoForm({ ...poForm, amount_minor: e.target.value })} style={inputStyle} required />
                    <input placeholder="Budget code (opt)" value={poForm.budget_code} onChange={(e) => setPoForm({ ...poForm, budget_code: e.target.value })} style={inputStyle} />
                    <Btn type="submit">Create PO</Btn>
                  </form>
                  {purchaseOrders.map((p) => (
                    <div key={p.id} style={{ fontSize: 12, padding: "4px 0", borderTop: "1px solid #f1f5f9" }}>
                      {p.po_number} · {p.amount_minor} {p.currency}
                    </div>
                  ))}
                </div>

                <div style={{ border: "1px solid #f1f5f9", borderRadius: 10, padding: 14 }}>
                  <h4 style={{ margin: "0 0 8px", fontSize: 14 }}>Enterprise SSO (OIDC / SAML)</h4>
                  <form onSubmit={handleSaveSso} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <select value={ssoForm.protocol} onChange={(e) => setSsoForm({ ...ssoForm, protocol: e.target.value })} style={inputStyle}>
                      <option value="oidc">OIDC</option>
                      <option value="saml2">SAML 2.0</option>
                    </select>
                    <input placeholder="Issuer URL" value={ssoForm.issuer_url} onChange={(e) => setSsoForm({ ...ssoForm, issuer_url: e.target.value })} style={inputStyle} required />
                    <input placeholder="SSO Endpoint URL" value={ssoForm.sso_url} onChange={(e) => setSsoForm({ ...ssoForm, sso_url: e.target.value })} style={inputStyle} required />
                    <input placeholder="Allowed domains (comma-separated)" value={ssoForm.allowed_domains} onChange={(e) => setSsoForm({ ...ssoForm, allowed_domains: e.target.value })} style={inputStyle} />
                    <Btn type="submit">Save SSO Config</Btn>
                  </form>
                </div>
              </div>
            ) : (
              <p style={{ fontSize: 13, color: "#64748b", margin: 0 }}>Create or select an organisation above to manage departments, purchase orders, members, and SSO.</p>
            )}
          </div>
        </div>
      )}

      {/* 2. AGREEMENTS & PDF CERTIFICATES */}
      {sub === "agreements" && (
        <div>
          <div style={cardStyle}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
              <h3 style={{ margin: 0, fontSize: 16 }}>Immutable Versioned Agreements</h3>
              {transactions.length > 0 ? (
                <select value={selectedTxId} onChange={(e) => setSelectedTxId(e.target.value)} style={{ ...inputStyle, width: "auto" }}>
                  {transactions.map((t) => (
                    <option key={t.realId || t.id} value={t.realId || t.id}>
                      #{t.realId || t.id} — {t.title || t.id}
                    </option>
                  ))}
                </select>
              ) : (
                <input type="number" placeholder="Transaction ID" value={selectedTxId} onChange={(e) => setSelectedTxId(e.target.value)} style={{ ...inputStyle, width: 160 }} />
              )}
              <Btn onClick={() => loadAgreements(selectedTxId)}>Refresh History</Btn>
            </div>

            <form onSubmit={handleCreateAgreementVersion} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10, marginBottom: 14 }}>
              <div>
                <label style={labelStyle}>Total Amount (minor units)</label>
                <input type="number" value={agreementForm.total_amount_minor} onChange={(e) => setAgreementForm({ ...agreementForm, total_amount_minor: e.target.value })} style={inputStyle} required />
              </div>
              <div>
                <label style={labelStyle}>Funding Model</label>
                <select value={agreementForm.funding_model} onChange={(e) => setAgreementForm({ ...agreementForm, funding_model: e.target.value })} style={inputStyle}>
                  <option value="full">Full Upfront</option>
                  <option value="milestone">Per Milestone</option>
                  <option value="partial">Partial Tranches</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Scope Summary</label>
                <input value={agreementForm.scope_summary} onChange={(e) => setAgreementForm({ ...agreementForm, scope_summary: e.target.value })} style={inputStyle} placeholder="Describe deliverables" required />
              </div>
              <div>
                <label style={labelStyle}>Acceptance Criteria</label>
                <input value={agreementForm.acceptance_criteria} onChange={(e) => setAgreementForm({ ...agreementForm, acceptance_criteria: e.target.value })} style={inputStyle} required />
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
                <Btn type="submit">Save Version</Btn>
                <Btn type="button" variant="secondary" onClick={handleCheckRules}>Check Rules</Btn>
              </div>
            </form>

            {ruleCheckResult && (
              <pre style={{ background: "#f8fafc", padding: 10, borderRadius: 8, fontSize: 12, marginBottom: 12 }}>
                {JSON.stringify(ruleCheckResult, null, 2)}
              </pre>
            )}

            <div style={{ fontSize: 13 }}>
              <strong>Version History ({agreementHistory?.versions?.length || 0}):</strong>
              {(agreementHistory?.versions || []).map((v) => (
                <div key={v.id} style={{ padding: "8px 0", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                  <span>
                    <strong>v{v.version_number}</strong> · Hash: <code>{String(v.content_hash || "").slice(0, 14)}…</code> · {v.diff_summary || "No summary"}
                  </span>
                  <div style={{ display: "flex", gap: 6 }}>
                    <Btn variant="secondary" style={{ padding: "4px 10px", fontSize: 12 }} onClick={() => platform.downloadAgreementPdf(v.id)}>
                      Download PDF
                    </Btn>
                    <Btn variant="green" style={{ padding: "4px 10px", fontSize: 12 }} onClick={() => handleAcceptAgreement(v)}>
                      Click-Accept Version
                    </Btn>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={cardStyle}>
            <h3 style={{ margin: "0 0 12px", fontSize: 16 }}>Single-Use Provider Invitations</h3>
            {role === "client" && (
              <form onSubmit={handleCreateInvitation} style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="Provider email address"
                  style={{ ...inputStyle, flex: 1, minWidth: 220 }}
                  required
                />
                <Btn type="submit">Generate Single-Use Link</Btn>
              </form>
            )}
            {latestInviteToken && (
              <div style={{ background: "#ecfdf5", border: "1px solid #a7f3d0", borderRadius: 8, padding: 10, marginBottom: 12, fontSize: 12 }}>
                <strong>One-Time Invitation Token (copy now — stored hashed at rest):</strong>
                <div style={{ marginTop: 4, fontFamily: "monospace", wordBreak: "break-all", userSelect: "all" }}>{latestInviteToken}</div>
              </div>
            )}
            {invitations.length === 0 ? (
              <p style={{ fontSize: 13, color: "#64748b", margin: 0 }}>No invitations for this transaction yet.</p>
            ) : (
              invitations.map((inv) => (
                <div key={inv.id} style={{ padding: "8px 0", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13 }}>
                  <span>#{inv.id} · {inv.invited_email} · <Badge>{inv.status}</Badge></span>
                  {role === "client" && inv.status === "pending" && (
                    <Btn variant="red" style={{ padding: "4px 10px", fontSize: 12 }} onClick={() => handleRevokeInvitation(inv.id)}>Revoke</Btn>
                  )}
                </div>
              ))
            )}
          </div>

          <div style={cardStyle}>
            <h3 style={{ margin: "0 0 12px", fontSize: 16 }}>Milestone Acceptance Certificate (PDF)</h3>
            <form onSubmit={handleDownloadCertPdf} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
              <div>
                <label style={labelStyle}>Milestone ID</label>
                <input type="number" value={certForm.milestone_id} onChange={(e) => setCertForm({ ...certForm, milestone_id: e.target.value })} style={inputStyle} required />
              </div>
              <div>
                <label style={labelStyle}>Milestone Title</label>
                <input value={certForm.milestone_title} onChange={(e) => setCertForm({ ...certForm, milestone_title: e.target.value })} style={inputStyle} required />
              </div>
              <div>
                <label style={labelStyle}>Formatted Amount</label>
                <input value={certForm.amount_formatted} onChange={(e) => setCertForm({ ...certForm, amount_formatted: e.target.value })} style={inputStyle} required />
              </div>
              <div>
                <label style={labelStyle}>Provider Name</label>
                <input value={certForm.provider_name} onChange={(e) => setCertForm({ ...certForm, provider_name: e.target.value })} style={inputStyle} placeholder="Provider name" />
              </div>
              <div style={{ display: "flex", alignItems: "flex-end" }}>
                <Btn type="submit" style={{ width: "100%" }}>Download PDF Certificate</Btn>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. RETAINERS */}
      {sub === "retainers" && (
        <div>
          {role === "client" && (
            <div style={cardStyle}>
              <h3 style={{ margin: "0 0 12px", fontSize: 16 }}>Create Recurring Retainer Schedule</h3>
              <form onSubmit={handleCreateRetainer} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
                <div>
                  <label style={labelStyle}>Provider User ID</label>
                  <input type="number" value={retainerForm.provider_id} onChange={(e) => setRetainerForm({ ...retainerForm, provider_id: e.target.value })} style={inputStyle} required />
                </div>
                <div>
                  <label style={labelStyle}>Title</label>
                  <input value={retainerForm.title} onChange={(e) => setRetainerForm({ ...retainerForm, title: e.target.value })} style={inputStyle} placeholder="Monthly DevOps Support" required />
                </div>
                <div>
                  <label style={labelStyle}>Cycle Amount (minor)</label>
                  <input type="number" value={retainerForm.amount_minor} onChange={(e) => setRetainerForm({ ...retainerForm, amount_minor: e.target.value })} style={inputStyle} required />
                </div>
                <div>
                  <label style={labelStyle}>Cadence</label>
                  <select value={retainerForm.cadence} onChange={(e) => setRetainerForm({ ...retainerForm, cadence: e.target.value })} style={inputStyle}>
                    <option value="weekly">Weekly</option>
                    <option value="biweekly">Bi-weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Max Cycles</label>
                  <input type="number" value={retainerForm.max_cycles} onChange={(e) => setRetainerForm({ ...retainerForm, max_cycles: e.target.value })} style={inputStyle} />
                </div>
                <div style={{ display: "flex", alignItems: "flex-end" }}>
                  <Btn type="submit" style={{ width: "100%" }}>Create Retainer</Btn>
                </div>
              </form>
            </div>
          )}

          <div style={cardStyle}>
            <h3 style={{ margin: "0 0 12px", fontSize: 16 }}>Active & Past Retainers ({retainers.length})</h3>
            {retainers.length === 0 ? (
              <p style={{ fontSize: 13, color: "#64748b", margin: 0 }}>No retainers yet.</p>
            ) : (
              retainers.map((r) => (
                <div key={r.id} style={{ padding: "10px 0", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, fontSize: 13 }}>
                  <div>
                    <strong>#{r.id} {r.title}</strong> · {r.amount_minor} {r.currency} / {r.cadence} · <Badge>{r.status}</Badge>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    {r.status === "active" && <Btn variant="secondary" style={{ padding: "4px 10px", fontSize: 12 }} onClick={() => handleRetainerStatus(r.id, "paused")}>Pause</Btn>}
                    {r.status === "paused" && <Btn variant="green" style={{ padding: "4px 10px", fontSize: 12 }} onClick={() => handleRetainerStatus(r.id, "active")}>Resume</Btn>}
                    {r.status !== "cancelled" && <Btn variant="red" style={{ padding: "4px 10px", fontSize: 12 }} onClick={() => handleRetainerStatus(r.id, "cancelled")}>Cancel</Btn>}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 4. TIMESHEETS */}
      {sub === "timesheets" && (
        <div>
          {role === "vendor" && (
            <div style={cardStyle}>
              <h3 style={{ margin: "0 0 12px", fontSize: 16 }}>Submit Weekly Timesheet</h3>
              <form onSubmit={handleSubmitTimesheet} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
                <div>
                  <label style={labelStyle}>Transaction ID</label>
                  <input type="number" value={tsForm.transaction_id} onChange={(e) => setTsForm({ ...tsForm, transaction_id: e.target.value })} style={inputStyle} required />
                </div>
                <div>
                  <label style={labelStyle}>Week Start</label>
                  <input type="date" value={tsForm.week_start_date} onChange={(e) => setTsForm({ ...tsForm, week_start_date: e.target.value })} style={inputStyle} required />
                </div>
                <div>
                  <label style={labelStyle}>Hours Logged</label>
                  <input type="number" step="0.5" value={tsForm.hours_logged} onChange={(e) => setTsForm({ ...tsForm, hours_logged: e.target.value })} style={inputStyle} required />
                </div>
                <div>
                  <label style={labelStyle}>Hourly Rate (minor)</label>
                  <input type="number" value={tsForm.hourly_rate_minor} onChange={(e) => setTsForm({ ...tsForm, hourly_rate_minor: e.target.value })} style={inputStyle} required />
                </div>
                <div>
                  <label style={labelStyle}>Weekly Cap (hrs)</label>
                  <input type="number" value={tsForm.weekly_cap_hours} onChange={(e) => setTsForm({ ...tsForm, weekly_cap_hours: e.target.value })} style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Notes</label>
                  <input value={tsForm.notes} onChange={(e) => setTsForm({ ...tsForm, notes: e.target.value })} style={inputStyle} placeholder="Summary of work" />
                </div>
                <div style={{ display: "flex", alignItems: "flex-end" }}>
                  <Btn type="submit" style={{ width: "100%" }}>Submit</Btn>
                </div>
              </form>
            </div>
          )}

          <div style={cardStyle}>
            <h3 style={{ margin: "0 0 12px", fontSize: 16 }}>Weekly Timesheets ({timesheets.length})</h3>
            {timesheets.length === 0 ? (
              <p style={{ fontSize: 13, color: "#64748b", margin: 0 }}>No timesheets submitted yet.</p>
            ) : (
              timesheets.map((ts) => (
                <div key={ts.id} style={{ padding: "10px 0", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, fontSize: 13 }}>
                  <div>
                    <strong>#{ts.id}</strong> · Tx #{ts.transaction_id} · Week {String(ts.week_start_date || "").slice(0, 10)} · {ts.hours_logged}h · Total: {ts.total_amount_minor} {ts.currency} · <Badge>{ts.status}</Badge>
                  </div>
                  {role === "client" && ts.status === "submitted" && (
                    <div style={{ display: "flex", gap: 6 }}>
                      <Btn variant="green" style={{ padding: "4px 10px", fontSize: 12 }} onClick={() => handleReviewTimesheet(ts.id, "approved")}>Approve</Btn>
                      <Btn variant="red" style={{ padding: "4px 10px", fontSize: 12 }} onClick={() => handleReviewTimesheet(ts.id, "disputed")}>Dispute</Btn>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 5. DIRECTORY, TRUST & AI GATEWAY */}
      {sub === "directory" && (
        <div>
          {role === "vendor" ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16 }}>
              <div style={cardStyle}>
                <h3 style={{ margin: "0 0 12px", fontSize: 16 }}>Provider Directory Profile</h3>
                <form onSubmit={handleSaveProviderProfile} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <input placeholder="Headline (e.g. Senior Full-Stack Engineer)" value={profileForm.headline} onChange={(e) => setProfileForm({ ...profileForm, headline: e.target.value })} style={inputStyle} required />
                  <input placeholder="Skills (comma-separated)" value={profileForm.skills} onChange={(e) => setProfileForm({ ...profileForm, skills: e.target.value })} style={inputStyle} />
                  <select value={profileForm.availability} onChange={(e) => setProfileForm({ ...profileForm, availability: e.target.value })} style={inputStyle}>
                    <option value="available">Available</option>
                    <option value="limited">Limited</option>
                    <option value="unavailable">Unavailable</option>
                  </select>
                  <Btn type="submit">Publish / Update Profile</Btn>
                </form>
              </div>
              <div style={cardStyle}>
                <h3 style={{ margin: "0 0 12px", fontSize: 16 }}>Published Trust Score</h3>
                {trustProfile ? (
                  <pre style={{ background: "#f8fafc", padding: 10, borderRadius: 8, fontSize: 12, overflowX: "auto" }}>
                    {JSON.stringify(trustProfile, null, 2)}
                  </pre>
                ) : (
                  <p style={{ fontSize: 13, color: "#64748b" }}>Loading trust profile...</p>
                )}
              </div>
            </div>
          ) : (
            <div style={cardStyle}>
              <h3 style={{ margin: "0 0 12px", fontSize: 16 }}>Vetted Provider Directory & Shortlist ({shortlist.length} saved)</h3>
              <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
                <input placeholder="Category (e.g. software)" value={dirSearch.category} onChange={(e) => setDirSearch({ ...dirSearch, category: e.target.value })} style={{ ...inputStyle, width: 180 }} />
                <input placeholder="Skills (e.g. React,Node)" value={dirSearch.skills} onChange={(e) => setDirSearch({ ...dirSearch, skills: e.target.value })} style={{ ...inputStyle, width: 200 }} />
                <Btn onClick={loadDirectoryAndAi}>Search</Btn>
              </div>
              {providers.length === 0 ? (
                <p style={{ fontSize: 13, color: "#64748b" }}>No matching directory profiles yet.</p>
              ) : (
                providers.map((p) => (
                  <div key={p.user_id || p.id} style={{ padding: "8px 0", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13 }}>
                    <span><strong>{p.headline || `Provider #${p.user_id}`}</strong> · {p.category} · {p.availability}</span>
                    <Btn style={{ padding: "4px 10px", fontSize: 12 }} onClick={() => handleShortlist(p.user_id)}>Shortlist</Btn>
                  </div>
                ))
              )}
            </div>
          )}

          <div style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
              <h3 style={{ margin: 0, fontSize: 16 }}>Central AI Gateway (PII-Redacted)</h3>
              <Badge color="#6366f1">AI-generated, advisory</Badge>
            </div>
            {aiBudget && (
              <p style={{ fontSize: 12, color: "#64748b", margin: "0 0 10px" }}>
                Monthly AI Budget: {aiBudget.used ?? 0} / {aiBudget.limit ?? "—"} calls used ({aiBudget.allowed ? "Active" : "Limit reached"})
              </p>
            )}
            <form onSubmit={handleRunAiAdvisory} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <input value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} placeholder="Ask advisory AI to check a scope or milestone (PII auto-redacted)..." style={{ ...inputStyle, flex: 1, minWidth: 240 }} />
              <Btn type="submit">Run Advisory Check</Btn>
            </form>
            {aiResult && (
              <pre style={{ marginTop: 12, background: "#f8fafc", padding: 10, borderRadius: 8, fontSize: 12, overflowX: "auto" }}>
                {JSON.stringify(aiResult, null, 2)}
              </pre>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
