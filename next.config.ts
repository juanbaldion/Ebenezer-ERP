/** @type {import('next').NextConfig} */
const nextConfig = {
  // --- ESTO ES LO QUE ARREGLA LA FOTO ---
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com', // El dominio de las fotos de Google
        port: '',
        pathname: '/**', // Permite cualquier ruta dentro de ese dominio
      },
    ],
  },
  // -------------------------------------
};

export default nextConfig;