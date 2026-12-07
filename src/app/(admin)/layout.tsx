'use client'

import { useUser } from '@/src/hooks/useUser'
import { canAccessRoute, hasRole, STAFF_ROLES } from '@/src/lib/adminAccess'
import { notFound, usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import Loading from '../loading'
import AccessDenied from './admin/_components/AccessDenied'
import Sidebar from './admin/_components/Sidebar'

export default function AdminLayout({
	children,
}: {
	children: React.ReactNode
}) {
	const { data: user, isLoading } = useUser()
	const [mounted, setMounted] = useState(false)
	const [isCollapsed, setIsCollapsed] = useState(() =>
		typeof window !== 'undefined'
			? sessionStorage.getItem('admin_sidebar_collapsed') === 'true'
			: false,
	)
	const pathname = usePathname()

	useEffect(() => setMounted(true), [])
	useEffect(
		() =>
			sessionStorage.setItem('admin_sidebar_collapsed', String(isCollapsed)),
		[isCollapsed],
	)

	if (!mounted || isLoading) return <Loading />

	if (!user || !hasRole(user.role, STAFF_ROLES)) notFound()

	const isAllowed = canAccessRoute(user.role, pathname)

	return (
		<div className='min-h-screen bg-main-bg/50 flex w-full'>
			<Sidebar
				isCollapsed={isCollapsed}
				setIsCollapsed={setIsCollapsed}
				userRole={user.role}
			/>
			<div
				className={`flex-1 min-h-screen flex flex-col w-full transition-all duration-300 ease-in-out ${isCollapsed ? 'pl-20' : 'pl-64'}`}
			>
				{isAllowed ? children : <AccessDenied />}
			</div>
		</div>
	)
}
