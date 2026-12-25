/**
 * Everything listed on /products. Only list what a visitor can open today or what the
 * product's own code does: no planned features, no prices that are not published.
 */

export type Product = {
  id: string;
  name: string;
  kind: string;
  image: string;
  summary: string;
  points: string[];
  cta: { label: string; href: string };
  /** Page on this site with more detail. */
  detailsHref?: string;
  whatsappMessage: string;
};

export const products: Product[] = [
  {
    id: "shop-crm",
    name: "Shop CRM",
    kind: "Billing software",
    image: "/assets/work/shop-crm.webp",
    summary:
      "GST billing, stock and customer credit for supermarkets, wholesalers, pharmacies and other shops, in English, Tamil and Kannada.",
    points: [
      "Counter billing with barcode scanning and thermal receipts",
      "Khata: customer credit, dues and collections",
      "Purchases, suppliers, stock counts and branches",
      "Payment reminders on WhatsApp",
    ],
    cta: { label: "Set up your shop", href: "https://pos.neoklyn.com/signup" },
    detailsHref: "/solutions/billing-software-krishnagiri-hosur",
    whatsappMessage: "Hi NeoKlyn, I'd like to see Shop CRM billing software for my shop.",
  },
  {
    id: "whatsapp-crm",
    name: "WhatsApp CRM",
    kind: "Lead capture and replies",
    image: "/assets/work/whatsapp-crm.webp",
    summary: "Enquiries and customer replies from your WhatsApp business number, in one inbox your whole team can answer.",
    points: [
      "Team inbox on Meta's WhatsApp Cloud API",
      "Message templates: preview, submit and track approval",
      "Integration keys, so your store can send order updates",
      "14-day free trial, no credit card",
    ],
    cta: { label: "Start free trial", href: "https://crm.neoklynlabs.io/auth/signup" },
    detailsHref: "/products/whatsapp-crm",
    whatsappMessage: "Hi NeoKlyn, I'd like to know more about the WhatsApp CRM.",
  },
  {
    id: "neoklyn-shop",
    name: "NeoKlyn Shop",
    kind: "Online store",
    image: "/assets/work/neoklyn-shop.webp",
    summary: "Our own ecommerce storefront. Try the live demo, then have a store like it built for your business.",
    points: [
      "Categories, search, cart and customer accounts",
      "Order history, offers and discount codes",
      "English, Tamil and Kannada",
      "Demo store: orders and payments are not real",
    ],
    cta: { label: "Try the demo store", href: "https://shop.neoklyn.com/en" },
    detailsHref: "/work/neoklyn-shop",
    whatsappMessage: "Hi NeoKlyn, I'd like an online store like NeoKlyn Shop.",
  },
  {
    id: "neodrive",
    name: "NeoDrive",
    kind: "File storage",
    image: "/assets/work/neodrive.webp",
    summary: "One library for several Google Drive and S3 accounts. Your files stay in the storage you already own.",
    points: [
      "Combine Google Drive and S3 accounts into one library",
      "Uploads go to the account with room, by your rule",
      "Private links and invites you can revoke",
    ],
    cta: { label: "Open NeoDrive", href: "https://neodrive.neoklyn.com" },
    whatsappMessage: "Hi NeoKlyn, I'd like to know more about NeoDrive.",
  },
];

/** What Shop CRM does for each kind of shop. Checked against the app's code, not its plan. */
export const billingFor: { shop: string; text: string; href?: string }[] = [
  {
    shop: "Supermarkets and grocery",
    href: "/products/supermarket-billing-software",
    text: "Scan and bill, sell loose items by weight, run buy-one-get-one and combo offers, give loyalty points, and close each counter's shift with a cash count.",
  },
  {
    shop: "Wholesalers and distributors",
    href: "/products/wholesale-billing-software",
    text: "Price tiers and quantity slabs, quotations, credit limits, selling by case or piece, then pick lists, delivery trips and cash collected on delivery.",
  },
  {
    shop: "Pharmacies",
    href: "/products/pharmacy-billing-software",
    text: "Batch and expiry dates on stock. The batch that expires soonest is sold first, and you see what is about to expire.",
  },
  {
    shop: "Clothing and footwear",
    text: "Sizes and colours for each product, barcode labels, and exchanges with store credit.",
  },
  {
    shop: "Mobile and electronics",
    text: "Serial and IMEI numbers recorded on purchase and on the bill.",
  },
  {
    shop: "Hardware and building materials",
    text: "Quotations, credit customers, and items sold by box, kilo, bundle or metre.",
  },
];

export const builtForYou: { name: string; text: string; href: string }[] = [
  {
    name: "AI agents",
    text: "Agents that answer enquiries, qualify leads and handle repeat work. From ₹1 lakh.",
    href: "/services/ai-agents",
  },
  {
    name: "Digital marketing",
    text: "SEO, Google Ads and Meta Ads, with tracking that shows which enquiries came from where.",
    href: "/services/marketing",
  },
  {
    name: "Ecommerce websites",
    text: "Online stores with cart, accounts and a CRM behind them, like athiraflowers.ae below.",
    href: "/services/ecommerce",
  },
  {
    name: "Business websites",
    text: "Fast websites that bring enquiries. From ₹50,000, live in 2 to 5 weeks.",
    href: "/services/web",
  },
  {
    name: "Mobile apps",
    text: "Android and iOS apps, typically ₹1 to 4 lakh.",
    href: "/services/mobile",
  },
  {
    name: "Custom business software",
    text: "If Shop CRM is close but not right for how you work, we build the version that is.",
    href: "/contact",
  },
];

export const productFaqs = [
  {
    question: "Can I try the products before I pay?",
    answer:
      "Yes. You can set up a shop in Shop CRM without a card, start a 14-day free trial of the WhatsApp CRM, and click through the NeoKlyn Shop demo store.",
  },
  {
    question: "Does the billing software work for a supermarket, a wholesaler and a pharmacy?",
    answer:
      "Yes. You choose your kind of shop when you sign up, and Shop CRM turns on what that shop needs: offers and loose items for a supermarket, price tiers and deliveries for a wholesaler, batch and expiry dates for a pharmacy.",
  },
  {
    question: "Which languages does Shop CRM support?",
    answer: "English, Tamil and Kannada.",
  },
  {
    question: "Can you change a product to fit my business?",
    answer:
      "Yes. Tell us what is missing and we send a fixed written quote within 24 hours. If you need something different altogether, we can build it for you.",
  },
];
