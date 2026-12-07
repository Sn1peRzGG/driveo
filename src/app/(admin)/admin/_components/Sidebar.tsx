'use client'

import {
	BACK_OFFICE_ROLES,
	FLEET_ROLES,
	hasRole,
	SYSTEM_ROLES,
} from '@/src/lib/adminAccess'
import type { UserRole } from '@/src/types/user'
import {
	ArrowLeft,
	ArrowLeftRight,
	Bookmark,
	CalendarCheck,
	Car,
	ChevronLeft,
	ChevronRight,
	FileText,
	FolderTree,
	Layers,
	LayoutDashboard,
	MapPin,
	ShieldAlert,
	Ticket,
	Users,
	type LucideIcon,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface MenuItem {
	name: string
	href: string
	icon: LucideIcon
	roles: UserRole[]
}

interface MenuGroup {
	title: string
	items: MenuItem[]
}

const MENU_GROUPS: MenuGroup[] = [
	{
		title: 'Management',
		items: [
			{
				name: 'Dashboard',
				href: '/admin',
				icon: LayoutDashboard,
				roles: BACK_OFFICE_ROLES,
			},
			{
				name: 'Bookings',
				href: '/admin/bookings',
				icon: CalendarCheck,
				roles: BACK_OFFICE_ROLES,
			},
			{
				name: 'Vehicles',
				href: '/admin/vehicles',
				icon: Car,
				roles: BACK_OFFICE_ROLES,
			},
			{
				name: 'Users',
				href: '/admin/users',
				icon: Users,
				roles: BACK_OFFICE_ROLES,
			},
		],
	},
	{
		title: 'Fleet & Catalog',
		items: [
			{
				name: 'Brands',
				href: '/admin/brands',
				icon: Bookmark,
				roles: FLEET_ROLES,
			},
			{
				name: 'Models',
				href: '/admin/models',
				icon: Layers,
				roles: FLEET_ROLES,
			},
			{
				name: 'Categories',
				href: '/admin/categories',
				icon: FolderTree,
				roles: FLEET_ROLES,
			},
			{
				name: 'Cities',
				href: '/admin/cities',
				icon: MapPin,
				roles: FLEET_ROLES,
			},
			{
				name: 'One-Way Fees',
				href: '/admin/one-way-fees',
				icon: ArrowLeftRight,
				roles: FLEET_ROLES,
			},
			{
				name: 'Promo Codes',
				href: '/admin/promo-codes',
				icon: Ticket,
				roles: FLEET_ROLES,
			},
		],
	},
	{
		title: 'System & Logs',
		items: [
			{
				name: 'Admin Logs',
				href: '/admin/logs/admin',
				icon: FileText,
				roles: SYSTEM_ROLES,
			},
			{
				name: 'Global Logs',
				href: '/admin/logs/global',
				icon: ShieldAlert,
				roles: SYSTEM_ROLES,
			},
		],
	},
]

interface SidebarProps {
	isCollapsed: boolean
	setIsCollapsed: (value: boolean) => void
	userRole?: string
}

export default function Sidebar({
	isCollapsed,
	setIsCollapsed,
	userRole,
}: SidebarProps) {
	const pathname = usePathname()

	const visibleGroups = MENU_GROUPS.map(group => ({
		...group,
		items: group.items.filter(item => hasRole(userRole, item.roles)),
	})).filter(group => group.items.length > 0)

	return (
		<aside
			className={`fixed inset-y-0 left-0 z-20 flex flex-col h-screen bg-card-bg text-text-muted border-r border-border-main/80 shrink-0 select-none transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-64'}`}
		>
			<div className='flex items-center justify-between px-4 h-16 border-b border-border-main text-text-main relative w-full'>
				<div
					className={`flex items-center transition-all duration-300 w-full ${isCollapsed ? 'justify-center' : 'gap-3 pl-2'}`}
				>
					<div className='flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 text-primary shrink-0'>
						<LayoutDashboard size={18} strokeWidth={2.5} />
					</div>
					<span
						className={`font-bold text-sm tracking-wider uppercase text-text-muted transition-all duration-300 whitespace-nowrap ${isCollapsed ? 'opacity-0 w-0 pointer-events-none' : 'opacity-100'}`}
					>
						Admin Panel
					</span>
				</div>
				<button
					onClick={() => setIsCollapsed(!isCollapsed)}
					className='p-1.5 rounded-lg border border-border-main bg-main-bg hover:bg-ui-hover text-text-muted transition-all absolute -right-3.5 top-4.5 shadow-sm z-30 cursor-pointer'
				>
					{isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
				</button>
			</div>

			<nav className='flex-1 py-4 px-3 flex flex-col justify-between w-full overflow-y-auto overflow-x-hidden space-y-4'>
				<div className='space-y-4 w-full'>
					{visibleGroups.map((group, idx) => (
						<div
							key={group.title}
							className={`space-y-1 w-full ${idx > 0 ? 'pt-2 border-t border-border-main/60' : ''}`}
						>
							<div
								className={`px-3 mb-2 text-[10px] font-bold text-text-subtle uppercase tracking-wider transition-all duration-300 whitespace-nowrap ${isCollapsed ? 'opacity-0 h-0 overflow-hidden mb-0' : 'opacity-100'}`}
							>
								{group.title}
							</div>
							{group.items.map(item => {
								const isActive =
									item.href === '/admin'
										? pathname === '/admin'
										: pathname.startsWith(item.href)
								const Icon = item.icon
								return (
									<Link
										key={item.name}
										href={item.href}
										title={isCollapsed ? item.name : undefined}
										className={`flex items-center h-10.5 rounded-xl overflow-hidden font-semibold text-sm transition-all duration-200 group relative ${isActive ? 'bg-primary/8 text-primary' : 'text-text-muted hover:bg-main-bg hover:text-text-main'} ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-3'}`}
									>
										<Icon
											size={18}
											className={`shrink-0 transition-transform duration-200 group-hover:scale-102 ${isActive ? 'text-primary' : 'text-text-subtle group-hover:text-text-muted'}`}
										/>
										<span
											className={`tracking-wide transition-all duration-300 whitespace-nowrap ${isCollapsed ? 'opacity-0 w-0 pointer-events-none' : 'opacity-100'}`}
										>
											{item.name}
										</span>
										{isActive && (
											<div className='absolute left-0 top-2 bottom-2 w-1 bg-primary rounded-r-md' />
										)}
									</Link>
								)
							})}
						</div>
					))}
				</div>

				<div className='pt-4 border-t border-border-main w-full shrink-0'>
					<Link
						href='/'
						title={isCollapsed ? 'Back to Website' : undefined}
						className={`flex items-center h-10.5 rounded-xl font-semibold text-sm text-text-muted hover:bg-main-bg hover:text-text-main transition-all group ${isCollapsed ? 'justify-center px-0' : 'gap-3 px-3'}`}
					>
						<ArrowLeft size={18} className='shrink-0' />
						<span
							className={`tracking-wide transition-all duration-300 whitespace-nowrap ${isCollapsed ? 'opacity-0 w-0 pointer-events-none' : 'opacity-100'}`}
						>
							Back to Website
						</span>
					</Link>
				</div>
			</nav>
		</aside>
	)
}
