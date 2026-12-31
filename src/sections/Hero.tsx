import { TextRotate } from "../components/text-rotate";
import ProjectDeck from "../components/mockups/ProjectDeck";
import { MagneticButton } from "../components/MagneticButton";
import { motion } from "motion/react";

export function Hero() {
  const roles = [
    "Web Designer",
    "Video Editor",
    "Media Handler",
    "SEO Specialist",
    "Website Tester",
  ];

  return (
    <section className="relative isolate overflow-hidden bg-transparent">
      <div className="relative mx-auto grid max-w-[1280px] items-center gap-12 px-6 pb-16 pt-32 md:px-10 md:pb-20 md:pt-36 lg:grid-cols-12 lg:px-16 lg:pb-24 lg:pt-40">
        {/* LEFT CONTENT */}
        <div className="lg:col-span-7">
          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="font-display text-[11vw] font-semibold leading-[0.98] tracking-[-0.055em] text-foam sm:text-6xl lg:text-[78px] xl:text-[84px]"
          >
            <span className="block">Your business</span>
            <span className="block">deserves a better</span>

            <TextRotate
              texts={roles}
              mainClassName="mt-2 min-h-[1.2em] overflow-hidden bg-gradient-to-r from-sky-300 via-indigo-300 to-violet-400 bg-clip-text text-transparent"
              splitLevelClassName="overflow-hidden pb-[0.08em]"
              elementLevelClassName="inline-block"
              splitBy="words"
              staggerFrom="first"
              staggerDuration={0.025}
              initial={{ y: "110%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "-120%", opacity: 0 }}
              animatePresenceMode="wait"
              rotationInterval={1800}
              transition={{
                type: "tween",
                duration: 0.35,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
          </motion.h1>

          {/* DESCRIPTION */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-8 max-w-xl text-base leading-8 text-foam/75 md:text-lg"
          >
            We design, create and manage digital experiences that help
            businesses build credibility, connect with customers and create
            better opportunities online.
          </motion.p>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <MagneticButton to="/contact" variant="primary">
              Let's discuss your project
            </MagneticButton>

            <MagneticButton to="/work" variant="ghost">
              Explore our work
            </MagneticButton>
          </motion.div>
        </div>

        {/* RIGHT: PROJECT DECK */}
        <motion.div
          initial={{ opacity: 0, x: 35 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9, delay: 0.2 }}
          className="relative lg:col-span-5 lg:left-6 xl:left-12"
        >
          <ProjectDeck />
        </motion.div>
      </div>
    </section>
  );
}