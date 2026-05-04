const baseUrl = process.env.MICRO_BASE_URL ?? "http://localhost:8088/micro";

async function assertJson(url, check) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Request failed for ${url}: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  check(data);
}

await assertJson(`${baseUrl}/health`, (data) => {
  if (!data.ok || data.service !== "micro-service") {
    throw new Error(`Unexpected /health response: ${JSON.stringify(data)}`);
  }
});

await assertJson(`${baseUrl}/api/info`, (data) => {
  if (data.name !== "micro-service") {
    throw new Error(`Unexpected /api/info response: ${JSON.stringify(data)}`);
  }
});

await assertJson(`${baseUrl}/api/time`, (data) => {
  if (data.service !== "micro-service" || typeof data.time !== "string") {
    throw new Error(`Unexpected /api/time response: ${JSON.stringify(data)}`);
  }
});

const createResponse = await fetch(`${baseUrl}/api/todos`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    title: `micro-test-${Date.now()}`
  })
});

if (createResponse.status !== 201) {
  throw new Error(`Expected 201 from /api/todos, got ${createResponse.status}`);
}

const createdTodo = await createResponse.json();

if (!createdTodo.id || createdTodo.title?.startsWith("micro-test-") !== true) {
  throw new Error(`Unexpected created todo payload: ${JSON.stringify(createdTodo)}`);
}

await assertJson(`${baseUrl}/api/todos`, (data) => {
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error(`Expected non-empty todo array, got: ${JSON.stringify(data)}`);
  }
});

await assertJson(`${baseUrl}/api/stats`, (data) => {
  if (data.service !== "micro-service" || typeof data.total !== "number") {
    throw new Error(`Unexpected /api/stats response: ${JSON.stringify(data)}`);
  }
});

console.log(`Microservice smoke test passed against ${baseUrl}`);
