
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  BriefcaseBusiness,
  Camera,
  Layers3,
  Mail,
  Palette,
  ShoppingBag,
  Sparkles,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Me",
  description: site.bio,
};

const images = {
  portrait:
    "https://azharul.asrmart.com/wp-content/uploads/2026/09/Azharul-Islam-1.png",
  logo:
    "https://azharul.asrmart.com/wp-content/uploads/2026/09/Azharul-Islam-Logo-1.png",
  creative:
    "https://azharul.asrmart.com/wp-content/uploads/2026/09/why-choose-us-1.png",
  extra:
    "https://azharul.asrmart.com/wp-content/uploads/2026/09/%E0%A6%BE%E0%A6%B0%E0%A7%81%E0%A7%8D%E0%A6%BF%E0%A6%AC%E0%A6%AC%E0%A6%BF.jpg",
};

const expertise = [
  {
    number: "01",
    title: "Graphic Design",
    description:
      "Creating thoughtful visuals that communicate ideas and make brands memorable.",
    icon: Palette,
  },
  {
    number: "02",
    title: "Branding",
    description:
      "Building consistent visual identities that give businesses their own personality.",
    icon: Layers3,
  },
  {
    number: "03",
    title: "E-commerce",
    description:
      "Product sourcing, inventory management, order processing and daily operations.",
    icon: ShoppingBag,
  },
  {
    number: "04",
    title: "Team Management",
    description:
      "Coordinating people, supporting customers and solving operational challenges.",
    icon: Users,
  },
];

const highlights = [
  "Creative thinking and visual communication",
  "Branding and digital marketing",
  "Product sourcing and inventory management",
  "Customer support and order management",
  "Team coordination and problem solving",
];

