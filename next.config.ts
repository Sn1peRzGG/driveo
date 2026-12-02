import type { NextConfig } from 'next'

const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5555'
const url = new URL(backendUrl)

const nextConfig: NextConfig = {
	images: {
		qualities: [25, 50, 75, 90],
		dangerouslyAllowLocalIP:
			url.hostname === 'localhost' || url.hostname === '127.0.0.1',
		remotePatterns: [
			{
				protocol: 'https',
				hostname: 'ui-avatars.com',
				port: '',
				pathname: '/api/**',
			},
			{
				protocol: url.protocol.replace(':', '') as 'http' | 'https',
				hostname: url.hostname,
				port: url.port,
				pathname: '/**',
			},
			{
				protocol: 'https',
				hostname: '*.onrender.com',
				pathname: '/**',
			},
		],
	},
	allowedDevOrigins: ['192.168.0.93'],
}

export default nextConfig
