const baseUrl = process.env.APP_BASE_URL ?? "http://localhost:8088";

async function assertJson(url, check) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Request failed for ${url}: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  check(data);
}

await assertJson(`${baseUrl}/health`, (data) => {
  if (!data.ok || data.service !== "todo-app") {
    throw new Error(`Unexpected /health response: ${JSON.stringify(data)}`);
  }
});

await assertJson(`${baseUrl}/api/todos`, (data) => {
  if (!Array.isArray(data)) {
    throw new Error(`Expected todos array, got: ${JSON.stringify(data)}`);
  }
});

console.log(`App smoke test passed against ${baseUrl}`);
