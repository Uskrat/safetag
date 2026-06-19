import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-bold text-2xl mb-4">
          +
        </div>
        <h1 className="text-2xl font-bold text-slate-800 mb-2">MediQR</h1>
        <p className="text-slate-500 mb-6">
          Escanea el código QR de un paciente para acceder a su información médica de emergencia.
        </p>

        {isAuthenticated ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-600">Sesión iniciada como <strong>{user?.usuario}</strong> ({user?.rol})</p>
            {user?.rol === 'admin' && (
              <Link to="/admin" className="block bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg">
                Ir al panel de administración
              </Link>
            )}
            <button onClick={logout} className="block w-full text-sm text-red-600 hover:underline">
              Cerrar sesión
            </button>
          </div>
        ) : (
          <Link to="/login" className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg">
            Iniciar sesión
          </Link>
        )}
      </div>
    </div>
  );
}
