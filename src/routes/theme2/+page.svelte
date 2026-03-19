<script lang="ts">
	import { goto } from '$app/navigation';
	import { store, STATUS_FIELDS, STATUS_LABELS, type ItemStatus } from '$lib/data.svelte';

	// ── State ──────────────────────────────────────────────────────────────────
	let selectedClientId = $state<string | null>(null);
	let selectedCategory = $state('전체');
	let selectedItemId = $state<string | null>(null);
	let editField = $state<keyof ItemStatus | null>(null);
	let inputBuffer = $state('');
	let toast = $state<{ msg: string; type: 'success' | 'info' } | null>(null);

	// ── Derived ────────────────────────────────────────────────────────────────
	let selectedClient = $derived(
		selectedClientId ? store.getClient(selectedClientId) : null
	);
	let categories = $derived(
		selectedClientId ? store.getCategories(selectedClientId) : ['전체']
	);
	let visibleItems = $derived(
		selectedClientId ? store.getClientItems(selectedClientId, selectedCategory) : []
	);
	let selectedItem = $derived(
		selectedItemId ? visibleItems.find((i) => i.id === selectedItemId) ?? null : null
	);

	// ── Helpers ────────────────────────────────────────────────────────────────
	function selectClient(id: string) {
		selectedClientId = id;
		selectedCategory = '전체';
		selectedItemId = null;
		editField = null;
		inputBuffer = '';
	}

	function selectItem(id: string) {
		if (selectedItemId === id) {
			selectedItemId = null;
			editField = null;
			inputBuffer = '';
		} else {
			selectedItemId = id;
			editField = null;
			inputBuffer = '';
		}
	}

	function startEdit(field: keyof ItemStatus) {
		if (!selectedItem) return;
		editField = field;
		inputBuffer = String(selectedItem.status[field]);
	}

	function padKey(k: string) {
		if (!editField || !selectedClientId || !selectedItemId) return;
		if (k === 'C') {
			inputBuffer = '';
		} else if (k === '⌫') {
			inputBuffer = inputBuffer.slice(0, -1);
		} else {
			if (inputBuffer.length >= 5) return;
			inputBuffer = inputBuffer + k;
		}
	}

	function confirmEdit() {
		if (!editField || !selectedClientId || !selectedItemId) return;
		const val = parseInt(inputBuffer, 10);
		if (!isNaN(val)) {
			store.updateItemStatus(selectedClientId, selectedItemId, editField, val);
			showToast(`${STATUS_LABELS[editField]} → ${val}개 저장`, 'success');
		}
		editField = null;
		inputBuffer = '';
	}

	function markAllDone() {
		if (!selectedClientId || !selectedItemId) return;
		store.markAllDone(selectedClientId, selectedItemId);
		showToast('전체 세탁완료 처리되었습니다', 'success');
	}

	function showToast(msg: string, type: 'success' | 'info') {
		toast = { msg, type };
		setTimeout(() => (toast = null), 2500);
	}

	const NUMPAD = ['7', '8', '9', '4', '5', '6', '1', '2', '3', 'C', '0', '⌫'];

	const statusColors: Record<keyof ItemStatus, string> = {
		incoming: 'text-sky-600',
		washing: 'text-amber-500',
		done: 'text-emerald-600',
		defect: 'text-red-500',
		shipped: 'text-violet-600'
	};

	const statusBg: Record<keyof ItemStatus, string> = {
		incoming: 'bg-sky-50 border-sky-200 hover:border-sky-400',
		washing: 'bg-amber-50 border-amber-200 hover:border-amber-400',
		done: 'bg-emerald-50 border-emerald-200 hover:border-emerald-400',
		defect: 'bg-red-50 border-red-200 hover:border-red-400',
		shipped: 'bg-violet-50 border-violet-200 hover:border-violet-400'
	};

	const statusActiveBg: Record<keyof ItemStatus, string> = {
		incoming: 'bg-sky-100 border-sky-400 ring-1 ring-sky-300',
		washing: 'bg-amber-100 border-amber-400 ring-1 ring-amber-300',
		done: 'bg-emerald-100 border-emerald-400 ring-1 ring-emerald-300',
		defect: 'bg-red-100 border-red-400 ring-1 ring-red-300',
		shipped: 'bg-violet-100 border-violet-400 ring-1 ring-violet-300'
	};
