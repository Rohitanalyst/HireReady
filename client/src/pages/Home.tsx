import { Link } from "wouter";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  FileText,
  FolderOpen,
  KeyRound,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { trackMetaEvent } from "@/lib/meta";
import { CHECKOUT_CTA_LABEL, HIREREADY_PRODUCT_FACTS } from "@/lib/landingContent";

const contentGroups = [
  {
    icon: FileText,
    title: "ATS-friendly resume templates",
    text: "10 role-focused DOCX templates for software, data, marketing, HR, finance, sales, support, career switches, and final-year students.",
  },
  {
    icon: Sparkles,
    title: "Resume guide & checklist",
    text: "A 21-page ATS Resume Guide plus a pre-submit checklist for structure, summaries, skills, education, projects, internships, and final review.",
  },
  {
    icon: KeyRound,
    title: "Keywords & real bonuses",
    text: "An ATS Keyword Pack, a Bonus Toolkit, and dedicated career-switcher and final-year student templates for different starting points.",
  },
];

const faqs = [
  [
    "What exactly do I receive?",
    "You receive the HireReady ATS Resume Kit: 10 editable DOCX templates, the 21-page ATS Resume Guide, an ATS keyword pack, a bonus toolkit, and license/support information.",
  ],
  [
    "Can I edit the templates in Microsoft Word?",
    "Yes. Every resume template is supplied as an editable DOCX file, so you can replace the placeholder text with your own experience and tailor it for each role.",
  ],
  [
    "Which template should I start with?",
    "Start with the template closest to your current target role. The kit includes options for IT, data, marketing, HR, finance, sales, customer support, career switchers, and final-year students.",
  ],
  [
    "Is HireReady useful for freshers and career switchers?",
    "Yes. The guide and template set include clear ways to organize education, projects, internships, transferable skills, and early experience without adding information you cannot support.",
  ],
  [
    "How do I get the files after payment?",
    "After Razorpay payment is verified, the confirmation flow provides a secure, time-limited download for the product files.",
  ],
];

function CheckoutCta({ className, dark = false }: { className?: string; dark?: boolean }) {
  return (
    <Link
      href="/checkout"
      data-checkout-cta
      className={className ?? `inline-flex items-center justify-center rounded-2xl px-6 py-4 text-base font-bold transition active:scale-[.98] ${dark ? "bg-white text-[#101828] hover:-translate-y-1" : "bg-[#155EEF] text-white shadow-[0_14px_26px_rgba(21,94,239,.22)] hover:-translate-y-1"}`}
    >
      {CHECKOUT_CTA_LABEL}
    </Link>
  );
}

function ProductStack() {
  return (
    <div className="relative mx-auto min-h-[420px] w-full max-w-[540px] sm:min-h-[500px]" aria-label="Preview of the real HireReady resume template, ATS guide, and keyword pack">
      <div className="absolute inset-x-7 top-10 h-[340px] rounded-[32px] bg-[#DCEBFF] blur-3xl sm:inset-x-10 sm:h-[410px]" />
      <div className="absolute left-[2%] top-16 z-10 w-[47%] rotate-[-7deg] overflow-hidden rounded-[14px] border border-[#D0D5DD] bg-white shadow-[0_20px_45px_rgba(16,24,40,.16)]">
        <img src={HIREREADY_PRODUCT_FACTS.assets.guide} alt="Actual HireReady ATS Resume Guide preview" className="block h-auto w-full" />
        <span className="absolute bottom-3 left-3 rounded-full bg-[#101828]/90 px-2.5 py-1 text-[10px] font-bold text-white">ATS Resume Guide</span>
      </div>
      <div className="absolute right-[1%] top-24 z-20 w-[43%] rotate-[7deg] overflow-hidden rounded-[14px] border border-[#D0D5DD] bg-white shadow-[0_20px_45px_rgba(16,24,40,.16)]">
        <img src={HIREREADY_PRODUCT_FACTS.assets.keywordPack} alt="Actual HireReady ATS keyword pack preview" className="block h-auto w-full" />
        <span className="absolute bottom-3 left-3 rounded-full bg-[#155EEF]/95 px-2.5 py-1 text-[10px] font-bold text-white">Keyword Pack</span>
      </div>
      <div className="absolute bottom-0 left-1/2 z-30 w-[54%] -translate-x-1/2 overflow-hidden rounded-[18px] border border-[#CBD5E1] bg-white p-2 shadow-[0_30px_70px_rgba(16,24,40,.24)] sm:w-[56%]">
        <div className="relative overflow-hidden rounded-[11px] border border-[#EAECF0] bg-[#F8FAFC]">
          <img src={HIREREADY_PRODUCT_FACTS.assets.template} alt="Actual HireReady editable resume template preview" className="block h-auto w-full" />
          <span className="absolute right-2 top-2 rounded-full bg-[#ECFDF3] px-2 py-1 text-[9px] font-bold text-[#027A48]">Editable DOCX</span>
        </div>
        <div className="flex items-center justify-between px-2 pt-2 text-[10px] font-semibold text-[#475467]"><span>10 role-focused templates</span><span className="text-[#155EEF]">HireReady</span></div>
      </div>
    </div>
  );
}

