"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

const BOOT_LOGS = [
  "> INIT PROTOKOL KERNEL... OK",
  "> VERIFYING ROOT PRIVILEGES... OK",
  "> MOUNTING VAULT CRYPTOGRAPHY... OK",
  "> LOADING RBAC MATRICES... OK",
  "> SYNCING JUDICIAL SCOUT ALGORITHMS... OK",
  "> INITIALIZING FINANCIAL LEDGER... OK",
  "> ESTABLISHING SECURE PERIMETER... DONE"
];

interface BootLoaderProps {
  onComplete: () => void;
}

export default function BootLoader({ onComplete }: BootLoaderProps) {
  const [lines, setLines] = useState<string[]>([]);
  const [isFlashing, setIsFlashing] = useState(false);

  useEffect(() => {
    let currentLine = 0;
    const interval = setInterval(() => {
      if (currentLine < BOOT_LOGS.length) {
        setLines(prev => [...prev, BOOT_LOGS[currentLine]]);
        currentLine++;
      } else {
        clearInterval(interval);
      }
    }, 150); // Fast paced terminal

    const flashTimeout = setTimeout(() => {
      setIsFlashing(true);
    }, 2200);

    const completeTimeout = setTimeout(() => {
      onComplete();
    }, 2500);

    return () => {
      clearInterval(interval);
      clearTimeout(flashTimeout);
      clearTimeout(completeTimeout);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-white z-[100] flex flex-col p-8 lg:p-12 overflow-hidden pointer-events-none">
      <div className="flex flex-col gap-2 mt-auto mb-auto">
        {lines.map((line, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.1 }}
            className="text-xs md:text-sm font-mono text-zinc-900 tracking-widest uppercase"
          >
            {line}
          </motion.div>
        ))}
        {/* Blinking cursor */}
        {!isFlashing && lines.length === BOOT_LOGS.length && (
          <motion.div
            animate={{ opacity: [1, 0] }}
            transition={{ repeat: Infinity, duration: 0.8 }}
            className="w-3 h-4 bg-zinc-900 mt-2"
          />
        )}
      </div>

      <AnimatePresence>
        {isFlashing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute inset-0 bg-white z-10"
          />
        )}
      </AnimatePresence>
    </div>
  );
}
