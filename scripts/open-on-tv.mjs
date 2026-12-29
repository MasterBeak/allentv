/**
 * Find an LG or Samsung TV on this Wi-Fi and open AllenTV in its browser.
 * The TV shows Allow once. A person in the room presses it. The approval is
 * saved in .allentv/tv-keys.json on this computer. Streaming passwords are never read or stored.
 */
import crypto from "node:crypto";
import dgram from "node:dgram";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import http from "node:http";
import net from "node:net";
import os from "node:os";
import { dirname, join } from "node:path";
import tls from "node:tls";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const KEYS_PATH = join(ROOT, ".allentv", "tv-keys.json");
const PAIR_MS = 90_000;

const LG_SIGNATURE =
  "eyJhbGdvcml0aG0iOiJSU0EtU0hBMjU2Iiwia2V5SWQiOiJ0ZXN0LXNpZ25pbmctY2VydCIsInNpZ25hdHVyZVZlcnNpb24iOjF9.hrVRgjCwXVvE2OOSpDZ58hR+59aFNwYDyjQgKk3auukd7pcegmE2CzPCa0bJ0ZsRAcKkCTJrWo5iDzNhMBWRyaMOv5zWSrthlf7G128qvIlpMT0YNY+n/FaOHE73uLrS/g7swl3/qH/BGFG2Hu4RlL48eb3lLKqTt2xKHdCs6Cd4RMfJPYnzgvI4BNrFUKsjkcu+WD4OO2A27Pq1n50cMchmcaXadJhGrOqH5YmHdOCj5NSHzJYrsW0HPlpuAx/ECMeIZYDh6RMqaFM2DXzdKX9NmmyqzJ3o/0lkk/N97gfVRLW5hA29yeAwaCViZNCP8iC9aO0q9fQojoa7NQnAtw==";

const LG_PERMISSIONS = [
  "LAUNCH",
  "LAUNCH_WEBAPP",
  "APP_TO_APP",
  "CLOSE",
  "TEST_OPEN",
  "TEST_PROTECTED",
  "CONTROL_AUDIO",
  "CONTROL_DISPLAY",
  "CONTROL_INPUT_JOYSTICK",
  "CONTROL_INPUT_MEDIA_RECORDING",
  "CONTROL_INPUT_MEDIA_PLAYBACK",
  "CONTROL_INPUT_TV",
  "CONTROL_POWER",
  "CONTROL_TV_SCREEN",
  "READ_APP_STATUS",
  "READ_CURRENT_CHANNEL",
  "READ_INPUT_DEVICE_LIST",
  "READ_NETWORK_STATE",
  "READ_RUNNING_APPS",
  "READ_TV_CHANNEL_LIST",
  "WRITE_NOTIFICATION_TOAST",
  "READ_POWER_STATE",
  "READ_COUNTRY_INFO",
  "CONTROL_INPUT_TEXT",
  "CONTROL_MOUSE_AND_KEYBOARD",
  "READ_INSTALLED_APPS",
  "READ_SETTINGS",
];

export function parseArgs(argv) {
  const out = { ip: "", brand: "", port: 8080, url: "", list: false, help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = argv[i + 1];
    if (arg === "--help" || arg === "-h") out.help = true;
    else if (arg === "--list") out.list = true;
    else if (arg === "--ip" && next) {
      out.ip = next;
      i += 1;
    } else if (arg === "--brand" && next) {
      out.brand = next.toLowerCase();
      i += 1;
    } else if (arg === "--port" && next) {
      out.port = Number(next);
      i += 1;
    } else if (arg === "--url" && next) {
      out.url = next;
      i += 1;
    } else throw new Error(`Unknown argument ${arg}`);
  }
  if (out.brand && out.brand !== "lg" && out.brand !== "samsung") {
    throw new Error("--brand must be lg or samsung");
  }
  if (!Number.isInteger(out.port) || out.port < 1 || out.port > 65535) {
    throw new Error("--port must be a port number");
  }
  return out;
}

export function usage() {
  return [
    "Usage: npm run open-on-tv -- [--ip ADDR] [--brand lg|samsung] [--port 8080] [--url URL] [--list]",
    "",
    "Finds an LG or Samsung TV on this Wi-Fi and opens AllenTV in the TV browser.",
    "The TV shows Allow once. A person in the room presses it.",
  ].join("\n");
}

