import express, { Request, Response } from "express";
import dotenv from "dotenv";
import { create } from "express-handlebars";
import { databaseApplicationName, initializeDatabase } from "./data-source";
import { Todo } from "./entity/Todo";

dotenv.config();

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const hbs = create({ extname: ".hbs" });
app.engine("hbs", hbs.engine);
app.set("view engine", "hbs");
app.set("views", "./src/views");

const port = Number(process.env.PORT ?? 3000);

async function startServer() {
  const dataSource = await initializeDatabase();
  const repo = dataSource.getRepository(Todo);

  app.get("/health", async (_req: Request, res: Response) => {
    const isConnected = dataSource.isInitialized;
    res.status(isConnected ? 200 : 503).json({
      ok: isConnected,
      service: "todo-app",
      databaseApplicationName,
      databaseHost: process.env.DB_HOST ?? "localhost",
      databasePort: Number(process.env.DB_PORT ?? 5432)
    });
  });

  app.get("/", async (_req: Request, res: Response) => {
    const todos = await repo.find({ order: { id: "DESC" } });
    res.render("home", { todos });
  });

  app.get("/api/todos", async (_req: Request, res: Response) => {
    const todos = await repo.find({ order: { id: "DESC" } });
    res.json(todos);
  });

  app.post("/add", async (req: Request, res: Response) => {
    const todo = repo.create({ title: req.body.title });
    await repo.save(todo);
    res.redirect("/");
  });

  app.post("/toggle/:id", async (req: Request, res: Response) => {
    const todo = await repo.findOneBy({ id: Number(req.params.id) });
    if (todo) {
      todo.completed = !todo.completed;
      await repo.save(todo);
    }
    res.redirect("/");
  });

  app.post("/delete/:id", async (req: Request, res: Response) => {
    await repo.delete({ id: Number(req.params.id) });
    res.redirect("/");
  });

  app.post("/api/todos", async (req: Request, res: Response) => {
    const title = String(req.body.title ?? "").trim();

    if (!title) {
      return res.status(400).json({ message: "title is required" });
    }

    const todo = repo.create({ title });
    const savedTodo = await repo.save(todo);
    return res.status(201).json(savedTodo);
  });

  app.patch("/api/todos/:id/toggle", async (req: Request, res: Response) => {
    const todo = await repo.findOneBy({ id: Number(req.params.id) });

    if (!todo) {
      return res.status(404).json({ message: "todo not found" });
    }

    todo.completed = !todo.completed;
    const updatedTodo = await repo.save(todo);
    return res.json(updatedTodo);
  });

  app.delete("/api/todos/:id", async (req: Request, res: Response) => {
    const todo = await repo.findOneBy({ id: Number(req.params.id) });

    if (!todo) {
      return res.status(404).json({ message: "todo not found" });
    }

    await repo.remove(todo);
    return res.status(204).send();
  });

  app.listen(port, () => console.log(`Server running on ${port}`));
}

startServer().catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
