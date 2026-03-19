<script lang="ts">
	import { goto } from '$app/navigation';

	const themes = [
		{
			id: 'theme1',
			name: '모던 다크',
			subtitle: 'Modern Dark',
			description: '다크 네이비 & 슬레이트 계열의\n미니멀하고 전문적인 UI',
			accent: '네이비 / 슬레이트 / 시안',
			gradient: 'from-slate-900 via-slate-800 to-slate-900',
			border: 'border-cyan-500/40',
			hoverBorder: 'hover:border-cyan-400',
			badge: 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30',
			icon: '🌙',
			preview: ['bg-slate-900', 'bg-cyan-500', 'bg-slate-700'],
			textAccent: 'text-cyan-400',
			btnGradient: 'from-cyan-500 to-blue-600',
			tag: '다크모드 • 프로페셔널'
		},
		{
			id: 'theme2',
			name: '클린 라이트',
			subtitle: 'Clean Light',
			description: '화이트 & 스카이블루 계열의\n깔끔하고 직관적인 업무용 UI',
			accent: '화이트 / 스카이블루 / 인디고',
			gradient: 'from-slate-100 via-white to-sky-50',
			border: 'border-sky-300/60',
			hoverBorder: 'hover:border-sky-500',
			badge: 'bg-sky-100 text-sky-700 border border-sky-200',
			icon: '☀️',
			preview: ['bg-white', 'bg-sky-500', 'bg-indigo-500'],
			textAccent: 'text-sky-600',
			btnGradient: 'from-sky-500 to-indigo-500',
			tag: '라이트모드 • 비즈니스'
		},
		{
			id: 'theme3',
			name: '산업 오렌지',
			subtitle: 'Industrial Orange',
			description: '다크 배경 + 오렌지 포인트의\n현장 친화적 터치 최적화 UI',
			accent: '다크그레이 / 오렌지 / 앰버',
			gradient: 'from-zinc-900 via-zinc-800 to-zinc-900',
			border: 'border-orange-500/40',
			hoverBorder: 'hover:border-orange-400',
			badge: 'bg-orange-500/20 text-orange-300 border border-orange-500/30',
			icon: '🏭',
			preview: ['bg-zinc-900', 'bg-orange-500', 'bg-amber-400'],
			textAccent: 'text-orange-400',
			btnGradient: 'from-orange-500 to-amber-500',
			tag: '터치 최적화 • 현장용'
		}
	];

	let hoveredTheme = $state<string | null>(null);
</script>

<svelte:head>
	<title>세탁 관리 시스템 — 테마 선택</title>
</svelte:head>

<div
	class="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-linear-to-br from-gray-950 via-gray-900 to-slate-950 px-4 py-12"
