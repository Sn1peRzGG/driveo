import { aboutItems } from '@/constants/aboutItems'
import { accordionItems } from '@/constants/accordionItems'
import { statsItems } from '@/constants/factsItems'
import HeroSection from '@/src/components/HeroSection'
import AccordionItem from '@/src/components/ui/AccordionItem'
import AppBadges from '@/src/components/ui/AppBadges'
import Image from 'next/image'

export default function AboutPage() {
	return (
		<div className='container-responsive'>
			<div className='flex flex-row items-center justify-center'>
				<h1 className='pt-8 md:pt-12 xl:pt-15 text-3xl sm:text-4xl xl:text-5xl font-bold text-center'>
					About Us
				</h1>
			</div>

			<div className='py-8 md:py-12 xl:py-15 gap-8 md:gap-12 xl:gap-16 flex flex-col xl:flex-row justify-between'>
				<div className='text-3xl sm:text-4xl xl:text-5xl font-bold w-full xl:w-1/3 shrink-0 leading-tight'>
					Where every drive feels extraordinary
				</div>

				<div className='grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 w-full'>
					{aboutItems.map((item, index) => {
						return (
							<div
								key={index}
								className='flex flex-col gap-2 sm:gap-3 xl:gap-4'
							>
								<h2 className='font-semibold text-xl sm:text-2xl xl:text-3xl'>
									{item.label}
								</h2>
								<p className='font-inter font-normal text-base leading-6 text-text-muted'>
									{item.value}
								</p>
							</div>
						)
					})}
				</div>
			</div>

			<div className='py-8 md:py-12 xl:py-15 grid grid-cols-1 sm:grid-cols-3 gap-8 text-center'>
				{statsItems.slice(0, -1).map((item, index) => {
					return (
						<div key={index} className='flex flex-col items-center'>
							<h2 className='font-bold text-5xl sm:text-6xl xl:text-[80px] leading-none text-primary'>
								{item.value}
							</h2>
							<span className='font-bold text-lg sm:text-xl mt-2'>
								{item.label}
							</span>
						</div>
					)
				})}
			</div>

			<div className='relative flex p-6 sm:p-10 xl:p-20 mt-12 xl:mt-48 bg-primary rounded-[30px] xl:rounded-[40px] shadow-lg overflow-hidden xl:overflow-visible'>
				<Image
					src='/skid_marks3.png'
					alt='Skid Marks'
					fill
					style={{ objectFit: 'contain', objectPosition: 'right top' }}
					className='inset-auto! right-0! top-10! w-4/5! h-4/5! z-0 hidden lg:block drag-none'
					loading='eager'
				/>

				<div className='hidden xl:block relative z-10 w-72 shrink-0 -mt-48 self-start'>
					<div className='absolute inset-[3%] bg-white rounded-[40px] -z-10' />
					<Image
						src='/iPhone_14_Pro.png'
						alt='iPhone 14 Pro'
						width={400}
						height={800}
						className='w-full h-auto object-contain select-none pointer-events-none drag-none'
					/>
				</div>

				<div className='z-10 xl:ml-20 2xl:ml-35 text-white'>
					<h2 className='font-bold text-3xl sm:text-4xl xl:text-5xl xl:mt-18'>
						Download our app
					</h2>
					<p className='mt-4 sm:mt-6 xl:mt-10 font-normal text-base leading-6 max-w-2xl'>
						Book your next ride in seconds, skip the rental counter, and unlock
						your car straight from your phone. Manage trips, modify bookings,
						and access 24/7 roadside support on the go.
					</p>
					<div className='mt-6 sm:mt-8 xl:mt-10'>
						<AppBadges inline onlyWhite />
					</div>
				</div>
			</div>

			<div
				className='flex flex-col justify-center items-center py-12 md:py-16 w-full lg:w-4/5 xl:w-2/3 mx-auto scroll-mt-20'
				id='questions'
			>
				<h2 className='font-bold text-3xl sm:text-4xl xl:text-5xl text-center'>
					Top Car Rental Questions
				</h2>

				<div className='mt-8 sm:mt-10 w-full flex flex-col gap-4 sm:gap-6'>
					{accordionItems.map((item, index) => {
						return (
							<AccordionItem key={index} title={item.title}>
								{item.content}
							</AccordionItem>
						)
					})}
				</div>
			</div>

			<HeroSection title='Looking for a car?' hideForm />
		</div>
	)
}
