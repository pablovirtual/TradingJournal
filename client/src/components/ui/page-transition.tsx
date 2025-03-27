import { ReactNode } from "react";
import { motion } from "framer-motion";

export interface PageTransitionProps {
  children: ReactNode;
  className?: string;
}

/**
 * Componente que proporciona animaciones de transición a las páginas
 */
export function PageTransition({ children, className = "" }: PageTransitionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{
        duration: 0.3,
        ease: "easeInOut"
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}