function ProductValueVisual() {
  return (
    <div className="relative mt-8 h-[258px] w-full max-w-[470px]" aria-label="Actual HireReady product files included in the resume kit">
      <div className="absolute inset-x-8 top-8 h-44 rounded-[28px] bg-[#CFE0FF] blur-3xl" />
      <div className="absolute left-3 top-8 w-[33%] rotate-[-6deg] overflow-hidden rounded-xl border border-[#D0D5DD] bg-white shadow-[0_16px_35px_rgba(16,24,40,.14)]">
        <img src={HIREREADY_PRODUCT_FACTS.assets.guide} alt="Actual HireReady ATS Resume Guide" className="block h-auto w-full" />
      </div>
      <div className="absolute right-3 top-10 w-[31%] rotate-[6deg] overflow-hidden rounded-xl border border-[#D0D5DD] bg-white shadow-[0_16px_35px_rgba(16,24,40,.14)]">
        <img src={HIREREADY_PRODUCT_FACTS.assets.keywordPack} alt="Actual HireReady ATS Keyword Pack" className="block h-auto w-full" />
      </div>
      <div className="absolute bottom-0 left-1/2 w-[45%] -translate-x-1/2 overflow-hidden rounded-2xl border border-[#CBD5E1] bg-white p-1.5 shadow-[0_22px_48px_rgba(16,24,40,.2)]">
        <img src={HIREREADY_PRODUCT_FACTS.assets.template} alt="Actual HireReady editable DOCX resume template" className="block h-auto w-full rounded-[10px]" />
        <p className="px-1.5 py-1.5 text-center text-[9px] font-bold text-[#155EEF]">Editable DOCX template</p>
      </div>
    </div>
  );
}

function SectionHeading({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="mb-3 text-xs font-bold uppercase tracking-[.2em] text-[#155EEF]">{eyebrow}</p>
      <h2 className="font-display text-3xl font-bold tracking-[-.04em] text-[#101828] sm:text-5xl">{title}</h2>
      {text && <p className="mt-5 text-base leading-7 text-[#667085] sm:text-lg">{text}</p>}
    </div>
  );
}

