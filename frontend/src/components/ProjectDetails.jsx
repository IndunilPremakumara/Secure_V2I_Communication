import React from 'react';
import { motion } from 'framer-motion';
import { Lock, Key, ShieldCheck, CheckCircle2, Cpu, Network, Hash, FileKey2 } from 'lucide-react';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, delay },
});

const features = [
  {
    icon: <Lock size={22} />,
    iconBg: '#e8f1fa', iconColor: 'var(--primary)',
    accentColor: 'var(--primary)',
    label: 'Authentication',
    title: 'RSA Challenge-Response',
    desc: 'Vehicle identity verified via a cryptographic nonce signed with RSA-2048 private key.',
    tag: 'RSA-2048',
  },
  {
    icon: <Key size={22} />,
    iconBg: '#e0f7f1', iconColor: 'var(--accent)',
    accentColor: 'var(--accent)',
    label: 'Key Exchange',
    title: 'Authenticated ECDH',
    desc: 'AES session key established using ephemeral ECDH keys signed with identity keys.',
    tag: 'ECDH P-256',
  },
  {
    icon: <ShieldCheck size={22} />,
    iconBg: '#fef3c7', iconColor: '#b45309',
    accentColor: '#b45309',
    label: 'Confidentiality',
    title: 'AES-256-GCM Encryption',
    desc: 'All telemetry data encrypted using the strongest symmetric encryption standard.',
    tag: 'AES-256-GCM',
  },
  {
    icon: <CheckCircle2 size={22} />,
    iconBg: '#fce7f3', iconColor: '#be185d',
    accentColor: '#be185d',
    label: 'Integrity',
    title: 'Digital Signatures',
    desc: 'RSA-PSS signatures and GCM auth tags guarantee data hasn\'t been tampered with.',
    tag: 'RSA-PSS',
  },
];

const specs = [
  { label: 'Asymmetric Identity Keys', value: 'RSA-2048', icon: <FileKey2 size={16} /> },
  { label: 'Symmetric Encryption', value: 'AES-256-GCM', icon: <Lock size={16} /> },
  { label: 'Hash Algorithm', value: 'SHA-256', icon: <Hash size={16} /> },
  { label: 'Signature Scheme', value: 'RSA-PSS (PKCS#1 v2.1)', icon: <ShieldCheck size={16} /> },
  { label: 'Key Derivation', value: 'HKDF-SHA256', icon: <Key size={16} /> },
  { label: 'Key Exchange', value: 'ECDH P-256', icon: <Network size={16} /> },
  { label: 'Communication', value: 'TCP/IP', icon: <Cpu size={16} /> },
  { label: 'Port', value: '65432', icon: <Network size={16} /> },
];

const phases = [
  { num: 1, title: 'Connection Establishment', desc: 'Vehicle connects to Edge Server via TCP socket' },
  { num: 2, title: 'Authentication Challenge', desc: 'Server sends 32-byte cryptographic nonce to vehicle' },
  { num: 3, title: 'Challenge Response', desc: 'Vehicle signs nonce with RSA-2048 private key and returns signature' },
  { num: 4, title: 'Session Key Agreement', desc: 'Both parties exchange signed ECDH public keys and derive AES-256 session key via HKDF' },
  { num: 5, title: 'Secure Transmission', desc: 'Vehicle encrypts telemetry with AES-GCM, signs payload, and transmits to server' },
];

const cryptoTable = [
  { op: 'Identity Verification', algo: 'RSA-PSS (2048-bit)', purpose: 'Digital signature for challenge-response authentication' },
  { op: 'Key Exchange', algo: 'ECDH P-256 + HKDF-SHA256', purpose: 'Derive AES session key from authenticated ephemeral public keys' },
  { op: 'Data Encryption', algo: 'AES-256-GCM', purpose: 'Symmetric encryption with built-in authentication tag' },
  { op: 'Hashing', algo: 'SHA-256', purpose: 'Used in RSA-PSS signatures and HKDF key derivation' },
  { op: 'Random Generation', algo: 'OS Cryptographic RNG', purpose: 'Nonces, ECDH private keys, and AES-GCM IVs' },
];

