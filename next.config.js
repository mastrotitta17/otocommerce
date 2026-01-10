/** @type {import('next').NextConfig} */
const nextConfig = {
  // output: 'export', // <- BUNU ARTIK KULLANMIYORUZ
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },
};

module.exports = nextConfig;
