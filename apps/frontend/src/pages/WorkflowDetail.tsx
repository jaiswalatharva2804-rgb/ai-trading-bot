import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../utils/http';

interface Workflow {
  _id: string;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  nodes: any[];
  edges: any[];
}

export function WorkflowDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadWorkflow();
    }
  }, [id]);

  const loadWorkflow = async () => {
    try {
      const data: any = await api.apiGetWorkflow(id!);
      setWorkflow(data.workflow);
    } catch (error) {
      console.error('Failed to load workflow:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleActive = async () => {
    if (!workflow) return;
    
    try {
      await api.apiUpdateWorkflow(workflow._id, {
        isActive: !workflow.isActive
      });
      setWorkflow({ ...workflow, isActive: !workflow.isActive });
    } catch (error) {
      console.error('Failed to toggle workflow:', error);
    }
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #0f0f0f 0%, #1a1a1a 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'rgba(255, 255, 255, 0.5)'
      }}>
        Loading...
      </div>
    );
  }

  if (!workflow) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #0f0f0f 0%, #1a1a1a 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white'
      }}>
        Workflow not found
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #0f0f0f 0%, #1a1a1a 100%)',
      padding: '40px 20px'
    }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'start',
          marginBottom: '32px'
        }}>
          <div style={{ flex: 1 }}>
            <button
              onClick={() => navigate('/dashboard')}
              style={{
                background: 'none',
                border: 'none',
                color: 'rgba(255, 255, 255, 0.5)',
                fontSize: '14px',
                cursor: 'pointer',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              ← Back to Dashboard
            </button>
            <h1 style={{
              fontSize: '36px',
              fontWeight: '700',
              color: 'white',
              marginBottom: '8px'
            }}>
              {workflow.name}
            </h1>
            <div style={{
              display: 'flex',
              gap: '16px',
              alignItems: 'center',
              fontSize: '14px',
              color: 'rgba(255, 255, 255, 0.5)'
            }}>
              <span>Created: {new Date(workflow.createdAt).toLocaleString()}</span>
              <span>•</span>
              <span>Updated: {new Date(workflow.updatedAt).toLocaleString()}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              onClick={toggleActive}
              style={{
                padding: '12px 24px',
                background: workflow.isActive ? 'rgba(239, 68, 68, 0.15)' : 'rgba(34, 197, 94, 0.15)',
                color: workflow.isActive ? '#ef4444' : '#22c55e',
                border: `1px solid ${workflow.isActive ? 'rgba(239, 68, 68, 0.3)' : 'rgba(34, 197, 94, 0.3)'}`,
                borderRadius: '10px',
                fontSize: '15px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
            >
              {workflow.isActive ? '⏸ Pause' : '▶ Activate'}
            </button>
            <button
              onClick={() => navigate(`/workflow/${workflow._id}/executions`)}
              style={{
                padding: '12px 24px',
                background: 'rgba(255, 255, 255, 0.05)',
                color: 'white',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                borderRadius: '10px',
                fontSize: '15px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              📊 View Executions
            </button>
          </div>
        </div>

        {/* Status Card */}
        <div style={{
          padding: '24px',
          background: workflow.isActive ? 'rgba(34, 197, 94, 0.1)' : 'rgba(255, 255, 255, 0.03)',
          border: `1px solid ${workflow.isActive ? 'rgba(34, 197, 94, 0.3)' : 'rgba(255, 255, 255, 0.1)'}`,
          borderRadius: '16px',
          marginBottom: '32px'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '12px'
          }}>
            <span style={{
              fontSize: '24px'
            }}>
              {workflow.isActive ? '✅' : '⭕'}
            </span>
            <h3 style={{
              fontSize: '18px',
              fontWeight: '600',
              color: 'white'
            }}>
              Workflow Status: {workflow.isActive ? 'Active' : 'Inactive'}
            </h3>
          </div>
          <p style={{
            fontSize: '14px',
            color: 'rgba(255, 255, 255, 0.6)',
            lineHeight: '1.5'
          }}>
            {workflow.isActive
              ? 'This workflow is currently monitoring for triggers and will execute trades automatically.'
              : 'This workflow is paused and will not execute any trades.'}
          </p>
        </div>

        {/* Workflow Structure */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '16px',
          padding: '32px'
        }}>
          <h3 style={{
            fontSize: '20px',
            fontWeight: '600',
            color: 'white',
            marginBottom: '24px'
          }}>
            Workflow Structure
          </h3>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            marginBottom: '24px'
          }}>
            <div style={{
              padding: '20px',
              background: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '12px',
              textAlign: 'center'
            }}>
              <div style={{
                fontSize: '32px',
                fontWeight: '700',
                color: '#22c55e',
                marginBottom: '8px'
              }}>
                {workflow.nodes?.length || 0}
              </div>
              <div style={{
                fontSize: '14px',
                color: 'rgba(255, 255, 255, 0.6)'
              }}>
                Total Nodes
              </div>
            </div>
            <div style={{
              padding: '20px',
              background: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '12px',
              textAlign: 'center'
            }}>
              <div style={{
                fontSize: '32px',
                fontWeight: '700',
                color: '#3b82f6',
                marginBottom: '8px'
              }}>
                {workflow.edges?.length || 0}
              </div>
              <div style={{
                fontSize: '14px',
                color: 'rgba(255, 255, 255, 0.6)'
              }}>
                Connections
              </div>
            </div>
          </div>

          <button
            onClick={() => navigate('/create-workflow', { state: { workflow } })}
            style={{
              width: '100%',
              padding: '14px',
              background: 'rgba(255, 255, 255, 0.05)',
              color: 'white',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '10px',
              fontSize: '15px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
            }}
          >
            ✏️ Edit Workflow
          </button>
        </div>
      </div>
    </div>
  );
}