const ProjectDetails = () => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
    
    {/* Page header */}
    <div className="section-header">
      <div className="section-icon"><ShieldCheck size={24} /></div>
      <div className="section-header-text">
        <h1>Project Details</h1>
        <p>Secure Vehicle-to-Infrastructure (V2I) Communication protocol with end-to-end cryptographic protection.</p>
      </div>
    </div>

    {/* Security Features */}
    <div className="grid-4 mb-3">
      {features.map((f, i) => (
        <motion.div key={i} {...fadeUp(i * 0.07)} className="feature-card" style={{ '--accent-top': f.accentColor }}>
          <style>{`.feature-card:hover::before { background: ${f.accentColor} !important; }`}</style>
          <div className="feature-icon-wrap" style={{ background: f.iconBg, color: f.iconColor }}>
            {f.icon}
          </div>
          <div style={{ marginBottom: '0.25rem' }}>
            <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>{f.label}</span>
          </div>
          <h3>{f.title}</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{f.desc}</p>
          <div style={{ marginTop: '0.75rem' }}>
            <code style={{
              background: f.iconBg, color: f.iconColor,
              padding: '0.2em 0.6em', borderRadius: 4,
              fontSize: '0.75rem', fontFamily: 'JetBrains Mono, monospace',
              fontWeight: 600,
            }}>{f.tag}</code>
          </div>
        </motion.div>
      ))}
    </div>

    {/* Protocol Phases + Specs side by side */}
    <div className="grid-2 mb-3">
      {/* Protocol Phases */}
      <motion.div {...fadeUp(0.1)} className="card">
        <div className="card-header">
          <div className="card-header-icon" style={{ background: 'var(--primary-50)' }}>
            <Network size={18} color="var(--primary)" />
          </div>
          <h2>Protocol Phases</h2>
        </div>
        <div className="timeline">
          {phases.map((p, i) => (
            <div key={i} className="timeline-item">
              <div className="timeline-number">{p.num}</div>
              <div className="timeline-content">
                <h3>{p.title}</h3>
                <p style={{ fontSize: '0.875rem' }}>{p.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Technical Specs */}
      <motion.div {...fadeUp(0.15)} className="card">
        <div className="card-header">
          <div className="card-header-icon" style={{ background: 'var(--primary-50)' }}>
            <Cpu size={18} color="var(--primary)" />
          </div>
          <h2>Technical Specifications</h2>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {specs.map((s, i) => {
            return (
              <div key={i} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '0.625rem 0.875rem',
                borderRadius: 'var(--radius)',
                background: i % 2 === 0 ? 'var(--gray-50)' : 'transparent',
              }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>{s.icon}</span>
                  {s.label}
                </span>
                <code style={{
                  background: 'var(--primary-50)', color: 'var(--primary)',
                  padding: '0.2em 0.6em', borderRadius: 4,
                  fontSize: '0.78rem', fontFamily: 'JetBrains Mono, monospace', fontWeight: 600,
                }}>{s.value}</code>
              </div>
            );
          })}
        </div>

        {/* Telemetry Data */}
        <div className="divider" />
        <h3 style={{ fontSize: '0.9375rem', marginBottom: '0.75rem' }}>Sample Telemetry Payload</h3>
        <div className="code-card">
          <div className="code-card-header">
            <span className="traffic-dot dot-red" />
            <span className="traffic-dot dot-yellow" />
            <span className="traffic-dot dot-green" />
            <span className="code-card-title">telemetry.json</span>
          </div>
          <div className="code-card-body">
            <pre>{`{
  "vehicle_id": "V-4848",
  "position": {
    "lat": 42.3601,
    "lon": -71.0589
  },
  "velocity": 65.5,
  "qos_level": 2,
  "privacy_demand_psi": 0.85
}`}</pre>
          </div>
        </div>
      </motion.div>
    </div>

    {/* Cryptographic Primitives Table */}
    <motion.div {...fadeUp(0.2)} className="card mb-2">
      <div className="card-header">
        <div className="card-header-icon" style={{ background: 'var(--primary-50)' }}>
          <Key size={18} color="var(--primary)" />
        </div>
        <h2>Cryptographic Primitives</h2>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Operation</th>
              <th>Algorithm</th>
              <th>Purpose</th>
            </tr>
          </thead>
          <tbody>
            {cryptoTable.map((row, i) => (
              <tr key={i}>
                <td>{row.op}</td>
                <td><code>{row.algo}</code></td>
                <td style={{ color: 'var(--text-muted)' }}>{row.purpose}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>

  </motion.div>
);

export default ProjectDetails;
