import { createServer, type Server, type ServerResponse } from "node:http";

// A stand-in for the Notification service (notification.v1) on 9183, the next outside-service port
// after Holidays (9182). It records every request as "METHOD /path" and answers per `mode`.
export type Mode = "ok" | "500" | "hang";
export interface NotificationStub {
  requests: string[];
  mode: Mode;
  stop: () => Promise<void>;
}

export async function startNotification(): Promise<NotificationStub> {
  const stub: NotificationStub = { requests: [], mode: "ok", stop: () => Promise.resolve() };
  const pending = new Set<ServerResponse>();
  const server: Server = createServer((req, res) => {
    const path = (req.url ?? "").split("?")[0];
    req.resume();
    if (req.method !== "POST" || path !== "/v1/notifications") {
      res.writeHead(404).end();
      return;
    }
    stub.requests.push(`${req.method} ${path}`);
    if (stub.mode === "500") res.writeHead(500).end();
    else if (stub.mode === "hang") pending.add(res); // never answered: the client's timeout ends the call
    else {
      res.writeHead(202, { "content-type": "application/json" });
      res.end(JSON.stringify({ id: "n-1", status: "queued" }));
    }
  });
  await new Promise<void>((ok, fail) => {
    server.once("error", fail);
    server.listen(9183, "127.0.0.1", ok);
  });
  stub.stop = () =>
    new Promise<void>((ok) => {
      for (const r of pending) r.destroy();
      server.close(() => ok());
    });
  return stub;
}
