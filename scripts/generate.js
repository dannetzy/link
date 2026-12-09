const fs = require("fs");
const path = require("path");

const links = require("./links.json");
const outputDir = path.join(__dirname, "../");

for (const [slug, url] of Object.entries(links)) {
  if (!/^[a-z0-9-]+$/.test(slug)) {
    throw new Error(`Invalid redirect slug: ${slug}`);
  }

  const destination = new URL(url);

  if (!["http:", "https:"].includes(destination.protocol)) {
    throw new Error(`Invalid URL protocol: ${url}`);
  }

  const dir = path.join(outputDir, slug);
  fs.mkdirSync(dir, { recursive: true });

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="refresh" content="0;url=${url}">
  <link rel="canonical" href="${url}">
  <title>Redirecting...</title>
  <script>window.location.replace(${JSON.stringify(url)});</script>
</head>
<body>
  Redirecting to <a href="${url}">${url}</a>...
</body>
</html>`;

  fs.writeFileSync(path.join(dir, "index.html"), html);
  console.log(`Generated /go/${slug}/`);
}