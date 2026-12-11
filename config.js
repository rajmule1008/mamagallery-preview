/* ============================================================
   MAMA GALLERY — STORE SETTINGS (UAE)
   Edit the values below. You don't need to touch any other file
   to change store details, delivery fees or payments.
   ============================================================ */
window.STORE_CONFIG = {
  storeName: "Mama Gallery",
  domain: "mamagallery.store",
  email: "hello@mamagallery.store",
  phone: "+971 50 000 0000",            // shown on the Contact page
  whatsapp: "971500000000",             // country code + number, no "+" or spaces
  address: "Warehouse / showroom address, Dubai, UAE",

  currency: "AED",
  currencyLabel: "AED",                 // shown before prices, e.g. "AED 349"
  vatNote: "All prices include 5% VAT",

  /* ---------- COURIER CHARGES (AED, per order) ---------- */
  deliveryFees: { "Dubai": 35, "Sharjah": 35, "Ajman": 35 },
  otherEmiratesFee: 50,                 // Abu Dhabi, Ras Al Khaimah, Fujairah, Umm Al Quwain
  freeDeliveryAbove: 0,                 // e.g. 500 = free delivery on orders above AED 500 (0 = never free)
  codFee: 10,                           // extra charge for Cash on Delivery (0 = free)
  deliveryTime: "1–3 working days across the UAE",

  emirates: ["Dubai", "Sharjah", "Ajman", "Abu Dhabi", "Ras Al Khaimah", "Fujairah", "Umm Al Quwain"],

  // Used by the website AND the payment server, so both always agree.
  deliveryFee(emirate, orderValue) {
    if (this.freeDeliveryAbove && orderValue >= this.freeDeliveryAbove) return 0;
    return this.deliveryFees[emirate] ?? this.otherEmiratesFee;
  },

  coupons: {                            // code: percent off
    MAMA10: 10,
    WELCOME15: 15
  },

  /* ---------- ONLINE PAYMENTS (Stripe) ----------
     Stripe supports UAE businesses and AED, and its checkout page
     accepts Visa, Mastercard, Apple Pay and Google Pay.
     1. Create an account at https://stripe.com/ae (needs your trade licence).
     2. Deploy the small server in the /server folder (see README).
     3. Paste that server's URL below, e.g. "https://pay.mamagallery.store".
     While this is empty, online payment runs in DEMO mode. */
  paymentApiUrl: ""
};
