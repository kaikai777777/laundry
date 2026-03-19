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
		incoming: 'text-sky-400',
		washing: 'text-yellow-400',
		done: 'text-emerald-400',
		defect: 'text-red-400',
		shipped: 'text-violet-400'
	};

	const statusBg: Record<keyof ItemStatus, string> = {
		incoming: 'bg-sky-500/10 border-sky-500/30 hover:border-sky-400',
		washing: 'bg-yellow-500/10 border-yellow-500/30 hover:border-yellow-400',
		done: 'bg-emerald-500/10 border-emerald-500/30 hover:border-emerald-400',
		defect: 'bg-red-500/10 border-red-500/30 hover:border-red-400',
		shipped: 'bg-violet-500/10 border-violet-500/30 hover:border-violet-400'
	};

	const statusActiveBg: Record<keyof ItemStatus, string> = {
		incoming: 'bg-sky-500/25 border-sky-400 ring-1 ring-sky-400/50',
		washing: 'bg-yellow-500/25 border-yellow-400 ring-1 ring-yellow-400/50',
		done: 'bg-emerald-500/25 border-emerald-400 ring-1 ring-emerald-400/50',
		defect: 'bg-red-500/25 border-red-400 ring-1 ring-red-400/50',
		shipped: 'bg-violet-500/25 border-violet-400 ring-1 ring-violet-400/50'
	};
</script>

<svelte:head>
	<title>LaundryFlow — 모던 다크</title>
</svelte:head>

