import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

function Badge({ children, color = 'slate' }) {
  const colors = {
    red: 'bg-red-100 text-red-700 border-red-200',
    amber: 'bg-amber-100 text-amber-700 border-amber-200',
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
    blue: 'bg-blue-100 text-blue-700 border-blue-200',
  };
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${colors[color]}`}>
      {children}
    </span>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
      <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">{title}</h2>
      {children}
    </div>
  );
}

export default function PersonaView() {
  const { qrToken } = useParams();
  const { user, logout } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get(`/personas/by-token/${qrToken}`)
      .then((res) => active && setData(res.data))
      .catch((err) => active && setError(err.response?.data?.error || 'Error al cargar la ficha.'))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [qrToken]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500">Cargando ficha médica…</div>;
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-red-600 font-medium">{error}</p>
        </div>
      </div>
    );
  }

  const { persona, condiciones_medicas, alergias, medicamentos, contactos_emergencia, documentos } = data;
  const edad = persona.fecha_nacimiento
    ? Math.floor((Date.now() - new Date(persona.fecha_nacimiento)) / (365.25 * 24 * 3600 * 1000))
    : null;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500">Sesión: <span className="font-medium text-slate-700">{user?.usuario}</span></p>
          </div>
          <button onClick={logout} className="text-sm text-red-600 hover:underline">Cerrar sesión</button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-5">
        <Section title="Datos del paciente">
          <h1 className="text-2xl font-bold text-slate-800">
            {persona.nombres} {persona.ape_paterno} {persona.ape_materno}
          </h1>
          <div className="flex flex-wrap gap-2 mt-3">
            {edad !== null && <Badge color="blue">{edad} años</Badge>}
            {persona.sexo && <Badge>{persona.sexo}</Badge>}
            {persona.tipo_sangre && <Badge color="red">Tipo {persona.tipo_sangre}</Badge>}
            {persona.tipo_documento && (
              <Badge>{persona.tipo_documento}: {persona.nro_documento}</Badge>
            )}
            {persona.nacionalidad && <Badge>{persona.nacionalidad}</Badge>}
          </div>
        </Section>

        <Section title="Alergias">
          {alergias.length === 0 ? (
            <p className="text-sm text-slate-400">Sin alergias registradas.</p>
          ) : (
            <ul className="space-y-2">
              {alergias.map((a) => (
                <li key={a.id} className="flex items-start justify-between border-b last:border-0 border-slate-100 pb-2">
                  <div>
                    <p className="font-medium text-slate-700">{a.agente}</p>
                    {a.reaccion && <p className="text-sm text-slate-500">{a.reaccion}</p>}
                  </div>
                  {a.severidad && (
                    <Badge color={a.severidad.toLowerCase() === 'alta' ? 'red' : 'amber'}>{a.severidad}</Badge>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Condiciones médicas">
          {condiciones_medicas.length === 0 ? (
            <p className="text-sm text-slate-400">Sin condiciones registradas.</p>
          ) : (
            <ul className="space-y-2">
              {condiciones_medicas.map((c) => (
                <li key={c.id} className="flex items-start justify-between border-b last:border-0 border-slate-100 pb-2">
                  <div>
                    <p className="font-medium text-slate-700">{c.nombre} {c.cie10_codigo && <span className="text-slate-400 text-xs">({c.cie10_codigo})</span>}</p>
                    {c.descripcion && <p className="text-sm text-slate-500">{c.descripcion}</p>}
                  </div>
                  {c.es_critica && <Badge color="red">Crítica</Badge>}
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Medicamentos actuales">
          {medicamentos.length === 0 ? (
            <p className="text-sm text-slate-400">Sin medicamentos registrados.</p>
          ) : (
            <ul className="space-y-2">
              {medicamentos.map((m) => (
                <li key={m.id} className="flex items-start justify-between border-b last:border-0 border-slate-100 pb-2">
                  <div>
                    <p className="font-medium text-slate-700">
                      {m.nombre_generico} {m.nombre_comercial && <span className="text-slate-400">({m.nombre_comercial})</span>}
                    </p>
                    <p className="text-sm text-slate-500">{[m.dosis, m.frecuencia, m.via_administracion].filter(Boolean).join(' · ')}</p>
                  </div>
                  {m.es_critico && <Badge color="amber">Crítico</Badge>}
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Contactos de emergencia">
          {contactos_emergencia.length === 0 ? (
            <p className="text-sm text-slate-400">Sin contactos registrados.</p>
          ) : (
            <ul className="space-y-2">
              {contactos_emergencia.map((c) => (
                <li key={c.id} className="border-b last:border-0 border-slate-100 pb-2">
                  <p className="font-medium text-slate-700">{c.nombre_completo} <span className="text-slate-400 text-sm">({c.relacion})</span></p>
                  <p className="text-sm text-slate-500">{c.telefono_principal} {c.correo && `· ${c.correo}`}</p>
                </li>
              ))}
            </ul>
          )}
        </Section>

        {documentos.length > 0 && (
          <Section title="Documentos médicos">
            <ul className="space-y-2">
              {documentos.map((d) => (
                <li key={d.id} className="border-b last:border-0 border-slate-100 pb-2">
                  <p className="font-medium text-slate-700">{d.titulo || d.tipo}</p>
                  {d.description && <p className="text-sm text-slate-500">{d.description}</p>}
                </li>
              ))}
            </ul>
          </Section>
        )}

        <p className="text-xs text-center text-slate-400 pb-6">
          Este acceso ha sido registrado con fines de auditoría y seguridad.
        </p>
      </main>
    </div>
  );
}
