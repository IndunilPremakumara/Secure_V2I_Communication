import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, RotateCcw, SkipForward, GitBranch, Lock, ShieldCheck, Key, Wifi } from 'lucide-react';

// ─── Protocol Steps ────────────────────────────────────────────────────────────
const STAGES = [
  {
    id: 'stage1',
    stageNum: 1,
    stageTitle: 'Stage 1: The Initial Handshake (TCP Connection)',
    stageColor: '#0284c7',
    stageBg: '#e0f2fe',
    stageBorder: '#bae6fd',
    stageIcon: <Wifi size={16} />,
    steps: [
      {
        id: 's1-1',
        from: 'alice',
        to: 'bob',
        label: 'TCP SYN →',
        message: 'TCP Connect (port 65432)',
        desc: 'Alice establishes a standard TCP network connection to Bob. This is just like dialing a phone number — no security yet.',
        color: '#0284c7',
        tag: 'NETWORK',
      },
    ],
  },
  {
    id: 'stage2',
    stageNum: 2,
    stageTitle: 'Stage 2: Mutual Authentication (Identity Verification)',
    stageColor: '#b45309',
    stageBg: '#fef3c7',
    stageBorder: '#fde68a',
    stageIcon: <ShieldCheck size={16} />,
    steps: [
      {
        id: 's2-1',
        from: 'bob',
        to: 'alice',
        label: '← Challenge',
        message: 'Random Nonce [32 bytes]',
        desc: "Bob's Challenge: Bob sends a random 32-byte nonce to Alice to prove her identity.",
        color: '#b45309',
        tag: 'CHALLENGE',
      },
      {
        id: 's2-2',
        from: 'alice',
        to: 'bob',
        label: 'Signature →',
        message: 'Sign(Nonce, Alice_RSA_PrivKey)',
        desc: "Alice's Response: Alice signs the nonce with her RSA Private Key. Bob verifies it with Alice's Public Key — confirming Alice's identity.",
        color: '#7c3aed',
        tag: 'RSA-PSS',
      },
      {
        id: 's2-3',
        from: 'alice',
        to: 'bob',
        label: 'Challenge →',
        message: 'Random Nonce [32 bytes]',
        desc: "Alice's Challenge: Now Alice sends her own random challenge nonce to Bob.",
        color: '#b45309',
        tag: 'CHALLENGE',
      },
      {
        id: 's2-4',
        from: 'bob',
        to: 'alice',
        label: '← Signature',
        message: 'Sign(Nonce, Bob_RSA_PrivKey)',
        desc: "Bob's Response: Bob signs Alice's challenge with his RSA Private Key. Alice verifies — now both parties are mutually authenticated. MitM prevented!",
        color: '#7c3aed',
        tag: 'RSA-PSS',
      },
    ],
  },
  {
    id: 'stage3',
    stageNum: 3,
    stageTitle: 'Stage 3: Key Agreement (Generating a Secret Language)',
    stageColor: '#059669',
    stageBg: '#d1fae5',
    stageBorder: '#a7f3d0',
    stageIcon: <Key size={16} />,
    steps: [
      {
        id: 's3-1',
        from: 'both',
        to: 'both',
        label: '⚙ Local',
        message: 'Generate Ephemeral ECDH P-256 Keypair',
        desc: 'Both Alice and Bob independently generate temporary (ephemeral) ECDH key pairs. These are never reused.',
        color: '#059669',
        tag: 'KEY GEN',
      },
      {
        id: 's3-2',
        from: 'alice',
        to: 'bob',
        label: 'ECDH Pub →',
        message: 'Sign(Alice_ECDH_Pub, Alice_RSA_PrivKey)',
        desc: 'Alice signs her ephemeral ECDH public key with her RSA identity key and sends it to Bob.',
        color: '#0f4c81',
        tag: 'KEY EXCHANGE',
      },
      {
        id: 's3-3',
        from: 'bob',
        to: 'alice',
        label: '← ECDH Pub',
        message: 'Sign(Bob_ECDH_Pub, Bob_RSA_PrivKey)',
        desc: 'Bob does the same — sends his signed ephemeral ECDH public key to Alice.',
        color: '#0f4c81',
        tag: 'KEY EXCHANGE',
      },
      {
        id: 's3-4',
        from: 'both',
        to: 'both',
        label: '⚙ Local',
        message: 'HKDF(ECDH_Shared_Secret) → AES-256 Session Key',
        desc: 'Magic! Both sides compute the identical AES-256 session key using ECDH math + HKDF. The key was never sent over the network. Perfect Forward Secrecy guaranteed.',
        color: '#059669',
        tag: 'HKDF',
      },
    ],
  },
  {
    id: 'stage4',
    stageNum: 4,
    stageTitle: 'Stage 4: Secure Data Transfer (Sending Telemetry)',
    stageColor: '#0f4c81',
    stageBg: '#e8f1fa',
    stageBorder: '#c6daf1',
    stageIcon: <Lock size={16} />,
    steps: [
      {
        id: 's4-1',
        from: 'alice',
        to: 'alice',
        label: '⚙ Local',
        message: 'RSA-PSS Sign(Telemetry Data)',
        desc: 'Step A — Non-repudiation: Alice signs her telemetry with her RSA Private Key. She cannot deny sending this data later.',
        color: '#7c3aed',
        tag: 'NON-REPUDIATION',
      },
      {
        id: 's4-2',
        from: 'alice',
        to: 'alice',
        label: '⚙ Local',
        message: 'Attach Timestamp + Unique message_id',
        desc: 'Step B — Replay Protection: Alice adds a precise timestamp and unique message_id. Bob will reject any replayed or expired messages.',
        color: '#b45309',
        tag: 'REPLAY GUARD',
      },
      {
        id: 's4-3',
        from: 'alice',
        to: 'alice',
        label: '⚙ Local',
        message: 'AES-256-GCM Encrypt(Data + Nonce)',
        desc: 'Step C — Confidentiality & Integrity: Alice encrypts everything with the shared AES session key using GCM mode. The GCM tag guarantees nothing was tampered with.',
        color: '#059669',
        tag: 'AES-GCM',
      },
      {
        id: 's4-4',
        from: 'alice',
        to: 'bob',
        label: '🔒 Telemetry →',
        message: 'Nonce + AES-GCM(Ciphertext) + RSA Signature',
        desc: 'Final: Alice sends the complete secure package. Bob decrypts with the session key, verifies the RSA signature, checks the message_id, and reads the telemetry!',
        color: '#0f4c81',
        tag: 'SECURE TX',
      },
    ],
  },
];

