import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Rocket, Trash2, Server, Car, CheckCircle, AlertCircle, Loader, ShieldCheck } from 'lucide-react';

const formatTimestamp = () => {
  const now = new Date();
  return now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
};

const classifyLog = (line) => {
  const l = line.toLowerCase();
  if (l.includes('error') || l.includes('fail') || l.includes('exception')) return 'log-error';
  if (l.includes('success') || l.includes('ok') || l.includes('verified') || l.includes('complete') || l.includes('received')) return 'log-success';
  if (l.includes('warn')) return 'log-warning';
  if (l.includes('---') || l.includes('===') || l.includes('starting') || l.includes('listen')) return 'log-highlight';
  return 'log-info';
};

const LogViewer = ({ logs, title, icon, emptyMsg, innerRef }) => (
  <div style={{ flex: 1, minWidth: 0 }}>
    <div style={{
      display: 'flex', alignItems: 'center', gap: '0.5rem',
      marginBottom: '0.5rem', padding: '0 0.25rem',
    }}>
      {icon}
      <span style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-primary)' }}>{title}</span>
      <span className="badge badge-primary" style={{ marginLeft: 'auto' }}>
        {logs.length} lines
      </span>
    </div>
    <div className="code-card">
      <div className="code-card-header">
        <span className="traffic-dot dot-red" />
        <span className="traffic-dot dot-yellow" />
        <span className="traffic-dot dot-green" />
        <span className="code-card-title">{title.toLowerCase().replace(' ', '_')}.log</span>
      </div>
      <div className="code-card-body" style={{ height: 320 }}>
        {logs.length === 0 ? (
          <div style={{ color: '#475569', fontStyle: 'italic' }}>{emptyMsg}</div>
        ) : (
          logs.map((entry, i) => (
            <div key={i} className={`log-line ${entry.cls}`}>
              <span className="log-timestamp">[{entry.ts}]</span>
              <span className="log-msg">{entry.text}</span>
            </div>
          ))
        )}
        <div ref={innerRef} />
      </div>
    </div>
  </div>
);