>
	<!-- Background decorative elements -->
	<div
		class="pointer-events-none absolute inset-0 overflow-hidden"
		aria-hidden="true"
	>
		<div
			class="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-cyan-500/5 blur-3xl"
		></div>
		<div
			class="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-orange-500/5 blur-3xl"
		></div>
		<div
			class="absolute top-1/2 left-1/2 h-150 w-150 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-500/3 blur-3xl"
		></div>
		<!-- Grid pattern -->
		<svg class="absolute inset-0 h-full w-full opacity-[0.03]" xmlns="http://www.w3.org/2000/svg">
			<defs>
				<pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
					<path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" stroke-width="1" />
				</pattern>
			</defs>
			<rect width="100%" height="100%" fill="url(#grid)" />
		</svg>
	</div>

	<!-- Header -->
	<div class="relative z-10 mb-14 text-center">
		<div
			class="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm text-gray-400 backdrop-blur-sm"
		>
			<span class="h-1.5 w-1.5 animate-pulse rounded-full bg-green-400"></span>
			세탁물 통합 관리 시스템 v1.0
		</div>
		<h1
			class="bg-linear-to-br from-white via-gray-100 to-gray-400 bg-clip-text text-5xl font-bold tracking-tight text-transparent md:text-6xl"
		>
			LaundryFlow
		</h1>
		<p class="text-lg text-gray-400">
			UI 테마를 선택하여 시스템을 시작하세요
		</p>
		<p class="mt-1 text-sm text-gray-600">
			입고 · 세탁 · 출고 통합 거래처 관리 플랫폼
		</p>
	</div>

	<!-- Theme Cards -->
	<div class="relative z-10 grid w-full max-w-6xl grid-cols-1 gap-6 md:grid-cols-3">
		{#each themes as theme (theme.id)}
			<button
				type="button"
				class="group relative flex flex-col overflow-hidden rounded-2xl border bg-white/5 p-0 text-left backdrop-blur-sm transition-all duration-300
					{theme.border} {theme.hoverBorder}
					hover:-translate-y-2 hover:bg-white/8 hover:shadow-2xl
					{hoveredTheme === theme.id ? 'scale-[1.02]' : ''}"
				onmouseenter={() => (hoveredTheme = theme.id)}
				onmouseleave={() => (hoveredTheme = null)}
				onclick={() => goto(`/${theme.id}`)}
				aria-label="{theme.name} 테마로 시작하기"
			>
				<!-- Card Top Preview Banner -->
				<div class="relative h-28 w-full overflow-hidden bg-linear-to-br {theme.gradient}">
					<!-- Decorative circles in preview -->
					<div
						class="absolute -top-4 -right-4 h-20 w-20 rounded-full opacity-20 {theme.preview[1]}"
					></div>
					<div
						class="absolute bottom-2 -left-3 h-14 w-14 rounded-full opacity-15 {theme.preview[2]}"
					></div>
					<!-- Fake UI preview lines -->
					<div class="absolute inset-0 flex flex-col justify-center gap-2 px-5 py-4">
						<div class="flex items-center gap-2">
							<div class="h-2.5 w-2.5 rounded-full {theme.preview[1]}"></div>
							<div class="h-2 w-20 rounded-full bg-white/20"></div>
						</div>
						<div class="flex gap-2">
							<div class="h-10 w-1/3 rounded-lg bg-white/10"></div>
							<div class="flex flex-1 flex-col gap-1.5">
								<div class="h-2 w-full rounded-full bg-white/15"></div>
								<div class="h-2 w-3/4 rounded-full bg-white/10"></div>
								<div class="h-2 w-1/2 rounded-full {theme.preview[1]} opacity-60"></div>
							</div>
						</div>
					</div>
					<!-- Icon overlay -->
					<div
						class="absolute right-4 bottom-3 text-3xl opacity-70 transition-all duration-300 group-hover:scale-110 group-hover:opacity-100"
					>
						{theme.icon}
					</div>
				</div>

				<!-- Card Content -->
				<div class="flex flex-1 flex-col gap-4 p-5">
					<div>
						<div class="mb-1 flex items-start justify-between">
							<div>
								<p class="text-xs font-medium tracking-widest text-gray-500 uppercase">
									{theme.subtitle}
								</p>
								<h2 class="text-xl font-bold text-white">{theme.name}</h2>
							</div>
							<span class="mt-0.5 rounded-full px-2.5 py-0.5 text-xs font-medium {theme.badge}">
								#{themes.indexOf(theme) + 1}
							</span>
						</div>
						<p class="mt-2 whitespace-pre-line text-sm leading-relaxed text-gray-400">
							{theme.description}
						</p>
					</div>

					<!-- Color palette -->
					<div class="flex items-center gap-2">
						{#each theme.preview as color (color)}
							<div class="h-5 w-5 rounded-full border border-white/10 {color}"></div>
						{/each}
						<span class="ml-1 text-xs text-gray-500">{theme.accent}</span>
					</div>

					<!-- Tag -->
					<div class="text-xs {theme.textAccent} font-medium">{theme.tag}</div>

					<!-- CTA Button -->
					<div class="mt-auto pt-1">
						<div
							class="flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r px-4 py-3 text-sm font-semibold text-white shadow-lg transition-all duration-200
								{theme.btnGradient}
								opacity-90 group-hover:opacity-100 group-hover:shadow-xl"
						>
							<span>이 테마로 시작하기</span>
							<svg
								class="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
								stroke-width="2"
							>
								<path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
							</svg>
						</div>
					</div>
				</div>

				<!-- Hover glow overlay -->
				<div
					class="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
					style="box-shadow: inset 0 0 60px -10px rgba(255,255,255,0.04);"
				></div>
			</button>
		{/each}
	</div>

	<!-- Feature list -->
	<div class="relative z-10 mt-14 w-full max-w-3xl">
		<p class="mb-5 text-center text-sm font-medium text-gray-500">포함된 기능</p>
		<div class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
			{#each [
				{ icon: '📥', label: '입고 관리' },
				{ icon: '🫧', label: '세탁 상태 추적' },
				{ icon: '✅', label: '세탁 완료 처리' },
				{ icon: '🚚', label: '출고 신청' },
				{ icon: '🏢', label: '거래처별 관리' },
				{ icon: '📊', label: '출고 현황' },
				{ icon: '📅', label: '날짜별 조회' },
				{ icon: '👆', label: '터치 UI 최적화' }
			] as feat (feat.label)}
				<div
					class="flex items-center gap-2 rounded-xl border border-white/5 bg-white/3 px-3 py-2.5 text-sm text-gray-400"
				>
					<span class="text-base">{feat.icon}</span>
					<span>{feat.label}</span>
				</div>
			{/each}
		</div>
	</div>

	<!-- Footer -->
	<p class="relative z-10 mt-10 text-xs text-gray-700">
		LaundryFlow — 세탁 공장 거래처 통합 관리 시스템
	</p>
</div>