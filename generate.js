
const fs = require("fs");
const path = require("path");

const links = fs.readFileSync("./links.dat", "utf8")
  .split(/\r?\n/)
  .filter(line => line.trim() && !line.trim().startsWith("#"))
  .map(line => {
    const [slug, url, desc] = line.split("|").map(x => x.trim());
    return { slug, url, desc };
  });
const outputDir = path.join(__dirname);
const manifestPath = path.join(__dirname, "generated-files.json");

for (const { slug, url } of links) {
  if (!/^[a-z0-9-]+$/.test(slug)) {
    throw new Error(`Invalid redirect slug: ${slug}`);
  }

  const destination = new URL(url);

  if (!["http:", "https:"].includes(destination.protocol)) {
    throw new Error(`Invalid URL protocol: ${url}`);
  }
}

let previousDirs = [];

if (fs.existsSync(manifestPath)) {
  previousDirs = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
}

for (const slug of previousDirs) {
  if (!/^[a-z0-9-]+$/.test(slug)) continue;

  const dir = path.join(outputDir, slug);
  const marker = path.join(dir, ".generated");

  if (fs.existsSync(marker)) {
    fs.rmSync(dir, { recursive: true, force: true });
    console.log(`Removed /${slug}/`);
  }
}

const generatedDirs = [];

for (const { slug, url, desc } of links) {
  const dir = path.join(outputDir, slug);

  fs.mkdirSync(dir, { recursive: true });

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="refresh" content="0;url=${url}">
  <link rel="canonical" href="${url}">
  <title>Redirecting to ${desc}</title>
  <script>window.location.replace(${JSON.stringify(url)});</script>
</head>
<body>
  Redirecting to <a href="${url}">${url}</a>...
</body>
</html>`;

  fs.writeFileSync(path.join(dir, "index.html"), html);
  fs.writeFileSync(path.join(dir, ".generated"), "");

  generatedDirs.push(slug);

  console.log(`Generated /${slug}/`);
}

fs.writeFileSync(
  manifestPath,
  JSON.stringify(generatedDirs, null, 2) + "\n"
);
