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

// Un color distinto por estado, para que el ojo detecte el avance de un vistazo.
const ESTADO_SELECT: Record<EstadoPostulacion, string> = {
  APLICADO: "border-sky-400/40 bg-sky-500/10 text-sky-300",
  ENTREVISTA: "border-amber-400/40 bg-amber-500/10 text-amber-300",
  RECHAZADO: "border-brand/40 bg-brand/10 text-brand",
  OFERTA: "border-emerald-400/40 bg-emerald-500/10 text-emerald-300",
};

const ESTADO_BORDE: Record<EstadoPostulacion, string> = {
  APLICADO: "border-l-sky-400",
  ENTREVISTA: "border-l-amber-400",
  RECHAZADO: "border-l-brand",
  OFERTA: "border-l-emerald-400",
};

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
    <main className="mx-auto min-h-screen max-w-2xl px-4 py-8 sm:px-8">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-brand" />
          <h1 className="text-xl font-bold sm:text-2xl">Seguimiento de Postulaciones</h1>
        </div>

        {status === "authenticated" && (
          <div className="flex items-center gap-3 text-sm">
            <p className="text-foreground/70">{session.user?.name}</p>
            <button
              onClick={() => signOut()}
              className="text-foreground/70 underline-offset-2 hover:text-brand hover:underline"
            >
              Cerrar sesión
            </button>
          </div>
        )}
      </div>

      {status === "unauthenticated" && (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-8 text-center">
          <p className="text-foreground/70">Inicia sesión para llevar el registro de tus postulaciones.</p>
          <button
            onClick={() => signIn("google")}
            className="rounded bg-brand px-4 py-2 font-medium text-white transition-colors hover:bg-brand/90"
          >
            Iniciar sesión con Google
          </button>
        </div>
      )}

      {status === "authenticated" && (
        <>
          <form
            onSubmit={handleSubmit}
            className="mb-8 grid grid-cols-1 gap-3 rounded-lg border border-white/10 bg-white/5 p-4 sm:grid-cols-2"
          >
            <input
              value={empresa}
              onChange={(e) => setEmpresa(e.target.value)}
              placeholder="Empresa"
              required
              className="rounded border border-white/15 bg-transparent p-2 placeholder:text-foreground/40 focus:border-brand focus:outline-none"
            />
            <input
              value={cargo}
              onChange={(e) => setCargo(e.target.value)}
              placeholder="Cargo"
              required
              className="rounded border border-white/15 bg-transparent p-2 placeholder:text-foreground/40 focus:border-brand focus:outline-none"
            />
            <select
              value={estado}
              onChange={(e) => setEstado(e.target.value as EstadoPostulacion)}
              className="rounded border border-white/15 bg-transparent p-2 focus:border-brand focus:outline-none"
            >
              {ESTADOS.map((e) => (
                <option key={e} value={e} className="bg-background text-foreground">
                  {e}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={fechaPostulacion}
              onChange={(e) => setFechaPostulacion(e.target.value)}
              required
              className="rounded border border-white/15 bg-transparent p-2 focus:border-brand focus:outline-none"
            />
            <button
              type="submit"
              className="rounded bg-brand px-4 py-2 font-medium text-white transition-colors hover:bg-brand/90 sm:col-span-2"
            >
              Agregar postulación
            </button>
          </form>

          {cargando ? (
            <div className="flex items-center justify-center gap-2 py-10 text-foreground/60">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-foreground/30 border-t-brand" />
              Cargando...
            </div>
          ) : postulaciones.length === 0 ? (
            <div className="rounded-lg border border-dashed border-white/15 py-10 text-center text-foreground/60">
              No tienes postulaciones todavía. Agrega la primera arriba.
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {postulaciones.map((p) => (
                <li
                  key={p.id}
                  className={`flex flex-col gap-3 rounded-lg border border-white/10 border-l-4 bg-white/5 p-3 sm:flex-row sm:items-center sm:justify-between ${ESTADO_BORDE[p.estado]}`}
                >
                  <div>
                    <p className="font-semibold">{p.empresa}</p>
                    <p className="text-sm text-foreground/60">{p.cargo}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={p.estado}
                      onChange={(e) => cambiarEstado(p.id, e.target.value as EstadoPostulacion)}
                      className={`rounded border p-1 text-sm ${ESTADO_SELECT[p.estado]}`}
                    >
                      {ESTADOS.map((e) => (
                        <option key={e} value={e} className="bg-background text-foreground">
                          {e}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => eliminar(p.id)}
                      className="text-sm text-foreground/50 hover:text-brand"
                    >
                      Eliminar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </main>
  );
}