// Flatten all steps with their stage info for step-by-step navigation
const ALL_STEPS = [];
STAGES.forEach(stage => {
  stage.steps.forEach((step, idx) => {
    ALL_STEPS.push({ ...step, stage, isFirstInStage: idx === 0 });
  });
});
const TOTAL_STEPS = ALL_STEPS.length; // 13 steps

const tagColors = {
  'NETWORK':        { bg: '#e0f2fe', color: '#0284c7' },
  'CHALLENGE':      { bg: '#fef3c7', color: '#b45309' },
  'RSA-PSS':        { bg: '#ede9fe', color: '#7c3aed' },
  'KEY GEN':        { bg: '#d1fae5', color: '#059669' },
  'KEY EXCHANGE':   { bg: '#e8f1fa', color: '#0f4c81' },
  'HKDF':           { bg: '#d1fae5', color: '#059669' },
  'NON-REPUDIATION':{ bg: '#ede9fe', color: '#7c3aed' },
  'REPLAY GUARD':   { bg: '#fef3c7', color: '#b45309' },
  'AES-GCM':        { bg: '#d1fae5', color: '#059669' },
  'SECURE TX':      { bg: '#e8f1fa', color: '#0f4c81' },
};

// ─── Arrow Component ───────────────────────────────────────────────────────────
const Arrow = ({ from, to, color, label, message }) => {
  const isRight = from === 'alice' && to === 'bob';
  const isLeft  = from === 'bob'   && to === 'alice';
  const isBoth  = from === 'both'  || (from === 'alice' && to === 'alice') || (from === 'bob' && to === 'bob');

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, width: '100%', position: 'relative', minHeight: 44 }}>
      {/* Alice column spacer */}
      <div style={{ width: 110, flexShrink: 0 }} />

      {/* Arrow area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
        <span style={{ fontSize: '0.72rem', fontWeight: 700, color, letterSpacing: '0.04em' }}>{label}</span>
        {isBoth ? (
          <div style={{
            background: color, color: 'white',
            borderRadius: 8, padding: '0.3rem 1rem',
            fontSize: '0.78rem', fontWeight: 600,
            textAlign: 'center', maxWidth: '100%',
            boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
          }}>
            {message}
          </div>
        ) : (
          <div style={{ position: 'relative', width: '100%', display: 'flex', alignItems: 'center' }}>
            <div style={{ flex: 1, height: 2, background: color, opacity: 0.4 }} />
            {/* Arrow head */}
            {isRight && <div style={{ width: 0, height: 0, borderTop: '7px solid transparent', borderBottom: '7px solid transparent', borderLeft: `10px solid ${color}` }} />}
            {isLeft  && <div style={{ position: 'absolute', left: 0, width: 0, height: 0, borderTop: '7px solid transparent', borderBottom: '7px solid transparent', borderRight: `10px solid ${color}` }} />}
            {/* Label on line */}
            <div style={{
              position: 'absolute', left: '50%', transform: 'translateX(-50%) translateY(-18px)',
              background: 'white', border: `1.5px solid ${color}`,
              color, borderRadius: 99, padding: '0.2rem 0.75rem',
              fontSize: '0.75rem', fontWeight: 700, whiteSpace: 'nowrap',
              boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
            }}>
              {message}
            </div>
          </div>
        )}
      </div>

      {/* Bob column spacer */}
      <div style={{ width: 110, flexShrink: 0 }} />
    </div>
  );
};

