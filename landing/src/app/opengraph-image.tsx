import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          background: 'linear-gradient(135deg, #eef4ff 0%, #ffffff 100%)',
          padding: 80,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            marginBottom: 24,
          }}
        >
          <div
            style={{
              width: 120,
              height: 120,
              borderRadius: 28,
              background: 'linear-gradient(180deg, #3b6bff 0%, #2b55e0 100%)',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              color: '#ffffff',
              fontSize: 80,
              fontWeight: 800,
            }}
          >
            한
          </div>
          <div
            style={{
              fontSize: 72,
              fontWeight: 800,
              color: '#121417',
              letterSpacing: -2,
            }}
          >
            Hangul Step
          </div>
        </div>
        <div
          style={{
            fontSize: 40,
            fontWeight: 600,
            color: '#2b55e0',
            marginTop: 20,
            textAlign: 'center',
          }}
        >
          Learn Korean the way Koreans actually speak.
        </div>
        <div
          style={{
            fontSize: 22,
            color: '#5b6170',
            marginTop: 18,
            textAlign: 'center',
          }}
        >
          Spaced repetition · K-drama phrases · Pronunciation scoring · 7-day free trial
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: 50,
            width: 240,
            height: 8,
            borderRadius: 4,
            background: '#ffc857',
          }}
        />
      </div>
    ),
    size,
  );
}
