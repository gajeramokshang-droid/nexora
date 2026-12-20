/**
 * CommunityLogos.tsx
 *
 * Hand-crafted React Native logo renders for all 8 Nexora communities.
 * No image files required — pure View + Text + shapes.
 * Each logo matches the real brand identity from the provided photos.
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

/* ── BNI ─────────────────────────────────────────────────────
   Red oval badge — "PROUD BNI MEMBER" in white on red
─────────────────────────────────────────────────────────── */
export function BNILogo({ size = 56 }: { size?: number }) {
  const scale = size / 56;
  return (
    <View
      style={[
        logo.bniBg,
        {
          width: size * 1.4,
          height: size,
          borderRadius: size / 2,
          borderWidth: Math.max(2, 2.5 * scale),
        },
      ]}
    >
      <Text style={[logo.bniTop,    { fontSize: 7 * scale }]}>PROUD</Text>
      <Text style={[logo.bniMain,   { fontSize: 22 * scale, lineHeight: 24 * scale }]}>BNI</Text>
      <Text style={[logo.bniBottom, { fontSize: 7 * scale }]}>MEMBER</Text>
    </View>
  );
}

/* ── Business Positive ───────────────────────────────────────
   Brown coffee-mug B with steam — "Business Positive Global"
─────────────────────────────────────────────────────────── */
export function BusinessPositiveLogo({ size = 56 }: { size?: number }) {
  const scale = size / 56;
  const mug   = size * 0.55;
  return (
    <View style={[logo.bpWrap, { width: size, height: size }]}>
      {/* Steam lines */}
      <View style={[logo.steam, { left: (size - mug) / 2 + mug * 0.22, top: 2 * scale, height: 7 * scale }]} />
      <View style={[logo.steam, { left: (size - mug) / 2 + mug * 0.44, top: 1 * scale, height: 9 * scale }]} />
      {/* Mug body — square with rounded corner = B shape */}
      <View
        style={[
          logo.bpMug,
          {
            width:  mug,
            height: mug * 0.84,
            borderRadius: 5 * scale,
            borderWidth: 4.5 * scale,
          },
        ]}
      >
        {/* Handle bumps */}
        <View
          style={[
            logo.bpHandle,
            {
              width: mug * 0.32,
              height: mug * 0.32,
              borderRadius: mug * 0.16,
              right: -(mug * 0.22),
              top: mug * 0.1,
              borderWidth: 4 * scale,
            },
          ]}
        />
      </View>
      <Text style={[logo.bpLabel, { fontSize: 6.5 * scale, marginTop: 3 * scale }]}>BP</Text>
    </View>
  );
}

/* ── UBN ─────────────────────────────────────────────────────
   Navy blue bold "UBN" with orange rocket arrow on N
─────────────────────────────────────────────────────────── */
export function UBNLogo({ size = 56 }: { size?: number }) {
  const scale = size / 56;
  return (
    <View style={[logo.ubnWrap, { width: size * 1.3, height: size }]}>
      {/* Main text */}
      <Text style={[logo.ubnMain, { fontSize: 26 * scale }]}>UBN</Text>
      {/* Rocket / arrow on N — orange triangle */}
      <View
        style={[
          logo.ubnArrow,
          {
            right: 0,
            top: 1 * scale,
            borderLeftWidth:  5 * scale,
            borderRightWidth: 5 * scale,
            borderBottomWidth:12 * scale,
          },
        ]}
      />
      {/* Orange circle inside U */}
      <View
        style={[
          logo.ubnCircle,
          {
            left: 3 * scale,
            top:  5 * scale,
            width:  10 * scale,
            height: 10 * scale,
            borderRadius: 5 * scale,
            borderWidth: 2 * scale,
          },
        ]}
      />
      <Text style={[logo.ubnSub, { fontSize: 5.5 * scale, marginTop: 1 * scale }]}>
        UNIVERSAL BUSINESS NETWORK
      </Text>
    </View>
  );
}

/* ── JBN ─────────────────────────────────────────────────────
   JITO colored blocks (blue / green / yellow / red) + "JBN"
─────────────────────────────────────────────────────────── */
export function JBNLogo({ size = 56 }: { size?: number }) {
  const scale    = size / 56;
  const blockW   = size * 0.28;
  const blockH   = size * 0.3;
  const JITO_COLORS = ['#1B2A8E', '#217A3C', '#F5C518', '#D12B2B'];
  const JITO_LETTERS = ['J', 'I', 'T', 'O'];
  return (
    <View style={[logo.jbnWrap, { width: size * 1.3, height: size }]}>
      {/* JITO colored blocks */}
      <View style={logo.jbnBlocks}>
        {JITO_COLORS.map((col, i) => (
          <View
            key={i}
            style={[
              logo.jbnBlock,
              { width: blockW, height: blockH, backgroundColor: col },
            ]}
          >
            <Text style={[logo.jbnBlockLetter, { fontSize: 15 * scale }]}>
              {JITO_LETTERS[i]}
            </Text>
          </View>
        ))}
      </View>
      {/* JBN text */}
      <Text style={[logo.jbnMain, { fontSize: 20 * scale }]}>JBN</Text>
      <Text style={[logo.jbnSub,  { fontSize: 5 * scale }]}>JITO BUSINESS NETWORK</Text>
    </View>
  );
}

