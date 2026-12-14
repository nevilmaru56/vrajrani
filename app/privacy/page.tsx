import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import Section from "@/components/Section";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: `How ${site.name} handles personal data submitted through this website.`,
};

// TODO: This is a starting template. Have it reviewed by a legal professional before launch.
const sections = [
  {
    title: "What we collect",
    text: "When you use the contact form we collect the details you enter: your name, email address, optional phone number and company, and your message.",
  },
  {
    title: "How we use it",
    text: "We use these details only to reply to your enquiry and to discuss a possible project. We do not sell your data.",
  },
  {
    title: "Cookies and analytics",
    text: "This website does not set marketing cookies. If we add analytics later, we will update this policy and ask for consent where required.",
  },
  {
    title: "Sharing",
    text: "We share data only with service providers that help us run the website and send email, and only as needed for those purposes, or when the law requires it.",
  },
  {
    title: "Retention",
    text: "We keep enquiry details for as long as needed to respond and to keep a record of our discussions, then delete them.",
  },
  {
    title: "Your rights",
    text: `You can ask us to access, correct or delete your personal data at any time by writing to ${site.email}.`,
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        title="Privacy policy"
        intro="A short, plain explanation of what data this website collects and why."
      />
      <Section tone="cream">
        <div className="max-w-3xl space-y-10">
          {sections.map((s) => (
            <div key={s.title}>
              <h2 className="font-display text-3xl font-semibold">{s.title}</h2>
              <p className="mt-3 text-lg leading-8 text-ink/80">{s.text}</p>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
