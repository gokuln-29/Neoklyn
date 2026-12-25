/**
 * Sales pages at /products/[slug]. Features must exist in the product's code and work today;
 * examples use sample data and say so; prices are not published yet, so none are stated.
 */
export const SHOP_CRM_SIGNUP = "https://pos.neoklyn.com/signup";
export const WHATSAPP_CRM_SIGNUP = "https://crm.neoklynlabs.io/auth/signup";

export type ProductPage = {
  slug: string;
  name: string;
  metaTitle: string;
  metaDescription: string;
  label: string;
  titleOutline: string;
  titleSolid: string;
  intro: string;
  trialHref: string;
  image: string;
  imageAlt: string;
  facts: { label: string; value: string }[];
  features: { title: string; body: string }[];
  example: { heading: string; intro: string; columns: string[]; rows: string[][]; result: string };
  steps: { title: string; body: string }[];
  faqs: { question: string; answer: string }[];
  whatsappMessage: string;
  demoText: string;
  related: { href: string; label: string }[];
};

const shopFacts = [
  { label: "Trial", value: "14 days, no card" },
  { label: "Languages", value: "Tamil, English, Kannada" },
  { label: "GST", value: "CGST, SGST and IGST bills" },
  { label: "Runs on", value: "A computer with internet" },
];

const shopImage = { image: "/assets/work/shop-crm.webp", imageAlt: "Shop CRM sign-in screen" };

const priceFaq = {
  question: "How much does it cost after the trial?",
  answer:
    "It is a monthly plan. The price depends on which features you use and how many bills, staff and branches you have. Tell us about your shop on WhatsApp and we will send the price in writing. If you don't choose a plan, the shop becomes read-only: you can still see and download your data.",
};

const internetFaq = {
  question: "Do I need internet to make a bill?",
  answer: "Yes. Counter billing runs in the browser, so the billing computer has to be online.",
};

const equipmentFaq = {
  question: "Which scanner and printer do I need?",
  answer:
    "Barcode scanners that type into the computer like a keyboard work, and so do 80 mm receipt printers set up in Windows. If you already have them, send us the models and we will check them with you before you start.",
};

const localHub = { href: "/solutions/billing-software-krishnagiri-hosur", label: "Billing software in Krishnagiri and Hosur" };

