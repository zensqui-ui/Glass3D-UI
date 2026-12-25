// Unwritten Itinerary — razorpay-bridge.js
// Plug-and-play Razorpay Subscriptions / Checkout bridge for Pro, Premium & Elite plans.
// See README-4-RAZORPAY-SETUP.md for step-by-step setup instructions.

export const RAZORPAY_CONFIG = {
  // Paste your Razorpay Key ID (Test: "rzp_test_..." or Live: "rzp_live_...")
  keyId: "",
  brandName: "Unwritten Itinerary",
  themeColor: "#FF2E93",
  // Optional: Paste your Razorpay Subscription Plan IDs from Razorpay Dashboard -> Subscriptions -> Plans
  plans: {
    pro:       { name: "Pro Plan (Annual)",     amountInr: 99,  planId: "", description: "100 Local Call Mins/yr + 200 Local Chats + 300 AI Chats" },
    premium:   { name: "Premium Plan (Annual)", amountInr: 299, planId: "", description: "300 Local Call Mins/yr + 500 Local Chats + 1,000 AI Chats" },
    elite:     { name: "Elite Plan (Annual)",   amountInr: 599, planId: "", description: "600 Local Call Mins/yr + Unlimited Local & AI Chats" },
    topup_100: { name: "Call Top-Up (+100 Mins)", amountInr: 99, planId: "", description: "+100 In-App Local Call Minutes (Paid Plans Only)" }
  }
};

export function startRazorpayUpgrade(planId, userInfo = {}, callbacks = {}) {
  const onSuccess = callbacks.onSuccess || (() => {});
  const onDismiss = callbacks.onDismiss || (() => {});
  const onError   = callbacks.onError   || (() => {});

  if (planId === "free") {
    onSuccess({ planId: "free", paymentId: null, mode: "free" });
    return;
  }

  const plan = RAZORPAY_CONFIG.plans[planId];
  if (!plan) {
    onError("Unknown plan selected.");
    return;
  }

  // If Razorpay Key ID is not configured yet, run clean preview activation so you can test the flow
  if (!RAZORPAY_CONFIG.keyId || typeof window.Razorpay === "undefined") {
    onSuccess({
      planId,
      paymentId: "preview_" + Date.now(),
      mode: "preview"
    });
    return;
  }

  const options = {
    key: RAZORPAY_CONFIG.keyId,
    amount: plan.amountInr * 100, // in paise
    currency: "INR",
    name: RAZORPAY_CONFIG.brandName,
    description: `${plan.name} — ${plan.description}`,
    prefill: {
      name: userInfo.name || "",
      email: userInfo.email || "",
      contact: userInfo.phone || ""
    },
    notes: {
      plan_tier: planId,
      uid: userInfo.uid || "guest"
    },
    theme: {
      color: RAZORPAY_CONFIG.themeColor
    },
    handler(response) {
      onSuccess({
        planId,
        paymentId: response.razorpay_payment_id || null,
        subscriptionId: response.razorpay_subscription_id || null,
        signature: response.razorpay_signature || null,
        mode: "live"
      });
    },
    modal: {
      ondismiss() {
        onDismiss();
      }
    }
  };

  try {
    const rzp = new window.Razorpay(options);
    rzp.on("payment.failed", (resp) => {
      onError(resp?.error?.description || "Payment failed. Please try again.");
    });
    rzp.open();
  } catch (err) {
    onError(err?.message || "Unable to open Razorpay checkout.");
  }
}
