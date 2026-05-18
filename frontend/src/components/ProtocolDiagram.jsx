import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, RotateCcw, SkipForward, GitBranch, Lock, ShieldCheck } from 'lucide-react';

const STEPS = [
  {
    id: 0,
    title: 'Ready',
    desc: 'Click "Start" or "Next Step" to walk through the complete V2I authentication and secure communication protocol.',
    color: '#64748b',
    tag: null,
    direction: null,
    vehicleActive: false,
    serverActive: false,
    message: null,
  },
  {
    id: 1,
    title: 'TCP Connection Established',
    desc: 'Vehicle initiates a TCP connection to the Edge Server on port 65432. The server accepts and an encrypted channel is being prepared.',
    color: 'var(--accent)',
    tag: 'NETWORK',
    direction: 'right',
    vehicleActive: true,
    serverActive: true,
    message: 'TCP SYN / SYN-ACK',
  },
  {
    id: 2,
    title: 'Server Sends Authentication Challenge',
    desc: 'The Edge Server generates a 32-byte cryptographically random nonce and sends it to the vehicle as a challenge.',
    color: '#b45309',
    tag: 'CHALLENGE',
    direction: 'left',
    vehicleActive: false,
    serverActive: true,
    message: 'Nonce[32 bytes]',
  },
  {
    id: 3,
    title: 'Vehicle Signs the Challenge',
    desc: 'The vehicle uses its RSA-2048 private key to sign the challenge nonce using the RSA-PSS scheme with SHA-256.',
    color: 'var(--primary)',
    tag: 'CRYPTOGRAPHY',
    direction: null,
    vehicleActive: true,
    serverActive: false,
    message: 'Sign(Nonce, RSA_Private_Key)',
  },
  {
    id: 4,
    title: 'Challenge Signature Sent',
    desc: 'The vehicle transmits its signature to the Edge Server for verification.',
    color: '#7c3aed',
    tag: 'RESPONSE',
    direction: 'right',
    vehicleActive: true,
    serverActive: false,
    message: 'Signature[RSA-PSS]',
  },
  {
    id: 5,
    title: 'Server Verifies Vehicle Identity',
    desc: 'Edge Server uses the vehicle\'s pre-registered RSA-2048 public key to verify the signature. If valid, authentication succeeds.',
    color: 'var(--accent)',
    tag: 'VERIFICATION',
    direction: null,
    vehicleActive: false,
    serverActive: true,
    message: 'Verify(Sig, Nonce, RSA_Public_Key) ✓',
  },
  {
    id: 6,
    title: 'ECDH Key Pairs Generated',
    desc: 'Both vehicle and server independently generate ephemeral ECDH P-256 key pairs for forward-secret key exchange.',
    color: 'var(--primary)',
    tag: 'KEY GENERATION',
    direction: null,
    vehicleActive: true,
    serverActive: true,
    message: 'ECDH Keypair (pub, priv)',
  },
  {
    id: 7,
    title: 'Signed ECDH Public Keys Exchanged',
    desc: 'Both parties sign their ECDH public keys with their RSA identity keys and exchange them. This binds the key exchange to authenticated identities.',
    color: '#be185d',
    tag: 'KEY EXCHANGE',
    direction: 'both',
    vehicleActive: true,
    serverActive: true,
    message: 'Sign(ECDH_Pub, RSA_Key)',
  },
  {
    id: 8,
    title: 'AES-256 Session Key Derived',
    desc: 'Both sides compute the shared ECDH secret and derive a 256-bit AES session key using HKDF-SHA256. Keys are never transmitted.',
    color: 'var(--accent)',
    tag: 'KEY DERIVATION',
    direction: null,
    vehicleActive: true,
    serverActive: true,
    message: 'HKDF(ECDH_Secret) → AES-256',
  },
  {
    id: 9,
    title: 'Telemetry Encrypted & Signed',
    desc: 'Vehicle encrypts telemetry data using AES-256-GCM (providing confidentiality + integrity) and signs the ciphertext with its RSA key.',
    color: 'var(--primary)',
    tag: 'ENCRYPTION',
    direction: null,
    vehicleActive: true,
    serverActive: false,
    message: 'AES-GCM-Enc(Data) + Sign(CT)',
  },
  {
    id: 10,
    title: 'Secure Telemetry Transmitted',
    desc: 'The fully encrypted and signed telemetry payload is sent to the Edge Server, which decrypts and verifies it upon receipt.',
    color: 'var(--accent)',
    tag: 'SECURE TX',
    direction: 'right',
    vehicleActive: true,
    serverActive: true,
    message: '🔒 Encrypted Telemetry',
  },
];

