Perfect 👌
Here is your **Production-Grade PgBouncer Debug Checklist** — the one real backend engineers use in Kubernetes / Docker environments.

This will help you debug:

* ❌ Auth failed
* ❌ no such user
* ❌ connection refused
* ❌ prepared statement errors
* ❌ too many connections
* ❌ app randomly disconnects

---

# 🚀 PgBouncer Debug Checklist (Step-by-Step)

---

# ✅ STEP 1 — Verify Containers Are Running

```bash
docker ps
```

You must see:

* postgres
* pgbouncer
* app

If PgBouncer keeps restarting:

```bash
docker logs <pgbouncer-container>
```

---

# ✅ STEP 2 — Verify PgBouncer Config Is Loaded

Enter container:

```bash
docker exec -it <pgbouncer-container> sh
```

Check config:

```bash
cat /etc/pgbouncer/pgbouncer.ini
cat /etc/pgbouncer/userlist.txt
```

Common mistakes:

* ❌ Wrong file path
* ❌ File not mounted
* ❌ Typo in username
* ❌ Missing md5 prefix
* ❌ Windows CRLF line endings

---

# ✅ STEP 3 — Verify PostgreSQL User Exists

Connect to Postgres directly (NOT via PgBouncer):

```bash
docker exec -it <postgres-container> psql -U postgres
```

Inside:

```sql
\du
```

Make sure `appuser` exists.

If not:

```sql
CREATE USER appuser WITH PASSWORD 'apppass';
GRANT ALL PRIVILEGES ON DATABASE appdb TO appuser;
```

---

# ✅ STEP 4 — Test Direct Postgres Connection

From inside app container:

```bash
docker exec -it <app-container> sh
```

Install psql if needed:

```bash
apk add postgresql-client
```

Test:

```bash
psql -h postgres -U appuser -d appdb
```

If this fails → Postgres config issue
If works → PgBouncer issue

---

# ✅ STEP 5 — Test PgBouncer Connection

```bash
psql -h pgbouncer -p 6432 -U appuser -d appdb
```

If this fails → PgBouncer auth/config problem

---

# ✅ STEP 6 — Check PgBouncer Internal Stats

Connect to PgBouncer admin:

```bash
psql -h pgbouncer -p 6432 -U appuser appdb
```

Then:

```sql
SHOW POOLS;
SHOW CLIENTS;
SHOW SERVERS;
SHOW STATS;
```

### What to Look For:

| Column    | Meaning                   |
| --------- | ------------------------- |
| cl_active | active client connections |
| sv_active | real DB connections       |
| sv_idle   | idle DB connections       |

If `sv_active` is always 0 → DB connection issue.

---

# ✅ STEP 7 — Check PostgreSQL Max Connections

Inside Postgres:

```sql
SHOW max_connections;
```

If too low (default 100), increase:

```conf
max_connections = 300
```

But remember:

👉 With PgBouncer, you should NOT increase too much.
Let PgBouncer manage pooling.

---

# ✅ STEP 8 — Verify Pool Mode

Open:

```bash
cat /etc/pgbouncer/pgbouncer.ini
```

Ensure:

```ini
pool_mode = transaction
```

If using TypeORM, DO NOT use:

```
pool_mode = statement
```

And session mode can cause scaling issues.

---

# ✅ STEP 9 — Prepared Statement Error Fix

If you see:

```
prepared statement does not exist
```

Solution:

In TypeORM config:

```ts
extra: {
  max: 10,
  statement_timeout: 5000
}
```

Or disable prepared statements in connection string:

```
?pgbouncer=true
```

Because PgBouncer in transaction mode doesn’t support session-based prepared statements properly.

---

# ✅ STEP 10 — Check Real DB Connections

Inside Postgres:

```sql
SELECT count(*) FROM pg_stat_activity;
```

This shows real DB connections.

If this number is high → PgBouncer not working properly.

---

# ✅ STEP 11 — Verify Network DNS

From app container:

```bash
ping pgbouncer
ping postgres
```

If not reachable → Docker network issue.

---

# ✅ STEP 12 — Full Clean Reset (When Stuck)

```bash
docker compose down -v
docker compose up --build -d
```

This removes:

* old DB data
* old volumes
* bad auth configs

---

# 🔥 Production Stability Checklist

✔ Use `md5` auth (never trust)
✔ Use `transaction` pool mode
✔ Keep app pool small (5–10)
✔ default_pool_size 20–50
✔ max_client_conn 1000+
✔ monitor SHOW POOLS
✔ use health checks

---

# 🧠 Common Real-World Failures

### 1️⃣ "no such user"

User not in userlist.txt

### 2️⃣ "trust authentication failed"

Using wrong auth_type

### 3️⃣ App connects directly to Postgres

Wrong DB_HOST

### 4️⃣ Random disconnects

Prepared statement issue

### 5️⃣ Too many connections

App pool too large × many pods

---

# 🚀 Enterprise-Level Monitoring Query

Inside PgBouncer:

```sql
SHOW STATS;
```

Inside Postgres:

```sql
SELECT datname, numbackends
FROM pg_stat_database;
```

---

# 🎯 Final Architecture Check

```
App pool: 10
Pods: 5
= 50 client connections

PgBouncer real pool: 30
Postgres max_connections: 100
```

That is production safe.

---

If you want next, I can give you:

* 🔥 How to load test PgBouncer
* 🔥 Tuning for 10k concurrent users
* 🔥 Kubernetes version
* 🔥 Visual architecture explanation
* 🔥 Deep dive: transaction vs session mode

Tell me your next level 🚀
