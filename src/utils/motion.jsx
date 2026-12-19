import { useEffect, useState } from 'react';
import { animate, motion, useReducedMotion } from 'framer-motion';

export const AGRI_EASE = [0.22, 1, 0.36, 1];

export const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: AGRI_EASE },
  },
};

export const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
};

export function AnimatedCounter({ value }) {
  const prefersReduced = useReducedMotion();
  const target = Number.isFinite(Number(value)) ? Number(value) : null;
  const [shown, setShown] = useState(target ?? 0);

  useEffect(() => {
    if (target === null) return undefined;
    if (prefersReduced) {
      setShown(target);
      return undefined;
    }
    const controls = animate(shown, target, {
      duration: 0.9,
      ease: AGRI_EASE,
      onUpdate: (latest) => setShown(Math.round(latest)),
    });
    return () => controls.stop();
  }, [target, prefersReduced]);

  if (target === null) return <span>...</span>;
  return <span>{shown.toLocaleString('en-IN')}</span>;
}

export function MotionSection({ children, className = '', id, ...props }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <section id={id} className={className} {...props}>
        {children}
      </section>
    );
  }

  return (
    <motion.section
      id={id}
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={fadeInUp}
      {...props}
    >
      {children}
    </motion.section>
  );
}

export function MotionCard({ children, className = '', hover = true, ...props }) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <div className={className} {...props}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      className={className}
      variants={fadeInUp}
      whileHover={hover ? { y: -4, transition: { duration: 0.22, ease: AGRI_EASE } } : undefined}
      {...props}
    >
      {children}
    </motion.div>
  );
}