export default function AboutPage() {
  return (
    <main className="overflow-hidden pb-24">
      {/* INTRODUCTION */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_0.9fr] lg:gap-16">
          <div className="relative z-10">
            <div className="mb-8 flex items-center gap-3">
              <Image
                src={images.logo}
                alt="Azharul Islam logo"
                width={44}
                height={44}
                unoptimized
                className="h-11 w-11 rounded-full object-contain"
              />
              <div>
                <p className="text-sm font-semibold">Azharul Islam</p>
                <p className="text-xs text-muted-foreground">
                  Creative Professional
                </p>
              </div>
            </div>

            <p className="text-sm font-medium tracking-wide text-primary">
              ASSALAMUALAIKUM, WELCOME!
            </p>

            <h1 className="mt-5 max-w-2xl text-5xl font-semibold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
              Creativity is how I{" "}
              <span className="font-serif italic text-primary">
                express
              </span>{" "}
              myself.
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
              Hello, I&apos;m Azharul Islam. A creative, responsible and
              results-driven professional with 5 years of experience in
              graphic design, branding and digital marketing, along with
              practical experience in e-commerce management.
            </p>

            <p className="mt-4 max-w-xl text-base leading-8 text-muted-foreground">
              I enjoy bringing ideas to life, solving problems and combining
              creativity with business strategy to create meaningful results.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Button asChild size="lg" variant={"brand"}>
                <a href={`mailto:${site.email}`}>
                  Let&apos;s talk <ArrowUpRight className="ml-2 h-4 w-4" />
                </a>
              </Button>

              <Link
                href="/"
                className="group inline-flex items-center gap-2 text-sm font-medium"
              >
                Explore my work
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
              </Link>
            </div>

            <div className="mt-14 flex items-center gap-3 text-sm text-muted-foreground">
              <ArrowDown className="h-4 w-4" />
              A little more about me
            </div>
          </div>

          {/* PINTEREST-STYLE IMAGE COLLAGE */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="grid grid-cols-2 items-start gap-4">
              <div className="space-y-4 pt-12">
                <div className="overflow-hidden rounded-[2rem] bg-muted">
                  <Image
                    src={images.portrait}
                    alt="Azharul Islam"
                    width={600}
                    height={750}
                    unoptimized
                    priority
                    className="h-auto w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </div>

                <div className="rounded-3xl border bg-card p-5">
                  <Sparkles className="h-5 w-5 text-primary" />
                  <p className="mt-3 text-lg font-semibold">Always creating.</p>
                  <p className="mt-1 text-xs leading-6 text-muted-foreground">
                    Ideas, visuals and meaningful experiences.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-3xl bg-primary/10 p-6 sm:p-7">
                  <p className="font-serif text-5xl font-semibold tracking-tight">
                    05<span className="text-primary">+</span>
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Years of creative experience
                  </p>
                </div>

                <div className="overflow-hidden rounded-[2rem] bg-muted">
                  <Image
                    src={images.creative}
                    alt="Creative work and design"
                    width={600}
                    height={750}
                    unoptimized
                    className="h-auto w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </div>

                <div className="overflow-hidden rounded-3xl bg-muted">
                  <Image
                    src={images.extra}
                    alt="Creative portfolio visual"
                    width={600}
                    height={400}
                    unoptimized
                    className="h-auto w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </div>
              </div>
            </div>

            <div className="absolute -right-3 top-[38%] hidden rounded-full border bg-background px-5 py-3 text-xs font-medium shadow-lg sm:block">
              ✦ Creative mind, practical approach
            </div>
          </div>
        </div>
      </section>

      {/* EXPERIENCE STRIP */}
      <section className="mx-auto mt-28 max-w-7xl border-y px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {[
            { value: "05+", label: "Years of experience" },
            { value: "02", label: "Professional fields" },
            { value: "100%", label: "Commitment to quality" },
            { value: "∞", label: "Ideas to explore" },
          ].map((item) => (
            <div key={item.label}>
              <p className="text-3xl font-semibold tracking-tight sm:text-4xl">
                {item.value}
              </p>
              <p className="mt-2 text-xs text-muted-foreground sm:text-sm">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* MY STORY */}
      <section className="mx-auto mt-28 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              A little background
            </p>

            <h2 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">
              Not just about design. It&apos;s about making things happen.
            </h2>
          </div>

          <div className="space-y-6 text-base leading-8 text-muted-foreground">
            <p>
              My professional journey has allowed me to explore two different
              but connected worlds: creativity and business management.
              Through graphic design, branding and digital marketing, I have
              learned how visual communication can shape a brand&apos;s
              identity and connect with people.
            </p>

            <p>
              Working in an e-commerce organization as a manager has given me
              a different perspective. I have gained hands-on experience in
              product sourcing, stock and order management, customer support
              and team coordination.
            </p>

            <p>
              These experiences have helped me become adaptable, organized
              and solution-oriented. I believe the best results come from
              combining creative thinking with practical execution.
            </p>
          </div>
        </div>
      </section>

      {/* EXPERTISE */}
      <section className="mx-auto mt-28 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              What I bring
            </p>
            <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
              My areas of expertise.
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-7 text-muted-foreground">
            A combination of creative abilities and practical business
            experience.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {expertise.map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                key={item.number}
                className={`group rounded-[1.75rem] border p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-9 ${
                  index === 0
                    ? "bg-primary/5"
                    : index === 3
                      ? "bg-muted/60"
                      : "bg-card"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    {item.number} / 04
                  </span>

                  <div className="flex h-11 w-11 items-center justify-center rounded-full border bg-background transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>

                <h3 className="mt-12 text-2xl font-semibold tracking-tight">
                  {item.title}
                </h3>

                <p className="mt-3 max-w-sm text-sm leading-7 text-muted-foreground">
                  {item.description}
                </p>

                <div className="mt-7 flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">
                    EXPERTISE
                  </span>
                  <ArrowUpRight className="h-5 w-5 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* PERSONAL APPROACH */}
      <section className="mx-auto mt-28 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 rounded-[2rem] bg-muted/50 p-7 sm:p-12 lg:grid-cols-2 lg:p-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              My approach
            </p>

            <h2 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">
              Work with purpose. Create with passion.
            </h2>

            <p className="mt-5 leading-8 text-muted-foreground">
              I value responsibility, attention to detail and continuous
              improvement. Every project is an opportunity to learn something
              new and deliver something meaningful.
            </p>
          </div>

          <div className="space-y-5">
            {highlights.map((item, index) => (
              <div
                key={item}
                className="flex items-center gap-4 border-b pb-5 last:border-0 last:pb-0"
              >
                <span className="font-serif text-lg italic text-primary">
                  0{index + 1}
                </span>
                <p className="text-sm font-medium">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section className="mx-auto mt-28 max-w-7xl px-4 text-center sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Camera className="h-6 w-6" />
          </div>

          <p className="mt-7 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Have something in mind?
          </p>

          <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">
            Let&apos;s create something{" "}
            <span className="font-serif italic text-primary">meaningful.</span>
          </h2>

          <p className="mx-auto mt-6 max-w-xl leading-8 text-muted-foreground">
            Whether it&apos;s a creative project, a business opportunity or
            simply an interesting conversation, I&apos;d love to hear from
            you.
          </p>

          <div className="mt-9">
            <Button asChild size="lg" variant="brand">
              <a href={`mailto:${site.email}`}>
                <Mail className="mr-2 h-4 w-4" />
                Get in touch
                <ArrowUpRight className="ml-2 h-4 w-4" />
              </a>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
