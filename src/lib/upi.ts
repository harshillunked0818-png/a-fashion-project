/**
 * UPI payment gateway helpers.
 *
 * Builds standard UPI intent URLs (upi://pay?pa=...&pn=...&am=...&cu=INR&tn=...&tr=...)
 * that open the customer's UPI app (GPay / PhonePe / Paytm / BHIM) with the
 * payee, amount and note pre-filled — the customer only enters their UPI PIN.
 *
 * The same URL is encoded into the scannable QR code shown at checkout.
 */

export interface UpiPaymentRequest {
  /** Store's UPI ID (VPA), e.g. afashionproject@okhdfcbank */
  payeeVpa: string;
  /** Payee display name shown inside the UPI app */
  payeeName: string;
  /** Amount in INR (rupees). Must be > 0. */
  amount: number;
  /** Transaction note shown in the UPI app */
  note: string;
  /** Merchant transaction reference (unique per order) */
  transactionRef: string;
}

export type UpiAppId = "gpay" | "phonepe" | "paytm" | "generic";

export interface UpiApp {
  id: UpiAppId;
  label: string;
  /** Brand colour used for the app button */
  color: string;
  /** Android package name used to target the app directly (optional) */
  packageName?: string;
}

/**
 * App-specific deep links. On Android, `intent://` with the app's package
 * name opens that exact app; on iOS the scheme URLs below are used.
 */
export const UPI_APPS: UpiApp[] = [
  { id: "gpay", label: "Google Pay", color: "#4285F4", packageName: "com.google.android.apps.nbu.paisa.user" },
  { id: "phonepe", label: "PhonePe", color: "#5F259F", packageName: "com.phonepe.app" },
  { id: "paytm", label: "Paytm", color: "#00B9F1", packageName: "net.one97.paytm" },
  { id: "generic", label: "Any UPI App", color: "#14B8A6" },
];

function buildParams(req: UpiPaymentRequest): string {
  const params = new URLSearchParams({
    pa: req.payeeVpa.trim(),
    pn: req.payeeName.trim(),
    am: req.amount.toFixed(2),
    cu: "INR",
    tn: req.note.trim().slice(0, 80),
    tr: req.transactionRef.trim(),
  });
  return params.toString();
}

/** Standard UPI intent URL — works with any UPI app / QR scanner. */
export function buildUpiUrl(req: UpiPaymentRequest): string {
  return `upi://pay?${buildParams(req)}`;
}

/**
 * App-targeted URL for the "Pay with UPI App" buttons.
 * - Android: intent:// URI pinned to the app's package (falls back to the
 *   app chooser if the app isn't installed).
 * - iOS / desktop: the app's own URL scheme.
 */
export function buildUpiAppUrl(req: UpiPaymentRequest, app: UpiApp): string {
  const params = buildParams(req);
  const isAndroid = typeof navigator !== "undefined" && /android/i.test(navigator.userAgent);

  if (app.id === "generic") return `upi://pay?${params}`;

  if (isAndroid && app.packageName) {
    return `intent://pay?${params}#Intent;scheme=upi;package=${app.packageName};end`;
  }

  switch (app.id) {
    case "gpay":
      return `tez://upi/pay?${params}`;
    case "phonepe":
      return `phonepe://pay?${params}`;
    case "paytm":
      return `paytmmp://pay?${params}`;
    default:
      return `upi://pay?${params}`;
  }
}

/** True when running on a phone/tablet where UPI apps can be opened. */
export function isMobileDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return /android|iphone|ipad|ipod/i.test(navigator.userAgent);
}
