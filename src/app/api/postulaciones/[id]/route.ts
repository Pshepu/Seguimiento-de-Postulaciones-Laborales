import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const USUARIO_ID_TEMPORAL = "USUARIO-DE-PRUEBA";

const ActualizarPostulacionSchema = z.object({
  empresa: z.string().min(1).optional(),
  cargo: z.string().min(1).optional(),
  estado: z.enum(["APLICADO", "ENTREVISTA", "RECHAZADO", "OFERTA"]).optional(),
  notas: z.string().optional(),
  linkOferta: z.string().url().optional(),
  fechaPostulacion: z.coerce.date().optional(),
  sueldoEstimado: z.number().int().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const parsed = ActualizarPostulacionSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const existente = await prisma.postulacion.findFirst({
    where: { id, usuarioId: USUARIO_ID_TEMPORAL },
  });

  if (!existente) {
    return NextResponse.json({ error: "No encontrada" }, { status: 404 });
  }

  const actualizada = await prisma.postulacion.update({
    where: { id },
    data: parsed.data,
  });

  return NextResponse.json(actualizada);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const existente = await prisma.postulacion.findFirst({
    where: { id, usuarioId: USUARIO_ID_TEMPORAL },
  });

  if (!existente) {
    return NextResponse.json({ error: "No encontrada" }, { status: 404 });
  }

  await prisma.postulacion.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}
