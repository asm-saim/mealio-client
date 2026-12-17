"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

export function RotatingBadge({ href, text }: { href: string; text: string }) {
  return (
    <Link
      href={href}
      aria-label="Explore catering services"
      className="group bg-saffron text-foreground relative grid size-32 place-items-center rounded-full shadow-xl transition-transform hover:scale-105"
    >
      <motion.svg
        viewBox="0 0 100 100"
        className="absolute inset-0 size-full"
        animate={{ rotate: 360 }}
        transition={{ duration: 16, ease: "linear", repeat: Infinity }}
        aria-hidden
      >
        <defs>
          <path id="badge-circle" d="M 50,50 m -37,0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0" />
        </defs>
        <text fontSize="8.5" fontWeight="600" fill="currentColor">
          <textPath href="#badge-circle" textLength="228" lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </motion.svg>
      <ArrowUpRight className="size-8 transition-transform duration-300 group-hover:rotate-45" />
    </Link>
  );
}