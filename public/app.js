const form = document.querySelector("#go");
const input = document.querySelector("#q");
const status = document.querySelector("#status");
const viewer = document.querySelector("#viewer");
const iframe = document.querySelector("#frame");
const address = document.querySelector("#address");

function toUrl(text) {
  const value = text.trim();
  if (/^https?:\/\//i.test(value)) return value;
  if (/^[^\s]+\.[a-z]{2,}(?:[/:?#]|$)/i.test(value)) return "https://" + value;
  // DuckDuckGo: Google shows a captcha to most proxy server IPs.
  return "https://duckduckgo.com/?q=" + encodeURIComponent(value);
}

let framePromise;
async function createFrame() {
  if (!navigator.serviceWorker) throw new Error("This page needs HTTPS (or localhost) to run.");
  await navigator.serviceWorker.register("/sw.js");
  const registration = await navigator.serviceWorker.ready;
  const wisp = (location.protocol === "https:" ? "wss://" : "ws://") + location.host + "/wisp/";
  const controller = new $scramjetController.Controller({
    serviceworker: registration.active,
    transport: new LibcurlTransport.LibcurlClient({ websocket: wisp }),
  });
  await controller.wait();
  return controller.createFrame(iframe);
}

async function open(text) {
  if (!text.trim()) return;
  status.textContent = "Connecting…";
  status.className = "status";
  try {
    framePromise ??= createFrame();
    const frame = await framePromise;
    const url = toUrl(text);
    viewer.hidden = false;
    document.body.classList.add("browsing");
    address.value = url;
    viewer.classList.add("loading");
    frame.go(url);
    status.textContent = "";
  } catch (error) {
    framePromise = undefined;
    status.textContent = "Could not start the proxy: " + error.message;
    status.className = "status error";
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  open(input.value);
});
document.querySelector("#bar").addEventListener("submit", (event) => {
  event.preventDefault();
  open(address.value);
});

iframe.addEventListener("load", async () => {
  viewer.classList.remove("loading");
  const frame = await framePromise;
  try {
    const path = iframe.contentWindow.location.pathname;
    if (frame && path.startsWith(frame.prefix)) {
      address.value = decodeURIComponent(path.slice(frame.prefix.length)) + iframe.contentWindow.location.hash;
    }
  } catch {
    // Keep the last known address.
  }
});

viewer.addEventListener("click", async (event) => {
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (!action) return;
  if (action === "close") {
    viewer.hidden = true;
    document.body.classList.remove("browsing");
    iframe.src = "about:blank";
    input.focus();
  } else if (action === "fullscreen") {
    iframe.requestFullscreen();
  } else {
    (await framePromise)?.[action]();
  }
});
