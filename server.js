import express from "express";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { server as wisp, logging } from "@mercuryworkshop/wisp-js/server";
import { gate, unlocked } from "./gate.js";

const root = dirname(fileURLToPath(import.meta.url));
const dist = (pkg) => join(root, "node_modules", pkg);

logging.set_level(logging.WARN);
// Private and loopback addresses stay blocked (wisp-js default), so visitors
// cannot use the server to reach your own network.
wisp.options.allow_udp_streams = false;
wisp.options.port_whitelist = [80, 443];
wisp.options.stream_limit_total = 120;
wisp.options.stream_limit_per_host = 30;

const app = express();
app.disable("x-powered-by");
app.use(gate);
app.use(express.static(join(root, "public"), { extensions: ["html"] }));
app.use("/scramjet", express.static(dist("@mercuryworkshop/scramjet/dist")));
app.use("/controller", express.static(dist("@mercuryworkshop/scramjet-controller/dist")));
app.use("/libcurl", express.static(dist("@mercuryworkshop/libcurl-transport/dist")));
app.use("/fonts", express.static(dist("@fontsource-variable/onest/files")));
app.use((req, res) => res.status(404).sendFile(join(root, "public", "404.html")));

const server = createServer(app);
server.on("upgrade", (req, socket, head) => {
  if (req.url.endsWith("/wisp/") && unlocked(req)) wisp.routeRequest(req, socket, head);
  else socket.destroy();
});

const port = process.env.PORT || 8080;
server.listen(port, process.env.HOST, () => console.log(`http://localhost:${port}`));