export function isPrivate(address) {
  const parts = address.split(".").map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return false;
  if (parts[0] === 10) return true;
  if (parts[0] === 192 && parts[1] === 168) return true;
  if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
  return false;
}

export function lanAddress(interfaces, prefer = "") {
  const found = [];
  for (const addrs of Object.values(interfaces)) {
    for (const addr of addrs || []) {
      const family = addr.family;
      if (family !== "IPv4" && family !== 4) continue;
      if (addr.internal) continue;
      found.push(addr.address);
    }
  }
  if (prefer) {
    const prefix = prefer.split(".").slice(0, 3).join(".");
    const near = found.find((address) => address.startsWith(`${prefix}.`));
    if (near) return near;
  }
  return found.find(isPrivate) || found[0] || "";
}

export function tvUrl({ explicit = "", lan = "", port = 8080 } = {}) {
  if (explicit) {
    if (/localhost|127\.0\.0\.1|\[::1\]/.test(explicit)) {
      throw new Error("The TV cannot open a localhost address. Use the computer's Wi-Fi address.");
    }
    return explicit;
  }
  if (!lan) throw new Error("This computer has no Wi-Fi address the TV can reach.");
  return `http://${lan}:${port}`;
}

export function parseSsdp(message, rinfo = {}) {
  const text = Buffer.isBuffer(message) ? message.toString("utf8") : String(message);
  const headers = {};
  for (const line of text.split(/\r?\n/)) {
    const split = line.indexOf(":");
    if (split === -1) continue;
    headers[line.slice(0, split).trim().toLowerCase()] = line.slice(split + 1).trim();
  }
  const fromLocation = headers.location?.match(/https?:\/\/([^:/]+)/i)?.[1] || "";
  const ip = rinfo.address || fromLocation;
  const blob = [headers.st, headers.server, headers.usn, headers.location, headers.nt].join(" ").toLowerCase();
  let brand = "";
  if (blob.includes("webos") || blob.includes("lge") || /\blg\b/.test(blob)) brand = "lg";
  else if (blob.includes("samsung") || blob.includes("tizen")) brand = "samsung";
  if (!brand || !ip) return null;
  return {
    brand,
    ip,
    name: headers.server || brand,
    location: headers.location || "",
  };
}

export function loadKeys(text) {
  if (!text) return { lg: {}, samsung: {} };
  const parsed = JSON.parse(text);
  return {
    lg: parsed.lg && typeof parsed.lg === "object" ? parsed.lg : {},
    samsung: parsed.samsung && typeof parsed.samsung === "object" ? parsed.samsung : {},
  };
}

export function rememberKey(keys, brand, ip, fields) {
  const next = { lg: { ...keys.lg }, samsung: { ...keys.samsung } };
  next[brand][ip] = { ...(next[brand][ip] || {}), ...fields };
  return next;
}

export function lgRegisterPayload(clientKey = "", unsigned = false) {
  const manifest = unsigned
    ? { manifestVersion: 1, appVersion: "1.1", permissions: LG_PERMISSIONS }
    : {
        appVersion: "1.1",
        manifestVersion: 1,
        permissions: LG_PERMISSIONS,
        signatures: [{ signature: LG_SIGNATURE, signatureVersion: 1 }],
        signed: {
          appId: "com.lge.test",
          created: "20140509",
          localizedAppNames: { "": "LG Remote App", "ko-KR": "리모컨 앱", "zxx-XX": "ЛГ Rэмotэ AПП" },
          localizedVendorNames: { "": "LG Electronics" },
          permissions: [
            "TEST_SECURE",
            "CONTROL_INPUT_TEXT",
            "CONTROL_MOUSE_AND_KEYBOARD",
            "READ_INSTALLED_APPS",
            "READ_LGE_SDX",
            "READ_NOTIFICATIONS",
            "SEARCH",
            "WRITE_SETTINGS",
            "WRITE_NOTIFICATION_ALERT",
            "CONTROL_POWER",
            "READ_CURRENT_CHANNEL",
            "READ_RUNNING_APPS",
            "READ_UPDATE_INFO",
            "UPDATE_FROM_REMOTE_APP",
            "READ_LGE_TV_INPUT_EVENTS",
            "READ_TV_CURRENT_TIME",
          ],
          serial: "2f930e2d2cfe083771f68e4fe7bb07",
          vendorId: "com.lge",
        },
      };
  const payload = { forcePairing: false, pairingType: "PROMPT", manifest };
  if (clientKey) payload["client-key"] = clientKey;
  return payload;
}

