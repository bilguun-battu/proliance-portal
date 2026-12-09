/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // package-lock.json нь C:\Users\battu дотор бас байгаа тул төслийн хавтсыг тодорхой зааж өгнө
  turbopack: { root: import.meta.dirname },
  serverExternalPackages: ['pg', 'bcryptjs'],
  experimental: {
    serverActions: {
      bodySizeLimit: '20mb',
      allowedOrigins: process.env.SERVER_ACTIONS_ORIGINS
        ? process.env.SERVER_ACTIONS_ORIGINS.split(',').map((s) => s.trim())
        : undefined,
    },
  },
};
export default nextConfig;