// ─── Stage Header Banner ───────────────────────────────────────────────────────
const StageHeader = ({ stage }) => (
  <div style={{
    background: stage.stageBg,
    border: `1px solid ${stage.stageBorder}`,
    borderRadius: 10, padding: '0.6rem 1rem',
    display: 'flex', alignItems: 'center', gap: '0.6rem',
    margin: '0.5rem 0',
  }}>
    <span style={{ color: stage.stageColor }}>{stage.stageIcon}</span>
    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: stage.stageColor }}>{stage.stageTitle}</span>
  </div>
);

// ─── Single Step Row ───────────────────────────────────────────────────────────
const StepRow = ({ stepData, index, isActive, showDesc }) => {
  const tc = tagColors[stepData.tag] || { bg: '#f1f5f9', color: '#64748b' };
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      style={{
        background: isActive ? '#f8fafc' : 'transparent',
        borderRadius: 10,
        padding: '0.6rem 0.5rem',
        border: isActive ? '1px solid var(--primary-100)' : '1px solid transparent',
      }}
    >
      <Arrow
        from={stepData.from}
        to={stepData.to}
        color={stepData.color}
        label={`Step ${index + 1}`}
        message={stepData.message}
      />
      {showDesc && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          style={{
            marginTop: '0.5rem',
            background: 'var(--primary-50)',
            borderLeft: `3px solid ${stepData.color}`,
            borderRadius: '0 8px 8px 0',
            padding: '0.5rem 0.85rem',
            display: 'flex', alignItems: 'flex-start', gap: '0.6rem',
          }}
        >
          <span style={{
            background: tc.bg, color: tc.color,
            borderRadius: 99, padding: '0.15rem 0.6rem',
            fontSize: '0.68rem', fontWeight: 700, whiteSpace: 'nowrap', flexShrink: 0,
          }}>
            {stepData.tag}
          </span>
          <p style={{ fontSize: '0.82rem', margin: 0, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
            {stepData.desc}
          </p>
        </motion.div>
      )}
    </motion.div>
  );
};

