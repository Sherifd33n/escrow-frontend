import { useState, useEffect } from "react";
import { subscriptions } from "../../utils/api";

const TEASER_FEATURES = [
  {
    id: "ai_auditor",
    title: "AI Milestone & Code Auditor",
    planRequired: "Silver, Gold & Diamond",
    planBadgeColor: "#82f9be",
    icon: "smart_toy",
    startingPrice: "From $15.20/mo (Silver)",
    description:
      "Automated security scans, dependency linting, and architecture validation before releasing milestone escrow funds.",
    preview: {
      tag: "Automated AI Analysis",
      stat: "A+ / 99.2%",
      statLabel: "Deliverable Quality Score",
      pills: ["14 Security Checks Passed", "Zero Vulnerabilities", "Codebase Diff Verified"],
    },
    cta: "Unlock AI Audits",
  },
  {
    id: "multi_currency",
    title: "Multi-Currency Escrow & FX Rails",
    planRequired: "Gold & Diamond",
    planBadgeColor: "#C9A84C",
    icon: "currency_exchange",
    startingPrice: "From $47.20/mo (Gold)",
    description:
      "Transact and settle escrow in USD, EUR, GBP, AUD, CAD, and NGN with zero FX markup and multi-currency balances.",
    preview: {
      tag: "Global Multi-Currency Rails",
      stat: "6 Currencies",
      statLabel: "USD · EUR · GBP · AUD · CAD · NGN",
      pills: ["Zero FX Spread", "Instant Cross-Border Payouts", "Auto Currency Conversion"],
    },
    cta: "Unlock Multi-Currency",
  },
  {
    id: "dispute_defense",
    title: "Priority Dispute Resolution (12h SLA)",
    planRequired: "Gold & Diamond",
    planBadgeColor: "#C9A84C",
    icon: "gavel",
    startingPrice: "From $47.20/mo (Gold)",
    description:
      "Automated claim assessment, chat history analysis, and smart evidence compilation for under 12-hour resolution SLA.",
    preview: {
      tag: "Fast-Track Resolution",
      stat: "12h SLA",
      statLabel: "Priority Legal & Escrow Resolution",
      pills: ["Evidence Synthesizer", "99.8% Fair Outcome Match", "Dedicated Escrow Officer"],
    },
    cta: "Unlock Priority Dispute",
  },
  {
    id: "lowest_fee_rates",
    title: "1.5% Escrow Fee & Unlimited Volume",
    planRequired: "Diamond Plan",
    planBadgeColor: "#4FC3F7",
    icon: "percent",
    startingPrice: "From $119.20/mo (Diamond)",
    description:
      "Cut platform fees down from 3.5% to 1.5%, lift transaction limits up to $1,000,000+, and run unlimited parallel deals.",
    preview: {
      tag: "Enterprise Tier Benefits",
      stat: "1.5% Fee",
      statLabel: "Save up to 57% on Escrow Fees",
      pills: ["Unlimited Active Deals", "$1M+ Escrow Per Deal", "Level 4 KYC Verification"],
    },
    cta: "Unlock Lowest Rates",
  },
];