export default function Home() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    trackMetaEvent("ViewContent", { content_name: "HireReady ATS Resume Kit", value: 199, currency: "INR" });
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FAF8F3] text-[#101828]">
      <header className="sticky top-0 z-40 border-b border-[#E7E2D8]/80 bg-[#FAF8F3]/90 backdrop-blur-xl">
        <div className="container flex h-16 items-center justify-between gap-3">
          <a href="#top" aria-label="HireReady — A Product by Rensha Digital" className="flex min-w-0 items-center">
            <img src="/manus-storage/hireready-logo-exact_0f53c6b9.png" alt="HireReady — A Product by Rensha Digital" className="h-10 w-auto max-w-[190px] object-contain sm:h-11 sm:max-w-[220px]" />
          </a>
          <CheckoutCta className="shrink-0 rounded-full bg-[#155EEF] px-3.5 py-2.5 text-xs font-bold text-white shadow-[0_8px_18px_rgba(21,94,239,.2)] transition hover:-translate-y-0.5 active:scale-[.98] sm:px-4 sm:text-sm" />
        </div>
      </header>

      <main id="top">
        <section className="relative border-b border-[#E7E2D8] bg-[radial-gradient(circle_at_82%_15%,#EAF2FF_0,transparent_34%),#FAF8F3]">
          <div className="container grid gap-10 py-14 sm:py-20 lg:grid-cols-[1.02fr_.98fr] lg:items-center lg:gap-8 lg:py-24">
            <div>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#B2DDFF] bg-white/70 px-3 py-1.5 text-xs font-bold text-[#155EEF]"><span className="h-1.5 w-1.5 rounded-full bg-[#155EEF]" /> Built for modern job applications</div>
              <h1 className="max-w-3xl font-display text-5xl font-bold leading-[.98] tracking-[-.07em] text-[#101828] sm:text-6xl lg:text-7xl">Build an ATS-friendly resume that gets <span className="text-[#155EEF]">read clearly.</span></h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-[#475467]">HireReady gives you clean editable templates, a step-by-step guide, and keyword tools to build a resume that is easier for screening systems and recruiters to follow.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <CheckoutCta />
                <a href="#inside-the-kit" className="inline-flex items-center justify-center rounded-2xl border border-[#B2DDFF] bg-white px-6 py-4 text-base font-bold text-[#155EEF] transition hover:-translate-y-0.5 active:scale-[.98]">See what’s inside</a>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#475467]">
                <span className="flex items-center gap-2"><Check size={16} className="text-[#027A48]" /> 10 editable DOCX templates</span>
                <span className="flex items-center gap-2"><Check size={16} className="text-[#027A48]" /> One-time ₹199 payment</span>
              </div>
            </div>
            <ProductStack />
          </div>
        </section>

        <section className="border-b border-[#E7E2D8] bg-white">
          <div className="container grid gap-4 py-7 sm:grid-cols-3">
            <div className="rounded-2xl bg-[#F8FAFC] p-5"><p className="font-display text-lg font-bold">Clear structure</p><p className="mt-2 text-sm leading-6 text-[#667085]">Single-column layouts and familiar sections help keep the important details easy to locate.</p></div>
            <div className="rounded-2xl bg-[#F8FAFC] p-5"><p className="font-display text-lg font-bold">Built to tailor</p><p className="mt-2 text-sm leading-6 text-[#667085]">Edit the Word templates for your role, experience, projects, and target job description.</p></div>
            <div className="rounded-2xl bg-[#F8FAFC] p-5"><p className="font-display text-lg font-bold">Practical, not hype-led</p><p className="mt-2 text-sm leading-6 text-[#667085]">No interview or job guarantees—just a clearer process for the resume you already own.</p></div>
          </div>
        </section>

        <section className="container py-[4.5rem] sm:py-24">
          <SectionHeading eyebrow="The challenge" title="Why good resumes still get rejected." text="A strong background can still be difficult to assess when the layout is crowded, the hierarchy is unclear, or important details are buried." />
          <div className="mx-auto mt-12 grid max-w-5xl gap-5 lg:grid-cols-2">
            <div className="rounded-[24px] border border-[#FECACA] bg-[#FFF7F7] p-6 sm:p-8">
              <div className="mb-7 flex items-center justify-between gap-3"><h3 className="font-display text-xl font-bold">Before: visual clutter</h3><span className="shrink-0 rounded-full bg-[#FEE4E2] px-3 py-1 text-xs font-bold text-[#B42318]">Harder to scan</span></div>
              <div className="grid gap-5 sm:grid-cols-2"><div className="space-y-3"><div className="h-3 w-28 rounded bg-[#FCA5A5]" /><div className="h-2 w-full rounded bg-[#FECACA]" /><div className="h-2 w-10/12 rounded bg-[#FECACA]" /><div className="h-16 rounded-lg border border-dashed border-[#FCA5A5]" /></div><div className="space-y-3"><div className="h-3 w-20 rounded bg-[#FCA5A5]" /><div className="grid grid-cols-2 gap-2"><div className="h-9 rounded bg-[#FECACA]" /><div className="h-9 rounded bg-[#FECACA]" /></div><div className="h-2 w-full rounded bg-[#FECACA]" /><div className="h-2 w-9/12 rounded bg-[#FECACA]" /></div></div>
              <p className="mt-7 text-sm leading-6 text-[#7A271A]">Columns, tables, icons, and mixed information order can make a resume harder to read at a glance.</p>
            </div>
            <div className="rounded-[24px] border border-[#ABEFC6] bg-[#F6FEF9] p-6 sm:p-8">
              <div className="mb-7 flex items-center justify-between gap-3"><h3 className="font-display text-xl font-bold">After: clear structure</h3><span className="shrink-0 rounded-full bg-[#D1FADF] px-3 py-1 text-xs font-bold text-[#027A48]">Easier to follow</span></div>
              <div className="space-y-5"><div className="h-3 w-36 rounded bg-[#12B76A]" /><div className="space-y-2"><div className="h-2 w-full rounded bg-[#A6F4C5]" /><div className="h-2 w-11/12 rounded bg-[#A6F4C5]" /></div><div className="h-px bg-[#ABEFC6]" /><div className="h-3 w-24 rounded bg-[#12B76A]" /><div className="space-y-2"><div className="h-2 w-full rounded bg-[#A6F4C5]" /><div className="h-2 w-10/12 rounded bg-[#A6F4C5]" /></div></div>
              <p className="mt-7 text-sm leading-6 text-[#05603A]">Single-column hierarchy, standard sections, and readable text make your experience easier to review.</p>
            </div>
          </div>
        </section>

        <section id="inside-the-kit" className="border-y border-[#E7E2D8] bg-white py-[4.5rem] sm:py-24">
          <div className="container">
            <SectionHeading eyebrow="Inside HireReady" title="Everything you need for a stronger application." text="Templates, guidance, keywords, checklist support, and role-relevant resources—organized in one practical digital kit." />
            <div className="mx-auto mt-10 grid max-w-5xl gap-4 lg:grid-cols-3">
              {contentGroups.map(({ icon: Icon, title, text }, index) => (
                <div key={title} className="rounded-[22px] border border-[#E7E2D8] bg-[#FAF8F3] p-6 shadow-[0_8px_26px_rgba(16,24,40,.04)]">
                  <div className="flex items-center justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#EAF2FF] text-[#155EEF]"><Icon size={20} /></span><span className="font-display text-sm font-bold text-[#98A2B3]">0{index + 1}</span></div>
                  <h3 className="mt-6 font-display text-xl font-bold">{title}</h3><p className="mt-3 text-sm leading-6 text-[#667085]">{text}</p>
                </div>
              ))}
            </div>
            <div className="mx-auto mt-10 flex max-w-5xl flex-col justify-between gap-5 rounded-[24px] border border-[#B2DDFF] bg-[#EAF2FF] p-6 sm:flex-row sm:items-center sm:p-8"><div><p className="font-display text-xl font-bold">Buy once. Reuse and tailor for each application.</p><p className="mt-2 max-w-2xl text-sm leading-6 text-[#475467]">The DOCX templates are editable, so you can adapt your version for different roles without rebuilding the structure from scratch.</p></div><CheckoutCta className="shrink-0 rounded-2xl bg-[#155EEF] px-5 py-3.5 text-center font-bold text-white shadow-[0_12px_22px_rgba(21,94,239,.2)] transition hover:-translate-y-0.5 active:scale-[.98]" /></div>
          </div>
        </section>

        <section className="container py-[4.5rem] sm:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-[.9fr_1.1fr]">
            <div><p className="mb-3 text-xs font-bold uppercase tracking-[.2em] text-[#155EEF]">A simple resume rebuild</p><h2 className="font-display text-3xl font-bold tracking-[-.04em] sm:text-5xl">Make your resume easier to scan.</h2><p className="mt-5 max-w-lg text-base leading-7 text-[#667085]">Use a familiar order, clear section labels, and readable spacing so your experience, skills, projects, and education are easier to find.</p><a href="#inside-the-kit" className="mt-7 inline-flex items-center gap-2 font-bold text-[#155EEF]">Explore the kit <ArrowRight size={17} /></a></div>
            <div className="grid gap-4 sm:grid-cols-2"><div className="rounded-[22px] border border-[#FECACA] bg-[#FFF7F7] p-6"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#B42318]">Without a clear structure</p><ul className="mt-6 space-y-4 text-sm text-[#7A271A]">{["Crowded visual elements", "Mixed content order", "Columns or tables", "Key details are easy to miss"].map((item) => <li key={item} className="flex gap-3"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#F97066]" />{item}</li>)}</ul></div><div className="rounded-[22px] border border-[#ABEFC6] bg-[#F6FEF9] p-6"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#027A48]">With HireReady’s approach</p><ul className="mt-6 space-y-4 text-sm text-[#05603A]">{["Single-column layout", "Clear section headings", "Standard information order", "Editable, role-focused files"].map((item) => <li key={item} className="flex gap-3"><Check size={16} className="mt-0.5 shrink-0 text-[#12B76A]" />{item}</li>)}</ul></div></div>
          </div>
        </section>

        <section className="bg-[#EAF2FF] py-[4.5rem] sm:py-24">
          <div className="container">
            <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-[1.15fr_.85fr]">
              <div>
                <p className="mb-3 text-xs font-bold uppercase tracking-[.2em] text-[#155EEF]">A straightforward offer</p>
                <h2 className="font-display text-3xl font-bold tracking-[-.04em] sm:text-5xl">Everything you need. One simple payment.</h2>
                <p className="mt-5 max-w-xl text-base leading-7 text-[#475467]">You are buying a defined digital resume toolkit—not a promise of interviews, a job, or a shortcut around your actual experience.</p>
                <ProductValueVisual />
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl bg-white p-4"><FileText className="text-[#155EEF]" size={20} /><p className="mt-3 text-sm font-bold">Editable files</p><p className="mt-1 text-xs text-[#667085]">Use and tailor in Word</p></div>
                  <div className="rounded-2xl bg-white p-4"><FolderOpen className="text-[#155EEF]" size={20} /><p className="mt-3 text-sm font-bold">Defined contents</p><p className="mt-1 text-xs text-[#667085]">Templates, guide & resources</p></div>
                  <div className="rounded-2xl bg-white p-4"><ShieldCheck className="text-[#155EEF]" size={20} /><p className="mt-3 text-sm font-bold">Verified access</p><p className="mt-1 text-xs text-[#667085]">Secure product delivery</p></div>
                </div>
              </div>
              <div className="rounded-[26px] border border-[#B2DDFF] bg-white p-7 shadow-[0_18px_50px_rgba(21,94,239,.1)]">
                <p className="text-xs font-bold uppercase tracking-[.18em] text-[#667085]">HireReady ATS Resume Kit</p>
                <div className="mt-5 flex items-end gap-3"><span className="font-display text-5xl font-bold tracking-[-.06em]">₹199</span><span className="pb-2 text-sm text-[#667085]">one-time payment</span></div>
                <div className="my-7 h-px bg-[#EAECF0]" />
                <div className="space-y-3 text-sm text-[#475467]">{HIREREADY_PRODUCT_FACTS.includedComponents.map((item) => <p key={item} className="flex items-center gap-3"><Check size={16} className="shrink-0 text-[#12B76A]" />{item}</p>)}</div>
                <CheckoutCta className="mt-8 flex w-full items-center justify-center rounded-2xl bg-[#155EEF] px-5 py-4 font-bold text-white transition hover:-translate-y-0.5 active:scale-[.98]" />
                <p className="mt-4 text-center text-xs text-[#667085]">No fake scarcity. No job guarantees. A practical resume kit.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="container py-20 sm:py-28"><SectionHeading eyebrow="Questions, answered" title="Know what you are buying." /><div className="mx-auto mt-10 max-w-3xl divide-y divide-[#E7E2D8] border-y border-[#E7E2D8]">{faqs.map(([question, answer], index) => <div key={question}><button className="flex w-full items-center justify-between gap-5 py-5 text-left font-display text-base font-bold" onClick={() => setOpenFaq(openFaq === index ? null : index)} aria-expanded={openFaq === index}>{question}<ChevronDown size={18} className={`shrink-0 text-[#667085] transition ${openFaq === index ? "rotate-180" : ""}`} /></button>{openFaq === index && <p className="max-w-2xl pb-5 pr-10 text-sm leading-7 text-[#667085]">{answer}</p>}</div>)}</div></section>

        <section className="bg-[#101828] py-20 text-white sm:py-24"><div className="container text-center"><p className="mb-4 text-xs font-bold uppercase tracking-[.2em] text-[#B2DDFF]">Start with a clearer foundation</p><h2 className="mx-auto max-w-3xl font-display text-4xl font-bold tracking-[-.05em] sm:text-6xl">Make your next resume easier to review.</h2><p className="mx-auto mt-5 max-w-xl text-base leading-7 text-[#98A2B3]">Get the editable templates, practical guide, and keyword tools in the HireReady ATS Resume Kit.</p><CheckoutCta dark className="mt-8 inline-flex items-center justify-center rounded-2xl bg-white px-6 py-4 font-bold text-[#101828] transition hover:-translate-y-1 active:scale-[.98]" /></div></section>
      </main>

      <footer className="border-t border-[#E7E2D8] bg-[#FAF8F3]"><div className="container flex flex-col gap-4 py-8 text-sm text-[#667085] sm:flex-row sm:items-center sm:justify-between"><p>© {new Date().getFullYear()} Rensha Digital. HireReady is a digital product.</p><div className="flex flex-wrap gap-x-5 gap-y-2"><a href="mailto:renshadigital@gmail.com" className="font-semibold text-[#155EEF]">Product support</a><a href="https://renshadigital.in/" target="_blank" rel="noreferrer" className="font-semibold text-[#155EEF]">Rensha Digital</a></div></div></footer>
      <CheckoutCta className="fixed inset-x-4 bottom-4 z-50 flex items-center justify-center rounded-2xl bg-[#155EEF] px-4 py-4 text-center text-sm font-bold text-white shadow-[0_16px_30px_rgba(21,94,239,.35)] sm:hidden" />
    </div>
  );
}
