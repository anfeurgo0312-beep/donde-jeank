/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Fase 2: agrega aquí dominios remotos (CDN, Stripe, Cloudinary, etc.)
    remotePatterns: [
      // Miniaturas de YouTube para la sección de Videos
      { protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" },
    ],
  },
};

export default nextConfig;