export const productPages: ProductPage[] = [
  {
    slug: "supermarket-billing-software",
    name: "Supermarket billing software",
    metaTitle: "Supermarket Billing Software in Tamil Nadu | NeoKlyn",
    metaDescription:
      "Supermarket and grocery billing software in Tamil and English: barcode checkout, loose items by weight, offers, stock and shift closing. Free 14-day trial.",
    label: "Shop CRM for supermarkets and grocery shops",
    titleOutline: "SUPERMARKET",
    titleSolid: "BILLING SOFTWARE",
    intro:
      "Shop CRM bills packed goods by barcode and loose goods by weight, applies your offers at the till and keeps stock up to date. It works in Tamil, English and Kannada, and is made in Krishnagiri, Tamil Nadu.",
    trialHref: SHOP_CRM_SIGNUP,
    ...shopImage,
    facts: shopFacts,
    features: [
      { title: "Fast counter billing", body: "Scan or type an item, take cash, UPI or card, and print the receipt. Put a bill on hold while you serve the next customer." },
      { title: "Loose items by weight", body: "Sell 0.250 kg of dal, or scan the barcode label your weighing scale prints." },
      { title: "Offers that apply themselves", body: "Set buy-one-get-one, combos and bill discounts for a date range. The till adds them without the cashier remembering." },
      { title: "Shift closing", body: "Each cashier closes with a cash count, so you see any difference the same day." },
      { title: "Stock and suppliers", body: "Stock goes down with each bill and up with each purchase. See what to reorder from how fast it sells." },
      { title: "Khata and loyalty", body: "Track customers who buy on credit, send payment reminders on WhatsApp, and give loyalty points." },
    ],
    example: {
      heading: "One bill, step by step",
      intro: "An example with sample prices, GST included.",
      columns: ["Item", "How it is added", "Amount"],
      rows: [
        ["Toor dal, 0.750 kg at ₹160/kg", "Weight typed or scale label scanned", "₹120"],
        ["Biscuits, 2 packs at ₹20", "Barcode, buy 1 get 1 offer", "₹20"],
        ["Cooking oil, 1 litre", "Barcode", "₹150"],
      ],
      result: "The customer pays ₹290. Stock drops by 0.750 kg of dal, 2 packs of biscuits and 1 litre of oil.",
    },
    steps: [
      { title: "1. Start the trial", body: "Choose grocery as your kind of shop. Barcode billing, loose items and offers are turned on for you." },
      { title: "2. Bring your products in", body: "Import your price list from Excel or CSV, or add items as you scan them." },
      { title: "3. Set up the counter", body: "Connect the scanner and receipt printer, print a test bill, then start billing." },
    ],
    faqs: [
      { question: "Can my staff use it in Tamil?", answer: "Yes. The screens are available in Tamil, English and Kannada." },
      priceFaq,
      internetFaq,
      equipmentFaq,
      { question: "Can I run more than one counter?", answer: "Yes. Each cashier signs in and opens their own shift. The number of staff and branches depends on your plan." },
      { question: "Are offers and loyalty points in every plan?", answer: "No. The trial includes every feature. After that, offers, loyalty points and WhatsApp reminders come with the higher plans." },
    ],
    whatsappMessage: "Hi NeoKlyn, I run a supermarket / grocery shop. I'd like a demo and the price of your billing software.",
    demoText: "Tell us how many billing counters you have and which printer you use. We will show you a checkout in Tamil or English.",
    related: [
      localHub,
      { href: "/products/wholesale-billing-software", label: "Wholesale billing software" },
      { href: "/products/pharmacy-billing-software", label: "Pharmacy billing software" },
    ],
  },
  {
    slug: "pharmacy-billing-software",
    name: "Pharmacy billing software",
    metaTitle: "Pharmacy Billing Software in Tamil: Batch & Expiry | NeoKlyn",
    metaDescription:
      "Pharmacy billing software in Tamil and English with batch and expiry tracking. The batch that expires first is sold first. GST bills. Free 14-day trial.",
    label: "Shop CRM for pharmacies and medical shops",
    titleOutline: "PHARMACY",
    titleSolid: "BILLING SOFTWARE",
    intro:
      "Shop CRM records the batch and expiry date of each delivery, sells the batch that expires first, and shows what is about to expire. It works in Tamil, English and Kannada.",
    trialHref: SHOP_CRM_SIGNUP,
    ...shopImage,
    facts: shopFacts,
    features: [
      { title: "Batch and expiry dates", body: "Every delivery is stored as a batch with its own number and expiry date." },
      { title: "Soonest expiry first", body: "The bill picks the batch that expires first, so older stock leaves the shelf first." },
      { title: "Expiry warnings", body: "See the batches that are close to expiry while there is still time to act." },
      { title: "GST billing", body: "Bills carry the right CGST, SGST or IGST. Download the GSTR-1 file for you or your accountant to check." },
      { title: "Purchases and returns to suppliers", body: "Enter supplier bills to bring stock in. When you return goods, the stock and the supplier's balance both go down." },
      { title: "Regular customers on credit", body: "Keep a khata for customers who pay later, with a record of what they have paid." },
    ],
    example: {
      heading: "Two batches of the same tablet",
      intro: "An example with sample data. A customer buys 5 strips.",
      columns: ["Batch", "Expires", "Before the sale", "After the sale"],
      rows: [
        ["A101", "March 2027", "20 strips", "15 strips"],
        ["B202", "November 2027", "50 strips", "50 strips"],
      ],
      result: "The 5 strips come from A101 because it expires first. You don't have to choose the batch.",
    },
    steps: [
      { title: "1. Start the trial", body: "Choose pharmacy as your kind of shop. Batch and expiry tracking is turned on for you." },
      { title: "2. Enter stock by batch", body: "Import your product list, then add stock with its batch number and expiry date." },
      { title: "3. Start billing", body: "Connect the scanner and printer, print a test bill and check the batch on it." },
    ],
    faqs: [
      { question: "Can I use it in Tamil?", answer: "Yes. The screens are available in Tamil, English and Kannada." },
      {
        question: "Does it keep prescription and Schedule H1 registers?",
        answer: "Not yet. Shop CRM handles billing, stock, batches and expiry dates. Please keep your prescription and scheduled-drug records the way you do now.",
      },
      priceFaq,
      internetFaq,
      equipmentFaq,
    ],
    whatsappMessage: "Hi NeoKlyn, I run a pharmacy / medical shop. I'd like a demo and the price of your billing software.",
    demoText: "Tell us roughly how many products you stock. We will show you batches and expiry dates with sample data.",
    related: [
      localHub,
      { href: "/products/supermarket-billing-software", label: "Supermarket billing software" },
      { href: "/solutions/website-for-clinics", label: "Websites for clinics and doctors" },
    ],
  },
  {
    slug: "wholesale-billing-software",
    name: "Wholesale billing software",
    metaTitle: "Wholesale & Distributor Billing Software | NeoKlyn",
    metaDescription:
      "GST billing software for wholesalers and distributors: price tiers, quantity rates, case and piece, credit limits and delivery trips. Free 14-day trial.",
    label: "Shop CRM for wholesalers and distributors",
    titleOutline: "WHOLESALE",
    titleSolid: "BILLING SOFTWARE",
    intro:
      "Shop CRM gives each customer the right price, stops a sale that goes over their credit limit, and follows the goods until the cash is counted. In Tamil, English and Kannada.",
    trialHref: SHOP_CRM_SIGNUP,
    ...shopImage,
    facts: shopFacts,
    features: [
      { title: "Prices for each customer", body: "Set price tiers, lower rates for larger quantities, and special prices agreed with one customer." },
      { title: "Case or piece", body: "Sell the same item by case, dozen or piece, and keep one stock figure." },
      { title: "Credit limits", body: "Choose whether a manager can approve a sale over the customer's limit, or whether it is never allowed." },
      { title: "Quotations and orders", body: "Send a quotation, then turn it into an order without typing it again." },
      { title: "Delivery trips", body: "Print a pick list, put bills on a trip and give the driver a sheet. Drivers can see their stops on a phone." },
      { title: "Cash on delivery", body: "When the vehicle returns, count the cash and close the trip against its bills." },
    ],
    example: {
      heading: "One item, three rates",
      intro: "An example with sample prices. The rate changes with the quantity ordered.",
      columns: ["Quantity", "Rate per piece", "Example order", "Total"],
      rows: [
        ["1 to 11", "₹100", "6 pieces", "₹600"],
        ["12 to 47", "₹95", "24 pieces", "₹2,280"],
        ["48 or more", "₹90", "48 pieces", "₹4,320"],
      ],
      result: "The bill picks the rate from the quantity. A price agreed with one customer is used ahead of these rates.",
    },
    steps: [
      { title: "1. Start the trial", body: "Choose distributor / wholesaler. Price tiers, quotations, credit limits and deliveries are turned on for you." },
      { title: "2. Bring in products and customers", body: "Import your price list from Excel or CSV, then set each customer's prices and credit limit." },
      { title: "3. Bill and deliver", body: "Make a test bill, print its pick list and put it on a trip." },
    ],
    faqs: [
      { question: "Are all these features in every plan?", answer: "No. The trial includes every feature. After that, quotations, price tiers, credit limits and delivery trips come with the higher plans, and quantity rates with the wholesale plan." },
      priceFaq,
      { question: "Can I export to Tally?", answer: "Yes. You can export to Tally as XML, and to Excel. Your accountant should check the first export." },
      internetFaq,
      { question: "Is it available in Tamil?", answer: "Yes. The screens are available in Tamil, English and Kannada." },
    ],
    whatsappMessage: "Hi NeoKlyn, I run a wholesale / distribution business. I'd like a demo and the price of your billing software.",
    demoText: "Tell us how many customers you supply and how you deliver. We will show you a bill going from quotation to cash.",
    related: [
      localHub,
      { href: "/products/supermarket-billing-software", label: "Supermarket billing software" },
      { href: "/solutions/website-for-traders-and-distributors", label: "Websites for traders and distributors" },
    ],
  },
  {
    slug: "whatsapp-crm",
    name: "WhatsApp CRM",
    metaTitle: "WhatsApp CRM Software for Small Business in India | NeoKlyn",
    metaDescription:
      "WhatsApp CRM software for small businesses: one team inbox for customer replies, Meta-approved message templates and order updates. Free 14-day trial, no card.",
    label: "WhatsApp CRM for small businesses",
    titleOutline: "WHATSAPP CRM",
    titleSolid: "SOFTWARE",
    intro:
      "Customer messages to your WhatsApp business number land in one inbox that your whole team can answer, instead of on one person's phone.",
    trialHref: WHATSAPP_CRM_SIGNUP,
    image: "/assets/work/whatsapp-crm.webp",
    imageAlt: "NeoKlyn WhatsApp CRM screen",
    facts: [
      { label: "Trial", value: "14 days, no card" },
      { label: "Connects to", value: "Meta's WhatsApp Cloud API" },
      { label: "For", value: "Teams that sell on WhatsApp" },
      { label: "Meta's charges", value: "Separate, paid to Meta" },
    ],
    features: [
      { title: "One team inbox", body: "Everyone sees the same conversations, so an enquiry isn't lost when one person is away." },
      { title: "Message templates", body: "Write a template, preview it, send it to Meta for approval and follow its status." },
      { title: "Order updates from your store", body: "Your online store or other software can send messages through the CRM with an integration key." },
      { title: "Your own business number", body: "You connect your number through Meta's official WhatsApp Cloud API." },
    ],
    example: {
      heading: "From enquiry to reply",
      intro: "An example of how one enquiry moves through the CRM.",
      columns: ["Step", "Who", "What happens"],
      rows: [
        ["1", "Customer", "Sends “Is this available in blue?” to your WhatsApp number"],
        ["2", "CRM", "Shows the message in the team inbox"],
        ["3", "Your team", "Whoever is free opens it and replies"],
        ["4", "Later", "A follow-up goes out using a template Meta has approved"],
      ],
      result: "WhatsApp lets you reply freely for 24 hours after the customer's last message. After that, Meta requires an approved template.",
    },
    steps: [
      { title: "1. Start the trial", body: "Create an account. You don't need a card." },
      { title: "2. Connect your number", body: "Link a business number through Meta. We can help you through this step." },
      { title: "3. Add your team", body: "Answer enquiries together from the inbox, and set up your first template." },
    ],
    faqs: [
      { question: "How much does it cost after the trial?", answer: "Message us with your team size and we will send the price in writing. Meta charges separately for template messages." },
      { question: "Do I need a new phone number?", answer: "You need a number that can be registered with Meta's WhatsApp Cloud API. Using a separate business number is usually simplest. Ask us before you move a number you already use." },
      { question: "Can I send bulk messages to any list of numbers?", answer: "No. WhatsApp requires the customer's permission, and Meta limits or blocks numbers that send unwanted messages. Use templates for people who have agreed to hear from you." },
      { question: "Can it connect to my website or online store?", answer: "Yes, if the website or store can call an API. It uses an integration key to send messages such as order updates. We can do the setup and will quote for it in writing." },
      { question: "Is this the same as Shop CRM?", answer: "No. Shop CRM is billing and stock software for shops. WhatsApp CRM is for answering enquiries and following up. You can use either one alone." },
    ],
    whatsappMessage: "Hi NeoKlyn, I'd like a demo and the price of your WhatsApp CRM.",
    demoText: "Tell us how many people answer your customers. We will show you a test enquiry going from message to reply.",
    related: [
      { href: "/work/whatsapp-crm", label: "How we built the WhatsApp CRM" },
      { href: "/insights/whatsapp-crm-for-small-business", label: "Guide: WhatsApp CRM for small business" },
      { href: "/solutions/ai-agent-for-small-business", label: "AI agents for small business" },
    ],
  },
];

export const getProductPage = (slug: string) => productPages.find((page) => page.slug === slug);