export default function PremiumFeatureTeasers({ navigate }) {
  const [isSubscribed, setIsSubscribed] = useState(null);
  const [hoveredCard, setHoveredCard] = useState(null);

  useEffect(() => {
    let isMounted = true;
    subscriptions
      .getCurrent()
      .then(({ data }) => {
        if (!isMounted) return;
        if (data && data.subscription && data.subscription.status === "active" && data.subscription.plan) {
          setIsSubscribed(true);
        } else {
          setIsSubscribed(false);
        }
      })
      .catch(() => {
        if (isMounted) setIsSubscribed(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // If already subscribed or loading check, don't show teasers
  if (isSubscribed === null || isSubscribed === true) {
    return null;
  }

  const handleUpgradeClick = () => {
    if (typeof navigate === "function") {
      navigate("subscription");
    }
  };

  return (
    <div
      style={{
        background: "linear-gradient(135deg, #001637 0%, #062b5b 55%, #004d32 100%)",
        borderRadius: 20,
        padding: "clamp(20px, 3vw, 28px)",
        marginBottom: 24,
        color: "#fff",
        boxShadow: "0 10px 30px rgba(0, 22, 55, 0.18), 0 2px 8px rgba(0,0,0,0.08)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background glow & decorative elements */}
      <div
        style={{
          position: "absolute",
          top: -80,
          right: -80,
          width: 260,
          height: 260,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(130,249,190,0.22) 0%, rgba(130,249,190,0) 70%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -60,
          left: "20%",
          width: 220,
          height: 220,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(201,168,76,0.18) 0%, rgba(201,168,76,0) 70%)",
          pointerEvents: "none",
        }}
      />

      {/* Header section */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 16,
          marginBottom: 22,
          position: "relative",
          zIndex: 2,
        }}
      >
        <div style={{ maxWidth: 640 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: "rgba(255, 255, 255, 0.12)",
              backdropFilter: "blur(8px)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              borderRadius: 20,
              padding: "4px 12px",
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: ".08em",
              textTransform: "uppercase",
              color: "#82f9be",
              marginBottom: 10,
            }}
          >
            <span className="msym" style={{ fontSize: 14, color: "#82f9be" }}>
              lock_open
            </span>
            Premium Escrow Suite
          </div>
          <h2
            style={{
              fontSize: "clamp(18px, 2.8vw, 24px)",
              fontWeight: 800,
              color: "#ffffff",
              letterSpacing: "-0.5px",
              lineHeight: 1.25,
              marginBottom: 6,
            }}
          >
            Unlock Pro Tools & Slash Fees to 1.5%
          </h2>
          <p
            style={{
              fontSize: 13.5,
              color: "rgba(255, 255, 255, 0.8)",
              lineHeight: 1.5,
              margin: 0,
            }}
          >
            Your current plan is on standard limits. Upgrade your subscription to unlock AI code audits, multi-currency wallets, priority dispute protection, and higher escrow allowances.
          </p>
        </div>

        <button
          onClick={handleUpgradeClick}
          style={{
            background: "linear-gradient(135deg, #82f9be 0%, #006c47 100%)",
            color: "#001637",
            border: "none",
            borderRadius: 12,
            padding: "11px 22px",
            fontSize: 13.5,
            fontWeight: 800,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            boxShadow: "0 4px 16px rgba(130,249,190,0.35)",
            transition: "all 0.2s ease",
            alignSelf: "center",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow = "0 6px 20px rgba(130,249,190,0.45)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 4px 16px rgba(130,249,190,0.35)";
          }}
        >
          <span>View All Plans</span>
          <span className="msym" style={{ fontSize: 16 }}>
            arrow_forward
          </span>
        </button>
      </div>

      {/* Grid of Soft-Gated Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 16,
          position: "relative",
          zIndex: 2,
        }}
      >
        {TEASER_FEATURES.map((feat) => {
          const isHovered = hoveredCard === feat.id;

          return (
            <div
              key={feat.id}
              onMouseEnter={() => setHoveredCard(feat.id)}
              onMouseLeave={() => setHoveredCard(null)}
              onClick={handleUpgradeClick}
              style={{
                background: "rgba(255, 255, 255, 0.07)",
                backdropFilter: "blur(12px)",
                borderRadius: 16,
                border: isHovered
                  ? "1px solid rgba(130,249,190,0.5)"
                  : "1px solid rgba(255, 255, 255, 0.12)",
                padding: "18px 16px 16px",
                display: "flex",
                flexDirection: "column",
                position: "relative",
                cursor: "pointer",
                transition: "all 0.25s ease",
                transform: isHovered ? "translateY(-4px)" : "translateY(0)",
                boxShadow: isHovered
                  ? "0 12px 28px rgba(0, 0, 0, 0.35), 0 0 15px rgba(130,249,190,0.15)"
                  : "0 4px 14px rgba(0, 0, 0, 0.15)",
                overflow: "hidden",
              }}
            >
              {/* Top Row: Icon & Plan requirement badge */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 12,
                }}
              >
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    background: "rgba(255, 255, 255, 0.12)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#82f9be",
                  }}
                >
                  <span className="msym" style={{ fontSize: 20 }}>
                    {feat.icon}
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    background: "rgba(0, 0, 0, 0.35)",
                    borderRadius: 12,
                    padding: "3px 9px",
                    fontSize: 10.5,
                    fontWeight: 700,
                    color: feat.planBadgeColor,
                    border: `1px solid rgba(255,255,255,0.1)`,
                  }}
                >
                  <span className="msym" style={{ fontSize: 12 }}>
                    lock
                  </span>
                  {feat.planRequired}
                </div>
              </div>

              {/* Title & Description */}
              <div
                style={{
                  fontSize: 14.5,
                  fontWeight: 700,
                  color: "#ffffff",
                  marginBottom: 6,
                  lineHeight: 1.3,
                }}
              >
                {feat.title}
              </div>
              <p
                style={{
                  fontSize: 12,
                  color: "rgba(255, 255, 255, 0.72)",
                  lineHeight: 1.45,
                  marginBottom: 14,
                  flex: 1,
                }}
              >
                {feat.description}
              </p>

              {/* Soft-Gated Preview Box (Blurred background with unlock overlay) */}
              <div
                style={{
                  position: "relative",
                  background: "rgba(0, 0, 0, 0.25)",
                  borderRadius: 12,
                  padding: "12px",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  overflow: "hidden",
                  marginBottom: 12,
                }}
              >
                {/* Preview Content (Blurred slightly to tease) */}
                <div
                  style={{
                    filter: "blur(1.5px)",
                    opacity: 0.75,
                    pointerEvents: "none",
                    userSelect: "none",
                  }}
                >
                  <div
                    style={{
                      fontSize: 10,
                      textTransform: "uppercase",
                      letterSpacing: ".06em",
                      color: "#82f9be",
                      fontWeight: 700,
                      marginBottom: 4,
                    }}
                  >
                    {feat.preview.tag}
                  </div>
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 800,
                      color: "#fff",
                      marginBottom: 2,
                    }}
                  >
                    {feat.preview.stat}
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "rgba(255, 255, 255, 0.65)",
                      marginBottom: 8,
                    }}
                  >
                    {feat.preview.statLabel}
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                    {feat.preview.pills.map((p, idx) => (
                      <span
                        key={idx}
                        style={{
                          background: "rgba(255, 255, 255, 0.12)",
                          padding: "2px 6px",
                          borderRadius: 6,
                          fontSize: 9.5,
                          color: "rgba(255, 255, 255, 0.85)",
                        }}
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Frosted Glass Lock Overlay */}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(180deg, rgba(0,22,55,0.4) 0%, rgba(0,22,55,0.75) 100%)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 4,
                  }}
                >
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      background: "rgba(255, 255, 255, 0.15)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#82f9be",
                      backdropFilter: "blur(4px)",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
                    }}
                  >
                    <span className="msym" style={{ fontSize: 16 }}>
                      lock
                    </span>
                  </div>
                  <span
                    style={{
                      fontSize: 10.5,
                      fontWeight: 700,
                      color: "#82f9be",
                      letterSpacing: ".02em",
                    }}
                  >
                    Premium Feature
                  </span>
                </div>
              </div>

              {/* Action Button */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingTop: 4,
                }}
              >
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: isHovered ? "#82f9be" : "rgba(255, 255, 255, 0.9)",
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    transition: "color 0.2s ease",
                  }}
                >
                  {feat.cta}
                  <span className="msym" style={{ fontSize: 14 }}>
                    arrow_forward
                  </span>
                </span>
                <span
                  style={{
                    fontSize: 11,
                    color: "rgba(255, 255, 255, 0.5)",
                  }}
                >
                  {feat.startingPrice}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer reassurance bar */}
      <div
        style={{
          marginTop: 18,
          paddingTop: 14,
          borderTop: "1px solid rgba(255, 255, 255, 0.12)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 10,
          position: "relative",
          zIndex: 2,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            fontSize: 12,
            color: "rgba(255, 255, 255, 0.7)",
            flexWrap: "wrap",
          }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span className="msym" style={{ fontSize: 15, color: "#82f9be" }}>
              verified
            </span>
            Instant plan activation
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span className="msym" style={{ fontSize: 15, color: "#82f9be" }}>
              cancel
            </span>
            Cancel anytime
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span className="msym" style={{ fontSize: 15, color: "#82f9be" }}>
              security
            </span>
            Bank-grade Paystack escrow rails
          </span>
        </div>

        <button
          onClick={handleUpgradeClick}
          style={{
            background: "transparent",
            border: "none",
            color: "#82f9be",
            fontSize: 12.5,
            fontWeight: 700,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            padding: 0,
          }}
        >
          Compare all tier limits & pricing →
        </button>
      </div>
    </div>
  );
}
