'use client';

import React from 'react';

// Heart Icon - Pulses (compassionate)
export const HeartIcon = () => (
  <svg
    width="48"
    height="48"
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{
      animation: 'pulse 1.5s infinite',
    }}
  >
    <path
      d="M24 42C24 42 6 30 6 20C6 14.48 10.48 10 16 10C19.6 10 22.8 12 24 15C25.2 12 28.4 10 32 10C37.52 10 42 14.48 42 20C42 30 24 42 24 42Z"
      fill="#6B73FF"
    />
  </svg>
);

// Waveform Icon - Animated bars (listening/voice)
export const WaveformIcon = () => (
  <svg
    width="48"
    height="48"
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Left bar */}
    <rect
      x="8"
      y="14"
      width="8"
      height="20"
      fill="#6B73FF"
      className="wave-bar-1"
      style={{
        transformOrigin: 'center',
        transition: 'height 0.3s ease-in-out',
      }}
    />
    {/* Middle bar */}
    <rect
      x="20"
      y="14"
      width="8"
      height="20"
      fill="#6B73FF"
      className="wave-bar-2"
      style={{
        transformOrigin: 'center',
        transition: 'height 0.3s ease-in-out',
      }}
    />
    {/* Right bar */}
    <rect
      x="32"
      y="14"
      width="8"
      height="20"
      fill="#6B73FF"
      className="wave-bar-3"
      style={{
        transformOrigin: 'center',
        transition: 'height 0.3s ease-in-out',
      }}
    />
  </svg>
);

// Ear Icon - Listening motion (side-to-side rotate)
export const EarIcon = () => (
  <svg
    width="48"
    height="48"
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{
      animation: 'listen 2s infinite',
      transformOrigin: 'center',
    }}
  >
    <path
      d="M16 10C13.24 10 11 12.24 11 15V30C11 35.52 15.48 40 21 40H27C27 36.68 25.08 33.84 22.28 32.4C20.88 34.6 18.68 36 16 36C12.68 36 10 33.32 10 30V15C10 11.68 12.68 9 16 9C19.32 9 22 11.68 22 15V27M37 15C37 12.24 34.76 10 32 10C29.24 10 27 12.24 27 15V30C27 33.32 29.68 36 33 36C36.32 36 39 33.32 39 30V15C39 11.68 36.32 9 33 9C29.68 9 27 11.68 27 15V27"
      fill="#6B73FF"
    />
  </svg>
);
