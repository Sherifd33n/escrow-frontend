import LegalLayout from "./LegalLayout";

const sections = [
  {
    id: "using-lumbrr",
    title: "Using Lumbrr",
    body: "Lumbrr is an escrow platform for clients and technology service providers. The client and provider agree on the work and record the project terms before work starts.",
  },
  {
    id: "funding-and-payment-release",
    title: "Funding and payment release",
    body: "The client funds escrow with the agreed amount. The provider submits the work, and the client reviews it against the agreement. Once the work is approved, Lumbrr releases the approved funds to the provider.",
  },
  {
    id: "disputes-and-review",
    title: "Disputes and review",
    body: "If the parties disagree about the work, they can raise a dispute. Lumbrr can compare the agreement, deliverables, and evidence through AI-assisted or manual review. Funds stay in escrow until the dispute is resolved.",
  },
  {
    id: "fees-refunds-and-governing-law",
    title: "Fees, refunds, and governing law",
    body: "Lumbrr’s fee schedule, cancellation and refund rules, and governing law are set out here. Fees are shown before you fund a project. Refunds follow the agreement and the outcome of any dispute.",
  },
];

export default function TermsSection({navigate}) {
  return (
    <LegalLayout
      sections={sections}
      crossLink={{ label: "Privacy Policy", href: "/privacy" }}
      contact={{
        text: "Have a question about these terms?",
        linkLabel: "Contact Lumbrr",
        href: "mailto:support@lumbrr.com",
      }}
      navigate={navigate}
    />
  );
}
