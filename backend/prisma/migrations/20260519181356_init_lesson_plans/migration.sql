-- CreateTable
CREATE TABLE "lesson_plans" (
    "id" SERIAL NOT NULL,
    "titulo" TEXT NOT NULL,
    "objetivo" TEXT NOT NULL,
    "ementa" TEXT NOT NULL,
    "dataPrevista" TIMESTAMP(3) NOT NULL,
    "disciplina" TEXT NOT NULL,
    "conteudos" TEXT[],
    "recursosApoio" TEXT[],
    "tags" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "lesson_plans_pkey" PRIMARY KEY ("id")
);
