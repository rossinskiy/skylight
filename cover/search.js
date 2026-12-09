const q = new URLSearchParams(location.search).get("q")?.toLowerCase();
if (q) {
  const words = q.split(/\s+/).filter(Boolean);
  let found = 0;
  for (const item of document.querySelectorAll("[data-item]")) {
    const match = words.some((word) => item.textContent.toLowerCase().includes(word));
    item.hidden = !match;
    item.open = match;
    found += match;
  }
  document.querySelector("[name=q]").value = q;
  document.querySelector("#status").textContent = found ? `Found ${found}. Scroll down to read.` : "Nothing found. Try aloe or yellow leaves.";
}
