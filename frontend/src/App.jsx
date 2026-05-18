import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './components/Navbar';
import ProjectDetails from './components/ProjectDetails';
import ProtocolDiagram from './components/ProtocolDiagram';
import FolderStructure from './components/FolderStructure';
import TestingLogs from './components/TestingLogs';
import { Shield } from 'lucide-react';
import './index.css';

function App() {
  const [activeTab, setActiveTab] = useState('details');
  const mainRef = useRef(null);

  // Smooth scroll to top of content on every tab change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  return (
    <div className="page-wrapper">
      <Navbar activeTab={activeTab} setActiveTab={handleTabChange} />

      <main className="main-content" ref={mainRef}>
        <AnimatePresence mode="wait">
          {activeTab === 'details'   && <ProjectDetails  key="details"   />}
          {activeTab === 'diagram'   && <ProtocolDiagram key="diagram"   />}
          {activeTab === 'structure' && <FolderStructure key="structure" />}
          {activeTab === 'testing'   && <TestingLogs     key="testing"   />}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer style={{
        background: 'white',
        borderTop: '1px solid var(--border)',
        padding: '1.25rem 2rem',
        marginTop: '2rem',
      }}>
        <div className="container" style={{
          padding: 0,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          flexWrap: 'wrap', gap: '0.75rem',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{
              background: 'var(--primary)', borderRadius: 6,
              width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Shield size={14} color="white" />
            </div>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              SecureV2I — Vehicle-to-Infrastructure Communication Protocol
            </span>
          </div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            {['RSA-2048', 'ECDH P-256', 'AES-256-GCM', 'HKDF-SHA256'].map(t => (
              <span key={t} style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>{t}</span>
            ))}
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Information Security Project · 2026
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
