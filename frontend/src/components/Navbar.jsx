import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Menu, X, ChevronRight } from 'lucide-react';

const tabs = [
  { id: 'details',   label: 'Project Details',    icon: '📋' },
  { id: 'diagram',   label: 'Protocol Diagram',   icon: '🔗' },
  { id: 'structure', label: 'Folder Structure',   icon: '📁' },
  { id: 'testing',   label: 'Testing & Logs',     icon: '🧪' },
];

const Navbar = ({ activeTab, setActiveTab }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const currentTab = tabs.find(t => t.id === activeTab);

  return (
    <>
      {/* Top Banner */}
      <div style={{
        background: 'var(--primary-dark)',
        padding: '0.4rem 2rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
      }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: 0 }}>
          <div style={{
            width: 6, height: 6, borderRadius: '50%',
            background: 'var(--accent)', animation: 'pulse-dot 1.5s infinite'
          }} />
          <span style={{ fontSize: '0.75rem', color: '#93c5fd', fontWeight: 500 }}>
            Secure V2I Communication Protocol — Information Security Project
          </span>
        </div>
      </div>

      {/* Main Navbar */}
      <header style={{
        background: 'white',
        borderBottom: '1px solid var(--border)',
        boxShadow: 'var(--shadow-sm)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', height: '64px', gap: '1.5rem' }}>
          {/* Brand — left side */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
            <div style={{
              background: 'var(--primary)',
              borderRadius: '10px',
              width: '40px', height: '40px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Shield size={22} color="white" strokeWidth={2.5} />
            </div>
            <div>
              <div style={{ fontSize: '1rem', fontWeight: '800', color: 'var(--text-primary)', lineHeight: 1.2 }}>
                SecureV2I
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                Communication Dashboard
              </div>
            </div>
          </div>

          {/* Spacer — pushes everything else to the right */}
          <div style={{ flex: 1 }} />

          {/* Nav Tabs — right side */}
          <nav style={{ display: 'flex', gap: '0.25rem', overflowX: 'auto', overflowY: 'hidden', flexShrink: 0 }}>
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  background: activeTab === tab.id ? 'var(--primary-50)' : 'transparent',
                  border: 'none',
                  borderRadius: 'var(--radius)',
                  padding: '0.5rem 1rem',
                  fontSize: '0.875rem',
                  fontWeight: activeTab === tab.id ? 700 : 500,
                  color: activeTab === tab.id ? 'var(--primary)' : 'var(--text-muted)',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  position: 'relative',
                  transition: 'all 0.18s ease',
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="nav-active"
                    style={{
                      position: 'absolute', bottom: -17, left: '50%', transform: 'translateX(-50%)',
                      width: '80%', height: 2.5, background: 'var(--primary)', borderRadius: '2px 2px 0 0'
                    }}
                  />
                )}
              </button>
            ))}
          </nav>

          {/* Separator */}
          <div style={{ width: 1, height: 28, background: 'var(--border)', flexShrink: 0 }} />

          {/* API Online badge — far right */}
          <span className="badge badge-success" style={{ flexShrink: 0 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', display: 'inline-block' }} />
            API Online
          </span>
        </div>
      </header>

      {/* Breadcrumb */}
      <div style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--border)', padding: '0.5rem 2rem' }}>
        <div className="container" style={{ padding: 0, display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <span>SecureV2I</span>
          <ChevronRight size={14} />
          <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{currentTab?.label}</span>
        </div>
      </div>
    </>
  );
};

export default Navbar;
