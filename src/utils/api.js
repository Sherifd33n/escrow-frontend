 
function getApiBase() {
  const envUrl =
    import.meta.env.VITE_API_URL ||
    "http://localhost:4000/api";

  if (
    typeof window !== "undefined" &&
    window.location &&
    window.location.hostname
  ) {
    const currentHost = window.location.hostname;

    if (
      currentHost !== "localhost" &&
      currentHost !== "127.0.0.1"
    ) {
      try {
        const parsed = new URL(envUrl);

        if (
          parsed.hostname === "localhost" ||
          parsed.hostname === "127.0.0.1"
        ) {
          parsed.hostname = currentHost;

          return parsed
            .toString()
            .replace(/\/+$/, "");
        }
      } catch {
        // fallback
      }
    }
  }

  return envUrl.replace(/\/+$/, "");
}

const BASE = getApiBase();

function formatApiErrorMessage(json, fallback) {
  if (json?.error && typeof json.error === "string")
    return json.error;

  if (json?.message && typeof json.message === "string")
    return json.message;

  if (json?.code === "KYC_LEVEL_REQUIRED") {
    const level = json.requiredKycLevel
      ? `Level ${json.requiredKycLevel}`
      : "";

    return `Identity verification (${level}) is required to perform this action. Please complete KYC in your dashboard settings.`;
  }
  if (json?.code === "ACTIVE_DEAL_LIMIT_REACHED") {
    return `You have reached your maximum active deal limit. Please complete pending transactions to create more.`;
  }
  if (json?.code === "ESCROW_LIMIT_EXCEEDED") {
    return `This transaction amount exceeds your allowed transaction limit. Please complete KYC verification.`;
  }
  if (json?.code === "AI_QUOTA_EXCEEDED") {
    return `Monthly AI audit quota exceeded for this month.`;
  }
  if (json?.code === "MULTI_CURRENCY_NOT_AVAILABLE") {
    return `Multi-currency transactions are currently restricted. Please check your verification level.`;
  }
  if (json?.requireKyc) {
    return `Identity verification (KYC) is required before you can perform this action.`;
  }
  return fallback;
}

// Multipart form-data wrapper (for file uploads)
async function requestMultipart(method, path, formData) {
  const headers = {};

  const token = sessionStorage.getItem("vp_token");

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: formData,
    });

    const json = await res.json().catch(() => ({}));

    if (res.status === 401) {
      clearToken();

      sessionStorage.setItem("vp_page", "login");
      window.location.replace("/");

      return {
        data: null,
        error: "Your session has expired. Please log in again.",
      };
    }

    if (res.status === 403) {
      return {
        data: null,
        error: formatApiErrorMessage(
          json,
          "Action restricted. Please check your KYC verification or subscription plan."
        ),
        code: json.code,
      };
    }

    if (!res.ok) {
      return {
        data: null,
        error: formatApiErrorMessage(
          json,
          `Request failed (${res.status})`
        ),
      };
    }

    return {
      data: json,
      error: null,
    };
  } catch (err) {
    console.error("API Request Error:", err);

    return {
      data: null,
      error:
        err instanceof Error
          ? err.message
          : "Network error — is the server running?",
    };
  }
}

// ─── Core fetch wrapper ──────────────────────────────────────────

