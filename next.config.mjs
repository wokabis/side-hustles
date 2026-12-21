const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** @type {import('next').NextConfig} */
export default {
  output: "export",          // static HTML into ./out for GitHub Pages
  trailingSlash: true,       // /ideas/x/index.html works on any static host
  basePath,
  images: { unoptimized: true },
  poweredByHeader: false,
  reactStrictMode: true,
};
