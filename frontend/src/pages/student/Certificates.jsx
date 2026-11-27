import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Award, CheckCircle2, Shield, Calendar,
  Download, Printer, X, ExternalLink, Clock
} from 'lucide-react';

export default function Certificates() {
  const { user } = useAuth();
  const [certificates, setCertificates] = useState([]);
  const [selectedCert, setSelectedCert] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCerts() {
      try {
        const res = await api.getMyCertificates();
        setCertificates(res.certificates);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchCerts();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>
          My Verified Certificates
        </h1>
        <p style={{ color: '#64748b', fontSize: '0.96rem', margin: 0 }}>
          Cryptographically issued completion credentials for skills learned through completed 1-hour sessions.
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#94a3b8' }}>Loading certificates...</div>
      ) : certificates.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 24px', color: '#64748b' }}>
          <Award size={56} color="#0d9488" style={{ margin: '0 auto 16px', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>
            No Certificates Earned Yet
          </h3>
          <p style={{ maxWidth: '440px', margin: '0 auto 20px', fontSize: '0.92rem' }}>
            Complete your first 1-hour learning session to automatically receive a verified Certificate of Completion!
          </p>
          <a href="/app/explore" className="btn-primary">
            Explore Skills to Learn
          </a>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '24px' }}>
          {certificates.map((cert) => (
            <div key={cert._id || cert.id} className="card card-hover" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <span className="badge badge-teal" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <CheckCircle2 size={12} /> VERIFIED
                  </span>
                  <span style={{ fontSize: '0.78rem', color: '#64748b', fontFamily: 'monospace' }}>
                    {cert.certificate_number}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                  <div style={{ background: '#f0fdfa', color: '#0d9488', padding: '8px', borderRadius: '10px' }}>
                    <Award size={22} />
                  </div>
                  <h3 style={{ fontSize: '1.18rem', fontWeight: 800, color: '#0f172a', margin: 0, lineHeight: 1.3 }}>
                    {cert.skill_title}
                  </h3>
                </div>

                <p style={{ margin: '0 0 16px 0', fontSize: '0.86rem', color: '#64748b' }}>
                  Taught by <strong>{cert.tutor_name}</strong> ({cert.tutor_title || 'Mentor'})
                </p>

                <div style={{ background: '#f8fafc', padding: '10px 14px', borderRadius: '10px', fontSize: '0.82rem', color: '#475569', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span>Hours Completed:</span>
                    <strong>{cert.hours_completed || 1} Hour</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Issued Date:</span>
                    <strong>{cert.issue_date}</strong>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSelectedCert(cert)}
                className="btn-primary"
                style={{ width: '100%', padding: '10px', fontSize: '0.88rem' }}
              >
                View Official Certificate
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Official Certificate Viewer Modal */}
      {selectedCert && (
        <div className="modal-backdrop" onClick={() => setSelectedCert(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '850px' }}>
            <div style={{ padding: '16px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button onClick={handlePrint} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.82rem' }}>
                  <Printer size={15} /> Print / Save PDF
                </button>
              </div>
              <button onClick={() => setSelectedCert(null)} style={{ background: '#f1f5f9', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={18} color="#64748b" />
              </button>
            </div>

            {/* Printable Certificate Frame */}
            <div style={{ padding: '36px' }}>
              <div className="certificate-frame" style={{ textAlign: 'center', padding: '50px 40px' }}>
                <div className="certificate-watermark">
                  SKILL CHAIN
                </div>

                {/* Top Seal */}
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #0d9488, #14b8a6)',
                  color: 'white',
                  marginBottom: '16px',
                  boxShadow: 'var(--shadow-teal)'
                }}>
                  <Award size={36} />
                </div>

                <div style={{ fontSize: '0.82rem', letterSpacing: '0.25em', color: '#0d9488', fontWeight: 800, textTransform: 'uppercase', marginBottom: '8px' }}>
                  SKILL CHAIN TIME CREDIT PLATFORM
                </div>

                <h1 style={{ fontSize: '2.4rem', fontWeight: 900, color: '#0a172e', marginBottom: '10px', letterSpacing: '-0.02em' }}>
                  Certificate of Completion
                </h1>

                <p style={{ fontSize: '1rem', color: '#64748b', fontStyle: 'italic', marginBottom: '20px' }}>
                  This verified credential certifies that
                </p>

                <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#0d9488', textDecoration: 'underline', textUnderlineOffset: '8px', marginBottom: '24px' }}>
                  {selectedCert.student_name}
                </h2>

                <p style={{ fontSize: '1rem', color: '#334155', maxWidth: '580px', margin: '0 auto 28px', lineHeight: 1.6 }}>
                  has successfully completed <strong>{selectedCert.hours_completed || 1} Hour</strong> of intensive peer instruction and demonstrated practical proficiency in
                </p>

                <div style={{
                  display: 'inline-block',
                  background: '#ffffff',
                  border: '2px solid #0d9488',
                  borderRadius: '12px',
                  padding: '12px 28px',
                  fontSize: '1.25rem',
                  fontWeight: 800,
                  color: '#0a172e',
                  marginBottom: '36px'
                }}>
                  {selectedCert.skill_title}
                </div>

                {/* Signatures & Seal */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', alignItems: 'flex-end', borderTop: '1px solid #cbd5e1', paddingTop: '24px', marginTop: '16px' }}>
                  <div>
                    <div style={{ fontFamily: 'cursive', fontSize: '1.25rem', color: '#0f172a', marginBottom: '4px' }}>
                      {selectedCert.tutor_name}
                    </div>
                    <div style={{ borderTop: '1px solid #94a3b8', width: '80%', margin: '0 auto 4px' }} />
                    <p style={{ margin: 0, fontSize: '0.74rem', color: '#64748b' }}>Instructor & Mentor</p>
                  </div>

                  <div>
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      background: '#ccfbf1',
                      color: '#0f766e',
                      padding: '4px 10px',
                      borderRadius: '20px',
                      fontSize: '0.74rem',
                      fontWeight: 700
                    }}>
                      <Shield size={12} /> VERIFIED AUDIT
                    </div>
                    <p style={{ margin: '4px 0 0 0', fontSize: '0.72rem', color: '#94a3b8', fontFamily: 'monospace' }}>
                      {selectedCert.certificate_number}
                    </p>
                  </div>

                  <div>
                    <div style={{ fontFamily: 'cursive', fontSize: '1.25rem', color: '#0f172a', marginBottom: '4px' }}>
                      Eleanor Vance
                    </div>
                    <div style={{ borderTop: '1px solid #94a3b8', width: '80%', margin: '0 auto 4px' }} />
                    <p style={{ margin: 0, fontSize: '0.74rem', color: '#64748b' }}>Platform Administrator</p>
                  </div>
                </div>

                <div style={{ marginTop: '24px', fontSize: '0.74rem', color: '#94a3b8' }}>
                  Issued on: {selectedCert.issue_date} &bull; Verified via Skill Chain MongoDB Ledger: {selectedCert.verification_url}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
