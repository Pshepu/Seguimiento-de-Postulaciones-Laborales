-- CreateEnum
CREATE TYPE "EstadoPostulacion" AS ENUM ('APLICADO', 'ENTREVISTA', 'RECHAZADO', 'OFERTA');

-- CreateTable
CREATE TABLE "postulacion" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "empresa" TEXT NOT NULL,
    "cargo" TEXT NOT NULL,
    "estado" "EstadoPostulacion" NOT NULL,
    "notas" TEXT,
    "linkOferta" TEXT,
    "fechaPostulacion" TIMESTAMP(3) NOT NULL,
    "sueldoEstimado" INTEGER,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "postulacion_pkey" PRIMARY KEY ("id")
);
