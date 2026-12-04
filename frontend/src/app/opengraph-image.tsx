import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'DevFlow AI - Predictive Project & Capital Intelligence Platform';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          background: 'linear-gradient(135deg, #080D1A 0%, #0F172A 55%, #1E3A8A 100%)',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          color: '#F8FAFC',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '14px',
              background: '#2563EB',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '28px',
              fontWeight: 800,
              color: '#FFFFFF',
            }}
          >
            DF
          </div>
          <div style={{ fontSize: '28px', fontWeight: 700, letterSpacing: '-0.02em' }}>
            DevFlow AI
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '900px' }}>
          <div style={{ fontSize: '54px', fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.03em' }}>
            Predictive Project &amp; Capital Intelligence Platform
          </div>
          <div style={{ fontSize: '24px', color: '#94A3B8', lineHeight: 1.4 }}>
            Earned Value Management · Monte Carlo Forecasting · GIS Corridor Telemetry · Role-Based Governance
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid rgba(148, 163, 184, 0.25)',
            paddingTop: '24px',
            fontSize: '18px',
            color: '#CBD5E1',
          }}
        >
          <span>Enterprise Oversight &amp; Early-Warning Surveillance</span>
          <span style={{ color: '#60A5FA', fontWeight: 600 }}>v2.4 Enterprise</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
