import React from 'react';
import { motion } from 'framer-motion';

/**
 * Wraps page content with a subtle fade + slide-up transition.
 * Duration: 0.25s | ease-out | translateY: 10px → 0
 */
const PageTransition = ({ children, className = '' }) => (
    <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className={className}
    >
        {children}
    </motion.div>
);

export default PageTransition;