export function lgLaunchAttempts(url) {
  return [
    ["com.webos.app.browser", { target: url }],
    ["com.webos.app.browser", { url }],
    ["com.webos.app.voiceweb", { URL: url }],
    ["com.webos.app.tinybrowser", { contentTarget: url }],
  ];
}

export function samsungPath(token = "") {
  const params = new URLSearchParams({ name: Buffer.from("AllenTV").toString("base64") });
  if (token) params.set("token", token);
  return `/api/v2/channels/samsung.remote.control?${params.toString()}`;
}

export function samsungLaunch(url) {
  return {
    method: "ms.channel.emit",
    params: {
      event: "ed.apps.launch",
      to: "host",
      data: { appId: "org.tizen.browser", action_type: "NATIVE_LAUNCH", metaTag: url },
    },
  };
}

export function takeFrames(buffer) {
  const frames = [];
  let rest = buffer;
  let frag = null;
  while (rest.length >= 2) {
    const b0 = rest[0];
    const b1 = rest[1];
    let length = b1 & 0x7f;
    let offset = 2;
    if (length === 126) {
      if (rest.length < 4) break;
      length = rest.readUInt16BE(2);
      offset = 4;
    } else if (length === 127) {
      if (rest.length < 10) break;
      const wide = rest.readBigUInt64BE(2);
      if (wide > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error("TV frame is too large");
      length = Number(wide);
      offset = 10;
    }
    if (rest.length < offset + length) break;
    const payload = rest.subarray(offset, offset + length);
    rest = rest.subarray(offset + length);
    const opcode = b0 & 0x0f;
    const fin = (b0 & 0x80) !== 0;
    if (opcode === 0x0) {
      frag = frag ? Buffer.concat([frag, payload]) : Buffer.from(payload);
      if (!fin) continue;
      frames.push({ opcode: 0x1, payload: frag });
      frag = null;
      continue;
    }
    if (!fin && opcode === 0x1) {
      frag = Buffer.from(payload);
      continue;
    }
    frames.push({ opcode, payload: Buffer.from(payload) });
  }
  return { frames, rest };
}

export function encodeClientFrame(opcode, data) {
  const payload = Buffer.isBuffer(data) ? data : Buffer.from(String(data));
  let header;
  if (payload.length < 126) header = Buffer.from([0x80 | opcode, 0x80 | payload.length]);
  else if (payload.length < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x80 | opcode;
    header[1] = 0x80 | 126;
    header.writeUInt16BE(payload.length, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x80 | opcode;
    header[1] = 0x80 | 127;
    header.writeBigUInt64BE(BigInt(payload.length), 2);
  }
  const mask = crypto.randomBytes(4);
  const masked = Buffer.alloc(payload.length);
  for (let i = 0; i < payload.length; i += 1) masked[i] = payload[i] ^ mask[i % 4];
  return Buffer.concat([header, mask, masked]);
}

function readKeys() {
  try {
    return loadKeys(readFileSync(KEYS_PATH, "utf8"));
  } catch {
    return loadKeys("");
  }
}

function writeKeys(keys) {
  mkdirSync(dirname(KEYS_PATH), { recursive: true });
  writeFileSync(KEYS_PATH, `${JSON.stringify(keys, null, 2)}\n`);
}

function connectSocket({ host, port, path, secure }) {
  return new Promise((resolve, reject) => {
    const socket = secure
      ? tls.connect({ host, port, rejectUnauthorized: false, servername: host })
      : net.connect({ host, port });
    let buffer = Buffer.alloc(0);
    let handshaking = true;
    let settled = false;
    const waiters = [];
    const fail = (error) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      reject(error);
    };
    const timer = setTimeout(() => fail(new Error(`Timed out connecting to ${host}:${port}`)), 8000);
    socket.once("error", fail);
    socket.once(secure ? "secureConnect" : "connect", () => {
      const key = crypto.randomBytes(16).toString("base64");
      socket.write(
        `GET ${path} HTTP/1.1\r\nHost: ${host}:${port}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: ${key}\r\nSec-WebSocket-Version: 13\r\n\r\n`,
      );
    });
    const api = {
      send(value) {
        socket.write(encodeClientFrame(0x1, typeof value === "string" ? value : JSON.stringify(value)));
      },
      next(ms) {
        return new Promise((done, rejectWait) => {
          const wait = setTimeout(() => {
            const index = waiters.findIndex((item) => item.done === done);
            if (index !== -1) waiters.splice(index, 1);
            rejectWait(new Error("Timed out waiting for the TV"));
          }, ms);
          waiters.push({
            done: (text) => {
              clearTimeout(wait);
              done(text);
            },
          });
        });
      },
      close() {
        clearTimeout(timer);
        socket.end();
      },
    };
    socket.on("data", (chunk) => {
      buffer = Buffer.concat([buffer, chunk]);
      if (handshaking) {
        const end = buffer.indexOf("\r\n\r\n");
        if (end === -1) return;
        const head = buffer.subarray(0, end).toString("utf8");
        buffer = buffer.subarray(end + 4);
        if (!/^HTTP\/1\.[01] 101\b/.test(head)) {
          fail(new Error(`TV refused the connection on ${host}:${port}`));
          return;
        }
        handshaking = false;
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(api);
        }
      }
      const taken = takeFrames(buffer);
      buffer = taken.rest;
      for (const frame of taken.frames) {
        if (frame.opcode === 0x9) {
          socket.write(encodeClientFrame(0xa, frame.payload));
          continue;
        }
        if (frame.opcode === 0x8) {
          socket.end();
          continue;
        }
        if (frame.opcode !== 0x1) continue;
        const text = frame.payload.toString("utf8");
        const waiter = waiters.shift();
        if (waiter) waiter.done(text);
      }
    });
  });
}

