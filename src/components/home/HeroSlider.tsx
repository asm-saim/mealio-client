"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { HERO_SLIDES } from "@/constants/hero";
import { RotatingBadge } from "./RotatingBadge";

const INTERVAL = 6000;

const container: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.15, delayChildren: 0.35 },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.3 },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 36 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const reduceMotion = useReducedMotion();

  const total = HERO_SLIDES.length;
  const slide = HERO_SLIDES[index];

  const next = useCallback(() => setIndex((i) => (i + 1) % total), [total]);

  const prev = useCallback(() => setIndex((i) => (i - 1 + total) % total), [total]);

  // Re-arms every time the slide changes,
  // so manual clicks reset the timer.
  useEffect(() => {
    if (paused) return;

    const t = setTimeout(next, INTERVAL);

    return () => clearTimeout(t);
  }, [index, paused, next]);

  return (
    <section
      className="relative h-svh min-h-[640px] w-full overflow-hidden bg-black"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured catering services"
    >
      {/* Background images: crossfade + slow zoom */}
      <AnimatePresence initial={false}>
        <motion.div
          key={slide.id}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
        >
          <motion.div
            className="absolute inset-0"
            initial={{ scale: reduceMotion ? 1 : 1.12 }}
            animate={{ scale: 1 }}
            transition={{
              duration: INTERVAL / 1000 + 1.5,
              ease: "linear",
            }}
          >
            <Image
              src={slide.image}
              alt={slide.title}
              fill
              sizes="100vw"
              priority={index === 0}
              className="object-cover"
            />
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* Scrim keeps the navbar and text readable */}
      <div className="from-navy-dark/80 via-navy-dark/40 to-navy-dark/80 absolute inset-0 bg-gradient-to-b" />

      {/* Slide text */}
      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-center px-6 pt-28 pb-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            variants={container}
            initial="hidden"
            animate="show"
            exit="exit"
            className="max-w-2xl text-white"
          >
            <motion.span
              variants={item}
              className="text-coral inline-flex items-center gap-3 text-sm font-medium tracking-[0.25em] uppercase"
            >
              <span className="bg-coral h-px w-10" />
              {slide.eyebrow}
            </motion.span>

            <motion.h1
              variants={item}
              className="mt-5 text-5xl leading-[1.05] font-semibold sm:text-6xl lg:text-7xl"
            >
              {slide.title}
            </motion.h1>

            <motion.p variants={item} className="mt-6 max-w-xl text-lg text-white/85">
              {slide.text}
            </motion.p>

            {/* Hero actions */}
            <motion.div variants={item} className="mt-8 flex flex-wrap gap-3">
              {/* <Button render={<Link href="/packages" />} size="lg" variant="accent">
                Explore Catering Services
              </Button>

              <Button render={<Link href="/contact" />} size="lg" variant="outline-light">
                Become a Catering Partner
              </Button> */}

              <Button
                nativeButton={false}
                render={<Link href="/packages" />}
                size="lg"
                variant="accent"
              >
                Explore Catering Services
              </Button>

              <Button
                render={<Link href="/contact?subject=partner" />}
                nativeButton={false}
                size="lg"
                variant="outline-light"
              >
                Become a Catering Partner
              </Button>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Rotating badge */}
      <div className="absolute right-10 bottom-28 z-10 hidden md:block">
        <RotatingBadge href="/packages" text="EXPLORE CATERING • BOOK EVENTS • " />
      </div>

      {/* Controls */}
      <div className="absolute inset-x-0 bottom-8 z-10">
        <div className="mx-auto flex max-w-7xl items-center px-6 text-white">
          <div className="flex items-center gap-3">
            <span className="font-heading text-lg tabular-nums">
              {String(index + 1).padStart(2, "0")}
              <span className="text-white/50"> / {String(total).padStart(2, "0")}</span>
            </span>

            <div className="flex gap-2">
              {HERO_SLIDES.map((s, i) => (
                <button
                  key={s.id}
                  onClick={() => setIndex(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={i === index ? "true" : undefined}
                  className="relative h-[3px] w-10 overflow-hidden rounded-full bg-white/30 sm:w-14"
                >
                  {i === index && (
                    <motion.span
                      key={`${index}-${paused}`}
                      className="bg-coral absolute inset-0 origin-left"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: paused ? 0 : 1 }}
                      transition={{
                        duration: paused ? 0.2 : INTERVAL / 1000,
                        ease: "linear",
                      }}
                    />
                  )}
                </button>
              ))}
            </div>

            <div className="hidden gap-2 sm:flex">
              <button
                onClick={prev}
                aria-label="Previous slide"
                className="hover:text-foreground grid size-11 place-items-center rounded-full border border-white/40 transition-colors hover:bg-white"
              >
                <ChevronLeft className="size-5" />
              </button>

              <button
                onClick={next}
                aria-label="Next slide"
                className="hover:text-foreground grid size-11 place-items-center rounded-full border border-white/40 transition-colors hover:bg-white"
              >
                <ChevronRight className="size-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
