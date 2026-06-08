import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PlusIcon, TrashIcon, NotesIcon } from '../components/Icons';

// Inline Icons
const SearchIcon = ({ size = 16, ...props }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" x2="16.65" y1="21" y2="16.65" />
  </svg>
);

const LayoutGridIcon = ({ size = 16, ...props }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect width="7" height="7" x="3" y="3" rx="1" />
    <rect width="7" height="7" x="14" y="3" rx="1" />
    <rect width="7" height="7" x="14" y="14" rx="1" />
    <rect width="7" height="7" x="3" y="14" rx="1" />
  </svg>
);

const LayoutListIcon = ({ size = 16, ...props }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="8" x2="21" y1="6" y2="6" />
    <line x1="8" x2="21" y1="12" y2="12" />
    <line x1="8" x2="21" y1="18" y2="18" />
    <circle cx="4" cy="6" r="1" />
    <circle cx="4" cy="12" r="1" />
    <circle cx="4" cy="18" r="1" />
  </svg>
);

const NOTE_COLORS = [
  { name: 'Default', value: 'rgba(13, 18, 36, 0.45)' },
  { name: 'Indigo', value: 'rgba(79, 70, 229, 0.25)' },
  { name: 'Teal', value: 'rgba(13, 148, 136, 0.25)' },
  { name: 'Amber', value: 'rgba(217, 119, 6, 0.25)' },
  { name: 'Rose', value: 'rgba(225, 29, 72, 0.25)' },
  { name: 'Emerald', value: 'rgba(5, 150, 105, 0.25)' },
  { name: 'Slate', value: 'rgba(71, 85, 105, 0.3)' }
];

