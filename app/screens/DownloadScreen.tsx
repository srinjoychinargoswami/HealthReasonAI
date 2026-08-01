'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MdOutlineRefresh } from 'react-icons/md';
import { HeartIcon, WaveformIcon, EarIcon } from './AnimatedIcons';

const GemmaIcon = ({ size = 24, className = "" }: { size?: number, className?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <title>Gemma</title>
    <defs>
      <linearGradient id="lobe-icons-gemma-fill" x1="24.419%" x2="75.194%" y1="75.581%" y2="25.194%">
        <stop offset="0%" stopColor="#446EFF"></stop>
        <stop offset="36.661%" stopColor="#2E96FF"></stop>
        <stop offset="83.221%" stopColor="#B1C5FF"></stop>
      </linearGradient>
    </defs>
    <path
      d="M12.34 5.953a8.233 8.233 0 01-.247-1.125V3.72a8.25 8.25 0 015.562 2.232H12.34zm-.69 0c.113-.373.199-.755.257-1.145V3.72a8.25 8.25 0 00-5.562 2.232h5.304zm-5.433.187h5.373a7.98 7.98 0 01-.267.696 8.41 8.41 0 01-1.76 2.65L6.216 6.14zm-.264-.187H2.977v.187h2.915a8.436 8.436 0 00-2.357 5.767H0v.186h3.535a8.436 8.436 0 002.357 5.767H2.977v.186h2.976v2.977h.187v-2.915a8.436 8.436 0 005.767 2.357V24h.186v-3.535a8.436 8.436 0 005.767-2.357v2.915h.186v-2.977h2.977v-.186h-2.915a8.436 8.436 0 002.357-5.767H24v-.186h-3.535a8.436 8.436 0 00-2.357-5.767h2.915v-.187h-2.977V2.977h-.186v2.915a8.436 8.436 0 00-5.767-2.357V0h-.186v3.535A8.436 8.436 0 006.14 5.892V2.977h-.187v2.976zm6.14 14.326a8.25 8.25 0 005.562-2.233H12.34c-.108.367-.19.743-.247 1.126v1.107zm-.186-1.087a8.015 8.015 0 00-.258-1.146H6.345a8.25 8.25 0 005.562 2.233v-1.087zm-8.186-7.285h1.107a8.23 8.23 0 001.125-.247V6.345a8.25 8.25 0 00-2.232 5.562zm1.087.186H3.72a8.25 8.25 0 002.232 5.562v-5.304a8.012 8.012 0 00-1.145-.258zm15.47-.186a8.25 8.25 0 00-2.232-5.562v5.315c.367.108.743.19 1.126.247h1.107zm-1.086.186c-.39.058-.772.144-1.146.258v5.304a8.25 8.25 0 002.233-5.562h-1.087zm-1.332 5.69V12.41a7.97 7.97 0 00-.696.267 8.409 8.409 0 00-2.65 1.76l3.346 3.346zm0-6.18v-5.45l-.012-.013h-5.451c.076.235.162.468.26.696a8.698 8.698 0 001.819 2.688 8.698 8.698 0 002.688 1.82c.228.097.46.183.696.259zM6.14 17.848V12.41c.235.078.468.167.696.267a8.403 8.403 0 012.688 1.799 8.404 8.404 0 011.799 2.688c.1.228.19.46.267.696H6.152l-.012-.012zm0-6.245V6.326l3.29 3.29a8.716 8.716 0 01-2.594 1.728 8.14 8.14 0 01-.696.259zm6.257 6.257h5.277l-3.29-3.29a8.716 8.716 0 00-1.728 2.594 8.135 8.135 0 00-.259.696zm-2.347-7.81a9.435 9.435 0 01-2.88 1.96 9.14 9.14 0 012.88 1.94 9.14 9.14 0 011.94 2.88 9.435 9.435 0 011.96-2.88 9.14 9.14 0 012.88-1.94 9.435 9.435 0 01-2.88-1.96 9.434 9.434 0 01-1.96-2.88 9.14 9.14 0 01-1.94 2.88z"
      fill="url(#lobe-icons-gemma-fill)"
      fillRule="evenodd"
    />
  </svg>
);

interface DownloadScreenProps {
  progress: number;
  initStatus: string;
  error: string | null;
  isMobile: boolean;
}

export const DownloadScreen = ({ progress, initStatus, error, isMobile }: DownloadScreenProps) => {
  const [loadingInfoIndex, setLoadingInfoIndex] = useState(0);
  const [currentIconIndex, setCurrentIconIndex] = useState(0);

  const loadingInfos = useMemo(() => [
    { title: "On-Device Processing", desc: "All reasoning happens on your device. No data ever leaves your computer." },
    { title: "Healthcare Reasoning", desc: "Reason through health decisions, understand medical information, and organize your health data." },
    { title: "Completely Private", desc: "Your privacy is protected. Zero internet required, 100% on-device processing." },
    { title: "AI-Powered Guidance", desc: "Get thoughtful assistance understanding healthcare processes and making informed decisions." },
    { title: "Always Available", desc: "Access healthcare reasoning support whenever you need it, completely offline." }
  ], []);

  const icons = useMemo(() => [<HeartIcon key="heart" />, <WaveformIcon key="waveform" />, <EarIcon key="ear" />], []);

  useEffect(() => {
    const interval = setInterval(() => {
      setLoadingInfoIndex(prev => (prev + 1) % loadingInfos.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [loadingInfos.length]);

  useEffect(() => {
    const iconInterval = setInterval(() => {
      setCurrentIconIndex(prev => (prev + 1) % icons.length);
    }, 3000);
    return () => clearInterval(iconInterval);
  }, [icons.length]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={isMobile ? undefined : { opacity: 0 }}
      style={{ position: 'fixed', inset: 0, zIndex: 200, backgroundColor: '#0F172A', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '24px', overflow: 'hidden', overscrollBehavior: 'none' }}
    >
      <div style={{ position: 'relative', marginBottom: '48px' }}>
        <motion.div
          animate={{
            scale: [1, 1.25, 1],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          style={{ position: 'absolute', inset: '-64px', backgroundColor: 'rgba(107, 115, 255, 0.2)', filter: 'blur(48px)', borderRadius: '9999px' }}
        />
        <div style={{ position: 'relative' }}>
          <div style={{ width: '128px', height: '128px', borderBottom: '2px solid rgba(107, 115, 255, 0.2)', borderTop: '2px solid #6B73FF', borderRadius: '9999px', animation: 'spin 2s linear infinite' }} />
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '16px' }}>
            <motion.div
              animate={{ scale: [0.95, 1.05, 0.95], opacity: [1, 0.8, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              <div style={{ color: '#6B73FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentIconIndex}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.5 }}
                    transition={{ duration: 0.3 }}
                  >
                    {icons[currentIconIndex]}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
            <div style={{ fontSize: '10px', color: '#6B73FF', fontWeight: 600, letterSpacing: '0.05em', opacity: 0.7 }}>
              {['Compassion', 'Listening', 'Understanding'][currentIconIndex]}
            </div>
          </div>
        </div>
      </div>

      <div style={{ width: '100%', maxWidth: '32rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '64px', zIndex: 10 }}>
        <div style={{ textAlign: 'center', gap: '16px', display: 'flex', flexDirection: 'column', paddingLeft: '24px', paddingRight: '24px' }}>
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ fontSize: '36px', lineHeight: '1.2', fontWeight: 500, letterSpacing: '-0.02em', color: '#FFFFFF' }}
          >
            HealthReason
          </motion.h2>
          {!isMobile && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              style={{ color: '#94A3B8', fontSize: '14px', fontWeight: 500, letterSpacing: '0.05em' }}
            >
              Setting up your companion...
            </motion.p>
          )}
        </div>

        <div style={{ height: '96px', display: 'flex', alignItems: 'center', justifyContent: 'center', maxWidth: '32rem', marginLeft: 'auto', marginRight: 'auto', textAlign: 'center' }}>
          {isMobile ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: 5 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.4, ease: "easeOut" }}
              style={{ backgroundColor: 'rgba(239, 68, 68, 0.05)', borderRadius: '16px', padding: '24px', backdropFilter: 'blur(8px)', marginLeft: '24px', marginRight: '24px' }}
            >
              <p style={{ color: 'rgba(248, 113, 113, 0.8)', fontSize: '14px', lineHeight: 1.5, fontWeight: 500 }}>
                {error}
              </p>
            </motion.div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={loadingInfoIndex}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                style={{ gap: '8px', display: 'flex', flexDirection: 'column', paddingLeft: '24px', paddingRight: '24px' }}
              >
                <p style={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.3em', opacity: 0.4, color: '#FFFFFF' }}>{loadingInfos[loadingInfoIndex].title}</p>
                <p style={{ color: '#94A3B8', fontSize: '13px', lineHeight: 1.5, fontWeight: 500 }}>{loadingInfos[loadingInfoIndex].desc}</p>
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {!isMobile && (
          <div style={{ width: '100%', maxWidth: '280px', gap: '16px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ height: '2px', width: '100%', backgroundColor: '#1e1f20', borderRadius: '9999px', overflow: 'hidden' }}>
              <motion.div
                style={{ height: '100%', background: 'linear-gradient(to right, #446EFF, #2E96FF, #B1C5FF)' }}
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(2, progress)}%` }}
                transition={{ type: 'spring', damping: 25, stiffness: 80 }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.2em', fontWeight: 'bold' }}>
              <span style={{ animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite', color: '#94A3B8' }}>
                {initStatus}
              </span>
              <span style={{ color: '#6B73FF' }}>{progress}%</span>
            </div>
          </div>
        )}
      </div>

      <div style={{ position: 'absolute', bottom: '32px', left: 0, right: 0, textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <div style={{ fontSize: '10px', color: '#94A3B8', fontWeight: 500 }}>
          HealthReason • Global Healthcare Reasoning Engine
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: .5; }
        }
      `}</style>
    </motion.div>
  );
};
