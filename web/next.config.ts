import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Las dos evitan que next dev genere AGENTS.md
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default nextConfig;
