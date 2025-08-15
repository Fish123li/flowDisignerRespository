import logo from './logo.svg';
import './App.css';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgetPage from './pages/ForgetPage';
import FlowManagement from './pages/FlowManagement';
import FlowEditor from './pages/FlowEditor';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/flow-editor" replace />} />
        <Route path="/login" element={<LoginPage/>}/>
        <Route path="/register" element={<RegisterPage/>}/>
        <Route path="/forget" element={<ForgetPage/>}/>
        <Route path="/flow-management" element={<FlowManagement/>}/>
        <Route path="/flow-editor" element={<FlowEditor/>}/>
      </Routes>
    </Router>
  );
}

export default App;
