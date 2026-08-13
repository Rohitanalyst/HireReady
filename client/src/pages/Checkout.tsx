import { FormEvent, useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, Check, LockKeyhole, ShieldCheck } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { isValidBuyerDetails } from "@shared/checkout";
import { readAttribution, trackMetaEvent } from "@/lib/meta";
import { resetCheckoutScrollPosition } from "@/lib/checkoutNavigation";

declare global {
  interface Window { Razorpay?: new (options: Record<string, unknown>) => { open: () => void }; }
}

export default function Checkout() {
  const [, navigate] = useLocation();
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const createOrder = trpc.checkout.createOrder.useMutation();
  const verifyPayment = trpc.checkout.verifyPayment.useMutation();
  const attribution = readAttribution();

  useEffect(() => {
    resetCheckoutScrollPosition();
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!isValidBuyerDetails(form)) {
      setError("Please enter your full name, a valid email, and a 10-digit phone number.");
      return;
    }
    setError("");
    setIsSubmitting(true);
    sessionStorage.setItem("hireready_buyer", JSON.stringify(form));
    try {
      const order = await createOrder.mutateAsync({ buyerName: form.name, buyerEmail: form.email, buyerPhone: form.phone, attribution });
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => {
        if (!window.Razorpay) { setError("Payment checkout could not load. Please try again."); setIsSubmitting(false); return; }
        const payment = new window.Razorpay({ key: order.keyId, amount: order.amount, currency: order.currency, name: "Rensha Digital", description: "HireReady ATS Resume Kit", order_id: order.razorpayOrderId, prefill: { name: form.name, email: form.email, contact: form.phone }, theme: { color: "#155EEF" }, modal: { ondismiss: () => { setIsSubmitting(false); navigate(`/thank-you?state=cancelled&order=${order.publicId}`); } }, handler: async (response: Record<string, string>) => {
          try { await verifyPayment.mutateAsync({ publicId: order.publicId, razorpayOrderId: response.razorpay_order_id, razorpayPaymentId: response.razorpay_payment_id, razorpaySignature: response.razorpay_signature }); navigate(`/thank-you?state=success&order=${order.publicId}`); }
          catch { navigate(`/thank-you?state=failed&order=${order.publicId}`); setIsSubmitting(false); }
        } });
        trackMetaEvent("InitiateCheckout", { content_name: "HireReady ATS Resume Kit", value: 199, currency: "INR" });
        payment.open();
      };
      script.onerror = () => { setError("Payment checkout could not load. Please try again."); setIsSubmitting(false); };
      document.body.appendChild(script);
    } catch { setError("We could not create your secure order. Please try again."); setIsSubmitting(false); }
  }

  return <div className="min-h-screen bg-[#FAF8F3] text-[#101828]">
    <header className="border-b border-[#E7E2D8] bg-white"><div className="container flex h-16 items-center justify-between"><Link href="/" className="flex items-center gap-2 text-sm font-bold text-[#475467]"><ArrowLeft size={16} /> Back to HireReady</Link><div className="flex items-center gap-2 text-xs font-semibold text-[#667085]"><LockKeyhole size={15} className="text-[#155EEF]" /> Secure checkout</div></div></header>
    <main className="container py-10 sm:py-16"><div className="mx-auto max-w-5xl"><div className="mb-10"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#155EEF]">Step 1 of 2</p><h1 className="mt-3 font-display text-4xl font-bold tracking-[-.05em] sm:text-5xl">Complete your order.</h1><p className="mt-4 max-w-2xl text-base leading-7 text-[#667085]">Enter your details first. Payment is handled through Razorpay after the order is created securely on the server.</p></div><div className="grid gap-8 lg:grid-cols-[1.1fr_.9fr] lg:items-start"><form onSubmit={submit} className="rounded-[26px] border border-[#E7E2D8] bg-white p-6 shadow-[0_12px_35px_rgba(16,24,40,.05)] sm:p-8"><h2 className="font-display text-xl font-bold">Buyer details</h2><p className="mt-2 text-sm text-[#667085]">Use an email you can access after payment so delivery instructions reach you correctly.</p><div className="mt-8 space-y-5"><label className="block"><span className="mb-2 block text-sm font-semibold">Full name</span><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} autoComplete="name" className="h-12 w-full rounded-xl border border-[#D0D5DD] bg-white px-4 text-sm outline-none transition focus:border-[#155EEF] focus:ring-4 focus:ring-[#155EEF]/10" placeholder="e.g. Rohit Kumar" /></label><label className="block"><span className="mb-2 block text-sm font-semibold">Email address</span><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} autoComplete="email" className="h-12 w-full rounded-xl border border-[#D0D5DD] bg-white px-4 text-sm outline-none transition focus:border-[#155EEF] focus:ring-4 focus:ring-[#155EEF]/10" placeholder="you@example.com" /></label><label className="block"><span className="mb-2 block text-sm font-semibold">Phone number</span><input type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} autoComplete="tel" className="h-12 w-full rounded-xl border border-[#D0D5DD] bg-white px-4 text-sm outline-none transition focus:border-[#155EEF] focus:ring-4 focus:ring-[#155EEF]/10" placeholder="10-digit mobile number" /></label></div>{error && <p role="alert" className="mt-5 rounded-xl bg-[#FEF3F2] p-3 text-sm font-medium text-[#B42318]">{error}</p>}<button type="submit" disabled={isSubmitting} className="mt-8 flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-[#155EEF] px-5 py-4 font-bold text-white transition hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-60">{isSubmitting ? "Preparing secure payment…" : "Continue to secure payment"}</button><p className="mt-4 text-center text-xs leading-5 text-[#667085]">By continuing, you agree to receive product delivery instructions at the email you entered.</p></form><aside className="rounded-[26px] border border-[#B2DDFF] bg-[#EAF2FF] p-6 sm:p-8"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#155EEF]">Order summary</p><div className="mt-6 flex items-start justify-between gap-4"><div><h2 className="font-display text-xl font-bold">HireReady ATS Resume Kit</h2><p className="mt-1 text-sm text-[#667085]">Digital product · one-time payment</p></div><p className="font-display text-2xl font-bold">₹199</p></div><div className="my-7 h-px bg-[#B2DDFF]" /><div className="space-y-3 text-sm text-[#475467]">{["10 editable DOCX templates", "34-page ATS-focused guide", "Keyword pack and checklist", "5 bonus resources", "Secure digital delivery"].map(x => <p key={x} className="flex gap-3"><Check size={16} className="mt-0.5 shrink-0 text-[#027A48]" />{x}</p>)}</div><div className="mt-8 rounded-2xl bg-white/75 p-4"><div className="flex gap-3"><ShieldCheck className="shrink-0 text-[#155EEF]" size={19} /><div><p className="text-sm font-bold">Payment verification matters</p><p className="mt-1 text-xs leading-5 text-[#667085]">Your order is marked paid only after the payment response is verified server-side.</p></div></div></div></aside></div></div></main>
  </div>;
}