const tagColors = {
  'NETWORK': { bg: 'var(--accent-50)', color: 'var(--accent-dark)' },
  'CHALLENGE': { bg: '#fef3c7', color: '#b45309' },
  'CRYPTOGRAPHY': { bg: 'var(--primary-50)', color: 'var(--primary)' },
  'RESPONSE': { bg: '#ede9fe', color: '#7c3aed' },
  'VERIFICATION': { bg: 'var(--success-light)', color: 'var(--success)' },
  'KEY GENERATION': { bg: 'var(--primary-50)', color: 'var(--primary)' },
  'KEY EXCHANGE': { bg: '#fce7f3', color: '#be185d' },
  'KEY DERIVATION': { bg: 'var(--accent-50)', color: 'var(--accent-dark)' },
  'ENCRYPTION': { bg: 'var(--primary-50)', color: 'var(--primary)' },
  'SECURE TX': { bg: 'var(--success-light)', color: 'var(--success)' },
};

const ProtocolDiagram = () => {
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);

  const current = STEPS[step];
  const total = STEPS.length;
  const progress = (step / (total - 1)) * 100;

  const handleStart = () => {
    setStep(0);
    setRunning(true);
    let s = 0;
    const iv = setInterval(() => {
      s++;
      setStep(s);
      if (s >= total - 1) { clearInterval(iv); setRunning(false); }
    }, 1800);
  };

  const handleNext = () => {
    if (step < total - 1) setStep(s => s + 1);
  };

  const tc = current.tag ? tagColors[current.tag] : null;

  const securityGuarantees = [
    { icon: <Lock size={20} />, title: 'Mutual Authentication', desc: 'Vehicle proves identity via RSA signatures. Server is implicitly trusted by pre-configuration.', color: 'var(--primary)' },
    { icon: <GitBranch size={20} />, title: 'Forward Secrecy', desc: 'Ephemeral ECDH keys ensure past sessions remain secure even if long-term keys are compromised.', color: '#7c3aed' },
    { icon: <ShieldCheck size={20} />, title: 'Data Confidentiality', desc: 'AES-256-GCM protects telemetry from passive eavesdroppers with a 256-bit symmetric key.', color: 'var(--accent)' },
    { icon: <Lock size={20} />, title: 'Message Integrity', desc: 'GCM authentication tags and RSA signatures detect any tampering in transit.', color: '#b45309' },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
      {/* Header */}
      <div className="section-header">
        <div className="section-icon"><GitBranch size={24} /></div>
        <div className="section-header-text">
          <h1>Interactive Protocol Diagram</h1>
          <p>Step-by-step walkthrough of the authentication and key exchange protocol.</p>
        </div>
      </div>

      {/* Main Diagram Card */}
      <div className="card mb-3">
        {/* Controls */}
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          <button className="btn btn-primary" onClick={handleStart} disabled={running}>
            <Play size={16} /> {running ? 'Playing…' : 'Start Animation'}
          </button>
          <button className="btn btn-outline" onClick={() => { setStep(0); setRunning(false); }}>
            <RotateCcw size={16} /> Reset
          </button>
          <button className="btn btn-success" onClick={handleNext} disabled={step >= total - 1 || running}>
            <SkipForward size={16} /> Next Step
          </button>
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Step <strong style={{ color: 'var(--text-primary)' }}>{step}</strong> / {total - 1}
          </span>
        </div>

        {/* Progress Bar */}
        <div style={{ background: 'var(--gray-100)', borderRadius: 99, height: 6, marginBottom: '2rem', overflow: 'hidden' }}>
          <motion.div
            style={{ height: '100%', background: 'var(--primary)', borderRadius: 99 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>

        {/* Diagram Stage */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '1rem',
          padding: '2rem', background: 'var(--gray-50)',
          border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
          marginBottom: '1.5rem',
          flexWrap: 'wrap',
          minHeight: 180,
        }}>
          {/* Vehicle Actor */}
          <motion.div
            animate={{
              borderColor: current.vehicleActive ? 'var(--primary)' : 'var(--border)',
              background: current.vehicleActive ? 'var(--primary-50)' : 'white',
            }}
            style={{ borderRadius: 'var(--radius-lg)', border: '2px solid var(--border)', padding: '1.25rem 1.5rem', textAlign: 'center', minWidth: 150, background: 'white', boxShadow: 'var(--shadow-sm)' }}
          >
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🚗</div>
            <div style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-primary)' }}>Vehicle</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Client / Sensor</div>
            {current.vehicleActive && (
              <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                style={{ marginTop: '0.5rem' }}>
                <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>Active</span>
              </motion.div>
            )}
          </motion.div>

          {/* Channel */}
          <div style={{ flex: 1, position: 'relative', minWidth: 120, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
            {/* Horizontal line */}
            <div style={{ width: '100%', height: 2, background: 'var(--border)', position: 'relative' }}>
              {current.direction && (
                <motion.div
                  key={step}
                  initial={{ x: current.direction === 'right' ? '-50%' : (current.direction === 'left' ? '50%' : '0%'), opacity: 0 }}
                  animate={{ x: current.direction === 'right' ? '50%' : (current.direction === 'left' ? '-50%' : '0%'), opacity: 1 }}
                  transition={{ duration: 1.2, ease: 'easeInOut' }}
                  style={{
                    position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                    background: current.color, color: 'white',
                    padding: '0.35rem 0.85rem', borderRadius: 99,
                    fontSize: '0.78rem', fontWeight: 700,
                    whiteSpace: 'nowrap',
                    boxShadow: 'var(--shadow-md)',
                    zIndex: 2,
                  }}
                >
                  {current.message}
                  {' '}
                  {current.direction === 'right' ? '→' : current.direction === 'left' ? '←' : '⇄'}
                </motion.div>
              )}
            </div>

            {/* Static process bubble (when no direction) */}
            {!current.direction && current.message && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  background: 'white', border: `1.5px solid ${current.color}`,
                  color: current.color, padding: '0.4rem 1rem',
                  borderRadius: 8, fontSize: '0.78rem', fontWeight: 600,
                  textAlign: 'center', boxShadow: 'var(--shadow-sm)',
                }}
              >
                {current.message}
              </motion.div>
            )}
          </div>

          {/* Edge Server Actor */}
          <motion.div
            animate={{
              borderColor: current.serverActive ? 'var(--primary)' : 'var(--border)',
              background: current.serverActive ? 'var(--primary-50)' : 'white',
            }}
            style={{ borderRadius: 'var(--radius-lg)', border: '2px solid var(--border)', padding: '1.25rem 1.5rem', textAlign: 'center', minWidth: 150, background: 'white', boxShadow: 'var(--shadow-sm)' }}
          >
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🖥️</div>
            <div style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-primary)' }}>Edge Server</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Infrastructure</div>
            {current.serverActive && (
              <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                style={{ marginTop: '0.5rem' }}>
                <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>Active</span>
              </motion.div>
            )}
          </motion.div>
        </div>

        {/* Step Explanation */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            style={{
              background: step === 0 ? 'var(--gray-50)' : 'var(--primary-50)',
              border: `1px solid ${step === 0 ? 'var(--border)' : 'var(--primary-100)'}`,
              borderRadius: 'var(--radius-lg)', padding: '1.25rem 1.5rem',
              display: 'flex', alignItems: 'flex-start', gap: '1rem',
            }}
          >
            {step > 0 && (
              <div style={{
                width: 32, height: 32, borderRadius: '50%', background: 'var(--primary)',
                color: 'white', fontWeight: 800, fontSize: '0.875rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>{step}</div>
            )}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                <h3 style={{ fontSize: '0.9375rem', color: step === 0 ? 'var(--text-primary)' : 'var(--primary-dark)', margin: 0 }}>
                  {current.title}
                </h3>
                {tc && (
                  <span className="badge" style={{ background: tc.bg, color: tc.color, borderColor: tc.bg, fontSize: '0.68rem' }}>
                    {current.tag}
                  </span>
                )}
              </div>
              <p style={{ fontSize: '0.875rem', margin: 0, color: step === 0 ? 'var(--text-muted)' : 'var(--primary)' }}>
                {current.desc}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Step Dots */}
        <div style={{ display: 'flex', gap: '0.35rem', marginTop: '1.25rem', justifyContent: 'center' }}>
          {STEPS.map((_, i) => (
            <button key={i} onClick={() => setStep(i)} style={{
              width: i === step ? 20 : 8, height: 8, borderRadius: 99,
              background: i === step ? 'var(--primary)' : (i < step ? 'var(--accent)' : 'var(--gray-200)'),
              border: 'none', cursor: 'pointer', padding: 0,
              transition: 'all 0.25s ease',
            }} />
          ))}
        </div>
      </div>

      {/* Security Guarantees */}
      <div className="grid-4">
        {securityGuarantees.map((g, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className="card" style={{ padding: '1.25rem' }}
          >
            <div style={{
              width: 40, height: 40, borderRadius: 'var(--radius)',
              background: 'var(--primary-50)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: g.color, marginBottom: '0.875rem',
            }}>{g.icon}</div>
            <h3 style={{ fontSize: '0.9375rem', marginBottom: '0.4rem' }}>{g.title}</h3>
            <p style={{ fontSize: '0.825rem' }}>{g.desc}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default ProtocolDiagram;
