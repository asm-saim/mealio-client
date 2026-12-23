import Link from "next/link";
import { cacheLife } from "next/cache";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/shared/Logo";
import {
  FacebookIcon,
  LinkedInIcon,
  XIcon,
  YouTubeIcon,
} from "@/components/shared/SocialIcons";
import { NewsletterForm } from "./NewsletterForm";

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "Catering Services", href: "/packages" },
  { label: "How Mealio Works", href: "/#how-it-works" },
  { label: "Become a Partner", href: "/contact?subject=partner" },
];

const IMPORTANT_PAGES = [
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "All Packages", href: "/packages" },
  { label: "Create an Account", href: "/register" },
];

// Replace the hrefs with Mealio's real profiles
const SOCIALS = [
  { label: "X", href: "https://x.com", Icon: XIcon },
  { label: "Facebook", href: "https://facebook.com", Icon: FacebookIcon },
  { label: "YouTube", href: "https://youtube.com", Icon: YouTubeIcon },
  { label: "LinkedIn", href: "https://linkedin.com", Icon: LinkedInIcon },
];

const linkClass = "text-white/75 transition-colors hover:text-coral";

async function getCurrentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}

export async function Footer() {
  return (
    <footer className="bg-navy-dark text-white/80">
      <div className="mx-auto max-w-7xl px-6 pt-16 pb-8">
        {/* Newsletter */}
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-white/10 bg-white/5 p-8 lg:flex-row lg:items-center">
          <div>
            <h3 className="text-2xl font-semibold text-white">
              Get catering ideas in your inbox
            </h3>
            <p className="mt-1 text-sm text-white/70">
              Menu inspiration, seasonal packages and event tips. No spam.
            </p>
          </div>
          <NewsletterForm />
        </div>

        {/* Columns */}
        <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo tone="light" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/70">
              Mealio connects you with verified catering partners for weddings, birthdays,
              corporate meetings and every gathering in between.
            </p>
            <div className="mt-6 flex gap-3">
              {SOCIALS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="hover:bg-coral hover:border-coral hover:text-foreground grid size-10 place-items-center rounded-full border border-white/25 text-white transition-colors"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-lg font-semibold text-white">Quick Links</h3>
            <ul className="space-y-3 text-sm">
              {QUICK_LINKS.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className={linkClass}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-lg font-semibold text-white">Important Pages</h3>
            <ul className="space-y-3 text-sm">
              {IMPORTANT_PAGES.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className={linkClass}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-lg font-semibold text-white">Contact</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex gap-3">
                <MapPin className="text-coral mt-0.5 size-4 shrink-0" />
                Dhaka, Bangladesh
              </li>
              <li className="flex gap-3">
                <Phone className="text-coral mt-0.5 size-4 shrink-0" />
                <a href="tel:+8801700000000" className={linkClass}>
                  +880 1700 000000
                </a>
              </li>
              <li className="flex gap-3">
                <Mail className="text-coral mt-0.5 size-4 shrink-0" />
                <a href="mailto:hello@mealio.com" className={linkClass}>
                  hello@mealio.com
                </a>
              </li>
              <li className="flex gap-3">
                <Clock className="text-coral mt-0.5 size-4 shrink-0" />
                Open daily, 8:00 am – 10:00 pm
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row">
          <p>© {await getCurrentYear()} Mealio. All rights reserved.</p>
          <p>Crafted for memorable occasions</p>
        </div>
      </div>
    </footer>
  );
}