function probePort(host, port) {
  return new Promise((resolve) => {
    const socket = net.connect({ host, port });
    const done = (open) => {
      socket.destroy();
      resolve(open);
    };
    socket.setTimeout(700);
    socket.once("connect", () => done(true));
    socket.once("timeout", () => done(false));
    socket.once("error", () => done(false));
  });
}

async function detectBrand(ip) {
  if (await probePort(ip, 3001)) return "lg";
  if (await probePort(ip, 3000)) return "lg";
  if (await probePort(ip, 8002)) return "samsung";
  if (await probePort(ip, 8001)) return "samsung";
  return "";
}

function searchOnce(st) {
  const packet = Buffer.from(
    `M-SEARCH * HTTP/1.1\r\nHOST: 239.255.255.250:1900\r\nMAN: "ssdp:discover"\r\nMX: 2\r\nST: ${st}\r\n\r\n`,
  );
  return new Promise((resolve) => {
    const socket = dgram.createSocket({ type: "udp4", reuseAddr: true });
    const found = [];
    const finish = () => {
      socket.close();
      resolve(found);
    };
    socket.on("message", (message, rinfo) => {
      const tv = parseSsdp(message, rinfo);
      if (tv) found.push(tv);
    });
    socket.on("error", finish);
    socket.bind(0, () => {
      socket.setBroadcast(true);
      try {
        socket.addMembership("239.255.255.250");
      } catch {
        // Some networks block multicast joins. The search packet can still land.
      }
      socket.send(packet, 1900, "239.255.255.250");
    });
    setTimeout(finish, 2500);
  });
}

export async function discover() {
  const batches = await Promise.all([
    searchOnce("ssdp:all"),
    searchOnce("urn:lge-com:service:webos-second-screen:1"),
    searchOnce("urn:samsung.com:device:RemoteControlReceiver:1"),
  ]);
  const byIp = new Map();
  for (const tv of batches.flat()) {
    const previous = byIp.get(tv.ip);
    if (!previous || (tv.location && !previous.location)) byIp.set(tv.ip, tv);
  }
  const tvs = [...byIp.values()];
  await Promise.all(
    tvs.map(async (tv) => {
      if (!tv.location.startsWith("http://")) return;
      try {
        const xml = await fetchText(tv.location, 1500);
        const name = xml.match(/<friendlyName>([^<]+)<\/friendlyName>/i)?.[1]?.trim();
        if (name) tv.name = name;
      } catch {
        // The address is enough when the TV does not share a name.
      }
    }),
  );
  return tvs;
}

function fetchText(url, ms) {
  return new Promise((resolve, reject) => {
    const request = http.get(url, { timeout: ms }, (response) => {
      const chunks = [];
      response.on("data", (chunk) => chunks.push(chunk));
      response.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    });
    request.on("timeout", () => {
      request.destroy();
      reject(new Error("timeout"));
    });
    request.on("error", reject);
  });
}

