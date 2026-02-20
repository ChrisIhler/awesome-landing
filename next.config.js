/** @type {import('next').NextConfig} */
const nextConfig = {
  // Generates a fully static site — required for GitHub Pages (no server)
  // NOTE: In Next.js 12, static export is done via `next export` command.
  // The `output: 'export'` option is a Next.js 13+ feature.
  // We handle this via the deploy script using `next build && next export`.
  images: {
    unoptimized: true, // Required for static export — image optimization needs a server
  },
  // IMPORTANT: Set this to match your GitHub repo name exactly.
  // Example: if your repo is github.com/yourusername/awesome-landing,
  // basePath should be '/awesome-landing'
  basePath: '/awesome-landing',
  assetPrefix: '/awesome-landing/',
};

module.exports = nextConfig;
