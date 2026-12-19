
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const UUSARIO_ID_TEMPORAL = "USUARIO-DE-PRUEBA";

const CrearPostulacionSchema = z.object({
  empresa: z.string().min(1),
  cargo: z.string().min(1),
  estado: z.enum(["APLICADO", "ENTREVISTA", "RECHAZADO", "OFERTA"]),
  notas: z.string().optional(),
  linkOferta: z.string().url().optional(),
  fechaPostulacion: z.coerce.date(),
  sueldoEstimado: z.number().int().optional(),
});

export async function GET () {
    const postulaciones = await prisma.postulacion.findMany({
    where: { usuarioId: UUSARIO_ID_TEMPORAL},
    orderBy: { fechaPostulacion: "desc" },    
    });
    return NextResponse.json(postulaciones);
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = CrearPostulacionSchema.safeParse(body);

 if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
}

const postulacion = await prisma.postulacion.create({
    data: {
        ...parsed.data,
        usuarioId: UUSARIO_ID_TEMPORAL,
    },
});
return NextResponse.json(postulacion, { status: 201 });

}