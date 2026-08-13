import { useEffect, useRef } from "react";
import { Link } from "wouter";
import { AlertTriangle, CheckCircle2, Download, Mail, ShieldCheck } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { trackMetaEvent } from "@/lib/meta";
import { isPaidOrderStatus } from "@shared/payment";

export default function ThankYou() {
  const params = new URLSearchParams(window.location.search);
  const publicId = params.get("order") ?? "";
  const state = params.get("state") ?? "pending";
  const { data: verifiedOrder } = trpc.checkout.status.useQuery({ publicId }, { enabled: Boolean(publicId), refetchInterval: state === "pending" ? 2500 : false });
  const { data: download } = trpc.checkout.download.useQuery({ publicId, token: verifiedOrder?.deliveryToken ?? "" }, { enabled: Boolean(verifiedOrder?.deliveryToken) });
  const purchaseTracked = useRef(false);

  useEffect(() => {
    if (verifiedOrder && isPaidOrderStatus(verifiedOrder.status) && !purchaseTracked.current) {
      purchaseTracked.current = true;
      trackMetaEvent("Purchase", { value: 199, currency: "INR", content_name: "HireReady ATS Resume Kit", order_id: verifiedOrder.publicId });
    }
  }, [verifiedOrder]);

  const isFailed = state === "failed" || state === "cancelled";
  const isPending = !verifiedOrder && !isFailed;

  return <div className="min-h-screen bg-[#FAF8F3] text-[#101828]"><header className="border-b border-[#E7E2D8] bg-white"><div className="container flex h-16 items-center justify-between"><Link href="/" className="flex items-center gap-2 font-display font-bold"><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#101828] text-sm text-white">H</span> HireReady</Link><span className="text-xs font-semibold text-[#667085]">Rensha Digital</span></div></header><main className="container grid min-h-[calc(100vh-65px)] place-items-center py-12"><div className="w-full max-w-2xl rounded-[28px] border border-[#E7E2D8] bg-white p-7 text-center shadow-[0_18px_55px_rgba(16,24,40,.07)] sm:p-12">
    {isFailed ? <><div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#FEF3F2] text-[#B42318]"><AlertTriangle size={30} /></div><p className="mt-6 text-xs font-bold uppercase tracking-[.2em] text-[#B42318]">Payment not completed</p><h1 className="mt-3 font-display text-4xl font-bold tracking-[-.05em]">No payment was confirmed.</h1><p className="mx-auto mt-4 max-w-lg text-base leading-7 text-[#667085]">The payment was cancelled or could not be verified. No Purchase event was recorded. You can safely retry the checkout.</p><Link href="/checkout" className="mt-8 inline-flex rounded-2xl bg-[#155EEF] px-6 py-4 font-bold text-white">Retry checkout</Link></> : isPending ? <><div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#FFF4E5] text-[#B54708]"><ShieldCheck size={30} /></div><p className="mt-6 text-xs font-bold uppercase tracking-[.2em] text-[#155EEF]">Verifying payment</p><h1 className="mt-3 font-display text-4xl font-bold tracking-[-.05em]">We are checking your payment.</h1><p className="mx-auto mt-4 max-w-lg text-base leading-7 text-[#667085]">This page will show success only after the server confirms a paid order. If you cancelled, use the retry option from the checkout page.</p><Link href="/checkout" className="mt-8 inline-flex rounded-2xl border border-[#D0D5DD] px-6 py-4 font-bold text-[#344054]">Return to checkout</Link></> : <><div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#ECFDF3] text-[#027A48]"><CheckCircle2 size={32} /></div><p className="mt-6 text-xs font-bold uppercase tracking-[.2em] text-[#027A48]">Payment successful</p><h1 className="mt-3 font-display text-4xl font-bold tracking-[-.05em]">Your HireReady files are ready.</h1><p className="mx-auto mt-4 max-w-lg text-base leading-7 text-[#667085]">Your order has been verified. Use the secure delivery link below, or check your inbox for the delivery email configured for your order.</p><div className="mx-auto mt-8 max-w-md rounded-2xl bg-[#F8FAFC] p-5 text-left"><p className="flex items-center gap-3 text-sm font-bold"><Download size={18} className="text-[#155EEF]" /> Secure download access</p><p className="mt-2 text-xs leading-5 text-[#667085]">Your download is protected by a time-limited token and signed storage URL rather than exposing the raw product file URL.</p>{download?.downloadUrl ? <a href={download.downloadUrl} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#155EEF] px-4 py-3 text-sm font-bold text-white">Download HireReady kit</a> : <p className="mt-4 rounded-xl border border-[#D0D5DD] bg-white px-4 py-3 text-center text-sm font-bold text-[#667085]">Download access is being configured for this order.</p>}</div><div className="mt-8 flex items-center justify-center gap-2 text-xs text-[#667085]"><Mail size={15} /> Delivery instructions are sent to your checkout email.</div></>}
  </div></main></div>;
}
