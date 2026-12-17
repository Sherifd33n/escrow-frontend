import LegalLayout from "./LegalLayout";
 
const sections = [
  {
    id: "information-you-provide",
    title: "Information you provide",
    body: "When you use Lumbrr, you may provide account details, project descriptions, deliverables, and messages. You also give us payment details when you fund a project, and we store only what we need to process the transaction. If you are a provider, the work you submit is also part of the project record.",
  },
  {
    id: "how-information-is-used",
    title: "How information is used",
    body: "Project details support escrow setup, funding, review, and payment release. If there is a dispute, the submitted work and approving evidence can be compared with the agreed scope through AI-assisted or manual review.",
  },
  {
    id: "sharing-and-retention",
    title: "Sharing and retention",
    body: "We share project information only with the client and provider on that project, our payment partners, and reviewers handling a dispute. We do not sell your personal information. We keep records for as long as your account is active and as long as the law requires for payments and disputes, then delete or anonymise them.",
  },
  {
    id: "your-privacy-choices",
    title: "Your privacy choices",
    body: "You can ask to access, correct, export, or delete your personal information at any time. You can also close your account and opt out of non-essential emails. Send requests through the contact link below and we will respond within a reasonable time.",
  },
];

export default function PrivacyPolicySection({navigate}) {
  return (
    <LegalLayout
      sections={sections}
      crossLink={{ label: "Terms of Service", href: "/terms" }}
      contact={{
        text: "Have a privacy question?",
        linkLabel: "Contact Lumbrr",
        href: "mailto:privacy@lumbrr.com",
      }}
      navigate={navigate}
    />
  );
}