const TestingLogs = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [testDone, setTestDone] = useState(false);
  const [testSuccess, setTestSuccess] = useState(null);
  const [serverLogs, setServerLogs] = useState([]);
  const [vehicleLogs, setVehicleLogs] = useState([]);
  const [telemetry, setTelemetry] = useState(null);

  const serverEndRef = useRef(null);
  const vehicleEndRef = useRef(null);

  useEffect(() => { serverEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [serverLogs]);
  useEffect(() => { vehicleEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [vehicleLogs]);

  const addLog = (setter, text) => {
    setter(prev => [...prev, { text, ts: formatTimestamp(), cls: classifyLog(text) }]);
  };

  const runTest = async () => {
    setIsRunning(true);
    setTestDone(false);
    setTestSuccess(null);
    setTelemetry(null);
    setServerLogs([{ text: 'Initializing edge server...', ts: formatTimestamp(), cls: 'log-highlight' }]);
    setVehicleLogs([{ text: 'Vehicle client standing by...', ts: formatTimestamp(), cls: 'log-highlight' }]);

    try {
      const res = await fetch('/api/run-full-test', { method: 'POST' });
      const data = await res.json();

      if (data.server_logs) {
        setServerLogs(data.server_logs.map(t => ({ text: t, ts: formatTimestamp(), cls: classifyLog(t) })));
      }
      if (data.vehicle_logs) {
        setVehicleLogs(data.vehicle_logs.map(t => ({ text: t, ts: formatTimestamp(), cls: classifyLog(t) })));
      }
      if (data.telemetry) setTelemetry(data.telemetry);

      setTestSuccess(data.success);
      setTestDone(true);
    } catch (err) {
      addLog(setServerLogs, `[Error] ${err.message}`);
      addLog(setVehicleLogs, `[Error] ${err.message}`);
      setTestSuccess(false);
      setTestDone(true);
    } finally {
      setIsRunning(false);
    }
  };

  const clearAll = () => {
    setServerLogs([]); setVehicleLogs([]);
    setTelemetry(null); setTestDone(false); setTestSuccess(null);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
      {/* Header */}
      <div className="section-header">
        <div className="section-icon"><ShieldCheck size={24} /></div>
        <div className="section-header-text">
          <h1>Testing & Logs</h1>
          <p>Execute an end-to-end simulation and monitor protocol execution in real-time.</p>
        </div>
      </div>

      {/* Controls Card */}
      <div className="card mb-3">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ marginBottom: '0.25rem' }}>System Test</h2>
            <p style={{ fontSize: '0.875rem' }}>Runs the full protocol: key setup → server launch → vehicle authentication → telemetry transmission.</p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button className="btn btn-success" onClick={runTest} disabled={isRunning}>
              {isRunning
                ? <><Loader size={16} style={{ animation: 'spin 1s linear infinite' }} /> Running…</>
                : <><Rocket size={16} /> Run Full System Test</>
              }
            </button>
            <button className="btn btn-danger" onClick={clearAll} disabled={isRunning}>
              <Trash2 size={16} /> Clear Logs
            </button>
          </div>
        </div>

        {/* Status Banner */}
        <AnimatePresence>
          {testDone && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{
                marginTop: '1.25rem',
                background: testSuccess ? 'var(--success-light)' : 'var(--danger-light)',
                border: `1px solid ${testSuccess ? '#a5d6a7' : '#ffcdd2'}`,
                borderRadius: 'var(--radius)',
                padding: '0.875rem 1.25rem',
                display: 'flex', alignItems: 'center', gap: '0.75rem',
              }}
            >
              {testSuccess
                ? <CheckCircle size={20} color="var(--success)" />
                : <AlertCircle size={20} color="var(--danger)" />
              }
              <div>
                <div style={{ fontWeight: 700, color: testSuccess ? 'var(--success)' : 'var(--danger)', fontSize: '0.9375rem' }}>
                  {testSuccess ? 'Test Passed — Secure Communication Established' : 'Test Failed — Check Logs for Details'}
                </div>
                <div style={{ fontSize: '0.8rem', color: testSuccess ? '#4caf50' : '#e57373' }}>
                  {testSuccess
                    ? 'Vehicle authenticated, session key derived, telemetry decrypted successfully.'
                    : 'One or more protocol steps did not complete. Ensure backend is running and keys are generated.'}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Log Windows */}
      <div className="card mb-3">
        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
          <LogViewer
            logs={serverLogs}
            title="Edge Server"
            icon={<Server size={18} color="var(--primary)" />}
            emptyMsg="// No logs yet. Run the test above."
            innerRef={serverEndRef}
          />
          <LogViewer
            logs={vehicleLogs}
            title="Vehicle Client"
            icon={<Car size={18} color="var(--accent)" />}
            emptyMsg="// No logs yet. Run the test above."
            innerRef={vehicleEndRef}
          />
        </div>
      </div>

      {/* Telemetry Output */}
      <AnimatePresence>
        {telemetry && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="card"
          >
            <div className="card-header">
              <div className="card-header-icon" style={{ background: 'var(--success-light)' }}>
                <ShieldCheck size={18} color="var(--success)" />
              </div>
              <h2>Decrypted Telemetry Data</h2>
              <span className="badge badge-success" style={{ marginLeft: 'auto' }}>Verified & Decrypted</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.875rem' }}>
              {Object.entries(telemetry).map(([key, value]) => (
                <div key={key} style={{
                  background: 'var(--gray-50)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius)', padding: '0.875rem',
                }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.3rem' }}>
                    {key.replace(/_/g, ' ')}
                  </div>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.9375rem' }}>
                    {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </motion.div>
  );
};

export default TestingLogs;