/* ── VBN ─────────────────────────────────────────────────────
   Bold "V3N" style — dark grey V, red 3/B, navy N
─────────────────────────────────────────────────────────── */
export function VBNLogo({ size = 56 }: { size?: number }) {
  const scale = size / 56;
  return (
    <View style={[logo.vbnWrap, { width: size * 1.1, height: size }]}>
      <View style={logo.vbnLetters}>
        <Text style={[logo.vbnV, { fontSize: 30 * scale }]}>V</Text>
        <Text style={[logo.vbnThree, { fontSize: 30 * scale }]}>3</Text>
        <Text style={[logo.vbnN, { fontSize: 30 * scale }]}>N</Text>
      </View>
      <Text style={[logo.vbnSub, { fontSize: 5 * scale }]}>VAISHNAV BUSINESS NETWORK</Text>
    </View>
  );
}

/* ── V2VBN ───────────────────────────────────────────────────
   Teal/blue "V" with handshake arc + "V2VBN" in bold blue
─────────────────────────────────────────────────────────── */
export function V2VBNLogo({ size = 56 }: { size?: number }) {
  const scale = size / 56;
  const arc   = size * 0.5;
  return (
    <View style={[logo.v2Wrap, { width: size, height: size }]}>
      {/* Arc / handshake circle */}
      <View
        style={[
          logo.v2Arc,
          {
            width:  arc,
            height: arc,
            borderRadius: arc / 2,
            borderWidth: 4 * scale,
            top: 2 * scale,
          },
        ]}
      />
      {/* V chevron inside */}
      <View style={[logo.v2Chevron, { top: 7 * scale }]}>
        <View style={[logo.v2Left,  { height: 16 * scale, width: 3.5 * scale }]} />
        <View style={[logo.v2Right, { height: 16 * scale, width: 3.5 * scale }]} />
      </View>
      <Text style={[logo.v2Main, { fontSize: 15 * scale, marginTop: 3 * scale }]}>V2VBN</Text>
    </View>
  );
}

/* ── PBN ─────────────────────────────────────────────────────
   Navy blue background, white starburst + "PBN"
─────────────────────────────────────────────────────────── */
export function PBNLogo({ size = 56 }: { size?: number }) {
  const scale  = size / 56;
  const inner  = size * 0.76;
  // 8 triangular petals arranged in a circle using rotated border trick
  const petals = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <View
      style={[
        logo.pbnBg,
        { width: size, height: size, borderRadius: 14 * scale },
      ]}
    >
      {/* Starburst: 8 rotated thin lines */}
      <View style={[logo.pbnBurst, { width: inner * 0.5, height: inner * 0.5 }]}>
        {petals.map((deg) => (
          <View
            key={deg}
            style={[
              logo.pbnPetal,
              {
                width:  3 * scale,
                height: inner * 0.22,
                transform: [{ rotate: `${deg}deg` }],
              },
            ]}
          />
        ))}
      </View>
      <Text style={[logo.pbnMain, { fontSize: 18 * scale }]}>PBN</Text>
      <Text style={[logo.pbnSub,  { fontSize: 4.5 * scale }]}>PATEL BUSINESS NETWORK</Text>
    </View>
  );
}

/* ── GSC ─────────────────────────────────────────────────────
   Cobalt blue background, bold white "GSC" serif + circle rings
─────────────────────────────────────────────────────────── */
export function GSCLogo({ size = 56 }: { size?: number }) {
  const scale = size / 56;
  return (
    <View
      style={[
        logo.gscBg,
        { width: size, height: size, borderRadius: 14 * scale },
      ]}
    >
      {/* Background ring */}
      <View
        style={[
          logo.gscRing,
          {
            width:  size * 0.72,
            height: size * 0.72,
            borderRadius: size * 0.36,
            borderWidth: 1.5 * scale,
          },
        ]}
      />
      <Text style={[logo.gscMain, { fontSize: 20 * scale }]}>GSC</Text>
      <Text style={[logo.gscSub,  { fontSize: 4 * scale }]}>GLOBAL SOLUTIONS COUNCIL</Text>
    </View>
  );
}

