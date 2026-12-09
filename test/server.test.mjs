import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { request } from "node:http";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";
import test from "node:test";

const projectRoot = new URL("../", import.meta.url);

const getAvailablePort = async () => {
  const probe = createServer();
  probe.listen(0, "127.0.0.1");
  await once(probe, "listening");
  const { port } = probe.address();
  await new Promise((resolve, reject) => {
    probe.close((error) => (error ? reject(error) : resolve()));
  });
  return port;
};

const get = (port, path) =>
  new Promise((resolve, reject) => {
    const req = request({ hostname: "127.0.0.1", port, path }, (response) => {
      let body = "";
      response.setEncoding("utf8");
      response.on("data", (chunk) => (body += chunk));
      response.on("end", () =>
        resolve({
          status: response.statusCode,
          headers: response.headers,
          body,
        }),
      );
      response.on("error", reject);
    });
    req.on("error", reject);
    req.setTimeout(5000, () => req.destroy(new Error("Request timed out")));
    req.end();
  });

test("the static server handles malformed URL encodings without exiting", async (t) => {
  const port = await getAvailablePort();
  const server = spawn(
    process.execPath,
    [fileURLToPath(new URL("server.mjs", projectRoot))],
    {
      cwd: projectRoot,
      env: { ...process.env, PORT: String(port) },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  let stderr = "";
  server.stderr.setEncoding("utf8");
  server.stderr.on("data", (chunk) => (stderr += chunk));

  t.after(async () => {
    if (server.exitCode === null && server.signalCode === null) {
      const exited = once(server, "exit");
      server.kill();
      await exited;
    }
  });

  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error(`Server did not start: ${stderr}`));
    }, 10000);
    const onError = (error) => {
      cleanup();
      reject(error);
    };
    const onExit = (code) => {
      cleanup();
      reject(new Error(`Server exited with code ${code}: ${stderr}`));
    };
    let stdout = "";
    const onData = (chunk) => {
      stdout += chunk;
      if (stdout.includes(`http://localhost:${port}`)) {
        cleanup();
        resolve();
      }
    };
    const cleanup = () => {
      clearTimeout(timeout);
      server.off("error", onError);
      server.off("exit", onExit);
      server.stdout.off("data", onData);
    };
    server.once("error", onError);
    server.once("exit", onExit);
    server.stdout.on("data", onData);
  });

  for (const path of ["/%", "/%E0%A4%A", "/%FF"]) {
    await t.test(
      `returns 400 for ${path} and keeps serving the site`,
      async () => {
        const response = await get(port, path);
        assert.equal(response.status, 400);
        assert.equal(
          response.headers["content-type"],
          "text/plain; charset=utf-8",
        );
        assert.equal(response.body, "Requisição inválida");
        assert.equal((await get(port, "/")).status, 200);
        assert.equal(server.exitCode, null);
      },
    );
  }

  await t.test("still decodes valid URL encodings", async () => {
    const response = await get(port, "/%69ndex.html");
    assert.equal(response.status, 200);
    assert.match(response.body, /Santo Ofício/);
  });

  await t.test("still returns 404 for a missing file", async () => {
    assert.equal((await get(port, "/missing-test-file.html")).status, 404);
  });
});
