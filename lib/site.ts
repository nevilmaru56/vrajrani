// Central place for company details. Replace the placeholder values before launch.
export const site = {
  name: "Vrajrani Solutions",
  tagline: "Reign with Intelligence",
  description:
    "ERP solutions, Odoo consultancy and training, AI solutions and automation, Android and cross-platform apps, web development and API integration.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.example.com",
  email: "nevil.workmail@gmail.com",
  phone: "+91 00000 00000",
  phoneHref: "tel:+910000000000",
  // Digits only, with the country code. Used for WhatsApp links with a ready message.
  whatsappNumber: "910000000000",
  whatsappHref: "https://wa.me/910000000000",
  address: "Your City, India",
  hours: "Monday to Saturday, 10:00 to 18:00 IST",
};

/* Office schedule. The contact page uses it for the live open or closed status,
   and both the page and the emails use it to work out reply times. */
export const office = {
  timeZone: "Asia/Kolkata",
  zone: "IST",
  place: "India",
  // 0 is Sunday. Monday to Saturday:
  days: [1, 2, 3, 4, 5, 6],
  open: 10 * 60, // minutes after midnight, 10:00
  close: 18 * 60, // 18:00
};

/* How soon you promise a first personal reply, counted in working hours on the
   office clock. Change these to match what your team can keep. */
export const replyWithin = {
  project: 8, // one working day
  call: 4, // a confirmed time for the call
  support: { down: 2, broken: 4, minor: 8 },
};

export const nav = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/odoo", label: "Odoo" },
  { href: "/ai", label: "AI" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];
