import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ReactFlow, 
  applyNodeChanges, 
  applyEdgeChanges, 
  addEdge,
  Node,
  Edge,
  NodeChange,
  EdgeChange,
  Connection
} from '@xyflow/react';
import { Sidebar } from './Sidebar';
import { PriceTriggerModal } from './PriceTriggerModal';
import { TimerTriggerModal } from './TimerTriggerModal';
import { ActionModal } from './ActionModal';
import { Navbar } from './Navbar';
import { api } from '../utils/http';

export function FlowComponent() {
    const navigate = useNavigate();
    const [nodes, setNodes] = useState<Node[]>([]);
    const [edges, setEdges] = useState<Edge[]>([]);
    const [showPriceModal, setShowPriceModal] = useState(false);
    const [showTimerModal, setShowTimerModal] = useState(false);
    const [showActionModal, setShowActionModal] = useState(false);
    const [selectedActionType, setSelectedActionType] = useState('');
    const [workflowName, setWorkflowName] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const onNodesChange = useCallback(
    (changes: NodeChange[]) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    []
  );

  const addNode = (type: "action" | "trigger", kind: string, config?: any) => {
    const label = kind === 'price-trigger' 
      ? `Price: ${config?.amount} ${config?.cryptocurrency}`
      : kind === 'timer-trigger'
      ? `Timer: ${config?.time}`
      : type === 'action'
      ? `${kind}: ${config?.position?.toUpperCase()} ${config?.quantity} ${config?.currency}`
      : kind;

    const newNode: Node = {
      id: `${Date.now()}`,
      position: { x: Math.random() * 400, y: Math.random() * 400 },
      data: { label, type, kind, config }
    };
    setNodes((nds) => [...nds, newNode]);
  };

  const handlePriceSubmit = (config: { amount: string; cryptocurrency: string }) => {
    addNode('trigger', 'price-trigger', config);
    setShowPriceModal(false);
  };

  const handleTimerSubmit = (config: { time: string }) => {
    addNode('trigger', 'timer-trigger', config);
    setShowTimerModal(false);
  };

  const handleActionClick = (kind: string) => {
    setSelectedActionType(kind);
    setShowActionModal(true);
  };

  const handleActionSubmit = (config: { position: string; currency: string; quantity: string }) => {
    addNode('action', selectedActionType, config);
    setShowActionModal(false);
  };

  const hasTrigger = nodes.some((node) => 
    node.data.type === 'trigger' || 
    node.data.kind === 'price-trigger' || 
    node.data.kind === 'timer-trigger'
  );

  const onNodeDoubleClick = useCallback(
    (_event: React.MouseEvent, node: Node) => {
      setNodes((nds) => nds.filter((n) => n.id !== node.id));
      setEdges((eds) => eds.filter((e) => e.source !== node.id && e.target !== node.id));
    },
    []
  );

  const handleSaveWorkflow = async () => {
    if (!workflowName.trim()) {
      alert('Please enter a workflow name');
      return;
    }

    if (nodes.length === 0) {
      alert('Please add at least one node to the workflow');
      return;
    }

    try {
      setIsSaving(true);
      const token = localStorage.getItem('token');
      
      if (!token) {
        alert('Please sign in first');
        navigate('/auth');
        return;
      }

      // Get userId from token (you can also store it separately)
      const tokenData = JSON.parse(atob(token.split('.')[1]));
      const userId = tokenData.userId;

      await api.request('/workflows', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          userId,
          name: workflowName,
          nodes: nodes.map(node => ({
            id: node.id,
            type: node.data.kind || node.data.type,
            position: node.position,
            data: {
              kind: node.data.type === 'trigger' ? 'TRIGGER' : 'ACTION',
              title: node.data.label
            },
            metadata: node.data.config
          })),
          edges,
          isActive: true
        })
      });

      alert('Workflow saved successfully!');
      navigate('/dashboard');
    } catch (error: any) {
      console.error('Error saving workflow:', error);
      alert('Failed to save workflow: ' + (error.message || 'Unknown error'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      {/* Navbar */}
      <Navbar 
        showSaveButton={true}
        onSave={handleSaveWorkflow}
        isSaving={isSaving}
        workflowName={workflowName}
        onWorkflowNameChange={setWorkflowName}
        nodeCount={nodes.length}
        edgeCount={edges.length}
      />

      {/* ReactFlow Canvas */}
      <div style={{ paddingTop: '64px', height: 'calc(100vh - 64px)' }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeDoubleClick={onNodeDoubleClick}
          fitView
        />
      </div>
      
      <Sidebar 
        onTimerClick={() => setShowTimerModal(true)}
        onPriceClick={() => setShowPriceModal(true)}
        onActionClick={handleActionClick}
        actionsDisabled={!hasTrigger}
      />

      <PriceTriggerModal
        isOpen={showPriceModal}
        onClose={() => setShowPriceModal(false)}
        onSubmit={handlePriceSubmit}
      />

      <TimerTriggerModal
        isOpen={showTimerModal}
        onClose={() => setShowTimerModal(false)}
        onSubmit={handleTimerSubmit}
      />

      <ActionModal
        isOpen={showActionModal}
        onClose={() => setShowActionModal(false)}
        onSubmit={handleActionSubmit}
        actionType={selectedActionType}
      />
    </div>
  );
}
  