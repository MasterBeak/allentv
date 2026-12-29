import assert from "node:assert/strict";
import { test } from "node:test";
import {
  encodeClientFrame,
  isPrivate,
  lanAddress,
  lgLaunchAttempts,
  lgRegisterPayload,
  loadKeys,
  parseArgs,
  parseSsdp,
  rememberKey,
  samsungLaunch,
  samsungPath,
  takeFrames,
  tvUrl,
} from "./open-on-tv.mjs";

test("parseArgs reads the agent flags", () => {
  assert.deepEqual(parseArgs(["--list"]), {
    ip: "",
    brand: "",
    port: 8080,
    url: "",
    list: true,
    help: false,
  });
  assert.equal(parseArgs(["--ip", "192.168.1.20", "--brand", "LG"]).brand, "lg");
  assert.throws(() => parseArgs(["--brand", "roku"]), /lg or samsung/);
});

test("lanAddress prefers the subnet of the TV", () => {
  const interfaces = {
    lo: [{ family: "IPv4", internal: true, address: "127.0.0.1" }],
    eth0: [{ family: "IPv4", internal: false, address: "10.0.0.8" }],
    wlan0: [{ family: "IPv4", internal: false, address: "192.168.1.40" }],
  };
  assert.equal(lanAddress(interfaces, "192.168.1.20"), "192.168.1.40");
  assert.equal(lanAddress(interfaces, ""), "10.0.0.8");
  assert.equal(isPrivate("172.16.4.2"), true);
  assert.equal(isPrivate("8.8.8.8"), false);
});

test("tvUrl refuses localhost", () => {
  assert.equal(tvUrl({ lan: "192.168.1.40", port: 8080 }), "http://192.168.1.40:8080");
  assert.throws(() => tvUrl({ explicit: "http://localhost:8080" }), /localhost/);
  assert.throws(() => tvUrl({}), /Wi-Fi address/);
});

test("parseSsdp tells LG and Samsung apart", () => {
  const lg = parseSsdp(
    "HTTP/1.1 200 OK\r\nST: urn:lge-com:service:webos-second-screen:1\r\nLOCATION: http://192.168.1.20:1234/\r\nSERVER: webOS\r\n\r\n",
  );
  assert.equal(lg.brand, "lg");
  assert.equal(lg.ip, "192.168.1.20");
  const samsung = parseSsdp("HTTP/1.1 200 OK\r\nSERVER: Samsung Tizen\r\nUSN: uuid:tv\r\n\r\n", {
    address: "192.168.1.30",
  });
  assert.equal(samsung.brand, "samsung");
  assert.equal(samsung.ip, "192.168.1.30");
  assert.equal(parseSsdp("HTTP/1.1 200 OK\r\nSERVER: Windows\r\n\r\n", { address: "192.168.1.9" }), null);
});

test("keys stay split by brand and do not keep passwords", () => {
  const keys = rememberKey(loadKeys(""), "lg", "192.168.1.20", { clientKey: "abc", unsigned: false });
  assert.equal(keys.lg["192.168.1.20"].clientKey, "abc");
  assert.deepEqual(keys.samsung, {});
  assert.equal(JSON.stringify(keys).includes("password"), false);
});

test("LG registration can omit the old signed certificate", () => {
  const signed = lgRegisterPayload("key-1", false);
  assert.equal(signed["client-key"], "key-1");
  assert.equal(signed.pairingType, "PROMPT");
  assert.ok(signed.manifest.signatures[0].signature.length > 40);
  const unsigned = lgRegisterPayload("", true);
  assert.equal(unsigned.manifest.signatures, undefined);
  assert.equal(unsigned["client-key"], undefined);
  assert.deepEqual(
    lgLaunchAttempts("http://192.168.1.40:8080").map(([id]) => id),
    ["com.webos.app.browser", "com.webos.app.browser", "com.webos.app.voiceweb", "com.webos.app.tinybrowser"],
  );
});

test("Samsung launch asks the TV browser to open the page", () => {
  const path = samsungPath("token 1");
  assert.match(path, /^\/api\/v2\/channels\/samsung\.remote\.control\?/);
  assert.match(path, /token=token\+1|token=token%201/);
  const command = samsungLaunch("http://192.168.1.40:8080");
  assert.equal(command.params.data.appId, "org.tizen.browser");
  assert.equal(command.params.data.metaTag, "http://192.168.1.40:8080");
});

test("websocket frames round trip a text message", () => {
  const payload = Buffer.from('{"type":"registered"}');
  const unmasked = Buffer.concat([Buffer.from([0x81, payload.length]), payload]);
  const taken = takeFrames(unmasked);
  assert.equal(taken.frames.length, 1);
  assert.equal(taken.frames[0].payload.toString(), payload.toString());
  assert.equal(taken.rest.length, 0);

  const encoded = encodeClientFrame(0x1, payload);
  assert.equal(encoded[0], 0x81);
  assert.equal(encoded[1] & 0x80, 0x80);
  const mask = encoded.subarray(2, 6);
  const body = encoded.subarray(6);
  const plain = Buffer.alloc(body.length);
  for (let i = 0; i < body.length; i += 1) plain[i] = body[i] ^ mask[i % 4];
  assert.equal(plain.toString(), payload.toString());
});
