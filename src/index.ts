import Fastify from "fastify";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import path from "path";
import fs from "fs";
import { pipeline } from "stream/promises";
import { readXlsx } from "./read-xlsx";
import { buildJourneys } from "./journeys.service";
import { Journey } from "./types/journey";

const app = Fastify({ logger: true });

app.register(cors, {
  origin: "*",
});

app.register(multipart, {
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
});

let cachedJourneys: Journey[] | null = null;

// Healthcheck
app.get("/health", async () => {
  return { status: "ok" };
});

// Upload do XLSX
app.post("/journeys/upload", async (request, reply) => {
  if (!request.isMultipart()) {
    return reply
      .status(415)
      .send({ error: "Content-Type deve ser multipart/form-data" });
  }

  const data = await request.file();

  if (!data) {
    return reply.status(400).send({ error: "Arquivo não enviado" });
  }

  // valida extensão do arquivo
  if (!data.filename.toLowerCase().endsWith(".xlsx")) {
    return reply.status(400).send({
      error: "Arquivo inválido. Envie um arquivo no formato .xlsx",
    });
  }

  const uploadDir = path.resolve(__dirname, "..", "uploads");
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const filePath = path.join(uploadDir, data.filename);

  await pipeline(data.file, fs.createWriteStream(filePath));

  try {
    const rawEvents = await readXlsx(filePath);
    const journeys = buildJourneys(rawEvents);

    cachedJourneys = journeys;

    fs.unlinkSync(filePath);

    return {
      message: "Arquivo processado com sucesso",
      total: journeys.length,
    };
  } catch (error) {
    app.log.error(error);
    return reply.status(500).send({ error: "Erro ao processar arquivo" });
  }
});

// GET /journeys -> retorna jornadas processadas com paginação
app.get("/journeys", async (request, reply) => {
  if (!cachedJourneys) {
    return reply.status(400).send({
      error:
        "Nenhuma jornada processada ainda. Faça upload do arquivo primeiro.",
    });
  }

  // Extrai limit e offset dos query parameters
  const query = request.query as { limit?: string; offset?: string };
  const limit = Math.max(1, parseInt(query.limit || "10"));
  const offset = Math.max(0, parseInt(query.offset || "0"));

  // Valida valores
  if (isNaN(limit) || isNaN(offset)) {
    return reply.status(400).send({
      error: "Query parameters 'limit' e 'offset' devem ser números válidos",
    });
  }

  const total = cachedJourneys.length;
  const paginatedJourneys = cachedJourneys.slice(offset, offset + limit);

  return {
    journeys: paginatedJourneys,
    pagination: {
      limit,
      offset,
      total,
      returned: paginatedJourneys.length,
    },
  };
});

app.listen({ port: 3000, host: "0.0.0.0" }).then(() => {
  console.log("🚀 API Fastify rodando em http://localhost:3000");
});
