import { BrowserRouter, Route, Routes } from 'react-router-dom';
import '@xyflow/react/dist/style.css';
import { FlowComponent } from './component/Flowcomponent';
import { Landing } from './pages/Landing';
import { Auth } from './pages/Auth';
import { Dashboard } from './pages/Dashboard';
import { WorkflowDetail } from './pages/WorkflowDetail';
import { WorkflowExecutions } from './pages/WorkflowExecutions';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<Landing />} />
        <Route path='/auth' element={<Auth />} />
        <Route path='/dashboard' element={<Dashboard />} />
        <Route path='/create-workflow' element={<FlowComponent />} />
        <Route path='/workflow/:id' element={<WorkflowDetail />} />
        <Route path='/workflow/:id/executions' element={<WorkflowExecutions />} />
      </Routes>
    </BrowserRouter>
  );
}



