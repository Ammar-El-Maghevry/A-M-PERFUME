/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
  },
  // This perfume was replaced by the one the shop really sells.
  redirects: async () => [{ source: '/:locale/products/rayhaan-elixir', destination: '/:locale/products/rayhaan-vantage', permanent: false }],
};

export default nextConfig;
