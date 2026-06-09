// Screenshot pages via CDP. Usage: node scripts/shot.mjs <port>
const PORT = process.argv[2] || "9222";
const BASE = "http://localhost:3000";

const USER = JSON.stringify({
  state: {
    user: { name: "Alex Rivera", email: "marketing@xuno.co", color: "#07b675", initials: "AR" },
  },
  version: 0,
});

// [path, name, theme, optionalClickSelector]
const SHOTS = [
  ["/", "home-light", "light", null],
  ["/", "home-dark", "dark", null],
  ["/vaults", "vaults-dark", "dark", null],
  ["/login", "login-dark", "dark", null],
  ["/", "notif-light", "light", '[aria-label="Notifications"]'],
  ["/wallet", "wallet-dark", "dark", null],
  ["/send?recipient=rcp_sita", "send-dark", "dark", null],
];

async function getTarget() {
  const res = await fetch(`http://127.0.0.1:${PORT}/json`);
  const list = await res.json();
  return list.find((t) => t.type === "page").webSocketDebuggerUrl;
}

function rpc(ws) {
  let id = 0;
  const pending = new Map();
  ws.addEventListener("message", (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg.result);
      pending.delete(msg.id);
    }
  });
  return {
    send: (method, params = {}) =>
      new Promise((resolve) => {
        id += 1;
        pending.set(id, resolve);
        ws.send(JSON.stringify({ id, method, params }));
      }),
  };
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const ws = new WebSocket(await getTarget());
  await new Promise((r) => (ws.onopen = r));
  const cdp = rpc(ws);
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Emulation.setDeviceMetricsOverride", {
    width: 440,
    height: 900,
    deviceScaleFactor: 2,
    mobile: true,
  });

  // establish origin + seed auth
  await cdp.send("Page.navigate", { url: `${BASE}/login` });
  await wait(1500);
  await cdp.send("Runtime.evaluate", {
    expression: `localStorage.setItem('xuno-store-v1', ${JSON.stringify(USER)})`,
  });

  const fs = await import("node:fs");
  for (const [path, name, theme, click] of SHOTS) {
    await cdp.send("Runtime.evaluate", {
      expression: `localStorage.setItem('xuno-theme', '${theme}')`,
    });
    await cdp.send("Page.navigate", { url: `${BASE}${path}` });
    await wait(2400);
    if (click) {
      await cdp.send("Runtime.evaluate", {
        expression: `document.querySelector('${click}')?.click()`,
      });
      await wait(900);
    }
    const { data } = await cdp.send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(`/tmp/xuno-${name}.png`, Buffer.from(data, "base64"));
    console.log("shot", name);
  }
  ws.close();
}

main().then(() => process.exit(0));
