import { useNavigate, useLocation } from 'react-router-dom';

interface NavbarProps {
  showSaveButton?: boolean;
  onSave?: () => void;
  isSaving?: boolean;
  workflowName?: string;
  onWorkflowNameChange?: (name: string) => void;
  nodeCount?: number;
  edgeCount?: number;
}

export function Navbar({ 
  showSaveButton, 
  onSave, 
  isSaving,
  workflowName,
  onWorkflowNameChange,
  nodeCount,
  edgeCount
}: NavbarProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/auth');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      height: '64px',
      background: 'rgba(15, 15, 15, 0.95)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      zIndex: 1000,
      backdropFilter: 'blur(10px)'
    }}>
      {/* Left Section */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
        <div style={{
          fontSize: '20px',
          fontWeight: '700',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{ color: '#22c55e' }}>⚡</span>
          AI Trading Bot
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => navigate('/dashboard')}
            style={{
              padding: '8px 16px',
              background: isActive('/dashboard') ? 'rgba(34, 197, 94, 0.15)' : 'transparent',
              border: isActive('/dashboard') ? '1px solid rgba(34, 197, 94, 0.3)' : '1px solid transparent',
              borderRadius: '8px',
              color: isActive('/dashboard') ? '#22c55e' : 'rgba(255, 255, 255, 0.7)',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              if (!isActive('/dashboard')) {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
              }
            }}
            onMouseLeave={(e) => {
              if (!isActive('/dashboard')) {
                e.currentTarget.style.background = 'transparent';
              }
            }}
          >
            Dashboard
          </button>

          <button
            onClick={() => navigate('/workflow/new')}
            style={{
              padding: '8px 16px',
              background: isActive('/workflow/new') ? 'rgba(34, 197, 94, 0.15)' : 'transparent',
              border: isActive('/workflow/new') ? '1px solid rgba(34, 197, 94, 0.3)' : '1px solid transparent',
              borderRadius: '8px',
              color: isActive('/workflow/new') ? '#22c55e' : 'rgba(255, 255, 255, 0.7)',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              if (!isActive('/workflow/new')) {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
              }
            }}
            onMouseLeave={(e) => {
              if (!isActive('/workflow/new')) {
                e.currentTarget.style.background = 'transparent';
              }
            }}
          >
            Create Workflow
          </button>
        </div>
      </div>

      {/* Center Section - Workflow Name Input (only on create workflow page) */}
      {showSaveButton && onWorkflowNameChange && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <input
            type="text"
            placeholder="Enter workflow name..."
            value={workflowName}
            onChange={(e) => onWorkflowNameChange(e.target.value)}
            style={{
              padding: '10px 16px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '8px',
              color: 'white',
              fontSize: '14px',
              width: '300px',
              outline: 'none'
            }}
          />
          {nodeCount !== undefined && edgeCount !== undefined && (
            <span style={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '14px' }}>
              {nodeCount} nodes, {edgeCount} connections
            </span>
          )}
        </div>
      )}

      {/* Right Section */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {showSaveButton && onSave && (
          <button
            onClick={onSave}
            disabled={isSaving}
            style={{
              padding: '10px 24px',
              background: isSaving ? 'rgba(34, 197, 94, 0.3)' : '#22c55e',
              border: 'none',
              borderRadius: '8px',
              color: 'white',
              cursor: isSaving ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              fontWeight: '600',
              transition: 'all 0.2s'
            }}
          >
            {isSaving ? 'Saving...' : '💾 Save Workflow'}
          </button>
        )}

        <button
          onClick={handleLogout}
          style={{
            padding: '8px 16px',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '8px',
            color: '#ef4444',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
          }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
