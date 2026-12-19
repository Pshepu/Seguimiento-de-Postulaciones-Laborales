"use client";

import { useEffect, useState } from "react";
import { useSession, signIn, signOut } from "next-auth/react";

type EstadoPostulacion = "APLICADO" | "ENTREVISTA" | "RECHAZADO" | "OFERTA";

interface Postulacion {
  id: string;
  empresa: string;
  cargo: string;
  estado: EstadoPostulacion;
  notas: string | null;
  linkOferta: string | null;
  fechaPostulacion: string;
  sueldoEstimado: number | null;
  creadoEn: string;
  actualizadoEn: string;
}

const ESTADOS: EstadoPostulacion[] = ["APLICADO", "ENTREVISTA", "RECHAZADO", "OFERTA"];

export default function Home() {
  const { data: session, status } = useSession();
  const [postulaciones, setPostulaciones] = useState<Postulacion[]>([]);
  const [cargando, setCargando] = useState(true);

  const [empresa, setEmpresa] = useState("");
  const [cargo, setCargo] = useState("");
  const [estado, setEstado] = useState<EstadoPostulacion>("APLICADO");
  const [fechaPostulacion, setFechaPostulacion] = useState("");

  async function cargarPostulaciones() {
    const res = await fetch("/api/postulaciones");
    if (!res.ok) {
      setPostulaciones([]);
      setCargando(false);
      return;
    }
    const data = await res.json();
    setPostulaciones(data);
    setCargando(false);
  }

  useEffect(() => {
    if (status === "authenticated") {
      cargarPostulaciones();
    } else if (status === "unauthenticated") {
      setCargando(false);
    }
  }, [status]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    await fetch("/api/postulaciones", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ empresa, cargo, estado, fechaPostulacion }),
    });

    setEmpresa("");
    setCargo("");
    setEstado("APLICADO");
    setFechaPostulacion("");

    cargarPostulaciones();
  }

  async function cambiarEstado(id: string, nuevoEstado: EstadoPostulacion) {
    await fetch(`/api/postulaciones/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado: nuevoEstado }),
    });

    cargarPostulaciones();
  }

  async function eliminar(id: string) {
    await fetch(`/api/postulaciones/${id}`, { method: "DELETE" });
    cargarPostulaciones();
  }

  return (
    <main className="mx-auto max-w-2xl p-8">
      {status === "unauthenticated" && (
        <button
          onClick={() => signIn("google")}
          className="mb-4 rounded bg-black px-4 py-2 text-white"
        >
          Iniciar sesión con Google
        </button>
      )}
      {status === "authenticated" && (
        <div className="mb-4 flex items-center justify-between">
          <p>Hola, {session.user?.name}</p>
          <button onClick={() => signOut()} className="text-sm text-red-600">
            Cerrar sesión
          </button>
        </div>
      )}
      <h1 className="mb-6 text-2xl font-bold">Seguimiento de Postulaciones</h1>

      <form onSubmit={handleSubmit} className="mb-8 flex flex-col gap-3 rounded-lg border p-4">
        <input
          value={empresa}
          onChange={(e) => setEmpresa(e.target.value)}
          placeholder="Empresa"
          required
          className="rounded border p-2"
        />
        <input
          value={cargo}
          onChange={(e) => setCargo(e.target.value)}
          placeholder="Cargo"
          required
          className="rounded border p-2"
        />
        <select
          value={estado}
          onChange={(e) => setEstado(e.target.value as EstadoPostulacion)}
          className="rounded border p-2"
        >
          {ESTADOS.map((e) => (
            <option key={e} value={e}>
              {e}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={fechaPostulacion}
          onChange={(e) => setFechaPostulacion(e.target.value)}
          required
          className="rounded border p-2"
        />
        <button type="submit" className="rounded bg-black px-4 py-2 text-white">
          Agregar postulación
        </button>
      </form>

      {cargando ? (
        <p>Cargando...</p>
      ) : postulaciones.length === 0 ? (
        <p>No tienes postulaciones todavía.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {postulaciones.map((p) => (
            <li key={p.id} className="flex items-center justify-between rounded border p-3">
              <div>
                <p className="font-semibold">{p.empresa}</p>
                <p className="text-sm text-gray-500">{p.cargo}</p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={p.estado}
                  onChange={(e) => cambiarEstado(p.id, e.target.value as EstadoPostulacion)}
                  className="rounded border p-1 text-sm"
                >
                  {ESTADOS.map((e) => (
                    <option key={e} value={e}>
                      {e}
                    </option>
                  ))}
                </select>
                <button onClick={() => eliminar(p.id)} className="text-sm text-red-600">
                  Eliminar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
