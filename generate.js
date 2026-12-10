
const fs = require("fs");
const path = require("path");

const links = fs.readFileSync("./links.dat", "utf8")
  .split(/\r?\n/)
  .filter(line => line.trim() && !line.trim().startsWith("#"))
  .map(line => {
    const [slug, url, desc] = line.split("|").map(x => x.trim());
    return { slug, url, desc };
  });
const outputDir = path.join(__dirname, "/_dist");
const index = path.join(outputDir, 'index.html');

for (const { slug, url } of links) {
  if (!/^[a-z0-9-]+$/.test(slug)) {
    throw new Error(`Invalid redirect slug: ${slug}`);
  }

  const destination = new URL(url);

  if (!["http:", "https:"].includes(destination.protocol)) {
    throw new Error(`Invalid URL protocol: ${url}`);
  }
}

let generatedListHTML = "";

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

  console.log(`Generated /${slug}/`);

  //dynamic landing page urls (made by me)
  generatedListHTML += `<li><a href="/link/${slug}">danne.my.id/link/${slug}</a>: ${desc}\n`;
}

const indexHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Redirects</title>
    <style>
        body {
            font-family: "Segoe UI", sans-serif;
            background: white;
        }

        @media (min-width: 1024px) {
          main, footer {
            max-width: 1024px;
            margin: 0 auto;
          }
        }

        footer {
            border-top: 1px solid black;
            text-align: center;
            padding-top: 4px;
        }
    </style>
</head>
<body>
    <main>
        <h1><a href="https://github.com/dannetzy/link">dannetzy/link</a></h1>
        <p>Repositori ini isinya link redirect/shortener.</p>
        <p>List link:</p>
        <!-- dynamic here -->
        <ul>
          ${generatedListHTML}
        </ul>
    </main>
    <footer>
        <a href="https://danne.my.id">danne.my.id</a>
    </footer>
</body>
</html>
`

fs.writeFileSync(index, indexHTML);