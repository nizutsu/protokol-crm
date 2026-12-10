"use client";

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield } from 'lucide-react';

interface AuthScreenProps {
  onLogin: () => void;
}

export default function AuthScreen({ onLogin }: AuthScreenProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [identifier, setIdentifier] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleIdentifierSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (identifier.trim().length > 3) {
      setStep(2);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    
    const newOtp = [...otp];
    // Handle pasting multiple digits
    if (value.length > 1) {
      const digits = value.slice(0, 6).split('');
      digits.forEach((digit, i) => {
        if (index + i < 6) newOtp[index + i] = digit;
      });
      setOtp(newOtp);
      const nextEmptyIndex = newOtp.findIndex(v => v === '');
      if (nextEmptyIndex !== -1) {
        inputRefs.current[nextEmptyIndex]?.focus();
      } else {
        inputRefs.current[5]?.focus();
        setTimeout(onLogin, 500);
      }
      return;
    }

    newOtp[index] = value;
    setOtp(newOtp);

    if (value !== '' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    if (newOtp.every(v => v !== '')) {
      setTimeout(onLogin, 500);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && otp[index] === '' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // Focus first input on step 2
  useEffect(() => {
    if (step === 2) {
      inputRefs.current[0]?.focus();
    }
  }, [step]);

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center font-sans text-zinc-900 selection:bg-zinc-200">
      <div className="w-full max-w-sm flex flex-col items-center">
        
        {/* Logo */}
        <div className="flex flex-col items-center gap-4 mb-16">
          <Shield className="w-8 h-8 text-zinc-900" strokeWidth={1.5} />
          <h1 className="text-3xl font-mono font-bold tracking-widest text-zinc-900">PROTOKOL</h1>
        </div>

        {/* Auth Flow */}
        <div className="w-full h-[120px] relative">
          <AnimatePresence mode="wait">
            
            {/* Step 1: Identifier */}
            {step === 1 && (
              <motion.form
                key="step1"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                onSubmit={handleIdentifierSubmit}
                className="absolute inset-0 flex flex-col gap-8"
              >
                <div className="flex flex-col gap-2">
                  <input
                    type="text"
                    autoFocus
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Рабочий Email или Телефон"
                    className="w-full bg-transparent border-b border-zinc-300 py-3 text-sm font-mono text-center focus:outline-none focus:border-zinc-900 transition-colors placeholder:text-zinc-400"
                  />
                </div>
                <button
                  type="submit"
                  disabled={identifier.trim().length < 4}
                  className="w-full py-3 bg-zinc-900 text-white text-[10px] font-mono uppercase tracking-widest hover:bg-zinc-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Войти
                </button>
              </motion.form>
            )}

            {/* Step 2: OTP */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 flex flex-col items-center gap-8"
              >
                <div className="flex gap-3">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => { inputRefs.current[index] = el; }}
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      className="w-12 h-12 border border-zinc-300 text-center text-lg font-mono focus:outline-none focus:border-zinc-900 transition-colors bg-transparent"
                    />
                  ))}
                </div>
                <div className="flex flex-col items-center gap-1 text-center">
                  <span className="text-xs text-zinc-900 font-medium">Защищенный шлюз.</span>
                  <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                    Введите код подтверждения
                  </span>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>
      
      {/* Footer */}
      <div className="fixed bottom-8 text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
        СИСТЕМА УПРАВЛЕНИЯ ПРАВОВОЙ ПРАКТИКОЙ
      </div>
    </div>
  );
}