const NOTE_COLOR_STYLES = {
  dark: {
    'rgba(13, 18, 36, 0.45)': { // Default
      background: 'linear-gradient(225deg, rgba(8, 10, 24, 0.9) 0%, rgba(13, 18, 36, 0.65) 35%, rgba(13, 18, 36, 0.45) 100%)',
      borderColor: 'var(--border-color)',
      glowColor: 'rgba(157, 78, 221, 0.15)',
      textColor: 'var(--text-primary)',
      textSecondaryColor: 'var(--text-secondary)',
      textMutedColor: 'var(--text-muted)'
    },
    'rgba(79, 70, 229, 0.25)': { // Indigo
      background: 'linear-gradient(225deg, rgba(20, 15, 60, 0.95) 0%, rgba(30, 25, 80, 0.9) 15%, rgba(79, 70, 229, 0.25) 45%, rgba(79, 70, 229, 0.25) 100%)',
      borderColor: 'rgba(79, 70, 229, 0.5)',
      glowColor: 'rgba(20, 15, 60, 0.8)',
      textColor: '#f8fafc',
      textSecondaryColor: '#cbd5e1',
      textMutedColor: '#94a3b8'
    },
    'rgba(13, 148, 136, 0.25)': { // Teal
      background: 'linear-gradient(225deg, rgba(2, 35, 30, 0.95) 0%, rgba(3, 45, 40, 0.9) 15%, rgba(13, 148, 136, 0.25) 45%, rgba(13, 148, 136, 0.25) 100%)',
      borderColor: 'rgba(13, 148, 136, 0.5)',
      glowColor: 'rgba(2, 35, 30, 0.8)',
      textColor: '#f8fafc',
      textSecondaryColor: '#cbd5e1',
      textMutedColor: '#94a3b8'
    },
    'rgba(217, 119, 6, 0.25)': { // Amber
      background: 'linear-gradient(225deg, rgba(40, 12, 1, 0.95) 0%, rgba(55, 18, 2, 0.9) 15%, rgba(217, 119, 6, 0.25) 45%, rgba(217, 119, 6, 0.25) 100%)',
      borderColor: 'rgba(217, 119, 6, 0.5)',
      glowColor: 'rgba(40, 12, 1, 0.8)',
      textColor: '#f8fafc',
      textSecondaryColor: '#cbd5e1',
      textMutedColor: '#94a3b8'
    },
    'rgba(225, 29, 72, 0.25)': { // Rose
      background: 'linear-gradient(225deg, rgba(45, 2, 8, 0.95) 0%, rgba(60, 3, 12, 0.9) 15%, rgba(225, 29, 72, 0.25) 45%, rgba(225, 29, 72, 0.25) 100%)',
      borderColor: 'rgba(225, 29, 72, 0.5)',
      glowColor: 'rgba(45, 2, 8, 0.8)',
      textColor: '#f8fafc',
      textSecondaryColor: '#cbd5e1',
      textMutedColor: '#94a3b8'
    },
    'rgba(5, 150, 105, 0.25)': { // Emerald
      background: 'linear-gradient(225deg, rgba(1, 35, 20, 0.95) 0%, rgba(2, 45, 30, 0.9) 15%, rgba(5, 150, 105, 0.25) 45%, rgba(5, 150, 105, 0.25) 100%)',
      borderColor: 'rgba(5, 150, 105, 0.5)',
      glowColor: 'rgba(1, 35, 20, 0.8)',
      textColor: '#f8fafc',
      textSecondaryColor: '#cbd5e1',
      textMutedColor: '#94a3b8'
    },
    'rgba(71, 85, 105, 0.3)': { // Slate
      background: 'linear-gradient(225deg, rgba(12, 16, 25, 0.95) 0%, rgba(20, 25, 35, 0.9) 15%, rgba(71, 85, 105, 0.3) 45%, rgba(71, 85, 105, 0.3) 100%)',
      borderColor: 'rgba(71, 85, 105, 0.55)',
      glowColor: 'rgba(12, 16, 25, 0.8)',
      textColor: '#f8fafc',
      textSecondaryColor: '#cbd5e1',
      textMutedColor: '#94a3b8'
    }
  },
  light: {
    'rgba(13, 18, 36, 0.45)': { // Default
      background: 'linear-gradient(225deg, rgba(226, 232, 240, 0.8) 0%, rgba(241, 245, 249, 0.65) 35%, rgba(248, 250, 252, 0.45) 100%)',
      borderColor: 'rgba(15, 23, 42, 0.08)',
      glowColor: 'rgba(157, 78, 221, 0.1)',
      textColor: 'var(--text-primary)',
      textSecondaryColor: 'var(--text-secondary)',
      textMutedColor: 'var(--text-muted)'
    },
    'rgba(79, 70, 229, 0.25)': { // Indigo
      background: 'linear-gradient(225deg, #a5b4fc 0%, #c7d2fe 25%, #e0e7ff 100%)',
      borderColor: 'rgba(79, 70, 229, 0.35)',
      glowColor: 'rgba(79, 70, 229, 0.25)',
      textColor: '#0f172a',
      textSecondaryColor: '#312e81',
      textMutedColor: '#4338ca'
    },
    'rgba(13, 148, 136, 0.25)': { // Teal
      background: 'linear-gradient(225deg, #99f6e4 0%, #ccfbf1 25%, #f0fdfa 100%)',
      borderColor: 'rgba(13, 148, 136, 0.35)',
      glowColor: 'rgba(13, 148, 136, 0.25)',
      textColor: '#0f172a',
      textSecondaryColor: '#115e59',
      textMutedColor: '#0f766e'
    },
    'rgba(217, 119, 6, 0.25)': { // Amber
      background: 'linear-gradient(225deg, #fde68a 0%, #fef3c7 25%, #fffbeb 100%)',
      borderColor: 'rgba(217, 119, 6, 0.35)',
      glowColor: 'rgba(217, 119, 6, 0.25)',
      textColor: '#0f172a',
      textSecondaryColor: '#78350f',
      textMutedColor: '#b45309'
    },
    'rgba(225, 29, 72, 0.25)': { // Rose
      background: 'linear-gradient(225deg, #fecdd3 0%, #ffe4e6 25%, #fff5f5 100%)',
      borderColor: 'rgba(225, 29, 72, 0.35)',
      glowColor: 'rgba(225, 29, 72, 0.25)',
      textColor: '#0f172a',
      textSecondaryColor: '#9f1239',
      textMutedColor: '#be123c'
    },
    'rgba(5, 150, 105, 0.25)': { // Emerald
      background: 'linear-gradient(225deg, #a7f3d0 0%, #d1fae5 25%, #f0fdf4 100%)',
      borderColor: 'rgba(5, 150, 105, 0.35)',
      glowColor: 'rgba(5, 150, 105, 0.25)',
      textColor: '#0f172a',
      textSecondaryColor: '#065f46',
      textMutedColor: '#047857'
    },
    'rgba(71, 85, 105, 0.3)': { // Slate
      background: 'linear-gradient(225deg, #cbd5e1 0%, #e2e8f0 25%, #f1f5f9 100%)',
      borderColor: 'rgba(71, 85, 105, 0.35)',
      glowColor: 'rgba(71, 85, 105, 0.25)',
      textColor: '#0f172a',
      textSecondaryColor: '#1e293b',
      textMutedColor: '#475569'
    }
  }
};

