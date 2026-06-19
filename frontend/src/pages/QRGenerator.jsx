import React, { useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const empty = {
  nombres: '', ape_paterno: '', ape_materno: '', fecha_nacimiento: '',
  sexo: '', tipo_sangre: '', nacionalidad: '', tipo_documento: 'DNI', nro_documento: '',
};

export default function QRGenerator() {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [created, setCreated] = useState(null); // { id, qr_token }
  const [loading, setLoading] = useState(false);
  const { logout, user } = useAuth();

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/qr', form);
      setCreated(data);
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo registrar a la persona.');
    } finally {
      setLoading(false);
    }
  }

  const qrImageUrl = created
    ? `${(import.meta.env.VITE_API_URL || 'http://localhost:4000/api')}/qr/${created.id}`
    : null;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="font-semibold text-slate-800">Panel administrador — {user?.usuario}</h1>
          <button onClick={logout} className="text-sm text-red-600 hover:underline">Cerrar sesión</button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Registrar paciente y generar QR</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input required placeholder="Nombres" value={form.nombres} onChange={update('nombres')} className="input" />
            <input placeholder="Apellido paterno" value={form.ape_paterno} onChange={update('ape_paterno')} className="input" />
            <input placeholder="Apellido materno" value={form.ape_materno} onChange={update('ape_materno')} className="input" />
            <input type="date" placeholder="Fecha de nacimiento" value={form.fecha_nacimiento} onChange={update('fecha_nacimiento')} className="input" />
            <select value={form.sexo} onChange={update('sexo')} className="input">
              <option value="">Sexo</option>
              <option>Masculino</option>
              <option>Femenino</option>
              <option>Otro</option>
            </select>
            <input placeholder="Tipo de sangre (ej. O+)" value={form.tipo_sangre} onChange={update('tipo_sangre')} className="input" />
            <input placeholder="Nacionalidad" value={form.nacionalidad} onChange={update('nacionalidad')} className="input" />
            <input placeholder="Tipo de documento" value={form.tipo_documento} onChange={update('tipo_documento')} className="input" />
            <input required placeholder="N° de documento" value={form.nro_documento} onChange={update('nro_documento')} className="input sm:col-span-2" />

            {error && <p className="text-sm text-red-600 sm:col-span-2">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="sm:col-span-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium py-2.5 rounded-lg transition"
            >
              {loading ? 'Guardando...' : 'Registrar y generar QR'}
            </button>
          </form>
        </div>

        {created && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 text-center print:shadow-none print:border-0">
            <h3 className="text-base font-semibold text-slate-800 mb-3">QR del paciente</h3>
            <img src={qrImageUrl} alt="Código QR del paciente" className="mx-auto w-56 h-56" />
            <p className="text-xs text-slate-400 mt-3 break-all">ID: {created.id}</p>
            <button
              onClick={() => window.print()}
              className="mt-4 px-4 py-2 text-sm bg-slate-800 hover:bg-slate-900 text-white rounded-lg print:hidden"
            >
              Imprimir QR
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