/* ─────────────────────────────────────────────────────────── */

const logo = StyleSheet.create({
  /* BNI */
  bniBg: {
    backgroundColor: '#CC1A28',
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  bniTop:    { color: '#fff', fontWeight: '700', letterSpacing: 1.5 },
  bniMain:   { color: '#fff', fontWeight: '900', letterSpacing: 1 },
  bniBottom: { color: '#fff', fontWeight: '700', letterSpacing: 1.5 },

  /* BP */
  bpWrap:   { alignItems: 'center', justifyContent: 'center' },
  steam: {
    position: 'absolute',
    width: 2.5,
    backgroundColor: '#9E9E9E',
    borderRadius: 2,
  },
  bpMug: {
    borderColor: '#5D3A1A',
    backgroundColor: 'transparent',
    position: 'relative',
    justifyContent: 'center',
  },
  bpHandle: {
    position: 'absolute',
    borderColor: '#5D3A1A',
    backgroundColor: 'transparent',
  },
  bpLabel: { color: '#5D3A1A', fontWeight: '800', letterSpacing: 0.5 },

  /* UBN */
  ubnWrap:   { alignItems: 'center', justifyContent: 'center' },
  ubnMain: {
    color: '#1B3A6B',
    fontWeight: '900',
    letterSpacing: 1,
    lineHeight: undefined,
  },
  ubnArrow: {
    position: 'absolute',
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#E8692A',
    borderTopWidth: 0,
  },
  ubnCircle: {
    position: 'absolute',
    borderColor: '#E8692A',
    backgroundColor: 'transparent',
  },
  ubnSub: { color: '#1B3A6B', fontWeight: '700', letterSpacing: 0.5, textAlign: 'center' },

  /* JBN */
  jbnWrap:    { alignItems: 'center', justifyContent: 'center' },
  jbnBlocks:  { flexDirection: 'row' },
  jbnBlock:   { alignItems: 'center', justifyContent: 'center' },
  jbnBlockLetter: { color: '#fff', fontWeight: '900', fontStyle: 'italic' },
  jbnMain: { color: '#217A3C', fontWeight: '900', letterSpacing: 1 },
  jbnSub:  { color: '#1B2A8E', fontWeight: '700', letterSpacing: 0.6, textAlign: 'center' },

  /* VBN */
  vbnWrap:    { alignItems: 'center', justifyContent: 'center' },
  vbnLetters: { flexDirection: 'row', alignItems: 'baseline' },
  vbnV:   { color: '#5A5A5A', fontWeight: '900', lineHeight: undefined },
  vbnThree: { color: '#B71C1C', fontWeight: '900', lineHeight: undefined },
  vbnN:   { color: '#1A237E', fontWeight: '900', lineHeight: undefined },
  vbnSub: { color: '#5A5A5A', fontWeight: '700', letterSpacing: 0.5, textAlign: 'center', marginTop: 2 },

  /* V2VBN */
  v2Wrap: { alignItems: 'center', justifyContent: 'center' },
  v2Arc: {
    borderColor: '#00838F',
    backgroundColor: 'transparent',
    position: 'absolute',
    alignSelf: 'center',
  },
  v2Chevron: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
  },
  v2Left:  { backgroundColor: '#0277BD', transform: [{ rotate: '20deg' }] },
  v2Right: { backgroundColor: '#0277BD', transform: [{ rotate: '-20deg' }] },
  v2Main: { color: '#01579B', fontWeight: '900', letterSpacing: 0.5 },

  /* PBN */
  pbnBg: {
    backgroundColor: '#1B3A6B',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  pbnBurst: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    top: 4,
  },
  pbnPetal: {
    position: 'absolute',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 2,
    alignSelf: 'center',
    top: 0,
  },
  pbnMain: { color: '#fff', fontWeight: '900', letterSpacing: 1, zIndex: 1 },
  pbnSub:  { color: 'rgba(255,255,255,0.75)', fontWeight: '600', letterSpacing: 0.5, zIndex: 1 },

  /* GSC */
  gscBg: {
    backgroundColor: '#2435CC',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  gscRing: {
    position: 'absolute',
    borderColor: 'rgba(255,255,255,0.15)',
    backgroundColor: 'transparent',
  },
  gscMain: { color: '#fff', fontWeight: '900', letterSpacing: 1.5, zIndex: 1 },
  gscSub:  { color: 'rgba(255,255,255,0.75)', fontWeight: '600', letterSpacing: 0.5, zIndex: 1 },
});
