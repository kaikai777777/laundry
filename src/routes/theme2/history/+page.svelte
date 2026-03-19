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

<div class="flex h-screen flex-col overflow-hidden bg-gray-50 text-gray-900">

	<!-- ── Top Nav ─────────────────────────────────────────────────────────── -->
	<header class="flex h-14 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-5 shadow-sm">
		<div class="flex items-center gap-3">
			<button
				onclick={() => goto('/theme2')}
				class="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs text-gray-500 transition hover:border-gray-300 hover:bg-gray-100 hover:text-gray-700"
			>
				<svg
					class="h-3.5 w-3.5"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
					stroke-width="2"
				>
					<path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
				</svg>
				대시보드
			</button>
			<div class="h-4 w-px bg-gray-200"></div>
			<span class="text-sm font-semibold tracking-wide text-sky-600">LaundryFlow</span>
			<span class="rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-xs text-sky-600">
				클린 라이트
			</span>
		</div>
		<div class="flex items-center gap-2">
			<h1 class="text-sm font-semibold text-gray-700">출고 현황</h1>
			<button
				onclick={() => goto('/theme2/shipout')}
				class="rounded-lg border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-medium text-gray-600 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-600"
			>
				출고 신청
			</button>
		</div>
	</header>

	<!-- ── Main Layout ─────────────────────────────────────────────────────── -->
	<div class="flex min-h-0 flex-1 overflow-hidden">

		<!-- ── LEFT: Client Sidebar ──────────────────────────────────────── -->
		<aside class="flex w-52 shrink-0 flex-col border-r border-gray-200 bg-white">
			<div class="border-b border-gray-200 px-4 py-3">
				<p class="text-[10px] font-semibold uppercase tracking-widest text-gray-400">거래처 선택</p>
			</div>
			<div class="flex-1 overflow-y-auto py-2">
				{#each store.clients as client (client.id)}
					{@const recordCount = store.getShipoutsByClient(client.id).length}
					<button
						onclick={() => selectClient(client.id)}
						class="group flex w-full items-start gap-2.5 px-3 py-2.5 text-left transition-all
							{selectedClientId === client.id
								? 'border-r-2 border-sky-500 bg-sky-50'
								: 'border-r-2 border-transparent hover:bg-gray-50 hover:border-gray-300'}"
					>
						<div
							class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg
							{selectedClientId === client.id
								? 'bg-sky-100'
								: 'bg-gray-100 group-hover:bg-gray-200'}"
						>
							<span class="text-sm">
								{client.type === '호텔' ? '🏨' : client.type === '리조트' ? '🏖️' : '🏡'}
							</span>
						</div>
						<div class="min-w-0 flex-1">
							<p
								class="truncate text-xs font-medium
								{selectedClientId === client.id
									? 'text-sky-700'
									: 'text-gray-700 group-hover:text-gray-900'}"
							>
								{client.name}
							</p>
							<div class="mt-0.5 flex items-center gap-1">
								<p class="text-[10px] text-gray-400">{client.type}</p>
								{#if recordCount > 0}
									<span
										class="rounded-full px-1.5 py-0.5 text-[9px] font-medium
										{selectedClientId === client.id
											? 'bg-sky-100 text-sky-600'
											: 'bg-gray-100 text-gray-500'}"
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

		<!-- ── CENTER: Records List ───────────────────────────────────────── -->
		<main class="flex min-w-0 flex-1 flex-col overflow-hidden">
			{#if !selectedClient}
				<div class="flex flex-1 flex-col items-center justify-center gap-3 text-gray-400">
					<svg class="h-14 w-14 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="1"
							d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
						/>
					</svg>
					<p class="text-sm font-medium text-gray-400">좌측에서 거래처를 선택하세요</p>
					<p class="text-xs text-gray-300">출고 이력이 있는 거래처만 조회됩니다</p>
				</div>
			{:else}
				<!-- Toolbar with date filter -->
				<div
					class="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-2.5"
				>
					<div class="flex items-center gap-2">
						<span class="text-sm font-semibold text-gray-800">{selectedClient.name}</span>
						<span
							class="rounded-full border border-violet-200 bg-violet-50 px-2 py-0.5 text-xs text-violet-600"
						>
							{filteredRecords().length}건
						</span>
					</div>

					<!-- Date filter buttons in toolbar -->
					<div class="flex items-center gap-2">
						<span class="text-xs text-gray-400">날짜 조회:</span>
						<div class="flex flex-wrap items-center gap-1.5">
							<button
								onclick={() => (selectedDate = '')}
								class="rounded-lg px-3 py-1.5 text-xs font-medium transition
									{selectedDate === ''
										? 'bg-sky-500 text-white border border-sky-500 shadow-sm'
										: 'border border-gray-200 text-gray-500 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-600'}"
							>
								전체
							</button>
							{#each allDates as date (date)}
								<button
									onclick={() => (selectedDate = date)}
									class="rounded-lg px-3 py-1.5 text-xs font-medium transition
										{selectedDate === date
											? 'bg-sky-500 text-white border border-sky-500 shadow-sm'
											: 'border border-gray-200 text-gray-500 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-600'}"
								>
									{date}
								</button>
							{/each}
						</div>

						<!-- Direct date input -->
						<input
							type="date"
							bind:value={selectedDate}
							class="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-700 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
						/>
					</div>
				</div>

				<!-- Records list -->
				<div class="min-h-0 flex-1 overflow-y-auto p-4">
					{#if filteredRecords().length === 0}
						<div class="flex flex-col items-center justify-center gap-3 py-20 text-gray-400">
							<svg class="h-12 w-12 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
								<path
									stroke-linecap="round"
									stroke-linejoin="round"
									stroke-width="1"
									d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
								/>
							</svg>
							<p class="text-sm font-medium text-gray-400">해당 날짜의 출고 기록이 없습니다</p>
						</div>
					{:else}
						<div class="space-y-3">
							{#each filteredRecords() as record (record.id)}
								<div
									class="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:border-sky-200 hover:shadow-md"
								>
									<!-- Record header -->
									<div
										class="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-5 py-3"
									>
										<div class="flex items-center gap-3">
											<div
												class="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100"
											>
												<svg
													class="h-4 w-4 text-violet-600"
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
												<p class="text-sm font-bold text-gray-900">
													{formatDate(record.date)}
												</p>
												<p class="text-[10px] text-gray-400">출고번호: {record.id}</p>
											</div>
										</div>
										<div class="flex items-center gap-4 text-right">
											<div>
												<p class="text-[10px] text-gray-400">출고 시간</p>
												<p class="text-sm font-bold text-sky-600">{record.time}</p>
											</div>
											<div class="h-8 w-px bg-gray-200"></div>
											<div>
												<p class="text-[10px] text-gray-400">배송 기사</p>
												<p class="text-sm font-bold text-gray-800">
													{getDriverName(record.driver)}
												</p>
											</div>
											<div class="h-8 w-px bg-gray-200"></div>
											<div>
												<p class="text-[10px] text-gray-400">총 수량</p>
												<p class="text-sm font-bold text-emerald-600">
													{totalQty(record)}개
												</p>
											</div>
										</div>
									</div>

									<!-- Record items -->
									<div class="p-4">
										<div class="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
											{#each record.items as item (item.itemId)}
												<div
													class="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 px-3 py-2"
												>
													<span class="text-xs text-gray-600">{item.itemName}</span>
													<span class="ml-2 text-sm font-bold text-emerald-600">
														{item.qty}<span class="text-[10px] font-normal text-gray-400">개</span>
													</span>
												</div>
											{/each}
										</div>

										{#if record.memo}
											<div
												class="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2"
											>
												<svg
													class="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500"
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
												<p class="text-xs text-amber-700">{record.memo}</p>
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
		<aside class="flex w-56 shrink-0 flex-col border-l border-gray-200 bg-white">
			<div class="border-b border-gray-200 px-4 py-3">
				<p class="text-[10px] font-semibold uppercase tracking-widest text-gray-400">통계</p>
			</div>

			{#if !selectedClient}
				<div class="flex flex-1 items-center justify-center px-4 text-center text-xs text-gray-400">
					거래처를 선택하면<br />통계가 표시됩니다
				</div>
			{:else}
				<div class="flex-1 overflow-y-auto space-y-3 p-3">
					<!-- Total shipouts for client -->
					<div class="rounded-xl border border-gray-200 bg-gray-50 p-3">
						<p class="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
							총 출고 기록
						</p>
						<p class="mt-1 text-2xl font-bold text-sky-600">
							{store.getShipoutsByClient(selectedClientId!).length}
							<span class="text-sm font-normal text-gray-400">건</span>
						</p>
					</div>

					<!-- Currently filtered -->
					<div class="rounded-xl border border-violet-200 bg-violet-50 p-3">
						<p class="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
							{selectedDate ? '선택 날짜' : '전체'} 조회
						</p>
						<p class="mt-1 text-2xl font-bold text-violet-600">
							{filteredRecords().length}
							<span class="text-sm font-normal text-gray-400">건</span>
						</p>
						{#if selectedDate}
							<p class="mt-0.5 text-[10px] text-gray-400">{selectedDate}</p>
						{/if}
					</div>

					<!-- Total shipped qty -->
					<div class="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
						<p class="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
							{selectedDate ? '해당일' : '전체'} 출고 수량
						</p>
						<p class="mt-1 text-2xl font-bold text-emerald-600">
							{filteredRecords().reduce((s, r) => s + totalQty(r), 0)}
							<span class="text-sm font-normal text-gray-400">개</span>
						</p>
					</div>

					<!-- Date list -->
					{#if allDates.length > 0}
						<div>
							<p class="mb-2 px-1 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
								출고 날짜 목록
							</p>
							<div class="space-y-1">
								{#each allDates as date (date)}
									{@const cnt = store.getShipoutsByClientAndDate(selectedClientId!, date).length}
									<button
										onclick={() => (selectedDate = selectedDate === date ? '' : date)}
										class="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs transition
											{selectedDate === date
												? 'border border-sky-200 bg-sky-50 text-sky-700'
												: 'border border-transparent text-gray-500 hover:bg-gray-50 hover:text-gray-800'}"
									>
										<span>{date}</span>
										<span
											class="rounded-full px-1.5 py-0.5 text-[9px] font-medium
											{selectedDate === date
												? 'bg-sky-100 text-sky-600'
												: 'bg-gray-100 text-gray-500'}"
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