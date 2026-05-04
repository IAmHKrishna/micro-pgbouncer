# RDS Query Source Check

Use this guide when your database is Amazon RDS PostgreSQL and you want to know which service is sending queries.

In this project, the PostgreSQL `application_name` values are:

- `todo-app`
- `micro-service`

## 1. Generate Requests

Send requests from both services so RDS gets active connections and queries:

```bash
curl http://localhost:8088/api/todos
curl http://localhost:8088/micro/api/todos
curl http://localhost:8088/micro/api/stats
curl -X POST http://localhost:8088/micro/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"from micro rds test"}'
```

## 2. Connect To RDS

Use `psql`, DBeaver, Adminer, or any SQL client connected to your RDS PostgreSQL instance.

Example with `psql`:

```bash
psql -h <rds-endpoint> -p 5432 -U <db-user> -d <db-name>
```

## 3. Check Which Service Opened The Connection

Run:

```sql
select pid, usename, application_name, client_addr, state, query
from pg_stat_activity
where application_name in ('todo-app', 'micro-service');
```

How to read it:

- `application_name = 'todo-app'` means the request came from the main app
- `application_name = 'micro-service'` means the request came from the microservice

## 4. Filter Only One Service

Only main app:

```sql
select pid, application_name, state, query
from pg_stat_activity
where application_name = 'todo-app';
```

Only microservice:

```sql
select pid, application_name, state, query
from pg_stat_activity
where application_name = 'micro-service';
```

## 5. Important Note

`pg_stat_activity` shows live activity. Very fast queries may appear only briefly.

For better production visibility in RDS, also enable:

- PostgreSQL logs to CloudWatch
- Performance Insights
- Separate DB users per microservice if possible

## 6. Best Practice

For clear identification in RDS:

1. Use a unique `application_name` per service
2. Use a separate DB user per service
3. Keep RDS logs enabled
4. Add request IDs in application logs
