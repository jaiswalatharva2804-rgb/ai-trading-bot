interface SidebarProps {
  onTimerClick: () => void;
  onPriceClick: () => void;
  onActionClick: (kind: string) => void;
  actionsDisabled?: boolean;
}

export function Sidebar({ onTimerClick, onPriceClick, onActionClick, actionsDisabled = false }: SidebarProps) {
  return (
    <div style={{
      position: 'absolute',
      right: 0,
      top: '64px',
      height: 'calc(100% - 64px)',
      width: '300px',
      background: 'linear-gradient(180deg, #0f0f0f 0%, #1a1a1a 100%)',
      boxShadow: '-8px 0 24px rgba(0, 0, 0, 0.5)',
      padding: '24px',
      overflowY: 'auto',
      zIndex: 10,
      borderLeft: '1px solid rgba(255, 255, 255, 0.1)'
    }}>
      <h2 style={{ 
        fontSize: '24px', 
        fontWeight: '700', 
        marginBottom: '8px',
        color: '#ffffff',
        letterSpacing: '-0.5px'
      }}>Trading Bot</h2>
      <p style={{
        fontSize: '13px',
        color: 'rgba(255, 255, 255, 0.5)',
        marginBottom: '32px'
      }}>Build your automated strategy</p>
      
      {/* Triggers Section */}
      <div style={{ marginBottom: '32px' }}>
        <h3 style={{ 
          fontSize: '12px', 
          fontWeight: '600', 
          color: 'rgba(255, 255, 255, 0.7)', 
          marginBottom: '12px',
          textTransform: 'uppercase',
          letterSpacing: '1px'
        }}>⚡ Triggers</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button
            onClick={onTimerClick}
            style={{
              padding: '14px 18px',
              background: 'rgba(255, 255, 255, 0.05)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '12px',
              textAlign: 'left',
              cursor: 'pointer',
              fontSize: '15px',
              fontWeight: '500',
              color: 'white',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(34, 197, 94, 0.15)';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.borderColor = 'rgba(34, 197, 94, 0.5)';
              e.currentTarget.style.boxShadow = '0 6px 12px rgba(34, 197, 94, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
              e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.3)';
            }}
          >
            🕐 Timer Trigger
          </button>
          <button
            onClick={onPriceClick}
            style={{
              padding: '14px 18px',
              background: 'rgba(255, 255, 255, 0.05)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '12px',
              textAlign: 'left',
              cursor: 'pointer',
              fontSize: '15px',
              fontWeight: '500',
              color: 'white',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.3)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(34, 197, 94, 0.15)';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.borderColor = 'rgba(34, 197, 94, 0.5)';
              e.currentTarget.style.boxShadow = '0 6px 12px rgba(34, 197, 94, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
              e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.3)';
            }}
          >
            💰 Price Trigger
          </button>
        </div>
      </div>

      {/* Actions Section */}
      <div>
        <h3 style={{ 
          fontSize: '12px', 
          fontWeight: '600', 
          color: 'rgba(255, 255, 255, 0.7)', 
          marginBottom: '12px',
          textTransform: 'uppercase',
          letterSpacing: '1px'
        }}>🎯 Actions</h3>
        {actionsDisabled && (
          <p style={{ 
            fontSize: '12px', 
            color: 'rgba(255, 255, 255, 0.5)', 
            marginBottom: '12px', 
            fontStyle: 'italic',
            background: 'rgba(255, 255, 255, 0.05)',
            padding: '8px 12px',
            borderRadius: '8px',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            ⬆️ Add a trigger first
          </p>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button
            onClick={() => !actionsDisabled && onActionClick('hyperliquid')}
            disabled={actionsDisabled}
            style={{
              padding: '14px 18px',
              background: actionsDisabled ? 'rgba(255, 255, 255, 0.02)' : 'rgba(255, 255, 255, 0.05)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '12px',
              textAlign: 'left',
              cursor: actionsDisabled ? 'not-allowed' : 'pointer',
              fontSize: '15px',
              fontWeight: '500',
              color: 'white',
              transition: 'all 0.3s ease',
              opacity: actionsDisabled ? 0.3 : 1,
              boxShadow: actionsDisabled ? 'none' : '0 4px 6px rgba(0, 0, 0, 0.3)'
            }}
            onMouseEnter={(e) => !actionsDisabled && (
              e.currentTarget.style.background = 'rgba(34, 197, 94, 0.15)',
              e.currentTarget.style.transform = 'translateY(-2px)',
              e.currentTarget.style.borderColor = 'rgba(34, 197, 94, 0.5)',
              e.currentTarget.style.boxShadow = '0 6px 12px rgba(34, 197, 94, 0.2)'
            )}
            onMouseLeave={(e) => !actionsDisabled && (
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)',
              e.currentTarget.style.transform = 'translateY(0)',
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)',
              e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.3)'
            )}
          >
            🚀 Hyperliquid
          </button>
          <button
            onClick={() => !actionsDisabled && onActionClick('backpack')}
            disabled={actionsDisabled}
            style={{
              padding: '14px 18px',
              background: actionsDisabled ? 'rgba(255, 255, 255, 0.02)' : 'rgba(255, 255, 255, 0.05)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '12px',
              textAlign: 'left',
              cursor: actionsDisabled ? 'not-allowed' : 'pointer',
              fontSize: '15px',
              fontWeight: '500',
              color: 'white',
              transition: 'all 0.3s ease',
              opacity: actionsDisabled ? 0.3 : 1,
              boxShadow: actionsDisabled ? 'none' : '0 4px 6px rgba(0, 0, 0, 0.3)'
            }}
            onMouseEnter={(e) => !actionsDisabled && (
              e.currentTarget.style.background = 'rgba(34, 197, 94, 0.15)',
              e.currentTarget.style.transform = 'translateY(-2px)',
              e.currentTarget.style.borderColor = 'rgba(34, 197, 94, 0.5)',
              e.currentTarget.style.boxShadow = '0 6px 12px rgba(34, 197, 94, 0.2)'
            )}
            onMouseLeave={(e) => !actionsDisabled && (
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)',
              e.currentTarget.style.transform = 'translateY(0)',
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)',
              e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.3)'
            )}
          >
            🎒 Backpack
          </button>
          <button
            onClick={() => !actionsDisabled && onActionClick('lighter')}
            disabled={actionsDisabled}
            style={{
              padding: '14px 18px',
              background: actionsDisabled ? 'rgba(255, 255, 255, 0.02)' : 'rgba(255, 255, 255, 0.05)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '12px',
              textAlign: 'left',
              cursor: actionsDisabled ? 'not-allowed' : 'pointer',
              fontSize: '15px',
              fontWeight: '500',
              color: 'white',
              transition: 'all 0.3s ease',
              opacity: actionsDisabled ? 0.3 : 1,
              boxShadow: actionsDisabled ? 'none' : '0 4px 6px rgba(0, 0, 0, 0.3)'
            }}
            onMouseEnter={(e) => !actionsDisabled && (
              e.currentTarget.style.background = 'rgba(34, 197, 94, 0.15)',
              e.currentTarget.style.transform = 'translateY(-2px)',
              e.currentTarget.style.borderColor = 'rgba(34, 197, 94, 0.5)',
              e.currentTarget.style.boxShadow = '0 6px 12px rgba(34, 197, 94, 0.2)'
            )}
            onMouseLeave={(e) => !actionsDisabled && (
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)',
              e.currentTarget.style.transform = 'translateY(0)',
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)',
              e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.3)'
            )}
          >
            💡 Lighter
          </button>
        </div>
      </div>
    </div>
  );
}
