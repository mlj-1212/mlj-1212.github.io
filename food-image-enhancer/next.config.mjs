/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // 允许任何域名的图片（因为我们的图片是通过 API 生成的）
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
      },
    ],
  },
  // 禁用 <img> 元素警告（我们使用 <img> 因为图片是动态生成的）
  eslint: {
    // 忽略 no-img-element 规则
    ignoreDuringBuilds: false,
  },
};

export default nextConfig;