<!-- Root layout: full screen, dark -->
<div class="flex h-screen flex-col overflow-hidden bg-slate-950 text-slate-100">

	<!-- ── Top Nav ─────────────────────────────────────────────────────────── -->
	<header class="flex h-14 shrink-0 items-center justify-between border-b border-slate-800/60 bg-slate-900/80 px-5 backdrop-blur-sm">
		<div class="flex items-center gap-3">
			<button
				onclick={() => goto('/')}
				class="flex items-center gap-1.5 rounded-lg border border-slate-700/50 bg-slate-800/60 px-3 py-1.5 text-xs text-slate-400 transition hover:border-slate-600 hover:text-slate-200"
			>
				<svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
					<path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
				</svg>
				테마 선택
			</button>
			<div class="h-4 w-px bg-slate-700"></div>
			<span class="text-sm font-semibold tracking-wide text-cyan-400">LaundryFlow</span>
			<span class="rounded-full bg-cyan-500/10 px-2 py-0.5 text-xs text-cyan-500 border border-cyan-500/20">모던 다크</span>
		</div>
		<nav class="flex items-center gap-2">
			<button
				onclick={() => goto('/theme1/shipout')}
				class="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-cyan-500/50 hover:bg-slate-700 hover:text-cyan-300"
			>
				출고 신청
			</button>
			<button
				onclick={() => goto('/theme1/history')}
				class="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-cyan-500/50 hover:bg-slate-700 hover:text-cyan-300"
			>
				출고 현황
			</button>
		</nav>
	</header>

	<!-- ── Main 3-column Layout ────────────────────────────────────────────── -->
	<div class="flex min-h-0 flex-1 overflow-hidden">

		<!-- ── LEFT: Client Sidebar ──────────────────────────────────────── -->
		<aside class="flex w-52 shrink-0 flex-col border-r border-slate-800/60 bg-slate-900/50">
			<div class="border-b border-slate-800/60 px-4 py-3">
				<p class="text-[10px] font-semibold uppercase tracking-widest text-slate-500">거래처</p>
			</div>
			<div class="flex-1 overflow-y-auto py-2">
				{#each store.clients as client (client.id)}
					<button
						onclick={() => selectClient(client.id)}
						class="group flex w-full items-start gap-2.5 px-3 py-2.5 text-left transition-all
							{selectedClientId === client.id
								? 'bg-cyan-500/10 border-r-2 border-cyan-400'
								: 'border-r-2 border-transparent hover:bg-slate-800/50 hover:border-slate-600'}"
					>
						<div class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg
							{selectedClientId === client.id ? 'bg-cyan-500/20' : 'bg-slate-800 group-hover:bg-slate-700'}">
							<span class="text-sm">
								{client.type === '호텔' ? '🏨' : client.type === '리조트' ? '🏖️' : '🏡'}
							</span>
						</div>
						<div class="min-w-0">
							<p class="truncate text-xs font-medium
								{selectedClientId === client.id ? 'text-cyan-300' : 'text-slate-300 group-hover:text-slate-100'}">
								{client.name}
							</p>
							<p class="mt-0.5 text-[10px] text-slate-500">{client.type}</p>
						</div>
					</button>
				{/each}
			</div>
		</aside>

		<!-- ── CENTER: Items Panel ────────────────────────────────────────── -->
		<main class="flex min-w-0 flex-1 flex-col overflow-hidden">
			{#if !selectedClient}
				<!-- Empty state -->
				<div class="flex flex-1 flex-col items-center justify-center gap-3 text-slate-600">
					<svg class="h-14 w-14 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-2 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
					</svg>
					<p class="text-sm font-medium">좌측에서 거래처를 선택하세요</p>
				</div>
			{:else}
				<!-- Category Tabs -->
				<div class="flex shrink-0 items-center gap-1.5 border-b border-slate-800/60 bg-slate-900/30 px-4 py-2.5">
					<span class="mr-1 text-xs font-semibold text-slate-500">품목:</span>
					{#each categories as cat (cat)}
						<button
							onclick={() => { selectedCategory = cat; selectedItemId = null; editField = null; inputBuffer = ''; }}
							class="rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all
								{selectedCategory === cat
									? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm shadow-cyan-500/10'
									: 'border border-slate-700/60 text-slate-400 hover:border-slate-600 hover:text-slate-200'}"
						>
							{cat}
						</button>
					{/each}
					<div class="ml-auto text-xs text-slate-600">
						{selectedClient.name} · {visibleItems.length}종
					</div>
				</div>

				<!-- Items List -->
				<div class="min-h-0 flex-1 overflow-y-auto p-3">
					{#if visibleItems.length === 0}
						<p class="mt-10 text-center text-sm text-slate-600">해당 품목이 없습니다</p>
					{:else}
						<div class="grid grid-cols-1 gap-2">
							{#each visibleItems as item (item.id)}
								<button
									onclick={() => selectItem(item.id)}
									class="group flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all
										{selectedItemId === item.id
											? 'border-cyan-500/50 bg-cyan-500/8 shadow-sm shadow-cyan-500/10 ring-1 ring-cyan-500/20'
											: 'border-slate-800/80 bg-slate-900/40 hover:border-slate-700 hover:bg-slate-800/40'}"
								>
									<!-- Selection indicator -->
									<div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg
										{selectedItemId === item.id
											? 'bg-cyan-500/20 text-cyan-400'
											: 'bg-slate-800 text-slate-500 group-hover:bg-slate-700'}">
										<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
											<path stroke-linecap="round" stroke-linejoin="round" d="M6.429 9.75L2.25 12l4.179 2.25m0-4.5l5.571 3 5.571-3m-11.142 0L2.25 7.5 12 2.25l9.75 5.25-4.179 2.25m0 0L21.75 12l-4.179 2.25m0 0l4.179 2.25L12 21.75 2.25 16.5l4.179-2.25m11.142 0l-5.571 3-5.571-3" />
										</svg>
									</div>

									<!-- Name + Category -->
									<div class="w-28 shrink-0">
										<p class="text-sm font-semibold
											{selectedItemId === item.id ? 'text-cyan-200' : 'text-slate-200'}">
											{item.name}
										</p>
										<p class="text-[10px] text-slate-500">{item.category}</p>
									</div>

									<!-- Status badges -->
										<div class="flex flex-1 flex-wrap gap-2">
											{#each STATUS_FIELDS as field (field)}
												<div class="flex flex-col items-center gap-0.5 rounded-lg border px-2.5 py-1.5 min-w-14
													{statusBg[field]}">
													<span class="text-[9px] font-medium text-slate-500">{STATUS_LABELS[field]}</span>
													<span class="text-sm font-bold {statusColors[field]}">{item.status[field]}</span>
												</div>
											{/each}
										</div>

									<!-- Selected badge -->
									{#if selectedItemId === item.id}
										<div class="shrink-0 rounded-full bg-cyan-500/20 px-2 py-0.5 text-[10px] font-semibold text-cyan-400 border border-cyan-500/30">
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
		<aside class="flex w-72 shrink-0 flex-col border-l border-slate-800/60 bg-slate-900/50">

			{#if !selectedItem}
				<div class="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center text-slate-600">
					<svg class="h-10 w-10 opacity-25" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
					</svg>
					<p class="text-xs">세탁물 항목을 선택하면<br/>수량을 편집할 수 있습니다</p>
				</div>
			{:else}
				<!-- Selected item info -->
				<div class="border-b border-slate-800/60 bg-slate-900/80 px-4 py-3">
					<p class="text-[10px] font-semibold uppercase tracking-widest text-slate-500">편집 중</p>
					<p class="mt-0.5 text-sm font-bold text-cyan-300">{selectedItem.name}</p>
					<p class="text-[10px] text-slate-500">{selectedItem.category} · {selectedClient?.name}</p>
				</div>

				<!-- Status field selector -->
				<div class="border-b border-slate-800/60 p-3">
					<p class="mb-2 text-[10px] text-slate-500">편집할 항목 선택</p>
					<div class="grid grid-cols-3 gap-1.5">
						{#each STATUS_FIELDS as field (field)}
							<button
								onclick={() => startEdit(field)}
								class="flex flex-col items-center gap-0.5 rounded-lg border px-1 py-2 text-center transition-all
									{editField === field ? statusActiveBg[field] : statusBg[field]}"
							>
								<span class="text-[9px] text-slate-500">{STATUS_LABELS[field]}</span>
								<span class="text-sm font-bold {statusColors[field]}">{selectedItem.status[field]}</span>
							</button>
						{/each}
					</div>
				</div>

				<!-- Display -->
				<div class="border-b border-slate-800/60 px-4 py-3">
					{#if editField}
						<div class="flex items-center justify-between rounded-xl border border-slate-700/60 bg-slate-800/50 px-4 py-3">
							<div>
								<p class="text-[10px] text-slate-500">
									{STATUS_LABELS[editField]} 수량
								</p>
								<p class="text-2xl font-bold tabular-nums {statusColors[editField]}">
									{inputBuffer || '0'}
								</p>
							</div>
							<button
								onclick={confirmEdit}
								class="rounded-lg bg-cyan-500 px-3 py-2 text-xs font-bold text-slate-900 transition hover:bg-cyan-400 active:scale-95"
							>
								확인
							</button>
						</div>
					{:else}
						<div class="rounded-xl border border-slate-800/60 bg-slate-800/20 px-4 py-3 text-center">
							<p class="text-xs text-slate-500">위에서 편집할 항목을 선택하세요</p>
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
										? 'bg-red-500/15 border border-red-500/30 text-red-400 hover:bg-red-500/25 disabled:opacity-30'
										: key === '⌫'
										? 'bg-amber-500/15 border border-amber-500/30 text-amber-400 hover:bg-amber-500/25 disabled:opacity-30'
										: 'bg-slate-800/60 border border-slate-700/50 text-slate-200 hover:bg-slate-700/60 hover:border-slate-600 disabled:opacity-30'}"
							>
								{key}
							</button>
						{/each}
					</div>
				</div>

				<!-- Action Buttons -->
				<div class="border-t border-slate-800/60 p-3 space-y-2">
					<p class="text-[10px] font-semibold uppercase tracking-widest text-slate-500 px-1">빠른 작업</p>
					<button
						onclick={markAllDone}
						class="flex w-full items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-400 transition hover:bg-emerald-500/20 hover:border-emerald-400 active:scale-95"
					>
						<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
							<path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
						</svg>
						전체 세탁완료
					</button>
					<button
						onclick={() => goto('/theme1/shipout')}
						class="flex w-full items-center gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-3 text-sm font-semibold text-sky-400 transition hover:bg-sky-500/20 hover:border-sky-400 active:scale-95"
					>
						<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
							<path stroke-linecap="round" stroke-linejoin="round" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
						</svg>
						출고 신청
					</button>
					<button
						onclick={() => goto('/theme1/history')}
						class="flex w-full items-center gap-2 rounded-xl border border-violet-500/30 bg-violet-500/10 px-4 py-3 text-sm font-semibold text-violet-400 transition hover:bg-violet-500/20 hover:border-violet-400 active:scale-95"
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
		<div class="flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-medium shadow-2xl backdrop-blur-md
			{toast.type === 'success'
				? 'border-emerald-500/40 bg-slate-900/90 text-emerald-300'
				: 'border-sky-500/40 bg-slate-900/90 text-sky-300'}">
			{#if toast.type === 'success'}
				<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
					<path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
				</svg>
			{/if}
			{toast.msg}
		</div>
	</div>
{/if}