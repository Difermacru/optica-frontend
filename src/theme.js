// ══════════════════════════════════════════════════════
// PROYECCIÓN ÓPTICA — Estilos compartidos
// Importar en cada página: import { s } from '../theme'
// ══════════════════════════════════════════════════════

export const s = {
  // Layout
  page:       { maxWidth: 960, margin: '0 auto', padding: '32px 24px' },
  pageWide:   { maxWidth: 1100, margin: '0 auto', padding: '32px 24px' },

  // Cards
  card:       { background: 'var(--white)', border: '1px solid var(--gray-100)', borderRadius: 'var(--radius-lg)', padding: 24, marginBottom: 16, boxShadow: 'var(--shadow-sm)' },
  cardInner:  { background: 'var(--gray-50)', border: '1px solid var(--gray-100)', borderRadius: 'var(--radius-md)', padding: 14, marginBottom: 8 },

  // Tipografía
  pageTitle:  { fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 600, color: 'var(--navy)', marginBottom: 24, letterSpacing: '-0.01em' },
  sectionTitle: { fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 600, color: 'var(--navy)', marginBottom: 14 },

  // Botones
  btnPrimary: {
    padding: '9px 18px', background: 'var(--navy)', color: 'var(--white)',
    border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer',
    fontWeight: 600, fontSize: 13, letterSpacing: '0.04em',
    boxShadow: 'var(--shadow-sm)', transition: 'all 0.15s',
  },
  btnGold: {
    padding: '9px 18px',
    background: 'linear-gradient(135deg, var(--gold), var(--gold-light))',
    color: 'var(--navy)', border: 'none', borderRadius: 'var(--radius-md)',
    cursor: 'pointer', fontWeight: 700, fontSize: 13, letterSpacing: '0.04em',
    boxShadow: '0 2px 8px rgba(184,151,74,0.25)', transition: 'all 0.15s',
  },
  btnOutline: {
    padding: '9px 16px', background: 'transparent',
    color: 'var(--navy)', border: '1px solid var(--gray-300)',
    borderRadius: 'var(--radius-md)', cursor: 'pointer', fontSize: 13, transition: 'all 0.15s',
  },
  btnDanger: {
    padding: '9px 16px', background: 'rgba(192,57,43,0.08)',
    color: 'var(--danger)', border: '1px solid rgba(192,57,43,0.2)',
    borderRadius: 'var(--radius-md)', cursor: 'pointer', fontSize: 13,
  },
  btnSmall: {
    padding: '4px 10px', background: 'var(--gray-50)', color: 'var(--gray-700)',
    border: '1px solid var(--gray-100)', borderRadius: 'var(--radius-sm)',
    cursor: 'pointer', fontSize: 12,
  },
  btnLink: {
    background: 'none', border: 'none', cursor: 'pointer',
    color: 'var(--gold)', fontSize: 13, padding: '0 0 8px 0',
    display: 'inline-flex', alignItems: 'center', gap: 4,
    fontWeight: 500, letterSpacing: '0.02em',
  },
  btnLinkDanger: {
    background: 'none', border: 'none', cursor: 'pointer',
    color: 'var(--danger)', fontSize: 12,
  },

  // Input
  input: {
    padding: '9px 12px', borderRadius: 'var(--radius-md)',
    border: '1px solid var(--gray-300)', fontSize: 14,
    width: '100%', boxSizing: 'border-box',
  },
  label: {
    display: 'flex', flexDirection: 'column', gap: 5,
    fontSize: 12, fontWeight: 600, color: 'var(--gray-500)',
    letterSpacing: '0.06em', textTransform: 'uppercase',
  },

  // Alertas
  error:   { background: 'rgba(192,57,43,0.08)', color: 'var(--danger)', border: '1px solid rgba(192,57,43,0.2)', padding: '10px 14px', borderRadius: 'var(--radius-md)', fontSize: 13, marginBottom: 12 },
  success: { background: 'rgba(26,107,74,0.08)', color: 'var(--success)', border: '1px solid rgba(26,107,74,0.2)', padding: '10px 14px', borderRadius: 'var(--radius-md)', fontSize: 13, marginBottom: 12 },
  warning: { background: 'rgba(184,151,74,0.1)', color: '#7a5c1e', border: '1px solid rgba(184,151,74,0.3)', padding: '10px 14px', borderRadius: 'var(--radius-md)', fontSize: 13, marginBottom: 12 },

  // Chips/badges
  chip: (bg, text) => ({ background: bg, color: text, padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600, letterSpacing: '0.04em', display: 'inline-block' }),

  // Modal
  overlay: { position: 'fixed', inset: 0, background: 'rgba(13,27,42,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, backdropFilter: 'blur(4px)' },
  modal:   { background: 'var(--white)', borderRadius: 'var(--radius-xl)', padding: 32, width: '90%', maxWidth: 560, maxHeight: '90vh', overflowY: 'auto', boxShadow: 'var(--shadow-lg)' },
  modalTitle: { fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600, color: 'var(--navy)', marginBottom: 20, paddingBottom: 12, borderBottom: '1px solid var(--gray-100)' },

  // Dropdown
  dropdown: { position: 'absolute', top: '100%', left: 0, right: 0, background: 'var(--white)', border: '1px solid var(--gray-100)', borderRadius: 'var(--radius-md)', zIndex: 10, boxShadow: 'var(--shadow-md)', maxHeight: 220, overflowY: 'auto' },
  dropItem: { padding: '10px 14px', cursor: 'pointer', borderBottom: '1px solid var(--gray-50)', fontSize: 14, transition: 'background 0.1s' },

  // Paginación
  btnNav: { padding: '7px 16px', background: 'var(--white)', border: '1px solid var(--gray-100)', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontSize: 13, color: 'var(--navy)', fontWeight: 500 },

  // Sección header (título + botón acción)
  pageHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },

  // Divider decorativo
  divider: { height: 1, background: 'linear-gradient(90deg, var(--gold) 0%, transparent 100%)', marginBottom: 24, opacity: 0.3 },
}
