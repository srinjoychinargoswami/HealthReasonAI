'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MdOutlineClose } from 'react-icons/md';

interface ResourcesScreenProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ResourcesScreen = ({ isOpen, onClose }: ResourcesScreenProps) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)' }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            style={{ position: 'relative', width: '100%', maxWidth: '32rem', backgroundColor: '#1E293B', border: '1px solid rgba(148, 163, 184, 0.3)', borderRadius: '16px', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', maxHeight: '80vh', overflowY: 'auto' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#FFFFFF', margin: 0 }}>Healthcare Resources</h2>
              <button
                onClick={onClose}
                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: '#94A3B8', padding: 0, width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <MdOutlineClose />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div>
                <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#FFFFFF', marginBottom: '12px' }}>Emergency Help</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px', color: '#e2e8f0' }}>
                  <p style={{ margin: 0 }}>• <strong>911 - Emergency Medical Services</strong><br/>For any medical emergency</p>
                </div>
              </div>

              <div>
                <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#FFFFFF', marginBottom: '12px' }}>Find Care</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px', color: '#e2e8f0' }}>
                  <p style={{ margin: 0 }}>• <strong>Insurance Provider</strong><br/>Check your insurance card for care locator</p>
                  <p style={{ margin: 0 }}>• <strong>Urgent Care</strong><br/>For non-emergency medical needs</p>
                  <p style={{ margin: 0 }}>• <strong>Telemedicine</strong><br/>Remote doctor visits (often covered by insurance)</p>
                </div>
              </div>

              <div>
                <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#FFFFFF', marginBottom: '12px' }}>Support & Guidance</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px', color: '#e2e8f0' }}>
                  <p style={{ margin: 0 }}>• <strong>Insurance Nurse Hotline</strong><br/>Usually listed on the back of your insurance card</p>
                  <p style={{ margin: 0 }}>• <strong>Your Doctor</strong><br/>First contact for any health concerns</p>
                </div>
              </div>

              <div style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.3)', borderRadius: '8px', padding: '16px' }}>
                <p style={{ fontSize: '14px', color: '#3B82F6', fontWeight: '600', margin: 0 }}>
                  ✓ I'm here to help you navigate healthcare. Ask me about medical terms, organizing your health info, or preparing for appointments.
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              style={{ width: '100%', padding: '12px 16px', marginTop: '24px', borderRadius: '12px', backgroundColor: '#0F172A', border: 'none', color: '#FFFFFF', fontSize: '14px', fontWeight: '500', cursor: 'pointer' }}
            >
              Close
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