async function tryRefreshSession() {
  const refreshToken = sessionStorage.getItem("vp_refresh_token");
  if (!refreshToken) return false;
  try {
    const res = await fetch(`${BASE}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return false;
    const json = await res.json().catch(() => ({}));
    if (json.token) {
      sessionStorage.setItem("vp_token", json.token);
      if (json.refreshToken) {
        sessionStorage.setItem("vp_refresh_token", json.refreshToken);
      }
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

async function request(method, path, body, auth = true, _retried = false) {
  const headers = {
    "Content-Type": "application/json",
  };

  if (auth) {
    const token = sessionStorage.getItem("vp_token");

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  try {
    const res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    const json = await res.json().catch(() => ({}));

    // Session expired — attempt one silent rotating refresh before redirecting
    if (res.status === 401 && auth) {
      if (!_retried && (await tryRefreshSession())) {
        return request(method, path, body, auth, true);
      }
      clearToken();

      sessionStorage.setItem("vp_page", "login");
      window.location.replace("/");

      return {
        data: null,
        error: "Your session has expired. Please log in again.",
      };
    }

    // Forbidden
    if (res.status === 403 && auth) {
      return {
        data: null,
        error: formatApiErrorMessage(
          json,
          "Action restricted. Please check your KYC verification or subscription plan."
        ),
        code: json.code,
      };
    }

    // Other errors
    if (!res.ok) {
      return {
        data: null,
        error: json.error || `Request failed (${res.status})`,
        unverified: json.unverified || false,
        user: json.user || null,
      };
    }

    // Success
    return {
      data: json,
      error: null,
    };
  } catch (err) {
    console.error("API Request Error:", err);

    return {
      data: null,
      error:
        err instanceof Error
          ? err.message
          : "Network error — is the server running?",
    };
  }
}

const get = (path, auth) =>
  request("GET", path, null, auth);

const post = (path, body, auth) =>
  request("POST", path, body, auth);

const patch = (path, body, auth) =>
  request("PATCH", path, body, auth);

const put = (path, body, auth) =>
  request("PUT", path, body, auth);

const del = (path, auth) =>
  request("DELETE", path, null, auth);

async function downloadFile(method, path, body, filename) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  const token = sessionStorage.getItem("vp_token");
  if (token) headers["Authorization"] = `Bearer ${token}`;
  try {
    const res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      return { error: formatApiErrorMessage(json, `Download failed (${res.status})`) };
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    return { error: null };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Download failed" };
  }
}

// ─── Token helpers ───────────────────────────────────────────────
export function saveToken(token) {
  sessionStorage.setItem("vp_token", token);
}
export function clearToken() {
  sessionStorage.removeItem("vp_token");
  sessionStorage.removeItem("vp_refresh_token");
  sessionStorage.removeItem("vp_user");
  sessionStorage.removeItem("vp_page");
}

// ─── AUTH ────────────────────────────────────────────────────────
export const auth = {
  signup: (name, email, password, role) =>
    post(
      "/auth/signup",
      { name, email, password, role },
      false
    ),

  login: async (email, password) => {
    const res = await post(
      "/auth/login",
      { email, password },
      false
    );
    if (res?.data?.refreshToken) {
      sessionStorage.setItem("vp_refresh_token", res.data.refreshToken);
    }
    return res;
  },

  verifyOTP: (userId, code) =>
    post(
      "/auth/verify-otp",
      { userId, code },
      false
    ),

  verify2FA: (userId, code) =>
    post(
      "/auth/verify-2fa",
      { userId, code },
      false
    ),

  resendOTP: (userId) =>
    post(
      "/auth/resend-otp",
      { userId },
      false
    ),

  forgotPassword: (email) =>
    post(
      "/auth/forgot-password",
      { email },
      false
    ),

  resetPassword: (token, newPassword) =>
    post(
      "/auth/reset-password",
      { token, newPassword },
      false
    ),

  me: () => get("/auth/me"),

  logout: async () => {
    try {
      await post("/auth/logout", {});
    } catch (e) {
      console.warn(
        "Server logout notification skipped:",
        e.message
      );
    } finally {
      clearToken();
    }
  },
};

// ─── TRANSACTIONS ────────────────────────────────────────────────
export const transactions = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();

    return get(
      `/transactions${qs ? "?" + qs : ""}`
    );
  },

  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();

    return get(
      `/transactions${qs ? "?" + qs : ""}`
    );
  },

  create: (data) =>
    post("/transactions", data),

  get: (id) =>
    get(`/transactions/${id}`),

  cancel: (id, reason) =>
    post(
      `/transactions/${id}/cancel`,
      { reason }
    ),

  updateStatus: (id, status, extraBody = {}) =>
    patch(
      `/transactions/${id}/status`,
      { status, ...extraBody }
    ),

  addMilestone: (txnId, data) =>
    post(
      `/transactions/${txnId}/milestones`,
      data
    ),

  updateMilestone: (milestoneId, data) =>
    patch(
      `/transactions/milestones/${milestoneId}/status`,
      data
    ),

  // Convenience wrapper used by dashboards:
  // PATCH /milestones/:id/status
  // { status, reason, details, deliverable_note }
  updateMilestoneStatus: (
    milestoneId,
    status,
    extraBody = {}
  ) =>
    patch(
      `/transactions/milestones/${milestoneId}/status`,
      { status, ...extraBody }
    ),

  payMilestone: (milestoneId) =>
    post(
      `/transactions/milestones/${milestoneId}/pay`
    ),

  releaseEscrow: (id) =>
    post(
      `/transactions/${id}/release-escrow`
    ),

  fileDispute: (id, data) =>
    post(
      `/transactions/${id}/dispute`,
      data
    ),

  getDispute: (id) =>
    get(`/transactions/${id}/dispute`),

  resolveDispute: (id, data) =>
    patch(
      `/transactions/${id}/dispute/resolve`,
      data
    ),

  getHistory: (id) =>
    get(`/transactions/${id}/history`),

  submitReview: (id, data) =>
    post(
      `/transactions/${id}/review`,
      data
    ),

  getReviews: (id) =>
    get(`/transactions/${id}/review`),

  // Attach or update confirmed AI scope on an existing transaction (buyer only)
  confirmScope: (id, data) =>
    patch(
      `/transactions/${id}/scope`,
      data
    ),

  // Provider requests contract changes from client before starting work
  requestScopeChanges: (id, message) =>
    post(
      `/transactions/${id}/scope/request-changes`,
      { message }
    ),

  // Upload a file as submission evidence
  // returns { url, original_name, size, mime_type }
  uploadEvidenceFile: (file) => {
    const fd = new FormData();

    fd.append("file", file);

    return requestMultipart(
      "POST",
      "/transactions/evidence/upload",
      fd
    );
  },
};

// ─── ADMIN ───────────────────────────────────────────────────────
export const admin = {
  getDashboard: () =>
    get("/admin/dashboard"),

  getTransactions: (params = {}) => {
    const qs = new URLSearchParams(params).toString();

    return get(
      `/admin/transactions${qs ? "?" + qs : ""}`
    );
  },

  getUsers: (params = {}) => {
    const qs = new URLSearchParams(params).toString();

    return get(
      `/admin/users${qs ? "?" + qs : ""}`
    );
  },

  getDisputes: (params = {}) => {
    const qs = new URLSearchParams(params).toString();

    return get(
      `/admin/disputes${qs ? "?" + qs : ""}`
    );
  },

  getDispute: (id) =>
    get(`/admin/disputes/${id}`),

  getDisputeAiAnalysis: (id) =>
    get(`/admin/disputes/${id}/ai-analysis`),

  triggerDisputeAiAnalysis: (id) =>
    post(
      `/admin/disputes/${id}/ai-analysis`,
      {}
    ),

  reviewDispute: (id) =>
    patch(
      `/admin/disputes/${id}/review`,
      {}
    ),

  resolveDispute: (id, data) =>
    patch(
      `/admin/disputes/${id}/resolve`,
      data
    ),

  getReviews: (params = {}) => {
    const qs = new URLSearchParams(params).toString();

    return get(
      `/admin/reviews${qs ? "?" + qs : ""}`
    );
  },

  deleteReview: (id) =>
    del(`/admin/reviews/${id}`),

  impersonateUser: (userId) =>
    post(`/admin/impersonate/${userId}`),

  subscribeUser: (userId, data) =>
    post(
      `/admin/users/${userId}/subscribe`,
      data
    ),

  cancelUserSubscription: (
    userId,
    data = {}
  ) =>
    post(
      `/admin/users/${userId}/cancel-subscription`,
      data
    ),

  deleteUser: (userId) =>
    del(`/admin/users/${userId}`),

  deleteTransaction: (transactionId) =>
    del(
      `/admin/transactions/${transactionId}`
    ),
};

// ─── WALLET ──────────────────────────────────────────────────────

export const wallet = {
  get: () => get("/wallet"),

  deposit: (amount, callbackUrl) =>
    post("/payments/initialize", {
      amount,
      callbackUrl:
        callbackUrl ||
        (typeof window !== "undefined"
          ? window.location.origin
          : undefined),
    }),

  withdraw: (amount, bankAccountId) =>
    post("/withdrawals", {
      amount,
      bankAccountId,
    }),

  transfer: (
    amount,
    recipientEmail,
    note
  ) =>
    post("/wallet/transfer", {
      amount,
      recipientEmail,
      note,
    }),

  history: (page = 1) =>
    get(`/wallet/history?page=${page}`),

  getStatement: (params = {}) => {
    const qs = new URLSearchParams(params).toString();

    return get(
      `/wallet/statement${qs ? "?" + qs : ""}`
    );
  },
};

// ─── PAYMENTS (Paystack) ─────────────────────────────────────────

export const payments = {
  initialize: (amount, callbackUrl) =>
    post("/payments/initialize", {
      amount,
      callbackUrl:
        callbackUrl ||
        (typeof window !== "undefined"
          ? window.location.origin
          : undefined),
    }),

  verify: (reference) =>
    get(
      `/payments/verify/${encodeURIComponent(reference)}`
    ),

  syncPending: () =>
    post("/payments/sync-pending", {}),

  history: (page = 1) =>
    get(`/payments/history?page=${page}`),
};

// ─── BANK ACCOUNTS ───────────────────────────────────────────────

export const bankAccounts = {
  getBanks: () =>
    get("/bank-accounts/banks"),

  resolve: (
    accountNumber,
    bankCode
  ) =>
    get(
      `/bank-accounts/resolve?account_number=${encodeURIComponent(
        accountNumber
      )}&bank_code=${encodeURIComponent(bankCode)}`
    ),

  save: (
    bankName,
    bankCode,
    accountNumber
  ) =>
    post("/bank-accounts", {
      bankName,
      bankCode,
      accountNumber,
    }),

  list: () =>
    get("/bank-accounts"),

  setDefault: (id) =>
    patch(
      `/bank-accounts/${id}/default`,
      {}
    ),

  remove: (id) =>
    del(`/bank-accounts/${id}`),
};

// ─── WITHDRAWALS ─────────────────────────────────────────────────

export const withdrawals = {
  request: (amount, bankAccountId) =>
    post("/withdrawals", {
      amount,
      bankAccountId,
    }),

  list: (page = 1) =>
    get(`/withdrawals?page=${page}`),
};

// ─── EXCHANGE RATE ───────────────────────────────────────────────

export const exchangeRate = {
  get: () =>
    get("/exchange-rate", false),
};

// ─── USERS ───────────────────────────────────────────────────────

export const users = {
  getProfile: () =>
    get("/users/profile"),

  updateProfile: (data) =>
    patch("/users/profile", data),

  updateKYC: (tier) =>
    patch("/users/kyc", { tier }),

  submitKYC: (formData) =>
    requestMultipart(
      "POST",
      "/users/kyc/submit",
      formData
    ),

  getKYCStatus: () =>
    get("/users/kyc/status"),

  resetKYC: (body) =>
    post(
      "/users/kyc/reset",
      body || {}
    ),

  getKYCQueue: (params) => {
    const qs = new URLSearchParams();

    if (params?.status)
      qs.set("status", params.status);

    if (params?.type)
      qs.set("type", params.type);

    if (params?.search)
      qs.set("search", params.search);

    const q = qs.toString();

    return get(
      `/users/kyc/queue${q ? `?${q}` : ""}`
    );
  },

  approveKYC: (id) =>
    patch(`/users/kyc/approve/${id}`),

  rejectKYC: (id, reason) =>
    patch(
      `/users/kyc/reject/${id}`,
      { reason }
    ),

  updateKYCSubmission: (id, data) =>
    patch(
      `/users/kyc/submissions/${id}`,
      data
    ),

  deleteKYCSubmission: (id) =>
    del(`/users/kyc/submissions/${id}`),

  sendPhoneOTP: (phone) =>
    post(
      "/users/phone/send-otp",
      { phone }
    ),

  verifyPhoneOTP: (phone, code) =>
    post(
      "/users/phone/verify",
      { phone, code }
    ),

  verifyPortfolio: (url) =>
    post(
      "/users/portfolio/submit",
      { url }
    ),

  submitPortfolio: (url) =>
    post(
      "/users/portfolio/submit",
      { url }
    ),

  getPortfolioQueue: () =>
    get("/users/portfolio/queue"),

  approvePortfolio: (userId) =>
    patch(
      `/users/portfolio/approve/${userId}`
    ),

  rejectPortfolio: (
    userId,
    reason
  ) =>
    patch(
      `/users/portfolio/reject/${userId}`,
      { reason }
    ),

  send2FAOTP: () =>
    post("/users/2fa/send-otp"),

  enable2FA: (code) =>
    post(
      "/users/2fa/enable",
      { code }
    ),

  disable2FA: (password) =>
    post(
      "/users/2fa/disable",
      { password }
    ),

  changePassword: (
    currentPassword,
    newPassword
  ) =>
    patch(
      "/users/change-password",
      {
        currentPassword,
        newPassword,
      }
    ),

  deleteAccount: () =>
    del("/users/profile"),

  getSessions: () =>
    get("/users/sessions"),

  revokeSession: (id) =>
    del(`/users/sessions/${id}`),

  getReviews: (id) =>
    get(`/users/${id}/reviews`),
};

// ─── DEVELOPER B2B API ───────────────────────────────────────────

export const developer = {
  getKeys: () => get("/developer/keys"),
  createKey: (name, environment = "test") =>
    post("/developer/keys", { name, environment }),
  revokeKey: (id) => del(`/developer/keys/${id}`),
  updateWebhook: (id, webhookUrl) =>
    patch(`/developer/keys/${id}/webhook`, { webhookUrl }),
  testWebhook: (id) => post(`/developer/keys/${id}/test-webhook`),
};

// ─── AI SERVICES ────────────────────────────────────────────────

export const ai = {
  generateScope: (
    categoryLabel,
    description,
    transactionId
  ) =>
    post("/ai/scope", {
      categoryLabel,
      description,
      transactionId,
    }),

  runAudit: (data) =>
    post("/ai/audit", data),

  getAudits: (transactionId) =>
    get(`/ai/audits/${transactionId}`),
};

// ─── REAL-TIME NOTIFICATIONS (SSE) ───────────────────────────────

export function connectNotificationStream(
  onNotification
) {
  const token =
    sessionStorage.getItem("vp_token");

  if (!token) return null;

  const streamUrl = `${BASE}/notifications/stream?token=${encodeURIComponent(
    token
  )}`;

  const eventSource =
    new EventSource(streamUrl);

  eventSource.addEventListener(
    "notification",
    (event) => {
      try {
        const notification =
          JSON.parse(event.data);

        onNotification(notification);
      } catch (err) {
        console.error(
          "Failed to parse notification:",
          err
        );
      }
    }
  );

  eventSource.onerror = (err) => {
    console.error(
      "Notification stream disconnected.",
      err
    );
  };

  return eventSource;
}

// ─── PHASE 1-4 PLATFORM APIS (/api/platform*) ────────────────────

export const platform = {
  // Phase 1: Corridors, TOTP, Organisations, Fees, Invitations, Agreements, Messages
  getCorridors: () => get("/platform/corridors", false),
  getTotpStatus: () => get("/platform/mfa/totp/status"),
  enrollTotp: () => post("/platform/mfa/totp/enroll", {}),
  verifyTotp: (code) => post("/platform/mfa/totp/verify", { code }),
  listOrganisations: () => get("/platform/organisations"),
  createOrganisation: (payload) => post("/platform/organisations", payload),
  addOrganisationMember: (orgId, payload) =>
    post(`/platform/organisations/${orgId}/members`, payload),
  quoteFees: (payload) => post("/platform/fees/quote", payload),
  listInvitations: (txId) => get(`/platform/invitations/transaction/${txId}`),
  createInvitation: (payload) => post("/platform/invitations", payload),
  acceptInvitation: (token) => post("/platform/invitations/accept", { token }),
  revokeInvitation: (id) => post(`/platform/invitations/${id}/revoke`, {}),
  createAgreementVersion: (payload) => post("/platform/agreements", payload),
  acceptAgreementVersion: (id, payload) =>
    post(`/platform/agreements/${id}/accept`, payload),
  getAgreementHistory: (txId) => get(`/platform/agreements/transaction/${txId}`),
  downloadAgreementPdf: (versionId) =>
    downloadFile(
      "GET",
      `/platform/agreements/${versionId}/pdf`,
      null,
      `lumbrr-agreement-v${versionId}.pdf`
    ),
  postMessage: (payload) => post("/platform/messages", payload),
  listMessages: (txId) => get(`/platform/messages/transaction/${txId}`),

  // Phase 1 Ops
  getAuditLogs: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== "" && v != null)
    ).toString();
    return get(`/platform/ops/audit-logs${qs ? `?${qs}` : ""}`);
  },
  verifyAuditChain: () => get("/platform/ops/audit-logs/verify"),
  listApprovals: (status = "pending") =>
    get(`/platform/ops/approvals?status=${encodeURIComponent(status)}`),
  decideApproval: (id, decision, reason) =>
    post(`/platform/ops/approvals/${id}/decide`, { decision, reason }),
  listFeePolicies: () => get("/platform/ops/fee-policies"),
  proposeFeePolicy: (payload) => post("/platform/ops/fee-policies/propose", payload),
  verifyLedgerChain: () => get("/platform/ops/ledger/verify"),
  listReconciliationCases: (status = "open") =>
    get(`/platform/ops/reconciliation?status=${encodeURIComponent(status)}`),
  runReconciliation: (payload) => post("/platform/ops/reconciliation/run", payload),
  getStuckTransactions: (slaDays = 5) =>
    get(`/platform/ops/stuck-transactions?sla_days=${slaDays}`),
  listSettlements: (status = "all") =>
    get(`/platform/ops/settlements?status=${encodeURIComponent(status)}`),
  listWebhookDlq: (status = "open") =>
    get(`/platform/ops/webhook-dlq?status=${encodeURIComponent(status)}`),
  replayWebhookDlq: (id, note) =>
    post(`/platform/ops/webhook-dlq/${id}/replay`, { note }),
  getExecutiveMetrics: () => get("/platform/ops/metrics/executive"),
  listStaffUsers: () => get("/platform/ops/staff"),
  updateStaffRole: (userId, role, reason) =>
    patch(`/platform/ops/staff/${userId}/role`, { role, reason }),
  supportViewAs: (userId, justification) =>
    post(`/platform/ops/support/impersonate/${userId}`, { justification }),
  listNotificationLogs: (limit = 40) =>
    get(`/platform/ops/notifications/logs?limit=${limit}`),
  downloadDsarExport: () =>
    downloadFile("GET", "/platform/privacy/export", null, "lumbrr-dsar-data-export.json"),
  requestPrivacyDeletion: (reason) =>
    post("/platform/privacy/delete-request", { reason }),

  // Phase 2: Retainers, Agreement Intelligence, PDF Certs, Disputes, Trust, Ops v2
  getTrustFormula: () => get("/platform/v2/trust/formula", false),
  listRetainers: () => get("/platform/v2/retainers"),
  createRetainer: (payload) => post("/platform/v2/retainers", payload),
  updateRetainerStatus: (id, status, reason) =>
    patch(`/platform/v2/retainers/${id}/status`, { status, reason }),
  checkAgreementRules: (content) =>
    post("/platform/v2/agreements/check-rules", { content }),
  redlineAgreements: (previous, next) =>
    post("/platform/v2/agreements/redline", { previous, next }),
  issueMilestoneCertificate: (milestoneId, payload) =>
    post(`/platform/v2/milestones/${milestoneId}/certificate`, payload),
  downloadMilestoneCertificatePdf: (milestoneId, payload) =>
    downloadFile(
      "POST",
      `/platform/v2/milestones/${milestoneId}/certificate?format=pdf`,
      payload,
      `lumbrr-milestone-${milestoneId}-certificate.pdf`
    ),
  appendDisputeEvidence: (disputeId, payload) =>
    post(`/platform/v2/disputes/${disputeId}/evidence`, payload),
  listDisputeEvidence: (disputeId) =>
    get(`/platform/v2/disputes/${disputeId}/evidence`),
  fileDisputeAppeal: (disputeId, payload) =>
    post(`/platform/v2/disputes/${disputeId}/appeal`, payload),
  getProviderTrustProfile: (userId) => get(`/platform/v2/trust/provider/${userId}`),
  fileSuspensionAppeal: (payload) =>
    post("/platform/v2/trust/suspension-appeal", payload),

  // Phase 2 Ops
  evaluateRisk: (payload) => post("/platform/v2/ops/risk/evaluate", payload),
  listRefunds: (status = "pending_approval") =>
    get(`/platform/v2/ops/refunds?status=${encodeURIComponent(status)}`),
  createRefundRequest: (payload) => post("/platform/v2/ops/refunds", payload),
  executeRefund: (id) => post(`/platform/v2/ops/refunds/${id}/execute`, {}),
  resolveReconciliationCase: (id, reason_code) =>
    post(`/platform/v2/ops/reconciliation/${id}/resolve`, { reason_code }),
  listComplianceCases: (status = "open") =>
    get(`/platform/v2/ops/compliance/cases?status=${encodeURIComponent(status)}`),
  openComplianceCase: (payload) => post("/platform/v2/ops/compliance/cases", payload),
  liftComplianceHold: (id, resolution_note) =>
    post(`/platform/v2/ops/compliance/cases/${id}/lift`, { resolution_note }),
  inspectComms: (txId, justification) =>
    post(`/platform/v2/ops/comms/transaction/${txId}/inspect`, { justification }),
  decideDisputeAppeal: (appealId, payload) =>
    post(`/platform/v2/ops/disputes/appeals/${appealId}/decide`, payload),
  listSlaBreachedDisputes: (slaDays = 10) =>
    get(`/platform/v2/ops/disputes/sla-breaches?sla_days=${slaDays}`),

  // Phase 3: AI Gateway, Provider Directory, Shortlist, Partial Approvals, E-Sign, Meetings
  aiAdvisory: (payload) => post("/platform/v3/ai/advisory", payload),
  aiFeedback: (payload) => post("/platform/v3/ai/feedback", payload),
  getAiBudget: (feature = "all") =>
    get(`/platform/v3/ai/budget?feature=${encodeURIComponent(feature)}`),
  upsertProviderProfile: (payload) => put("/platform/v3/directory/profile", payload),
  searchProviders: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== "" && v != null)
    ).toString();
    return get(`/platform/v3/directory/providers${qs ? `?${qs}` : ""}`);
  },
  addToShortlist: (provider_id, note) =>
    post("/platform/v3/directory/shortlist", { provider_id, note }),
  listShortlist: () => get("/platform/v3/directory/shortlist"),
  calculatePartialApproval: (payload) =>
    post("/platform/v3/milestones/partial-approval/calculate", payload),
  createFundingTranches: (payload) =>
    post("/platform/v3/funding/partial-tranches", payload),
  createEsignEnvelope: (payload) => post("/platform/v3/agreements/esign", payload),
  saveMeetingNotes: (payload) => post("/platform/v3/meetings/notes", payload),

  // Phase 4: Enterprise, SSO/SCIM, Timesheets, Global Markets
  listDepartments: (orgId) => get(`/platform/v4/enterprise/${orgId}/departments`),
  createDepartment: (payload) => post("/platform/v4/enterprise/departments", payload),
  checkSpendPolicy: (payload) => post("/platform/v4/enterprise/spend-check", payload),
  setOrgVendorStatus: (payload) => put("/platform/v4/enterprise/vendors", payload),
  listPurchaseOrders: (orgId) => get(`/platform/v4/enterprise/${orgId}/purchase-orders`),
  createPurchaseOrder: (payload) =>
    post("/platform/v4/enterprise/purchase-orders", payload),
  downloadSpendReportCsv: (orgId) =>
    downloadFile(
      "GET",
      `/platform/v4/enterprise/${orgId}/spend-report.csv`,
      null,
      `org-${orgId}-spend-report.csv`
    ),
  upsertSsoConfig: (payload) => put("/platform/v4/enterprise/sso", payload),
  provisionScimMember: (payload) =>
    post("/platform/v4/enterprise/scim/provision", payload),
  deprovisionScimMember: (payload) =>
    post("/platform/v4/enterprise/scim/deprovision", payload),
  listTimesheets: () => get("/platform/v4/timesheets"),
  submitTimesheet: (payload) => post("/platform/v4/timesheets", payload),
  reviewTimesheet: (id, decision, note) =>
    post(`/platform/v4/timesheets/${id}/review`, { decision, note }),
  listMarkets: () => get("/platform/v4/markets"),
  upsertMarketConfig: (payload) => put("/platform/v4/ops/markets", payload),
};

//---- contact form in public page -----------

export const contactApi = {
  send: (formData) => request("POST", "/contact", formData, false),
};