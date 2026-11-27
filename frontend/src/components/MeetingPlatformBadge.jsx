import React, { useState } from 'react';
import { Copy, Check, ExternalLink, Video, ShieldCheck, KeyRound } from 'lucide-react';

// Crisp Google Meet Official Logo SVG
export function GoogleMeetIcon({ size = 20, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} style={{ flexShrink: 0 }}>
      <rect width="48" height="48" rx="10" fill="#FFFFFF" />
      <path d="M29.5 24L37 18.5V29.5L29.5 24Z" fill="#00AA47" />
      <path d="M11 17C11 14.7909 12.7909 13 15 13H25C27.2091 13 29 14.7909 29 17V31C29 33.2091 27.2091 35 25 35H15C12.7909 35 11 33.2091 11 31V17Z" fill="#00832D" />
      <path d="M29 20.5L37 14.5V20.5H29Z" fill="#FFBA00" />
      <path d="M29 27.5H37V33.5L29 27.5Z" fill="#0066DA" />
      <path d="M11 28.5L18.5 35H15C12.7909 35 11 33.2091 11 31V28.5Z" fill="#EB4335" />
      <path d="M11 19.5V17C11 14.7909 12.7909 13 15 13H18.5L11 19.5Z" fill="#00AC47" />
    </svg>
  );
}

// Crisp Zoom Video Official Logo SVG
export function ZoomIcon({ size = 20, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} style={{ flexShrink: 0 }}>
      <rect width="48" height="48" rx="10" fill="#2D8CFF" />
      <path d="M12 20C12 16.6863 14.6863 14 18 14H24C27.3137 14 30 16.6863 30 20V28C30 31.3137 27.3137 34 24 34H18C14.6863 34 12 31.3137 12 28V20Z" fill="white" />
      <path d="M31.5 22.2L36.8 18.2C37.4 17.7 38.3 18.1 38.3 18.9V29.1C38.3 29.9 37.4 30.3 36.8 29.8L31.5 25.8V22.2Z" fill="white" />
    </svg>
  );
}

// Visual Platform Pill Badge
export function PlatformBadge({ platform = 'google_meet' }) {
  const isZoom = platform === 'zoom';
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '4px 10px',
        borderRadius: '20px',
        fontSize: '0.78rem',
        fontWeight: 700,
        backgroundColor: isZoom ? '#eff6ff' : '#f0fdf4',
        color: isZoom ? '#1d4ed8' : '#15803d',
        border: `1px solid ${isZoom ? '#bfdbfe' : '#bbf7d0'}`,
      }}
    >
      {isZoom ? <ZoomIcon size={14} /> : <GoogleMeetIcon size={14} />}
      {isZoom ? 'Zoom Class' : 'Google Meet'}
    </span>
  );
}

