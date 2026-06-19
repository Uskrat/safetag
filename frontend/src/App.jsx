import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import PersonaView from './pages/PersonaView';
import QRGenerator from './pages/QRGenerator';
import ProtectedRoute from './components/ProtectedRoute';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />

      {/* Ruta a la que apunta el QR impreso: /v/:qrToken */}
      <Route
        path="/v/:qrToken"
        element={
          <ProtectedRoute>
            <PersonaView />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute adminOnly>
            <QRGenerator />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Home />} />
    </Routes>
  );
}
