import express, { Request, Response } from "express";
import { databaseApplicationName, initializeDatabase } from "./data-source";
import { Todo } from "./entity/Todo";

const app = express();
const port = Number(process.env.PORT ?? 4000);

app.use(express.json());

async function startMicroservice() {
  const dataSource = await initializeDatabase();
  const todoRepo = dataSource.getRepository(Todo);

  app.get("/", (_req: Request, res: Response) => {
    res.json({
      ok: true,
      service: "micro-service",
      message: "Nginx is routing traffic to the microservice.",
      routes: ["/health", "/api/info", "/api/time", "/api/todos", "/api/stats"]
    });
  });

  app.get("/health", async (_req: Request, res: Response) => {
    res.json({
      ok: dataSource.isInitialized,
      service: "micro-service",
      port,
      databaseApplicationName,
      databaseHost: process.env.DB_HOST ?? "localhost",
      databasePort: Number(process.env.DB_PORT ?? 5432)
    });
  });

  app.get("/api/info", (_req: Request, res: Response) => {
    res.json({
      name: "micro-service",
      description: "A lightweight service behind the Nginx gateway.",
      version: "1.0.0",
      database: "postgres via pgbouncer",
      databaseApplicationName
    });
  });

  app.get("/api/time", (_req: Request, res: Response) => {
    res.json({
      service: "micro-service",
      time: new Date().toISOString()
    });
  });

  app.get("/api/todos", async (_req: Request, res: Response) => {
    const todos = await todoRepo.find({ order: { id: "DESC" } });
    res.json(todos);
  });

  app.post("/api/todos", async (req: Request, res: Response) => {
    const title = String(req.body.title ?? "").trim();

    if (!title) {
      return res.status(400).json({ message: "title is required" });
    }

    const todo = todoRepo.create({ title });
    const savedTodo = await todoRepo.save(todo);
    return res.status(201).json(savedTodo);
  });

  app.get("/api/stats", async (_req: Request, res: Response) => {
    const [total, completed] = await Promise.all([
      todoRepo.count(),
      todoRepo.countBy({ completed: true })
    ]);

    return res.json({
      service: "micro-service",
      total,
      completed,
      pending: total - completed
    });
  });

  app.listen(port, () => {
    console.log(`Microservice running on ${port}`);
  });
}

startMicroservice().catch((error) => {
  console.error("Failed to start microservice", error);
  process.exit(1);
});
