Perfect 👍 You’re inside PostgreSQL and want the **SQL command list**.

Here’s a practical cheat sheet (production-useful, not textbook theory).

---

# 🐘 If You're Inside `psql`

When you connect using:

```bash
psql -U appuser -d appdb
```

You can use two types of commands:

1. **Backslash commands (`\`) → psql meta commands**
2. **SQL commands → Standard SQL**

---

# 🔹 1️⃣ Most Important `psql` Commands

| Command        | Purpose             |
| -------------- | ------------------- |
| `\l`           | List databases      |
| `\c appdb`     | Connect to database |
| `\dt`          | List tables         |
| `\d tablename` | Describe table      |
| `\du`          | List users          |
| `\dn`          | List schemas        |
| `\df`          | List functions      |
| `\dv`          | List views          |
| `\q`           | Quit                |

Example:

```sql
\dt
```

---

# 🔹 2️⃣ Database Commands

## Create Database

```sql
CREATE DATABASE testdb;
```

## Drop Database

```sql
DROP DATABASE testdb;
```

---

# 🔹 3️⃣ Table Commands

## Create Table

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100)
);
```

## Show Table Structure

```sql
\d users
```

## Drop Table

```sql
DROP TABLE users;
```

---

# 🔹 4️⃣ Data Commands

## Insert

```sql
INSERT INTO users (name, email)
VALUES ('Krishna', 'krishna@test.com');
```

## Select

```sql
SELECT * FROM users;
```

## Update

```sql
UPDATE users
SET name = 'H Krishna'
WHERE id = 1;
```

## Delete

```sql
DELETE FROM users
WHERE id = 1;
```

---

# 🔹 5️⃣ Index & Performance

## Create Index

```sql
CREATE INDEX idx_users_email ON users(email);
```

## Show Indexes

```sql
\di
```

---

# 🔹 6️⃣ Check Active Connections (Important for PgBouncer Debug)

```sql
SELECT * FROM pg_stat_activity;
```

To count connections:

```sql
SELECT count(*) FROM pg_stat_activity;
```

---

# 🔹 7️⃣ Show Current User

```sql
SELECT current_user;
```

---

# 🔹 8️⃣ Show Version

```sql
SELECT version();
```

---

# 🔥 If You Want PgBouncer Commands

If connected to PgBouncer (port 6432):

```sql
SHOW POOLS;
SHOW CLIENTS;
SHOW SERVERS;
SHOW STATS;
```

These are PgBouncer-specific.

---

# 🚀 Senior-Level Useful Queries

### See slow queries:

```sql
SELECT query, state, wait_event
FROM pg_stat_activity
WHERE state != 'idle';
```

### Check DB size:

```sql
SELECT pg_database_size('appdb');
```

---

If you tell me:

* 👉 Are you debugging auth?
* 👉 Checking connections?
* 👉 Checking tables for todo app?
* 👉 Learning SQL basics?

I’ll give more targeted commands.