async function serverIsUp(port) {
  try {
    const response = await fetch(`http://127.0.0.1:${port}/`, { signal: AbortSignal.timeout(2000) });
    return response.status < 500;
  } catch {
    return false;
  }
}

async function openLg(ip, url, keys) {
  const endpoints = [
    { port: 3001, secure: true },
    { port: 3000, secure: false },
  ];
  let lastError = new Error(`The LG TV at ${ip} did not accept a connection.`);
  for (const endpoint of endpoints) {
    try {
      const session = await pairLg(ip, endpoint, keys);
      const launched = await launchLg(ip, endpoint, session, url, keys);
      if (launched) return;
      lastError = new Error(`The LG TV at ${ip} connected, but did not open the page.`);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

async function pairLg(ip, endpoint, keys) {
  const saved = keys.lg[ip] || {};
  const attempts = [{ unsigned: Boolean(saved.unsigned), clientKey: saved.clientKey || "" }];
  if (!saved.unsigned) attempts.push({ unsigned: true, clientKey: "" });
  let lastError = new Error("The LG TV did not finish pairing.");
  for (const attempt of attempts) {
    let socket;
    try {
      socket = await connectSocket({ host: ip, port: endpoint.port, path: "/", secure: endpoint.secure });
      socket.send({ type: "register", id: "reg", payload: lgRegisterPayload(attempt.clientKey, attempt.unsigned) });
      const started = Date.now();
      let prompted = false;
      while (Date.now() - started < PAIR_MS) {
        const left = PAIR_MS - (Date.now() - started);
        if (left <= 0) break;
        const text = await socket.next(left);
        const message = JSON.parse(text);
        const type = message.type;
        const error = String(message.error || "");
        if (/blacklist|403/i.test(error)) throw new Error("signed-manifest-rejected");
        if (type === "error") throw new Error(error || "The LG TV rejected pairing.");
        const pairing = message.payload?.pairingType;
        if (pairing === "PROMPT" && !prompted) {
          prompted = true;
          console.log(`Press Allow on the LG TV at ${ip}.`);
        }
        if (type === "registered") {
          const clientKey = message.payload?.["client-key"] || attempt.clientKey;
          if (!clientKey) throw new Error("The LG TV did not return a client key.");
          const session = { clientKey, unsigned: attempt.unsigned };
          writeKeys(rememberKey(keys, "lg", ip, session));
          keys.lg[ip] = session;
          socket.close();
          return session;
        }
      }
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      if (lastError.message !== "signed-manifest-rejected") break;
    } finally {
      socket?.close();
    }
  }
  throw lastError;
}

async function launchLg(ip, endpoint, session, url, keys) {
  const socket = await connectSocket({ host: ip, port: endpoint.port, path: "/", secure: endpoint.secure });
  try {
    socket.send({
      type: "register",
      id: "reg",
      payload: lgRegisterPayload(session.clientKey, session.unsigned),
    });
    const started = Date.now();
    while (Date.now() - started < 20_000) {
      const left = 20_000 - (Date.now() - started);
      if (left <= 0) break;
      const message = JSON.parse(await socket.next(left));
      if (message.type === "error") return false;
      if (message.payload?.pairingType === "PROMPT") {
        console.log(`Press Allow on the LG TV at ${ip}.`);
        continue;
      }
      if (message.type === "registered") {
        const nextKey = message.payload?.["client-key"] || session.clientKey;
        if (nextKey) {
          const saved = { clientKey: nextKey, unsigned: session.unsigned };
          writeKeys(rememberKey(keys, "lg", ip, saved));
          keys.lg[ip] = saved;
        }
        return await sendLgLaunches(socket, url);
      }
    }
  } finally {
    socket.close();
  }
  return false;
}

async function sendLgLaunches(socket, url) {
  let id = 1;
  for (const [appId, params] of lgLaunchAttempts(url)) {
    const requestId = `launch-${id}`;
    id += 1;
    socket.send({
      type: "request",
      id: requestId,
      uri: "ssap://system.launcher/launch",
      payload: { id: appId, params },
    });
    try {
      const deadline = Date.now() + 8000;
      while (Date.now() < deadline) {
        const message = JSON.parse(await socket.next(deadline - Date.now()));
        if (message.id !== requestId) continue;
        if (message.payload?.returnValue === true) return true;
        break;
      }
    } catch {
      return false;
    }
  }
  return false;
}

async function openSamsung(ip, url, keys) {
  const token = keys.samsung[ip]?.token || "";
  const endpoints = [
    { port: 8002, secure: true },
    { port: 8001, secure: false },
  ];
  let lastError = new Error(`The Samsung TV at ${ip} did not accept a connection.`);
  for (const endpoint of endpoints) {
    let socket;
    try {
      socket = await connectSocket({
        host: ip,
        port: endpoint.port,
        path: samsungPath(token),
        secure: endpoint.secure,
      });
      console.log(`Press Allow on the Samsung TV at ${ip} if it asks.`);
      const started = Date.now();
      let connected = false;
      while (Date.now() - started < PAIR_MS) {
        const message = JSON.parse(await socket.next(PAIR_MS - (Date.now() - started)));
        const event = message.event || message.data?.event;
        if (event === "ms.channel.unauthorized" || event === "ms.channel.timeOut") {
          throw new Error("The Samsung TV denied the connection. Press Allow and run this again.");
        }
        if (event === "ms.channel.connect") {
          const nextToken = message.data?.token || token;
          if (nextToken) {
            writeKeys(rememberKey(keys, "samsung", ip, { token: nextToken }));
            keys.samsung[ip] = { token: nextToken };
          }
          connected = true;
          break;
        }
      }
      if (!connected) throw new Error("The Samsung TV did not finish pairing.");
      socket.send(samsungLaunch(url));
      const result = await Promise.race([
        socket.next(2500).then((text) => JSON.parse(text)),
        new Promise((resolve) => setTimeout(() => resolve(null), 2500)),
      ]);
      if (result?.event && /error|unauthorized/i.test(String(result.event))) {
        throw new Error("The Samsung TV did not open the page.");
      }
      socket.close();
      return;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
    } finally {
      socket?.close();
    }
  }
  throw lastError;
}

function printTvs(tvs) {
  if (tvs.length === 0) {
    console.log("No LG or Samsung TV answered. Turn the TV on, keep it on this Wi-Fi, and run this again.");
    return;
  }
  console.log(`Found ${tvs.length} ${tvs.length === 1 ? "TV" : "TVs"}.`);
  for (const tv of tvs) console.log(`${tv.brand} ${tv.ip} ${tv.name}`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(usage());
    return;
  }
  let tvs = [];
  if (!args.ip) {
    console.log("Looking for a TV on this Wi-Fi.");
    tvs = await discover();
  }
  if (args.list) {
    printTvs(tvs);
    if (tvs.length === 0) process.exitCode = 3;
    return;
  }
  if (!(await serverIsUp(args.port))) {
    console.error("AllenTV is not running. Start it with npm run dev and leave that running. Then run this again.");
    process.exitCode = 2;
    return;
  }
  let tv = null;
  if (args.ip) {
    const brand = args.brand || (await detectBrand(args.ip));
    if (!brand) {
      console.error(`Nothing at ${args.ip} looks like an LG or Samsung TV. Turn it on and run this again.`);
      process.exitCode = 3;
      return;
    }
    tv = { brand, ip: args.ip, name: brand };
  } else if (tvs.length === 1) {
    tv = tvs[0];
  } else if (tvs.length === 0) {
    printTvs(tvs);
    process.exitCode = 3;
    return;
  } else {
    printTvs(tvs);
    console.log("Run npm run open-on-tv -- --ip <address> for the TV in the room.");
    process.exitCode = 4;
    return;
  }
  const url = tvUrl({ explicit: args.url, lan: lanAddress(os.networkInterfaces(), tv.ip), port: args.port });
  const keys = readKeys();
  try {
    if (tv.brand === "lg") await openLg(tv.ip, url, keys);
    else await openSamsung(tv.ip, url, keys);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    console.error(`If the page is not on the TV, open its browser and type ${url}`);
    process.exitCode = 5;
    return;
  }
  console.log(`Opened ${url} on the ${tv.brand === "lg" ? "LG" : "Samsung"} TV at ${tv.ip}.`);
  console.log("Leave npm run dev running.");
  console.log("On the TV, choose the services this family pays for, then press I'm signed in for each one.");
  if (tv.brand === "samsung") {
    console.log("If Samsung opened a blank browser, type the address above.");
  }
}

const invoked = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (invoked) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