</script>

<svelte:head>
	<title>LaundryFlow — 클린 라이트</title>
</svelte:head>

<!-- Root layout: full screen, light -->
<div class="flex h-screen flex-col overflow-hidden bg-gray-50 text-gray-900">

	<!-- ── Top Nav ─────────────────────────────────────────────────────────── -->
	<header class="flex h-14 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-5 shadow-sm">
		<div class="flex items-center gap-3">
			<button
				onclick={() => goto('/')}
				class="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs text-gray-500 transition hover:border-gray-300 hover:bg-gray-100 hover:text-gray-700"
			>
				<svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
					<path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
				</svg>
				테마 선택
			</button>
			<div class="h-4 w-px bg-gray-200"></div>
			<span class="text-sm font-semibold tracking-wide text-sky-600">LaundryFlow</span>
			<span class="rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-xs text-sky-600">클린 라이트</span>
		</div>
		<nav class="flex items-center gap-2">
			<button
				onclick={() => goto('/theme2/shipout')}
				class="rounded-lg border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-medium text-gray-600 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-600"
			>
				출고 신청
			</button>
			<button
				onclick={() => goto('/theme2/history')}
				class="rounded-lg border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-medium text-gray-600 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-600"
			>
				출고 현황
			</button>
		</nav>
	</header>

	<!-- ── Main 3-column Layout ────────────────────────────────────────────── -->
	<div class="flex min-h-0 flex-1 overflow-hidden">

		<!-- ── LEFT: Client Sidebar ──────────────────────────────────────── -->
		<aside class="flex w-52 shrink-0 flex-col border-r border-gray-200 bg-white">
			<div class="border-b border-gray-200 px-4 py-3">
				<p class="text-[10px] font-semibold uppercase tracking-widest text-gray-400">거래처</p>
			</div>
			<div class="flex-1 overflow-y-auto py-2">
				{#each store.clients as client (client.id)}
					<button
						onclick={() => selectClient(client.id)}
						class="group flex w-full items-start gap-2.5 px-3 py-2.5 text-left transition-all
							{selectedClientId === client.id
								? 'border-r-2 border-sky-500 bg-sky-50'
								: 'border-r-2 border-transparent hover:bg-gray-50 hover:border-gray-300'}"
					>
						<div class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg
							{selectedClientId === client.id ? 'bg-sky-100' : 'bg-gray-100 group-hover:bg-gray-200'}">
							<span class="text-sm">
								{client.type === '호텔' ? '🏨' : client.type === '리조트' ? '🏖️' : '🏡'}
							</span>
						</div>
						<div class="min-w-0">
							<p class="truncate text-xs font-medium
								{selectedClientId === client.id ? 'text-sky-700' : 'text-gray-700 group-hover:text-gray-900'}">
								{client.name}
							</p>
							<p class="mt-0.5 text-[10px] text-gray-400">{client.type}</p>
						</div>
					</button>
				{/each}
			</div>
		</aside>

		<!-- ── CENTER: Items Panel ────────────────────────────────────────── -->
		<main class="flex min-w-0 flex-1 flex-col overflow-hidden">
			{#if !selectedClient}
				<!-- Empty state -->
				<div class="flex flex-1 flex-col items-center justify-center gap-3 text-gray-400">
					<svg class="h-14 w-14 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-2 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
					</svg>
					<p class="text-sm font-medium text-gray-400">좌측에서 거래처를 선택하세요</p>
				</div>
			{:else}
				<!-- Category Tabs -->
				<div class="flex shrink-0 items-center gap-1.5 border-b border-gray-200 bg-white px-4 py-2.5">
					<span class="mr-1 text-xs font-semibold text-gray-400">품목:</span>
					{#each categories as cat (cat)}
						<button
							onclick={() => { selectedCategory = cat; selectedItemId = null; editField = null; inputBuffer = ''; }}
							class="rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all
								{selectedCategory === cat
									? 'bg-sky-500 text-white border border-sky-500 shadow-sm'
									: 'border border-gray-200 text-gray-500 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-600'}"
						>
							{cat}
						</button>
					{/each}
					<div class="ml-auto text-xs text-gray-400">
						{selectedClient.name} · {visibleItems.length}종
					</div>
				</div>

				<!-- Items List -->
				<div class="min-h-0 flex-1 overflow-y-auto p-3">
					{#if visibleItems.length === 0}
						<p class="mt-10 text-center text-sm text-gray-400">해당 품목이 없습니다</p>
					{:else}
						<div class="grid grid-cols-1 gap-2">
							{#each visibleItems as item (item.id)}
								<button
									onclick={() => selectItem(item.id)}
									class="group flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all
										{selectedItemId === item.id
											? 'border-sky-300 bg-sky-50 ring-1 ring-sky-200 shadow-sm'
											: 'border-gray-200 bg-white hover:border-sky-200 hover:bg-sky-50/30'}"
								>
									<!-- Selection indicator -->
									<div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg
										{selectedItemId === item.id
											? 'bg-sky-100 text-sky-600'
											: 'bg-gray-100 text-gray-400 group-hover:bg-sky-50 group-hover:text-sky-400'}">
										<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
											<path stroke-linecap="round" stroke-linejoin="round" d="M6.429 9.75L2.25 12l4.179 2.25m0-4.5l5.571 3 5.571-3m-11.142 0L2.25 7.5 12 2.25l9.75 5.25-4.179 2.25m0 0L21.75 12l-4.179 2.25m0 0l4.179 2.25L12 21.75 2.25 16.5l4.179-2.25m11.142 0l-5.571 3-5.571-3" />
										</svg>
									</div>

									<!-- Name + Category -->
									<div class="w-28 shrink-0">
										<p class="text-sm font-semibold
											{selectedItemId === item.id ? 'text-sky-700' : 'text-gray-800'}">
											{item.name}
										</p>
										<p class="text-[10px] text-gray-400">{item.category}</p>
									</div>

									<!-- Status badges -->
									<div class="flex flex-1 flex-wrap gap-2">
										{#each STATUS_FIELDS as field (field)}
											 <div class="flex flex-col items-center gap-0.5 rounded-lg border px-2.5 py-1.5 min-w-14
												{statusBg[field]}">
												<span class="text-[9px] font-medium text-gray-500">{STATUS_LABELS[field]}</span>
												<span class="text-sm font-bold {statusColors[field]}">{item.status[field]}</span>
											</div>
										{/each}
									</div>

									<!-- Selected badge -->
									{#if selectedItemId === item.id}
										<div class="shrink-0 rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-600 border border-sky-200">
											선택됨
										</div>
									{/if}
								</button>
							{/each}
						</div>
					{/if}
				</div>
			{/if}
		</main>

		<!-- ── RIGHT: Numpad + Action Panel ──────────────────────────────── -->
		<aside class="flex w-72 shrink-0 flex-col border-l border-gray-200 bg-white">

			{#if !selectedItem}
				<div class="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center text-gray-400">
					<svg class="h-10 w-10 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
					</svg>
					<p class="text-xs text-gray-400">세탁물 항목을 선택하면<br/>수량을 편집할 수 있습니다</p>
				</div>
			{:else}
				<!-- Selected item info -->
				<div class="border-b border-gray-200 bg-gray-50 px-4 py-3">
					<p class="text-[10px] font-semibold uppercase tracking-widest text-gray-400">편집 중</p>
					<p class="mt-0.5 text-sm font-bold text-sky-600">{selectedItem.name}</p>
					<p class="text-[10px] text-gray-400">{selectedItem.category} · {selectedClient?.name}</p>
				</div>

				<!-- Status field selector -->
				<div class="border-b border-gray-200 p-3">
					<p class="mb-2 text-[10px] text-gray-400">편집할 항목 선택</p>
					<div class="grid grid-cols-3 gap-1.5">
						{#each STATUS_FIELDS as field (field)}
							<button
								onclick={() => startEdit(field)}
								class="flex flex-col items-center gap-0.5 rounded-lg border px-1 py-2 text-center transition-all
									{editField === field ? statusActiveBg[field] : statusBg[field]}"
							>
								<span class="text-[9px] text-gray-500">{STATUS_LABELS[field]}</span>
								<span class="text-sm font-bold {statusColors[field]}">{selectedItem.status[field]}</span>
							</button>
						{/each}
					</div>
				</div>

				<!-- Display -->
				<div class="border-b border-gray-200 px-4 py-3">
					{#if editField}
						<div class="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
							<div>
								<p class="text-[10px] text-gray-400">
									{STATUS_LABELS[editField]} 수량
								</p>
								<p class="text-2xl font-bold tabular-nums {statusColors[editField]}">
									{inputBuffer || '0'}
								</p>
							</div>
							<button
								onclick={confirmEdit}
								class="rounded-lg bg-sky-500 px-3 py-2 text-xs font-bold text-white transition hover:bg-sky-400 active:scale-95 shadow-sm"
							>
								확인
							</button>
						</div>
					{:else}
						<div class="rounded-xl border border-gray-100 bg-gray-50 px-4 py-3 text-center">
							<p class="text-xs text-gray-400">위에서 편집할 항목을 선택하세요</p>
						</div>
					{/if}
				</div>

				<!-- Numpad -->
				<div class="p-3">
					<div class="grid grid-cols-3 gap-1.5">
						{#each NUMPAD as key (key)}
							<button
								onclick={() => padKey(key)}
								disabled={!editField}
								class="flex h-11 items-center justify-center rounded-xl text-sm font-semibold transition-all active:scale-95
									{key === 'C'
										? 'bg-red-50 border border-red-200 text-red-500 hover:bg-red-100 hover:border-red-300 disabled:opacity-30'
										: key === '⌫'
										? 'bg-amber-50 border border-amber-200 text-amber-600 hover:bg-amber-100 hover:border-amber-300 disabled:opacity-30'
										: 'bg-gray-100 border border-gray-200 text-gray-800 hover:bg-gray-200 hover:border-gray-300 disabled:opacity-30'}"
							>
								{key}
							</button>
						{/each}
					</div>
				</div>

				<!-- Action Buttons -->
				<div class="border-t border-gray-200 p-3 space-y-2">
					<p class="text-[10px] font-semibold uppercase tracking-widest text-gray-400 px-1">빠른 작업</p>
					<button
						onclick={markAllDone}
						class="flex w-full items-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-400 active:scale-95 shadow-sm"
					>
						<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
							<path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
						</svg>
						전체 세탁완료
					</button>
					<button
						onclick={() => goto('/theme2/shipout')}
						class="flex w-full items-center gap-2 rounded-xl bg-sky-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-400 active:scale-95 shadow-sm"
					>
						<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
							<path stroke-linecap="round" stroke-linejoin="round" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
						</svg>
						출고 신청
					</button>
					<button
						onclick={() => goto('/theme2/history')}
						class="flex w-full items-center gap-2 rounded-xl bg-violet-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-400 active:scale-95 shadow-sm"
					>
						<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
							<path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
						</svg>
						출고 현황
					</button>
				</div>
			{/if}
		</aside>
	</div>
</div>

<!-- Toast -->
{#if toast}
	<div class="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
		<div class="flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-medium shadow-xl
			{toast.type === 'success'
				? 'border-emerald-200 bg-white text-emerald-700 shadow-emerald-100'
				: 'border-sky-200 bg-white text-sky-700 shadow-sky-100'}">
			{#if toast.type === 'success'}
				<svg class="h-4 w-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
					<path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
				</svg>
			{:else}
				<svg class="h-4 w-4 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
					<path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
				</svg>
			{/if}
			{toast.msg}
		</div>
	</div>
{/if}