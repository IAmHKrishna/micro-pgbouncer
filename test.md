Start the stack first:

```bash
docker compose up -d --build
```

Then run the tests:

```bash
npm run test:app
npm run test:micro
npm test
```

What each one does:
- `npm run test:app` tests the todo app through Nginx at `http://localhost:8088`
- `npm run test:micro` tests the microservice through Nginx at `http://localhost:8088/micro`
- `npm test` runs both

You can also test manually in browser:

- Main app: `http://localhost:8088/`
- Microservice: `http://localhost:8088/micro/`
- Nginx health: `http://localhost:8088/gateway/health`
- Micro health: `http://localhost:8088/micro/health`
- Adminer: `http://localhost:8086`

If you want quick curl checks:

```bash
curl http://localhost:8088/gateway/health
curl http://localhost:8088/health
curl http://localhost:8088/api/todos
curl http://localhost:8088/micro/health
curl http://localhost:8088/micro/api/info
curl http://localhost:8088/micro/api/time
```

Expected:
- app health returns `service: "todo-app"`
- micro health returns `service: "micro-service"`
- `npm test` should end with `All service smoke tests passed`



<!-- test case -->


curl http://localhost:8088/gateway/health
curl http://localhost:8088/health
curl http://localhost:8088/api/todos
curl http://localhost:8088/micro/health
curl http://localhost:8088/micro/api/info
curl http://localhost:8088/micro/api/time
