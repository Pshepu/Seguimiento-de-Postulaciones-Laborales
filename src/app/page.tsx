"use client";

import { useEffect, useState } from "react";
import { useSession, signIn, signOut } from "next-auth/react";

type EstadoPostulacion = "APLICADO" | "ENTREVISTA" | "RECHAZADO" | "OFERTA";
type Tema = "light" | "dark";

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
  APLICADO: "border-sky-400/40 bg-sky-500/10 text-sky-600 dark:text-sky-300",
  ENTREVISTA: "border-amber-400/40 bg-amber-500/10 text-amber-600 dark:text-amber-300",
  RECHAZADO: "border-wine/40 bg-wine/10 text-wine dark:text-wine",
  OFERTA: "border-emerald-400/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
};

const ESTADO_BORDE: Record<EstadoPostulacion, string> = {
  APLICADO: "border-l-sky-400",
  ENTREVISTA: "border-l-amber-400",
  RECHAZADO: "border-l-wine",
  OFERTA: "border-l-emerald-400",
};

export default function Home() {
  const { data: session, status } = useSession();
  const [postulaciones, setPostulaciones] = useState<Postulacion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [tema, setTema] = useState<Tema>("dark");

  const [empresa, setEmpresa] = useState("");
  const [cargo, setCargo] = useState("");
  const [estado, setEstado] = useState<EstadoPostulacion>("APLICADO");
  const [fechaPostulacion, setFechaPostulacion] = useState("");
  const [linkOferta, setLinkOferta] = useState("");
  const [sueldoEstimado, setSueldoEstimado] = useState("");
  const [notas, setNotas] = useState("");

  useEffect(() => {
    const guardado = localStorage.getItem("tema");
    const inicial: Tema =
      guardado === "light" || guardado === "dark"
        ? guardado
        : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
    setTema(inicial);
    document.documentElement.classList.toggle("dark", inicial === "dark");
  }, []);

  function cambiarTema() {
    const nuevo: Tema = tema === "dark" ? "light" : "dark";
    setTema(nuevo);
    document.documentElement.classList.toggle("dark", nuevo === "dark");
    localStorage.setItem("tema", nuevo);
  }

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

    const body: Record<string, unknown> = { empresa, cargo, estado, fechaPostulacion };
    if (linkOferta.trim()) body.linkOferta = linkOferta.trim();
    if (sueldoEstimado.trim()) body.sueldoEstimado = Number(sueldoEstimado);
    if (notas.trim()) body.notas = notas.trim();

    await fetch("/api/postulaciones", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setEmpresa("");
    setCargo("");
    setEstado("APLICADO");
    setFechaPostulacion("");
    setLinkOferta("");
    setSueldoEstimado("");
    setNotas("");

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
      <div className="mb-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-wine" />
          <h1 className="text-xl font-bold sm:text-2xl">Seguimiento de Postulaciones</h1>
        </div>

        <div className="flex items-center gap-3 text-sm">
          <button
            onClick={cambiarTema}
            className="rounded-full border border-foreground/15 px-3 py-1 text-xs font-medium shadow-sm transition-colors hover:border-wine hover:text-wine"
          >
            {tema === "dark" ? "Modo claro" : "Modo oscuro"}
          </button>

          {status === "authenticated" && (
            <>
              <p className="hidden text-foreground/70 sm:block">{session.user?.name}</p>
              <button
                onClick={() => signOut()}
                className="text-foreground/70 underline-offset-2 hover:text-wine hover:underline"
              >
                Cerrar sesión
              </button>
            </>
          )}
        </div>
      </div>

      <p className="mb-6 text-sm text-foreground/60">
        Registra cada postulación laboral que haces — empresa, cargo, fecha y estado del proceso —
        para no perder el hilo de dónde vas con cada una.
      </p>

      {status === "unauthenticated" && (
        <div className="flex flex-col items-center gap-4 rounded-[2rem] border border-foreground/10 bg-foreground/5 p-10 text-center shadow-xl shadow-wine/10 backdrop-blur-sm">
          <p className="text-foreground/70">Inicia sesión para llevar el registro de tus postulaciones.</p>
          <button
            onClick={() => signIn("google")}
            className="rounded-full bg-wine px-6 py-3 font-semibold text-white shadow-lg shadow-wine/30 transition-transform hover:scale-[1.03] hover:bg-wine/90"
          >
            Iniciar sesión con Google
          </button>
        </div>
      )}

      {status === "authenticated" && (
        <>
          <form
            onSubmit={handleSubmit}
            className="mb-8 grid grid-cols-1 gap-3 rounded-[2rem] border border-foreground/10 bg-foreground/5 p-6 shadow-xl shadow-wine/10 backdrop-blur-sm sm:grid-cols-2"
          >
            <input
              value={empresa}
              onChange={(e) => setEmpresa(e.target.value)}
              placeholder="Empresa"
              required
              className="rounded-full border border-foreground/15 bg-transparent px-4 py-2 placeholder:text-foreground/40 focus:border-wine focus:outline-none"
            />
            <input
              value={cargo}
              onChange={(e) => setCargo(e.target.value)}
              placeholder="Cargo"
              required
              className="rounded-full border border-foreground/15 bg-transparent px-4 py-2 placeholder:text-foreground/40 focus:border-wine focus:outline-none"
            />
            <select
              value={estado}
              onChange={(e) => setEstado(e.target.value as EstadoPostulacion)}
              className="rounded-full border border-foreground/15 bg-transparent px-4 py-2 focus:border-wine focus:outline-none"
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
              className="rounded-full border border-foreground/15 bg-transparent px-4 py-2 focus:border-wine focus:outline-none"
            />
            <input
              type="url"
              value={linkOferta}
              onChange={(e) => setLinkOferta(e.target.value)}
              placeholder="Link de la oferta (opcional)"
              className="rounded-full border border-foreground/15 bg-transparent px-4 py-2 placeholder:text-foreground/40 focus:border-wine focus:outline-none"
            />
            <input
              type="number"
              value={sueldoEstimado}
              onChange={(e) => setSueldoEstimado(e.target.value)}
              placeholder="Sueldo estimado (opcional)"
              className="rounded-full border border-foreground/15 bg-transparent px-4 py-2 placeholder:text-foreground/40 focus:border-wine focus:outline-none"
            />
            <textarea
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              placeholder="Notas (opcional)"
              rows={2}
              className="rounded-2xl border border-foreground/15 bg-transparent px-4 py-2 placeholder:text-foreground/40 focus:border-wine focus:outline-none sm:col-span-2"
            />
            <button
              type="submit"
              className="rounded-full bg-wine px-6 py-3 font-semibold text-white shadow-lg shadow-wine/30 transition-transform hover:scale-[1.02] hover:bg-wine/90 sm:col-span-2"
            >
              Agregar postulación
            </button>
          </form>

          {cargando ? (
            <div className="flex items-center justify-center gap-2 py-10 text-foreground/60">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-foreground/30 border-t-wine" />
              Cargando...
            </div>
          ) : postulaciones.length === 0 ? (
            <div className="rounded-[2rem] border border-dashed border-foreground/15 py-10 text-center text-foreground/60">
              No tienes postulaciones todavía. Agrega la primera arriba.
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {postulaciones.map((p) => (
                <li
                  key={p.id}
                  className={`flex flex-col gap-3 rounded-[1.5rem] border border-foreground/10 border-l-4 bg-foreground/5 p-4 shadow-lg shadow-black/5 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between ${ESTADO_BORDE[p.estado]}`}
                >
                  <div>
                    <p className="font-semibold">{p.empresa}</p>
                    <p className="text-sm text-foreground/60">{p.cargo}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-foreground/50">
                      {p.sueldoEstimado != null && (
                        <span>${p.sueldoEstimado.toLocaleString("es-CL")}</span>
                      )}
                      {p.linkOferta && (
                        <a
                          href={p.linkOferta}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline-offset-2 hover:text-wine hover:underline"
                        >
                          Ver oferta
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={p.estado}
                      onChange={(e) => cambiarEstado(p.id, e.target.value as EstadoPostulacion)}
                      className={`rounded-full border px-3 py-1 text-sm ${ESTADO_SELECT[p.estado]}`}
                    >
                      {ESTADOS.map((e) => (
                        <option key={e} value={e} className="bg-background text-foreground">
                          {e}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => eliminar(p.id)}
                      className="rounded-full px-2 text-sm text-foreground/50 hover:text-wine"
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
