import { motion } from "framer-motion";
import { useMotionPrefs } from "./useMotionPrefs";

const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

export default function Reveal({
  text,
  as: Tag = "h2",
  className = "",
  stagger = 0.045,
}) {
  const { prefersReduced } = useMotionPrefs();
  const words = String(text).split(/\s+/).filter(Boolean);

  if (prefersReduced) {
    return (
      <motion.div
        data-reduced-motion="true"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.2 }}
      >
        <Tag className={className}>{text}</Tag>
      </motion.div>
    );
  }

  return (
    <Tag className={className} data-reduced-motion="false">
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom">
          <motion.span
            className="inline-block"
            initial={{ opacity: 0, y: "0.45em" }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.52,
              delay: idx * stagger,
              ease: EDITORIAL_EASE,
            }}
          >
            {word}
            {idx < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

