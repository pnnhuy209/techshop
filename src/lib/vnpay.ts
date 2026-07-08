import crypto from "crypto";

// Minimal VNPay sandbox integration (https://sandbox.vnpayment.vn).
// Swap VNPAY_TMN_CODE / VNPAY_HASH_SECRET / VNPAY_URL in .env for your real
// merchant credentials to go live - the signing logic below is unchanged
// between sandbox and production.

function sortObject(obj: Record<string, string>) {
  const sorted: Record<string, string> = {};
  Object.keys(obj)
    .sort()
    .forEach((key) => {
      sorted[key] = obj[key];
    });
  return sorted;
}

export function createPaymentUrl(params: {
  orderId: string;
  amount: number; // VND
  orderInfo: string;
  ipAddr: string;
}) {
  const tmnCode = process.env.VNPAY_TMN_CODE!;
  const secretKey = process.env.VNPAY_HASH_SECRET!;
  const vnpUrl = process.env.VNPAY_URL!;
  const returnUrl = process.env.VNPAY_RETURN_URL!;

  const date = new Date();
  const createDate = date
    .toISOString()
    .replace(/[-:TZ.]/g, "")
    .slice(0, 14);

  let vnpParams: Record<string, string> = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode: tmnCode,
    vnp_Locale: "vn",
    vnp_CurrCode: "VND",
    vnp_TxnRef: params.orderId,
    vnp_OrderInfo: params.orderInfo,
    vnp_OrderType: "other",
    vnp_Amount: String(params.amount * 100),
    vnp_ReturnUrl: returnUrl,
    vnp_IpAddr: params.ipAddr,
    vnp_CreateDate: createDate,
  };

  vnpParams = sortObject(vnpParams);

  const signData = new URLSearchParams(vnpParams).toString();
  const hmac = crypto.createHmac("sha512", secretKey);
  const signed = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");

  const query = new URLSearchParams({ ...vnpParams, vnp_SecureHash: signed });
  return `${vnpUrl}?${query.toString()}`;
}

export function verifyReturnUrl(query: Record<string, string>): boolean {
  const secretKey = process.env.VNPAY_HASH_SECRET!;
  const { vnp_SecureHash, ...rest } = query;
  const sorted = sortObject(rest as Record<string, string>);
  const signData = new URLSearchParams(sorted).toString();
  const hmac = crypto.createHmac("sha512", secretKey);
  const signed = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");
  return signed === vnp_SecureHash;
}
