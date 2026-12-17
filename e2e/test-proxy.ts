import http from "node:http";
import type { AddressInfo } from "node:net";

/**
 * Fica entre o navegador e o app para simular queda de conexão e publicação de
 * versão nova, sem parar o servidor nem mexer nos arquivos do build.
 */
export async function startProxy(target: string) {
  let online = true;
  let version = "";

  const server = http.createServer((request, response) => {
    if (!online) {
      request.socket.destroy();
      return;
    }

    if (request.url === "/dados-privados") {
      response.setHeader("Content-Type", "application/json");
      response.end('{"segredo":"ficticio"}');
      return;
    }

    const upstream = http.request(
      new URL(request.url ?? "/", target),
      {
        method: request.method,
        // Sem compressão, para poder acrescentar texto ao service worker.
        headers: { ...request.headers, "accept-encoding": "identity" },
      },
      (result) => {
        const headers = { ...result.headers };
        const isServiceWorker = request.url === "/sw.js";
        if (isServiceWorker) delete headers["content-length"];

        response.writeHead(result.statusCode ?? 502, headers);
        result.pipe(response, { end: false });
        result.on("end", () => {
          response.end(isServiceWorker ? `\n// versão ${version}` : undefined);
        });
      },
    );
    upstream.on("error", () => response.destroy());
    request.pipe(upstream);
  });

  await new Promise<void>((resolve) => server.listen(0, resolve));
  const { port } = server.address() as AddressInfo;

  return {
    url: `http://localhost:${port}`,
    setOnline(value: boolean) {
      online = value;
      if (!value) server.closeAllConnections();
    },
    publish(name: string) {
      version = name;
    },
    close() {
      server.closeAllConnections();
      return new Promise((resolve) => server.close(resolve));
    },
  };
}