// Complete Meeting Card with Join Button & Copy Tools
export function MeetingActionBox({ booking, onUpdateMeeting }) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [copiedPwd, setCopiedPwd] = useState(false);

  const isZoom = booking.meeting_platform === 'zoom';
  const link = booking.meeting_link || (isZoom ? 'https://zoom.us' : 'https://meet.google.com');

  const copyToClipboard = (text, setFn) => {
    navigator.clipboard.writeText(text);
    setFn(true);
    setTimeout(() => setFn(false), 2000);
  };

  return (
    <div
      style={{
        background: isZoom ? 'linear-gradient(135deg, #f0f7ff 0%, #e0effe 100%)' : 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
        border: `1.5px solid ${isZoom ? '#93c5fd' : '#86efac'}`,
        borderRadius: '14px',
        padding: '16px',
        margin: '12px 0 16px',
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {isZoom ? <ZoomIcon size={24} /> : <GoogleMeetIcon size={24} />}
          <div>
            <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: isZoom ? '#1e40af' : '#14532d' }}>
              {isZoom ? 'Zoom Video Classroom' : 'Google Meet Video Classroom'}
            </h4>
            <p style={{ margin: 0, fontSize: '0.74rem', color: isZoom ? '#3b82f6' : '#16a34a' }}>
              {isZoom ? 'Secure password-protected video room' : 'Direct in-browser meeting link'}
            </p>
          </div>
        </div>

        {onUpdateMeeting && (
          <button
            type="button"
            onClick={onUpdateMeeting}
            style={{
              background: 'white',
              border: `1px solid ${isZoom ? '#bfdbfe' : '#bbf7d0'}`,
              color: isZoom ? '#1d4ed8' : '#166534',
              padding: '4px 10px',
              borderRadius: '8px',
              fontSize: '0.74rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Change Platform
          </button>
        )}
      </div>

      {/* Main Join & Copy Button Row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            flex: '1 1 200px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            backgroundColor: isZoom ? '#2D8CFF' : '#00832D',
            color: '#ffffff',
            padding: '10px 20px',
            borderRadius: '10px',
            fontWeight: 700,
            fontSize: '0.92rem',
            textDecoration: 'none',
            boxShadow: isZoom ? '0 4px 12px rgba(45, 140, 255, 0.35)' : '0 4px 12px rgba(0, 131, 45, 0.35)',
            transition: 'transform 0.15s ease, opacity 0.15s ease',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.92'; }}
          onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
        >
          {isZoom ? <ZoomIcon size={18} /> : <GoogleMeetIcon size={18} />}
          <span>{isZoom ? 'Join Zoom Meeting' : 'Join Google Meet'}</span>
          <ExternalLink size={15} />
        </a>

        <button
          type="button"
          onClick={() => copyToClipboard(link, setCopiedLink)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: '#ffffff',
            border: `1px solid ${isZoom ? '#bfdbfe' : '#bbf7d0'}`,
            color: isZoom ? '#1e40af' : '#14532d',
            padding: '10px 14px',
            borderRadius: '10px',
            fontWeight: 600,
            fontSize: '0.86rem',
            cursor: 'pointer',
          }}
          title="Copy direct meeting link"
        >
          {copiedLink ? <Check size={16} color="#16a34a" /> : <Copy size={16} />}
          <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
        </button>
      </div>

      {/* For Zoom: Show Meeting ID and Passcode if available */}
      {isZoom && booking.zoom_meeting_id && (
        <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid rgba(147, 197, 253, 0.4)', display: 'flex', gap: '14px', flexWrap: 'wrap', fontSize: '0.82rem', color: '#1e3a8a' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span><strong>Meeting ID:</strong> {booking.zoom_meeting_id}</span>
            <button
              type="button"
              onClick={() => copyToClipboard(booking.zoom_meeting_id, setCopiedId)}
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#2563eb', padding: '2px' }}
              title="Copy ID"
            >
              {copiedId ? <Check size={13} color="#16a34a" /> : <Copy size={13} />}
            </button>
          </div>

          {booking.zoom_passcode && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span><strong>Passcode:</strong> <code style={{ background: '#dbeafe', padding: '2px 6px', borderRadius: '4px' }}>{booking.zoom_passcode}</code></span>
              <button
                type="button"
                onClick={() => copyToClipboard(booking.zoom_passcode, setCopiedPwd)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#2563eb', padding: '2px' }}
                title="Copy Passcode"
              >
                {copiedPwd ? <Check size={13} color="#16a34a" /> : <Copy size={13} />}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// 2-Option Radio Selection Component for Booking Modals
export function MeetingPlatformSelector({ value, onChange }) {
  return (
    <div style={{ marginBottom: '16px' }}>
      <label className="form-label" style={{ marginBottom: '8px' }}>
        Select Classroom Platform *
      </label>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        {/* Google Meet Option */}
        <div
          onClick={() => onChange('google_meet')}
          style={{
            border: value === 'google_meet' ? '2px solid #00ac47' : '1.5px solid #e2e8f0',
            backgroundColor: value === 'google_meet' ? '#f0fdf4' : '#ffffff',
            borderRadius: '12px',
            padding: '14px',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            boxShadow: value === 'google_meet' ? '0 4px 12px rgba(0, 172, 71, 0.15)' : 'none',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <GoogleMeetIcon size={28} />
            <div
              style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                border: value === 'google_meet' ? '5px solid #00832d' : '2px solid #cbd5e1',
                backgroundColor: '#ffffff',
              }}
            />
          </div>
          <div>
            <h5 style={{ margin: '0 0 2px 0', fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>
              Google Meet
            </h5>
            <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b', lineHeight: 1.3 }}>
              Opens directly in browser. No app install needed.
            </p>
          </div>
        </div>

        {/* Zoom Meeting Option */}
        <div
          onClick={() => onChange('zoom')}
          style={{
            border: value === 'zoom' ? '2px solid #2D8CFF' : '1.5px solid #e2e8f0',
            backgroundColor: value === 'zoom' ? '#eff6ff' : '#ffffff',
            borderRadius: '12px',
            padding: '14px',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            boxShadow: value === 'zoom' ? '0 4px 12px rgba(45, 140, 255, 0.15)' : 'none',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <ZoomIcon size={28} />
            <div
              style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                border: value === 'zoom' ? '5px solid #2D8CFF' : '2px solid #cbd5e1',
                backgroundColor: '#ffffff',
              }}
            />
          </div>
          <div>
            <h5 style={{ margin: '0 0 2px 0', fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>
              Zoom Meeting
            </h5>
            <p style={{ margin: 0, fontSize: '0.75rem', color: '#64748b', lineHeight: 1.3 }}>
              High-quality screen share, annotations, & recording.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
