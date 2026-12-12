import React from "react";
import { motion } from "framer-motion";
import {
  Mail,
  FileText,
  Twitter,
  Github,
  GraduationCap,
  Sun,
  Moon,
} from "lucide-react";
import avatar from "../assets/images/profile/avatar.jpeg";
import cv from "../assets/cv/XiangLiu_resume_2026_1031.pdf";
import { useTheme } from "../contexts/ThemeContext";
import { ScholarMetrics } from "./ScholarMetrics";

const HIGHLIGHTS = [
  {
    title: "UniPat AI · SPU",
    href: "https://spu.unipat.ai",
    description: "Co-first author of Science Prediction Universe, a benchmark for predicting experimental outcomes.",
  },
  {
    title: "NeurIPS 2026",
    description: "δ-mem accepted to NeurIPS 2026.",
  },
  {
    title: "EMNLP 2026",
    description:
      "NestedKV and CondenseVLM accepted (main conference, poster).",
  },
  {
    title: "NAACL 2027",
    description: "Area Chair for the ARR October cycle.",
  },
];

export const Header: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="relative bg-paper dark:bg-[#1C1915] border-b border-rule dark:border-[#4A443C] overflow-hidden">
      <div className="relative max-w-4xl mx-auto py-16 px-4 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="flex flex-col md:flex-row items-center md:items-start gap-10"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            <div className="w-44 h-44 overflow-hidden border border-rule dark:border-[#4A443C]">
              <img
                src={avatar}
                alt="Profile"
                className="w-full h-full object-cover"
                style={{ filter: "sepia(0.18) saturate(0.85) contrast(1.02)" }}
              />
            </div>
          </motion.div>

          <div className="text-center md:text-left flex-1">
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="font-serif text-4xl md:text-5xl font-normal text-ink dark:text-[#E8E4DC] tracking-tight"
            >
              Xiang Liu (刘翔)
            </motion.h1>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="mt-3 flex flex-col items-center md:items-start gap-2"
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:gap-x-5 font-serif text-lg text-ink-2 dark:text-[#D5D0C6]">
                <p><a href="https://www.unipat.ai/" className="text-[#974629] font-semibold">UniPat AI</a> · Algorithm Research Intern</p>
                <p>HKUST(GZ) · PhD Student</p>
              </div>
              <ScholarMetrics />
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="mt-2 font-mono text-xs text-ink-4 dark:text-[#9A958B] italic"
            >
              Pronouns: he/him
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
              className="mt-5 max-w-2xl font-serif text-sm md:text-base leading-7 text-ink-2 dark:text-[#D5D0C6]"
            >
              My research focuses on accelerating the arrival of AGI.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.85 }}
              className="mt-6 flex flex-wrap justify-center md:justify-start gap-3"
            >
              {[
                {
                  icon: Mail,
                  href: "mailto:xliu886@connect.hkust-gz.edu.cn",
                  title: "Email",
                },
                {
                  icon: GraduationCap,
                  href: "https://scholar.google.com/citations?user=VtK5lwUAAAAJ",
                  title: "Google Scholar",
                },
                {
                  icon: Twitter,
                  href: "https://twitter.com/Dominicliu12",
                  title: "Twitter",
                },
                {
                  icon: Github,
                  href: "https://github.com/Dominic789654",
                  title: "GitHub",
                },
                { icon: FileText, href: cv, title: "CV" },
              ].map((social, index) => (
                <motion.a
                  key={social.title}
                  href={social.href}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.95 + index * 0.1 }}
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="no-underline bg-paper-2 dark:bg-[#262220] border border-rule dark:border-[#4A443C] p-2.5 text-ink-3 dark:text-[#B8B2A6] hover:text-accent dark:hover:text-[#E89B7A] hover:border-accent/30 dark:hover:border-[#E89B7A]/30 transition-all duration-300"
                  title={social.title}
                >
                  <social.icon size={22} />
                </motion.a>
              ))}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 1.2 }}
              className="mt-8 grid gap-3 sm:grid-cols-2"
            >
              {HIGHLIGHTS.map((highlight) => (
                <div
                  key={highlight.title}
                  className="border border-rule dark:border-[#4A443C] bg-paper dark:bg-[#2A2520] p-4 text-left"
                >
                  <p className="font-mono text-xs font-medium tracking-wide text-accent dark:text-[#E89B7A]">
                    {highlight.href ? (
                      <a className="text-[#974629]" href={highlight.href}>{highlight.title} ↗</a>
                    ) : highlight.title}
                  </p>
                  <p className="mt-2 font-serif text-sm leading-6 text-ink-2 dark:text-[#D5D0C6]">
                    {highlight.description}
                  </p>
                </div>
              ))}
            </motion.div>
          </div>
        </motion.div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-paper dark:from-[#1C1915] to-transparent pointer-events-none" />

      {/* Theme toggle button */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        onClick={toggleTheme}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        className="absolute top-4 right-4 md:top-6 md:right-6 bg-paper-2 dark:bg-[#262220] border border-rule dark:border-[#4A443C] p-3 text-ink-3 dark:text-[#B8B2A6] hover:text-accent dark:hover:text-[#E89B7A] transition-all duration-300"
        title={
          theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
        }
      >
        {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
      </motion.button>
    </header>
  );
};
