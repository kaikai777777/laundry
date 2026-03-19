<script lang="ts">
	import { goto } from '$app/navigation';
	import { store, DRIVERS, type ShipoutRecord } from '$lib/data.svelte';

	// ── State ──────────────────────────────────────────────────────────────────
	let selectedClientId = $state<string | null>(null);
	let selectedDate = $state<string>('');

	// ── Derived ────────────────────────────────────────────────────────────────
	let selectedClient = $derived(
		selectedClientId ? store.getClient(selectedClientId) : null
	);

	let filteredRecords = $derived((): ShipoutRecord[] => {
		if (!selectedClientId) return [];
		if (selectedDate) {
			return store.getShipoutsByClientAndDate(selectedClientId, selectedDate);
		}
		return store.getShipoutsByClient(selectedClientId);
	});

	let allDates = $derived(
		selectedClientId
			? [...new Set(store.getShipoutsByClient(selectedClientId).map((r) => r.date))].sort(
					(a, b) => b.localeCompare(a)
			  )
			: []
	);

	// ── Helpers ────────────────────────────────────────────────────────────────
	function selectClient(id: string) {
		selectedClientId = id;
		selectedDate = '';
	}

	function getDriverName(driverId: string) {
		return DRIVERS.find((d) => d.id === driverId)?.name ?? '미지정';
	}

	function formatDate(dateStr: string) {
		const d = new Date(dateStr);
		return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
	}

	function totalQty(record: ShipoutRecord) {
		return record.items.reduce((s, i) => s + i.qty, 0);
	}
</script>

<svelte:head>
	<title>LaundryFlow — 출고 현황</title>
</svelte:head>