const getNoteStyles = (colorVal, theme) => {
  const currentTheme = theme === 'light' ? 'light' : 'dark';
  const stylesMap = NOTE_COLOR_STYLES[currentTheme] || NOTE_COLOR_STYLES['dark'];
  return stylesMap[colorVal] || stylesMap['rgba(13, 18, 36, 0.45)'];
};

export default function Notes() {
  const {
    notes,
    goals,
    tasks,
    addNote,
    updateNote,
    deleteNote,
    theme
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [layout, setLayout] = useState('grid'); // 'grid' or 'list'

  const handleCreateNote = () => {
    addNote({
      title: '',
      content: '',
      tags: [],
      goalId: null,
      taskId: null,
      color: 'rgba(13, 18, 36, 0.45)'
    });
  };

  const filteredNotes = notes.filter((note) => {
    const query = searchQuery.toLowerCase();
    const matchesTitle = note.title?.toLowerCase().includes(query);
    const matchesContent = note.content?.toLowerCase().includes(query);
    const matchesTags = note.tags?.some(tag => tag.toLowerCase().includes(query));
    return matchesTitle || matchesContent || matchesTags;
  });

  return (
    <div className="notes-view-keep" style={{ display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
      
      {/* Search and Layout Header Bar */}
      <div className="notes-header-bar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', gap: '1.5rem' }}>
        <div>
          <h1 className="page-title">Notes</h1>
          <p className="page-subtitle">Instantly jot down thoughts and link them to your goals and tasks.</p>
        </div>

        {/* Center Search Input */}
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center', maxWidth: '500px' }}>
          <div className="keep-search-box" style={{
            display: 'flex',
            alignItems: 'center',
            background: 'rgba(13, 18, 36, 0.55)',
            border: '1px solid var(--border-color)',
            borderRadius: '24px',
            padding: '0.45rem 1.25rem',
            width: '100%',
            gap: '0.75rem',
            transition: 'all 0.2s'
          }}>
            <SearchIcon size={18} style={{ color: 'var(--text-secondary)' }} />
            <input
              type="text"
              placeholder="Search notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'var(--text-primary)',
                fontSize: '0.925rem',
                width: '100%',
                fontFamily: 'var(--font-sans)'
              }}
            />
          </div>
        </div>

        {/* Layout Toggle Button */}
        <button
          onClick={() => setLayout(layout === 'grid' ? 'list' : 'grid')}
          className="btn btn-secondary"
          style={{ padding: '0.55rem', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '10px' }}
          title={layout === 'grid' ? 'Switch to List View' : 'Switch to Grid View'}
        >
          {layout === 'grid' ? <LayoutListIcon size={16} /> : <LayoutGridIcon size={16} />}
        </button>
      </div>

      {/* Notes Container */}
      <div className="notes-cards-container" style={{ flex: 1, paddingBottom: '5rem' }}>
        {filteredNotes.length === 0 ? (
          <div className="glass-panel" style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '4rem 2rem',
            textAlign: 'center',
            color: 'var(--text-secondary)'
          }}>
            <NotesIcon size={48} style={{ opacity: 0.3, marginBottom: '1.25rem' }} />
            <p style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
              {searchQuery ? 'No notes match your search' : 'No notes written yet'}
            </p>
            {searchQuery && (
              <p style={{ fontSize: '0.825rem', maxWidth: '280px' }}>
                Try matching tags, keywords, or title names.
              </p>
            )}
          </div>
        ) : (
          <div
            className={`notes-cards-wrapper ${layout}-layout`}
            style={layout === 'grid' ? {
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
              gap: '1.25rem'
            } : {
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem',
              maxWidth: '800px',
              margin: '0 auto',
              width: '100%'
            }}
          >
            {filteredNotes.map((note) => {
              const styles = getNoteStyles(note.color, theme);
              return (
                <div
                  key={note.id}
                  className="keep-note-card glass-panel"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    background: styles.background,
                    border: '1px solid',
                    borderColor: styles.borderColor,
                    borderRadius: '16px',
                    padding: '1.25rem',
                    transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                    position: 'relative',
                    overflow: 'hidden',
                    boxShadow: theme === 'light' ? '0 4px 12px rgba(0, 0, 0, 0.03)' : '0 8px 24px rgba(0, 0, 0, 0.15)'
                  }}
                >
                  {/* Neon Glow / Dark Overlay Effect */}
                  <div style={{
                    position: 'absolute',
                    top: '-30px',
                    right: '-30px',
                    width: '90px',
                    height: '90px',
                    background: `radial-gradient(circle, ${styles.glowColor} 0%, transparent 70%)`,
                    zIndex: 0,
                    pointerEvents: 'none'
                  }} />
                  
                  {/* Note Editable Content Area */}
                  <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <input
                      type="text"
                      className="note-card-title-input"
                      value={note.title}
                      onChange={(e) => updateNote(note.id, { title: e.target.value })}
                      placeholder="Title"
                      style={{
                        background: 'transparent',
                        border: 'none',
                        outline: 'none',
                        fontSize: '1.1rem',
                        fontWeight: 600,
                        color: styles.textColor,
                        width: '100%',
                        marginBottom: '0.65rem',
                        fontFamily: 'var(--font-display)'
                      }}
                    />

                    <textarea
                      className="note-card-content-textarea"
                      value={note.content}
                      onChange={(e) => updateNote(note.id, { content: e.target.value })}
                      placeholder="Take a note..."
                      style={{
                        background: 'transparent',
                        border: 'none',
                        outline: 'none',
                        fontSize: '0.9rem',
                        lineHeight: '1.55',
                        color: styles.textSecondaryColor,
                        width: '100%',
                        resize: 'none',
                        minHeight: '110px',
                        fontFamily: 'var(--font-sans)',
                        flex: 1
                      }}
                    />
                  </div>

                  {/* Metadata and Link section */}
                  <div style={{ marginTop: '1rem', borderTop: '1px solid rgba(255, 255, 255, 0.04)', paddingTop: '0.75rem' }}>
                    
                    {/* Tags input row */}
                    {note.tags && note.tags.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', marginBottom: '0.5rem' }}>
                        {note.tags.map((tag, idx) => (
                          <span
                            key={idx}
                            style={{
                              fontSize: '0.65rem',
                              background: 'rgba(166, 92, 240, 0.08)',
                              color: 'var(--accent-purple)',
                              border: '1px solid rgba(166, 92, 240, 0.2)',
                              borderRadius: '4px',
                              padding: '0.1rem 0.35rem',
                              fontWeight: 500,
                              textTransform: 'uppercase',
                              letterSpacing: '0.02em'
                            }}
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.75rem' }}>
                      <span style={{ fontSize: '0.75rem', color: styles.textMutedColor, fontWeight: 500 }}>Tags:</span>
                      <input
                        type="text"
                        className="note-card-tags-input"
                        value={note.tags ? note.tags.join(', ') : ''}
                        onChange={(e) => updateNote(note.id, { tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) })}
                        placeholder="general, capture"
                        style={{
                          background: 'transparent',
                          border: 'none',
                          outline: 'none',
                          fontSize: '0.75rem',
                          color: 'var(--accent-purple)',
                          width: '100%',
                          fontFamily: 'var(--font-sans)',
                          padding: 0
                        }}
                      />
                    </div>

                    {/* Linking Selectors Row */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.75rem' }}>
                      <div>
                        <select
                          value={note.goalId || ''}
                          onChange={(e) => updateNote(note.id, { goalId: e.target.value || null })}
                          className="form-control"
                          style={{
                            width: '100%',
                            padding: '0.2rem 0.4rem',
                            fontSize: '0.725rem',
                            cursor: 'pointer'
                          }}
                        >
                          <option value="" style={{ color: 'var(--text-primary)', background: 'var(--bg-panel-solid)' }}>-- Link Goal --</option>
                          {goals.map((g) => (
                            <option key={g.id} value={g.id} style={{ color: 'var(--text-primary)', background: 'var(--bg-panel-solid)' }}>{g.title}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <select
                          value={note.taskId || ''}
                          onChange={(e) => updateNote(note.id, { taskId: e.target.value || null })}
                          className="form-control"
                          style={{
                            width: '100%',
                            padding: '0.2rem 0.4rem',
                            fontSize: '0.725rem',
                            cursor: 'pointer'
                          }}
                        >
                          <option value="" style={{ color: 'var(--text-primary)', background: 'var(--bg-panel-solid)' }}>-- Link Task --</option>
                          {tasks.map((t) => (
                            <option key={t.id} value={t.id} style={{ color: 'var(--text-primary)', background: 'var(--bg-panel-solid)' }}>{t.title}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Note Footer: Date & Toolbar Actions */}
                    <div className="keep-note-card-footer" style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '0.725rem',
                      color: styles.textMutedColor
                    }}>
                      <span>Created: {note.createdAt || 'Today'}</span>

                      <div className="note-card-actions" style={{ display: 'flex', alignItems: 'center', gap: '0.50rem' }}>
                        {/* Hover-reveal Color dots */}
                        <div className="keep-color-palette" style={{ display: 'flex', gap: '4px' }}>
                          {NOTE_COLORS.map((colorObj) => (
                            <button
                              key={colorObj.value}
                              onClick={() => updateNote(note.id, { color: colorObj.value })}
                              style={{
                                width: '10px',
                                height: '10px',
                                borderRadius: '50%',
                                background: colorObj.value === 'rgba(13, 18, 36, 0.45)' ? '#222736' : colorObj.value.replace('0.25', '1').replace('0.2', '1').replace('0.3', '1'),
                                border: note.color === colorObj.value ? (theme === 'light' ? '1px solid #000' : '1px solid #fff') : '1px solid transparent',
                                cursor: 'pointer',
                                padding: 0
                              }}
                              title={colorObj.name}
                            />
                          ))}
                        </div>

                        <button
                          className="btn btn-danger"
                          onClick={() => deleteNote(note.id)}
                          style={{
                            padding: '0.25rem 0.4rem',
                            borderRadius: '6px',
                            fontSize: '0.7rem',
                            background: 'rgba(244, 63, 94, 0.1)',
                            border: '1px solid rgba(244, 63, 94, 0.2)',
                            color: 'var(--accent-rose)'
                          }}
                          title="Delete Note"
                        >
                          <TrashIcon size={12} />
                        </button>
                      </div>
                    </div>

                  </div>
                  
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Pulsing Floating Action Plus Button */}
      <button
        onClick={handleCreateNote}
        className="keep-floating-add-btn"
        style={{
          position: 'fixed',
          bottom: '2.5rem',
          right: '2.5rem',
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--accent-purple) 0%, var(--accent-cyan) 100%)',
          color: '#ffffff',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 25px rgba(157, 78, 221, 0.4)',
          zIndex: 99,
          transition: 'transform 0.2s, box-shadow 0.2s'
        }}
        title="Add New Note"
      >
        <PlusIcon size={24} />
      </button>

    </div>
  );
}

