# RDS Performance Insights Guide

Use this guide to see which microservice sent SQL to Amazon RDS PostgreSQL from the AWS console.

## Goal

Identify whether a SQL request came from:

- `todo-app`
- `micro-service`

This works because the project sends PostgreSQL `application_name` values for each service.

## 1. Generate Some Traffic

From your local machine, send requests from both services:

```bash
curl http://localhost:8088/api/todos
curl http://localhost:8088/micro/api/todos
curl http://localhost:8088/micro/api/stats
curl -X POST http://localhost:8088/micro/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"from performance insights test"}'
```

## 2. Open Performance Insights

In AWS Console:

1. Open **RDS**
2. Open your **PostgreSQL DB instance**
3. Open **Performance Insights**

## 3. Start From Top SQL

In the Performance Insights screen:

1. Look at the **Database load** chart
2. Keep the load view grouped by **SQL** if you want to start from the query
3. In the lower section, open **Top SQL**
4. Click the SQL statement you want to inspect

## 4. Use Top Applications

This is the most important step.

Do **not** rely on **Top hosts** when using PgBouncer.

Instead:

1. In the lower tabs, click **Top applications**
2. Look for these names:
   - `todo-app`
   - `micro-service`

How to read it:

- `todo-app` means the SQL came from the main app
- `micro-service` means the SQL came from the microservice

## 5. Why Top Hosts Is Not Enough

With PgBouncer in the middle:

- **Top hosts** may show only the PgBouncer host
- both services can look like they come from the same host
- sometimes the host can even look unclear or `Unknown`

That is why **Top applications** is the right dimension for this setup.

## 6. Double-Check With SQL

If you want to verify from PostgreSQL directly, connect to RDS and run:

```sql
select pid, usename, application_name, client_addr, state, query
from pg_stat_activity
where application_name in ('todo-app', 'micro-service');
```

## 7. Best Practice For Production

For clearer tracing in RDS:

1. Keep a unique `application_name` per service
2. Use separate DB users per microservice if possible
3. Enable RDS logs to CloudWatch
4. Enable Performance Insights / Database Insights

## Quick Summary

- **Top SQL** shows the query
- **Top applications** shows which microservice sent it
- in this project, the values are `todo-app` and `micro-service`
