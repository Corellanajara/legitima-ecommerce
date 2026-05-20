import crypto from "node:crypto";

const FLOW_API_URL = process.env.FLOW_API_URL || "https://sandbox.flow.cl/api";
const FLOW_API_KEY = process.env.FLOW_API_KEY || "";
const FLOW_SECRET = process.env.FLOW_SECRET_KEY || "";
const IS_MOCK = process.env.FLOW_MOCK === "true" || !FLOW_API_KEY || FLOW_API_KEY.startsWith("MOCK");

export type FlowCreatePaymentInput = {
  commerceOrder: string;
  amount: number;
  subject: string;
  email: string;
  urlConfirmation: string;
  urlReturn: string;
  /** Base URL used by the mock branch to build the fake-pay redirect. Use the
   *  request origin so the redirect lands on the same host the user came from. */
  baseUrl?: string;
};

export type FlowCreatePaymentResult = {
  token: string;
  url: string;
  flowOrder?: string;
};

/**
 * Signs Flow params alphabetically with HMAC-SHA256 + secret.
 * See: https://www.flow.cl/docs/api.html#tag/Pagos/operation/payment.create
 */
function sign(params: Record<string, string | number>): string {
  const sorted = Object.keys(params)
    .sort()
    .map((k) => `${k}${params[k]}`)
    .join("");
  return crypto.createHmac("sha256", FLOW_SECRET).update(sorted).digest("hex");
}

export async function createFlowPayment(
  input: FlowCreatePaymentInput,
): Promise<FlowCreatePaymentResult> {
  if (IS_MOCK) {
    // Mock flow: jump straight to a confirmation page that hits the webhook ourselves
    const fakeToken = `MOCK-${crypto.randomBytes(8).toString("hex")}`;
    const baseUrl = input.baseUrl || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    return {
      token: fakeToken,
      flowOrder: `MOCK-${Date.now()}`,
      url: `${baseUrl}/checkout/mock-pay?token=${fakeToken}&order=${input.commerceOrder}`,
    };
  }

  const params: Record<string, string | number> = {
    apiKey: FLOW_API_KEY,
    commerceOrder: input.commerceOrder,
    subject: input.subject,
    currency: "CLP",
    amount: input.amount,
    email: input.email,
    urlConfirmation: input.urlConfirmation,
    urlReturn: input.urlReturn,
  };
  const s = sign(params);
  const body = new URLSearchParams({ ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])), s });

  const res = await fetch(`${FLOW_API_URL}/payment/create`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Flow create failed: ${res.status} ${txt}`);
  }
  const json = (await res.json()) as { token: string; url: string; flowOrder?: string };
  return { token: json.token, url: `${json.url}?token=${json.token}`, flowOrder: json.flowOrder };
}

export async function getFlowPaymentStatus(token: string) {
  if (IS_MOCK) {
    return { status: 2, commerceOrder: "", amount: 0 } as const;
  }
  const params = { apiKey: FLOW_API_KEY, token };
  const s = sign(params);
  const url = `${FLOW_API_URL}/payment/getStatus?${new URLSearchParams({ ...params, s }).toString()}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Flow getStatus failed: ${res.status}`);
  return (await res.json()) as { status: number; commerceOrder: string; amount: number };
}

export const flowIsMock = IS_MOCK;
