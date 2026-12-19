import { createServer, type Server } from "node:http";

// A stand-in for the Holidays service (holidays.v3) on 9182, the first outside-service port the
// acceptance profile leaves for it. It records every request path and answers per `mode`.
export type Mode = "ok" | "503" | "hang";
export interface HolidaysStub {
  requests: string[];
  mode: Mode;
  holiday: { date: string; name: string };
  stop: () => Promise<void>;
}

export async function startHolidays(): Promise<HolidaysStub> {
  const stub: HolidaysStub = {
    requests: [],
    mode: "ok",
    holiday: { date: "2026-10-26", name: "Acceptance Test Holiday" },
    stop: () => Promise.resolve(),
  };
  const pending = new Set<import("node:http").ServerResponse>();
  const server: Server = createServer((req, res) => {
    const path = (req.url ?? "").split("?")[0];
    if (!path.startsWith("/api/v3/PublicHolidays/")) {
      res.writeHead(404).end();
      return;
    }
    stub.requests.push(path);
    if (stub.mode === "503") {
      res.writeHead(503).end();
    } else if (stub.mode === "hang") {
      pending.add(res); // never answered: the client's timeout must end the call
    } else {
      const country = path.split("/").pop() ?? "";
      res.writeHead(200, { "content-type": "application/json" });
      res.end(
        JSON.stringify([
          {
            date: stub.holiday.date,
            localName: stub.holiday.name,
            name: stub.holiday.name,
            countryCode: country,
            fixed: false,
            global: true,
            counties: null,
            launchYear: null,
            types: ["Public"],
          },
        ]),
      );
    }
  });
  await new Promise<void>((ok, fail) => {
    server.once("error", fail);
    server.listen(9182, "127.0.0.1", ok);
  });
  stub.stop = () =>
    new Promise<void>((ok) => {
      for (const r of pending) r.destroy();
      server.close(() => ok());
    });
  return stub;
}