// ─── Main Component ────────────────────────────────────────────────────────────
const ProtocolDiagram = () => {
  const [revealedCount, setRevealedCount] = useState(0); // 0 = nothing shown yet
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);
  const bottomRef = useRef(null);

  const isFinished = revealedCount >= TOTAL_STEPS;

  // Auto-scroll to bottom as steps reveal
  useEffect(() => {
    if (revealedCount > 0) {
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 100);
    }
  }, [revealedCount]);

  const handleStart = () => {
    setRevealedCount(0);
    setRunning(true);
    let count = 0;
    intervalRef.current = setInterval(() => {
      count++;
      setRevealedCount(count);
      if (count >= TOTAL_STEPS) {
        clearInterval(intervalRef.current);
        setRunning(false);
      }
    }, 1400);
  };

  const handleNext = () => {
    if (!running && revealedCount < TOTAL_STEPS) setRevealedCount(c => c + 1);
  };

  const handleReset = () => {
    clearInterval(intervalRef.current);
    setRunning(false);
    setRevealedCount(0);
  };

  // Build what to render: group revealed steps by stage
  const revealedSteps = ALL_STEPS.slice(0, revealedCount);

  // Group into stages preserving order
  const renderedStages = [];
  let lastStageId = null;
  revealedSteps.forEach((step, i) => {
    if (step.stage.id !== lastStageId) {
      renderedStages.push({ stage: step.stage, steps: [] });
      lastStageId = step.stage.id;
    }
    renderedStages[renderedStages.length - 1].steps.push({ step, globalIndex: i });
  });

  const progress = TOTAL_STEPS > 0 ? (revealedCount / TOTAL_STEPS) * 100 : 0;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>

      {/* Header */}
      <div className="section-header">
        <div className="section-icon"><GitBranch size={24} /></div>
        <div className="section-header-text">
          <h1>Interactive Protocol Diagram</h1>
          <p>Alice (Autonomous Vehicle) ↔ Bob (Edge Server) — secure V2I communication walkthrough.</p>
        </div>
      </div>

      {/* Main Card */}
      <div className="card mb-3">

        {/* Controls */}
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
          <button className="btn btn-primary" onClick={handleStart} disabled={running}>
            <Play size={15} /> {running ? 'Playing…' : 'Auto Play'}
          </button>
          <button className="btn btn-outline" onClick={handleReset}>
            <RotateCcw size={15} /> Reset
          </button>
          <button className="btn btn-success" onClick={handleNext} disabled={running || isFinished}>
            <SkipForward size={15} /> Next Step
          </button>
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Step <strong style={{ color: 'var(--text-primary)' }}>{revealedCount}</strong> / {TOTAL_STEPS}
          </span>
        </div>

        {/* Progress bar */}
        <div style={{ background: 'var(--gray-100)', borderRadius: 99, height: 6, marginBottom: '1.75rem', overflow: 'hidden' }}>
          <motion.div
            style={{ height: '100%', background: 'linear-gradient(90deg, var(--primary), var(--accent))', borderRadius: 99 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>

        {/* Sequence Diagram Area */}
        <div style={{
          background: 'var(--gray-50)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          padding: '1.25rem 1rem',
          minHeight: 200,
        }}>

          {/* Actor Headers — always visible */}
          <div style={{ display: 'flex', alignItems: 'stretch', gap: 0, marginBottom: '1rem' }}>
            {/* Alice */}
            <div style={{
              width: 110, flexShrink: 0,
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
              background: 'white', border: '2px solid var(--primary)',
              borderRadius: 12, padding: '0.75rem 0.5rem',
              boxShadow: 'var(--shadow-sm)',
            }}>
              <span style={{ fontSize: '1.75rem' }}>🚗</span>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)' }}>Alice</span>
              <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textAlign: 'center' }}>Autonomous Vehicle</span>
            </div>

            {/* Center spacer with dotted lifelines */}
            <div style={{ flex: 1, position: 'relative', display: 'flex', justifyContent: 'space-around' }}>
              {/* Left lifeline */}
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 2, borderLeft: '2px dashed var(--primary-100)' }} />
              {/* Right lifeline */}
              <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 2, borderRight: '2px dashed var(--primary-100)' }} />
            </div>

            {/* Bob */}
            <div style={{
              width: 110, flexShrink: 0,
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
              background: 'white', border: '2px solid var(--accent)',
              borderRadius: 12, padding: '0.75rem 0.5rem',
              boxShadow: 'var(--shadow-sm)',
            }}>
              <span style={{ fontSize: '1.75rem' }}>🖥️</span>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-dark)' }}>Bob</span>
              <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textAlign: 'center' }}>Edge Server</span>
            </div>
          </div>

          {/* Steps appear here, one by one, grouped by stage */}
          {revealedCount === 0 && (
            <div style={{ textAlign: 'center', padding: '2rem 0', color: 'var(--text-muted)' }}>
              <GitBranch size={32} style={{ opacity: 0.3, display: 'block', margin: '0 auto 0.75rem' }} />
              <p style={{ fontSize: '0.875rem' }}>Press <strong>Auto Play</strong> or <strong>Next Step</strong> to begin the protocol walkthrough.</p>
            </div>
          )}

          {renderedStages.map(({ stage, steps }) => (
            <div key={stage.id} style={{ marginBottom: '0.5rem' }}>
              <StageHeader stage={stage} />
              <div style={{ paddingLeft: '0.5rem' }}>
                {steps.map(({ step, globalIndex }, i) => (
                  <StepRow
                    key={step.id}
                    stepData={step}
                    index={globalIndex}
                    isActive={globalIndex === revealedCount - 1}
                    showDesc={true}
                  />
                ))}
              </div>
            </div>
          ))}

          {/* Completion banner */}
          {isFinished && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              style={{
                marginTop: '1.25rem',
                background: 'linear-gradient(135deg, #d1fae5, #e8f1fa)',
                border: '2px solid var(--accent)',
                borderRadius: 12,
                padding: '1rem 1.5rem',
                display: 'flex', alignItems: 'center', gap: '0.75rem',
              }}
            >
              <span style={{ fontSize: '1.5rem' }}>🎉</span>
              <div>
                <div style={{ fontWeight: 700, color: 'var(--accent-dark)', fontSize: '0.95rem' }}>
                  Protocol Complete!
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Bob successfully received Alice's encrypted & authenticated telemetry data. All 4 security stages applied.
                </div>
              </div>
              <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {['AES-256-GCM', 'RSA-PSS', 'ECDH P-256', 'HKDF'].map(t => (
                  <span key={t} style={{
                    background: 'white', borderRadius: 99, padding: '0.2rem 0.6rem',
                    fontSize: '0.7rem', fontWeight: 700, color: 'var(--primary)',
                    border: '1px solid var(--primary-100)',
                  }}>{t}</span>
                ))}
              </div>
            </motion.div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Security Properties Cards */}
      <div className="grid-4">
        {[
          { icon: <ShieldCheck size={20}/>, title: 'Mutual Authentication', desc: 'RSA-PSS challenge-response ensures both Alice and Bob verify each other\'s identity, preventing impersonation.', color: 'var(--primary)' },
          { icon: <GitBranch size={20}/>, title: 'Perfect Forward Secrecy', desc: 'Ephemeral ECDH keys mean past sessions stay secure even if long-term RSA keys are later compromised.', color: '#7c3aed' },
          { icon: <Lock size={20}/>, title: 'Confidentiality & Integrity', desc: 'AES-256-GCM encrypts telemetry and provides a cryptographic tag — no eavesdropping, no tampering.', color: 'var(--accent-dark)' },
          { icon: <Key size={20}/>, title: 'Non-repudiation & Replay Guard', desc: 'RSA signatures prevent denial; timestamps and unique message IDs block replay attacks cold.', color: '#b45309' },
        ].map((g, i) => (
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
