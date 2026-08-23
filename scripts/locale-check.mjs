const paths = [
  ["EN", "/blog/selling-your-home-new-zealand-step-by-step"],
  ["ZH", "/cn/blog/selling-your-home-new-zealand-step-by-step"],
];

(async () => {
  for (const [label, path] of paths) {
    const r = await fetch("http://localhost:3210" + path);
    const html = await r.text();
    const m = html.match(/<html lang="([^"]+)"/);
    console.log(label, "->", r.status, "html lang:", m ? m[1] : "unknown");
  }
})();
