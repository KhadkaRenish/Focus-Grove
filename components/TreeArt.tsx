"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import { useReducedMotion } from "framer-motion";
import { TreeType } from "@/lib/types";

const palettes: Record<TreeType, { crown: string; accent: string; trunk: string }> = {
  Pine: { crown: "#2f6f48", accent: "#6aa36c", trunk: "#66452f" },
  Sakura: { crown: "#e8a0bc", accent: "#fff0f5", trunk: "#654232" },
  Oak: { crown: "#5f8d45", accent: "#b8d477", trunk: "#6c472d" },
  Bamboo: { crown: "#74a943", accent: "#d5e884", trunk: "#5f8b39" },
  Maple: { crown: "#c9613c", accent: "#f2b45b", trunk: "#69442c" },
  "Moon Tree": { crown: "#8fb7c8", accent: "#f8f4c8", trunk: "#4b4f5d" },
  "Crystal Tree": { crown: "#8bd6de", accent: "#e7fbff", trunk: "#55737a" },
  "Circuit Pine": { crown: "#276d5d", accent: "#9ee7cf", trunk: "#3f4f46" },
  "Roadmap Oak": { crown: "#567f55", accent: "#e0c36d", trunk: "#704c2c" },
  "Test Case Bamboo": { crown: "#5f9d65", accent: "#d9f2a1", trunk: "#577a3e" },
  "Automation Maple": { crown: "#b55747", accent: "#ffc46b", trunk: "#5f4639" },
  "People Blossom": { crown: "#d985a5", accent: "#ffe0ec", trunk: "#755340" },
  "Pixel Sakura": { crown: "#d994c7", accent: "#e9f2ff", trunk: "#5d4a58" },
  "Classic Grove Tree": { crown: "#6f9b54", accent: "#bcd987", trunk: "#63482f" }
};

function TreeArtComponent({ type, progress = 100, failed = false, size = "lg" }: { type: TreeType; progress?: number; failed?: boolean; size?: "sm" | "md" | "lg" }) {
  const prefersReducedMotion = useReducedMotion();
  const palette = failed ? { crown: "#8a8175", accent: "#c9b8a6", trunk: "#6d5846" } : palettes[type];
  const stage = progress < 20 ? "seed" : progress < 40 ? "sprout" : progress < 60 ? "plant" : progress < 80 ? "young" : "full";
  const dimensions = size === "sm" ? "h-28 w-28" : size === "md" ? "h-44 w-44" : "h-64 w-64";

  return (
    <div className={`${dimensions} relative mx-auto grid place-items-end`} aria-label={`${type} at ${Math.round(progress)} percent growth`}>
      <motion.div
        className="absolute bottom-2 h-4 rounded-full bg-black/10 blur-sm"
        animate={{ width: stage === "seed" ? 30 : stage === "sprout" ? 42 : 70 }}
      />
      {stage === "seed" && <motion.div initial={{ scale: 0.8 }} animate={prefersReducedMotion ? { scale: 1 } : { scale: [0.9, 1, 0.92] }} transition={{ repeat: Infinity, duration: 3 }} className="mb-5 h-8 w-12 rounded-full bg-soil" />}
      {stage !== "seed" && (
        <motion.div
          className="absolute bottom-5 rounded-full"
          style={{ background: palette.trunk, width: size === "sm" ? 8 : 13 }}
          initial={false}
          animate={{ height: stage === "sprout" ? 34 : stage === "plant" ? 62 : stage === "young" ? 90 : 118 }}
          transition={{ type: "spring", stiffness: 80, damping: 18 }}
        />
      )}
      {stage === "sprout" && (
        <motion.div animate={prefersReducedMotion ? { rotate: 0 } : { rotate: [-3, 3, -3] }} transition={{ repeat: Infinity, duration: 4 }} className="absolute bottom-14 h-10 w-14 rounded-full" style={{ background: palette.crown }} />
      )}
      {(stage === "plant" || stage === "young" || stage === "full") && (
        <motion.div animate={prefersReducedMotion ? { y: 0, rotate: 0 } : { y: [0, -3, 0], rotate: [-1.2, 1.2, -1.2] }} transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }} className="absolute bottom-20 grid place-items-center">
          <div className="relative h-28 w-32">
            <span className="absolute left-8 top-6 h-20 w-20 rounded-full" style={{ background: palette.crown }} />
            <span className="absolute left-0 top-12 h-16 w-20 rounded-full" style={{ background: palette.crown }} />
            <span className="absolute right-0 top-12 h-16 w-20 rounded-full" style={{ background: palette.crown }} />
            <span className="absolute left-12 top-0 h-16 w-16 rounded-full" style={{ background: palette.accent, opacity: 0.9 }} />
            {type === "Bamboo" && <span className="absolute left-16 top-7 h-24 w-4 rounded-full" style={{ background: palette.accent }} />}
            {type === "Crystal Tree" && <span className="absolute left-12 top-8 h-14 w-20 rotate-45 rounded-lg" style={{ background: palette.accent, opacity: 0.8 }} />}
            {type === "Moon Tree" && <span className="absolute right-5 top-1 h-9 w-9 rounded-full bg-[#fff9c9]" />}
          </div>
        </motion.div>
      )}
    </div>
  );
}

export const TreeArt = memo(TreeArtComponent);
