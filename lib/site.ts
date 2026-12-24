export const site = {
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  name: process.env.NEXT_PUBLIC_SITE_NAME ?? "Portfolio",
  owner: process.env.NEXT_PUBLIC_OWNER_NAME ?? "Azharul Islam",
  bio: process.env.NEXT_PUBLIC_OWNER_BIO ?? "Designer and developer making things for the web.",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "hello@example.com",
  description: "A visual collection of projects, designs and creative work.",
};
