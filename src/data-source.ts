import "reflect-metadata";
import { DataSource } from "typeorm";
import { Todo } from "./entity/Todo";

export const databaseApplicationName =
  process.env.DB_APPLICATION_NAME ?? process.env.SERVICE_NAME ?? "todo-app";

export const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.DB_HOST ?? "localhost",
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USER ?? "appuser",
  password: process.env.DB_PASS ?? "apppass",
  database: process.env.DB_NAME ?? "appdb",
  entities: [Todo],
  synchronize: true,
  extra: {
    max: Number(process.env.DB_POOL_MAX ?? 10),
    connectionTimeoutMillis: Number(process.env.DB_CONNECT_TIMEOUT_MS ?? 5000),
    application_name: databaseApplicationName
  }
});

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function initializeDatabase() {
  const maxAttempts = Number(process.env.DB_INIT_RETRIES ?? 10);
  const retryDelayMs = Number(process.env.DB_INIT_RETRY_DELAY_MS ?? 3000);

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      if (!AppDataSource.isInitialized) {
        await AppDataSource.initialize();
      }
      return AppDataSource;
    } catch (error) {
      if (attempt === maxAttempts) {
        throw error;
      }

      console.error(
        `Database connection attempt ${attempt}/${maxAttempts} failed. Retrying in ${retryDelayMs}ms.`
      );
      await sleep(retryDelayMs);
    }
  }

  throw new Error("Database initialization failed");
}
