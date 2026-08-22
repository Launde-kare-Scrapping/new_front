'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sparkles, Radio } from 'lucide-react';
import { motion } from 'framer-motion';

export function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { label: 'Platform', href: '/' },
    { label: 'Extractors', href: '/scrapers' },
    { label: 'Incidents', href: '/incidents' },
    { label: 'Healing Core', href: '/healing' },
    { label: 'Dead Letter', href: '/dead-letter' },
    { label: 'System HUD', href: '/system' },
    { label: 'AI Search', href: '/search' },
  ];

  return (
    <header className="fixed top-4 left-0 right-0 z-50 px-4 md:px-8 max-w-7xl mx-auto pointer-events-none">
      <motion.nav
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className={`pointer-events-auto flex items-center justify-between px-5 py-2.5 rounded-full transition-all duration-400 ${
          isScrolled
            ? 'bg-[#fcfaf8]/90 shadow-[0_10px_35px_rgba(180,150,160,0.12)] border border-[#ede4dc] backdrop-blur-xl'
            : 'bg-[#faf6f2]/80 border border-[#eee6df]/80 backdrop-blur-lg'
        }`}
      >
        {/* Brand Soft Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#ebd8ea] to-[#fce7ef] border border-[#e8d5e6] flex items-center justify-center shadow-xs">
            <Sparkles className="w-4 h-4 text-[#8b5e83]" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-black tracking-wider text-[#3d3142] uppercase font-mono">
              1910 // MESH
            </span>
          </div>
        </Link>

        {/* Navigation Links */}
        <div className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                  isActive
                    ? 'text-[#3d3142] font-bold'
                    : 'text-[#6e5d74] hover:text-[#3d3142] hover:bg-[#f3ece6]/60'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeNavTab"
                    className="absolute inset-0 rounded-full bg-[#eee3ed] border border-[#e2d0df]"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Right CTA Button (Soft Warm Peach / Blush Pink Status Pill) */}
        <div className="flex items-center gap-3">
          <Link
            href="/scrapers"
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#fde6ec] hover:bg-[#fcd9e3] text-[#863854] text-xs font-bold tracking-wide border border-[#fbcfe8] transition-all hover:scale-105 active:scale-95 shadow-xs cursor-pointer"
          >
            <span className="w-2 h-2 rounded-full bg-[#f43f5e] animate-pulse" />
            <span>Pipeline status</span>
          </Link>
        </div>
      </motion.nav>
    </header>
  );
}