<div class="flex h-screen flex-col overflow-hidden bg-zinc-950 text-zinc-100">

	<!-- ── Top Nav ─────────────────────────────────────────────────────────── -->
	<header class="flex h-16 shrink-0 items-center justify-between border-b border-zinc-800 bg-zinc-900/90 px-5 backdrop-blur-sm">
		<div class="flex items-center gap-3">
			<button
				onclick={() => goto('/theme3')}
				class="flex items-center gap-2 rounded-xl border border-zinc-700/60 bg-zinc-800/70 px-4 py-2.5 text-sm font-medium text-zinc-400 transition hover:border-zinc-600 hover:text-zinc-200 active:scale-95"
			>
				<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
					<path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
				</svg>
				대시보드
			</button>
			<div class="h-5 w-px bg-zinc-700"></div>
			<span class="text-base font-bold tracking-wide text-orange-400">LaundryFlow</span>
			<span class="rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-400">
				산업 오렌지
			</span>
		</div>
		<div class="flex items-center gap-3">
			<h1 class="text-base font-bold text-zinc-200">출고 현황</h1>
			<button
				onclick={() => goto('/theme3/shipout')}
				class="flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:border-orange-500/50 hover:bg-zinc-700 hover:text-orange-300 active:scale-95"
			>
				<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
					<path stroke-linecap="round" stroke-linejoin="round" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
				</svg>
				출고 신청
			</button>
		</div>
	</header>

	<!-- ── Main Layout ─────────────────────────────────────────────────────── -->
	<div class="flex min-h-0 flex-1 overflow-hidden">

		<!-- ── LEFT: Client Sidebar ──────────────────────────────────────── -->
		<aside class="flex w-56 shrink-0 flex-col border-r border-zinc-800 bg-zinc-900">
			<div class="border-b border-zinc-800 px-4 py-3.5">
				<p class="text-[11px] font-bold uppercase tracking-widest text-zinc-500">거래처 선택</p>
			</div>
			<div class="flex-1 overflow-y-auto py-1.5">
				{#each store.clients as client (client.id)}
					{@const recordCount = store.getShipoutsByClient(client.id).length}
					<button
						onclick={() => selectClient(client.id)}
						class="group flex w-full items-center gap-3 px-3 py-4 text-left transition-all
							{selectedClientId === client.id
								? 'bg-orange-500/10 border-r-2 border-orange-400'
								: 'border-r-2 border-transparent hover:bg-zinc-800/60 hover:border-zinc-600'}"
					>
						<div
							class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl
							{selectedClientId === client.id
								? 'bg-orange-500/20'
								: 'bg-zinc-800 group-hover:bg-zinc-700'}"
						>
							<span class="text-lg leading-none">
								{client.type === '호텔' ? '🏨' : client.type === '리조트' ? '🏖️' : '🏡'}
							</span>
						</div>
						<div class="min-w-0 flex-1">
							<p
								class="truncate text-sm font-semibold
								{selectedClientId === client.id
									? 'text-orange-300'
									: 'text-zinc-300 group-hover:text-zinc-100'}"
							>
								{client.name}
							</p>
							<div class="mt-0.5 flex items-center gap-1.5">
								<span class="text-xs text-zinc-500">{client.type}</span>
								{#if recordCount > 0}
									<span
										class="rounded-full px-1.5 py-0.5 text-[10px] font-bold
										{selectedClientId === client.id
											? 'bg-orange-500/20 text-orange-400'
											: 'bg-zinc-700/80 text-zinc-400'}"
									>
										{recordCount}건
									</span>
								{/if}
							</div>
						</div>
					</button>
				{/each}
			</div>
		</aside>

		<!-- ── CENTER: Records ────────────────────────────────────────────── -->
		<main class="flex min-w-0 flex-1 flex-col overflow-hidden">
			{#if !selectedClient}
				<div class="flex flex-1 flex-col items-center justify-center gap-4">
					<svg class="h-16 w-16 opacity-20 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="1"
							d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
						/>
					</svg>
					<p class="text-base font-medium text-zinc-500">좌측에서 거래처를 선택하세요</p>
					<p class="text-sm text-zinc-700">출고 이력이 있는 거래처만 조회됩니다</p>
				</div>
			{:else}
				<!-- Toolbar -->
				<div
					class="flex shrink-0 flex-wrap items-center gap-3 border-b border-zinc-800 bg-zinc-900/60 px-5 py-3.5"
				>
					<div class="flex items-center gap-3">
						<span class="text-base font-bold text-zinc-200">{selectedClient.name}</span>
						<span
							class="rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-sm font-semibold text-orange-400"
						>
							{filteredRecords().length}건
						</span>
					</div>

					<!-- Date filter chips -->
					<div class="flex flex-1 flex-wrap items-center gap-2">
						<span class="text-xs font-semibold text-zinc-500">날짜:</span>
						<button
							onclick={() => (selectedDate = '')}
							class="rounded-xl px-3.5 py-2 text-sm font-semibold transition active:scale-95
								{selectedDate === ''
									? 'bg-orange-500/20 text-orange-300 border border-orange-500/40'
									: 'border border-zinc-700 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'}"
						>
							전체
						</button>
						{#each allDates as date (date)}
							<button
								onclick={() => (selectedDate = selectedDate === date ? '' : date)}
								class="rounded-xl px-3.5 py-2 text-sm font-semibold transition active:scale-95
									{selectedDate === date
										? 'bg-orange-500/20 text-orange-300 border border-orange-500/40'
										: 'border border-zinc-700 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'}"
							>
								{date}
							</button>
						{/each}

						<!-- Direct date input -->
						<input
							type="date"
							bind:value={selectedDate}
							class="rounded-xl border border-zinc-700/80 bg-zinc-800/70 px-3 py-2 text-sm font-medium text-zinc-300 outline-none transition focus:border-orange-500/60 focus:ring-2 focus:ring-orange-500/20"
						/>
					</div>
				</div>

				<!-- Records list -->
				<div class="min-h-0 flex-1 overflow-y-auto p-4">
					{#if filteredRecords().length === 0}
						<div class="flex flex-col items-center justify-center gap-4 py-24">
							<svg class="h-14 w-14 opacity-20 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="1"
									d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
								/>
							</svg>
							<p class="text-base font-medium text-zinc-500">해당 날짜의 출고 기록이 없습니다</p>
						</div>
					{:else}
						<div class="space-y-4">
							{#each filteredRecords() as record (record.id)}
								<div
									class="overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/60 transition hover:border-zinc-700/80"
								>
									<!-- Record header -->
									<div
										class="flex items-center justify-between border-b border-zinc-800/60 bg-zinc-800/30 px-5 py-4"
									>
										<div class="flex items-center gap-3">
											<div
												class="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/15"
											>
												<svg
													class="h-5 w-5 text-orange-400"
													fill="none"
													viewBox="0 0 24 24"
													stroke="currentColor"
													stroke-width="1.5"
												>
													<path
														stroke-linecap="round"
														stroke-linejoin="round"
														d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
													/>
												</svg>
											</div>
											<div>
												<p class="text-base font-bold text-zinc-100">
													{formatDate(record.date)}
												</p>
												<p class="text-xs text-zinc-500">출고번호: {record.id}</p>
											</div>
										</div>

										<div class="flex items-center gap-4 text-right">
											<div>
												<p class="text-xs text-zinc-500">출고 시간</p>
												<p class="text-sm font-bold text-orange-300">{record.time}</p>
											</div>
											<div class="h-9 w-px bg-zinc-700/60"></div>
											<div>
												<p class="text-xs text-zinc-500">배송 기사</p>
												<p class="text-sm font-bold text-zinc-200">
													{getDriverName(record.driver)}
												</p>
											</div>
											<div class="h-9 w-px bg-zinc-700/60"></div>
											<div>
												<p class="text-xs text-zinc-500">총 수량</p>
												<p class="text-base font-bold text-emerald-400">
													{totalQty(record)}<span class="ml-0.5 text-xs font-normal text-zinc-500">개</span>
												</p>
											</div>
										</div>
									</div>

									<!-- Record items -->
									<div class="p-4">
										<div class="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
											{#each record.items as item (item.itemId)}
												<div
													class="flex items-center justify-between rounded-xl border border-zinc-800/60 bg-zinc-800/30 px-3 py-2.5"
												>
													<span class="text-sm text-zinc-300">{item.itemName}</span>
													<span class="ml-2 text-base font-bold text-emerald-400">
														{item.qty}<span class="text-xs font-normal text-zinc-500">개</span>
													</span>
												</div>
											{/each}
										</div>

										{#if record.memo}
											<div
												class="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3"
											>
												<svg
													class="mt-0.5 h-4 w-4 shrink-0 text-amber-500"
													fill="none"
													viewBox="0 0 24 24"
													stroke="currentColor"
													stroke-width="2"
												>
													<path
														stroke-linecap="round"
														stroke-linejoin="round"
														d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
													/>
												</svg>
												<p class="text-sm text-amber-300/80">{record.memo}</p>
											</div>
										{/if}
									</div>
								</div>
							{/each}
						</div>
					{/if}
				</div>
			{/if}
		</main>

		<!-- ── RIGHT: Stats Sidebar ───────────────────────────────────────── -->
		<aside class="flex w-56 shrink-0 flex-col border-l border-zinc-800 bg-zinc-900">
			<div class="border-b border-zinc-800 px-4 py-3.5">
				<p class="text-[11px] font-bold uppercase tracking-widest text-zinc-500">통계</p>
			</div>

			{#if !selectedClient}
				<div class="flex flex-1 items-center justify-center px-4 text-center">
					<p class="text-sm leading-relaxed text-zinc-600">
						거래처를 선택하면<br />통계가 표시됩니다
					</p>
				</div>
			{:else}
				<div class="flex-1 overflow-y-auto p-3 space-y-3">

					<!-- Total shipouts for client -->
					<div class="rounded-2xl border border-zinc-800/80 bg-zinc-800/30 p-4">
						<p class="text-[11px] font-bold uppercase tracking-wider text-zinc-500">총 출고 기록</p>
						<p class="mt-2 text-3xl font-bold text-orange-400">
							{store.getShipoutsByClient(selectedClientId!).length}
							<span class="text-base font-normal text-zinc-400">건</span>
						</p>
					</div>

					<!-- Currently filtered -->
					<div class="rounded-2xl border border-orange-500/20 bg-orange-500/5 p-4">
						<p class="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
							{selectedDate ? '선택 날짜' : '전체'} 조회
						</p>
						<p class="mt-2 text-3xl font-bold text-orange-300">
							{filteredRecords().length}
							<span class="text-base font-normal text-zinc-400">건</span>
						</p>
						{#if selectedDate}
							<p class="mt-1 text-xs text-zinc-500">{selectedDate}</p>
						{/if}
					</div>

					<!-- Total shipped qty -->
					<div class="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4">
						<p class="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
							{selectedDate ? '해당일' : '전체'} 출고 수량
						</p>
						<p class="mt-2 text-3xl font-bold text-emerald-400">
							{filteredRecords().reduce((s, r) => s + totalQty(r), 0)}
							<span class="text-base font-normal text-zinc-400">개</span>
						</p>
					</div>

					<!-- Date list -->
					{#if allDates.length > 0}
						<div>
							<p class="mb-2 px-1 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
								출고 날짜 목록
							</p>
							<div class="space-y-1">
								{#each allDates as date (date)}
									{@const cnt = store.getShipoutsByClientAndDate(selectedClientId!, date).length}
									<button
										onclick={() => (selectedDate = selectedDate === date ? '' : date)}
										class="flex w-full items-center justify-between rounded-xl px-3 py-3 text-sm transition active:scale-95
											{selectedDate === date
												? 'border border-orange-500/30 bg-orange-500/10 text-orange-300'
												: 'border border-transparent text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'}"
									>
										<span class="font-medium">{date}</span>
										<span
											class="rounded-full px-2 py-0.5 text-xs font-bold
											{selectedDate === date
												? 'bg-orange-500/20 text-orange-400'
												: 'bg-zinc-700/60 text-zinc-500'}"
										>
											{cnt}건
										</span>
									</button>
								{/each}
							</div>
						</div>
					{/if}
				</div>
			{/if}
		</aside>
	</div>
</div>