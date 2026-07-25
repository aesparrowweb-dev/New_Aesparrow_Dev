/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Emit a self-contained server bundle for small, fast production images.
  output: 'standalone',
  // Compile the shared workspace package from source.
  transpilePackages: ['@aesparrow/types'],
  poweredByHeader: false,
  // Legacy URL parity: the old Angular site used /service/<slug>[/<subSlug>] and /home.
  // 301s preserve bookmarks and SEO equity from aesparrow.com.
  async redirects() {
    return [
      { source: '/home', destination: '/', permanent: true },
      { source: '/service/:slug', destination: '/services/:slug', permanent: true },
      { source: '/service/:slug/:subSlug', destination: '/services/:slug/:subSlug', permanent: true },
      { source: '/terms-of-services', destination: '/privacy-policy', permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost' },
      { protocol: 'https', hostname: '**' },
    ],
  },
};

export default nextConfig;
