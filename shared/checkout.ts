export type BuyerDetails = { name: string; email: string; phone: string };

export function isValidBuyerDetails(form: BuyerDetails) {
  return Boolean(form.name.trim()) && /^\S+@\S+\.\S+$/.test(form.email) && form.phone.replace(/\D/g, "").length >= 10;
}
