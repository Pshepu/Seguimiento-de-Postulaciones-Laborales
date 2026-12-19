
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

const CrearPostulacionSchema = z.object({
  empresa: z.string().min(1),
  cargo: z.string().min(1),
  estado: z.enum(["APLICADO", "ENTREVISTA", "RECHAZADO", "OFERTA"]),
  notas: z.string().optional(),
  linkOferta: z.string().url().optional(),
  fechaPostulacion: z.coerce.date(),
  sueldoEstimado: z.number().int().optional(),
});

export async function GET() {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    }

    const postulaciones = await prisma.postulacion.findMany({
    where: { usuarioId: session.user.id },
    orderBy: { fechaPostulacion: "desc" },
    });
    return NextResponse.json(postulaciones);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = CrearPostulacionSchema.safeParse(body);

 if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
}

const postulacion = await prisma.postulacion.create({
    data: {
        ...parsed.data,
        usuarioId: session.user.id,
    },
});
return NextResponse.json(postulacion, { status: 201 });

}