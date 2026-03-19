<script lang="ts">
	import { goto } from '$app/navigation';
	import { SvelteSet } from 'svelte/reactivity';
	import {
		store,
		DRIVERS,
		STATUS_FIELDS,
		STATUS_LABELS,
		type ShipoutRecord,
		type ItemStatus
	} from '$lib/data.svelte';

	// ── State ──────────────────────────────────────────────────────────────────
	let selectedClientId = $state<string | null>(null);
	let selectedItemIds = new SvelteSet<string>();
	let showConfirmModal = $state(false);
	let selectedDriverId = $state<string>('');
	let memo = $state('');
	let shipoutTime = $state('');
	let toast = $state<{ msg: string; type: 'success' | 'info' } | null>(null);

	// ── Init time ─────────────────────────────────────────────────────────────
	function getNowTime() {
		const now = new Date();
		return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
	}

	function getNowDate() {
		const now = new Date();
		return now.toISOString().slice(0, 10);
	}

	// ── Derived ────────────────────────────────────────────────────────────────
	let selectedClient = $derived(
		selectedClientId ? store.getClient(selectedClientId) : null
	);

	let availableItems = $derived(
		selectedClientId
			? store.getClientItems(selectedClientId, '전체').filter((i) => i.status.done > 0)
			: []
	);

	let selectedItems = $derived(
		availableItems.filter((i) => selectedItemIds.has(i.id))
	);

	// ── Helpers ────────────────────────────────────────────────────────────────
	function selectClient(id: string) {
		selectedClientId = id;
		selectedItemIds.clear();
	}

	function toggleItem(id: string) {
		if (selectedItemIds.has(id)) {
			selectedItemIds.delete(id);
		} else {
			selectedItemIds.add(id);
		}
	}

	function selectAll() {
		selectedItemIds.clear();
		for (const item of availableItems) selectedItemIds.add(item.id);
	}

	function clearAll() {
		selectedItemIds.clear();
	}

	function openConfirmModal() {
		if (!selectedClientId || selectedItemIds.size === 0) {
			showToast('거래처와 출고할 품목을 선택하세요', 'info');
			return;
		}
		shipoutTime = getNowTime();
		selectedDriverId = DRIVERS[0].id;
		memo = '';
		showConfirmModal = true;
	}

	function confirmShipout() {
		if (!selectedClientId || !selectedDriverId) return;

		const record: ShipoutRecord = {
			id: `sh-${Date.now()}`,
			clientId: selectedClientId,
			date: getNowDate(),
			items: selectedItems.map((i) => ({
				itemId: i.id,
				itemName: i.name,
				qty: i.status.done
			})),
			driver: selectedDriverId,
			memo,
			time: shipoutTime
		};

		// Update shipped count and reset done
		for (const item of selectedItems) {
			store.updateItemStatus(selectedClientId!, item.id, 'shipped', item.status.done + item.status.shipped);
			store.updateItemStatus(selectedClientId!, item.id, 'done', 0);
		}

		store.addShipoutRecord(record);
		showConfirmModal = false;
		selectedItemIds.clear();
		showToast('출고가 완료되었습니다', 'success');
	}

	function showToast(msg: string, type: 'success' | 'info') {
		toast = { msg, type };
		setTimeout(() => (toast = null), 2500);
	}

	const statusColors: Record<keyof ItemStatus, string> = {
		incoming: 'text-sky-400',
		washing: 'text-yellow-400',
		done: 'text-emerald-400',
		defect: 'text-red-400',
		shipped: 'text-violet-400'
	};
</script>

<svelte:head>
	<title>LaundryFlow — 출고 신청</title>
</svelte:head>

<div class="flex h-screen flex-col overflow-hidden bg-slate-950 text-slate-100">

	<!-- ── Top Nav ─────────────────────────────────────────────────────────── -->
	<header class="flex h-14 shrink-0 items-center justify-between border-b border-slate-800/60 bg-slate-900/80 px-5 backdrop-blur-sm">
		<div class="flex items-center gap-3">
			<button
				onclick={() => goto('/theme1')}
				class="flex items-center gap-1.5 rounded-lg border border-slate-700/50 bg-slate-800/60 px-3 py-1.5 text-xs text-slate-400 transition hover:border-slate-600 hover:text-slate-200"
			>
				<svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
					<path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
				</svg>
				대시보드
			</button>
			<div class="h-4 w-px bg-slate-700"></div>
			<span class="text-sm font-semibold tracking-wide text-cyan-400">LaundryFlow</span>
			<span class="rounded-full border border-cyan-500/20 bg-cyan-500/10 px-2 py-0.5 text-xs text-cyan-500">
				모던 다크
			</span>
		</div>
		<div class="flex items-center gap-2">
			<h1 class="text-sm font-semibold text-slate-200">출고 신청</h1>
			<button
				onclick={() => goto('/theme1/history')}
				class="rounded-lg border border-slate-700 bg-slate-800 px-3.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-cyan-500/50 hover:bg-slate-700 hover:text-cyan-300"
			>
				출고 현황
			</button>
		</div>
	</header>

	<!-- ── Main Layout ─────────────────────────────────────────────────────── -->
	<div class="flex min-h-0 flex-1 overflow-hidden">

		<!-- ── LEFT: Client Sidebar ──────────────────────────────────────── -->
		<aside class="flex w-52 shrink-0 flex-col border-r border-slate-800/60 bg-slate-900/50">
			<div class="border-b border-slate-800/60 px-4 py-3">
				<p class="text-[10px] font-semibold uppercase tracking-widest text-slate-500">거래처 선택</p>
			</div>
			<div class="flex-1 overflow-y-auto py-2">
				{#each store.clients as client (client.id)}
					<button
						onclick={() => selectClient(client.id)}
						class="group flex w-full items-start gap-2.5 px-3 py-2.5 text-left transition-all
							{selectedClientId === client.id
								? 'border-r-2 border-cyan-400 bg-cyan-500/10'
								: 'border-r-2 border-transparent hover:border-slate-600 hover:bg-slate-800/50'}"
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

		<!-- ── CENTER: Items List ─────────────────────────────────────────── -->
		<main class="flex min-w-0 flex-1 flex-col overflow-hidden">
			{#if !selectedClient}
				<div class="flex flex-1 flex-col items-center justify-center gap-3 text-slate-600">
					<svg class="h-14 w-14 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
					</svg>
					<p class="text-sm font-medium">좌측에서 거래처를 선택하세요</p>
					<p class="text-xs text-slate-700">세탁완료 수량이 있는 품목이 표시됩니다</p>
				</div>
			{:else}
				<!-- Toolbar -->
				<div class="flex shrink-0 items-center justify-between border-b border-slate-800/60 bg-slate-900/30 px-4 py-2.5">
					<div class="flex items-center gap-2">
						<span class="text-sm font-semibold text-slate-200">{selectedClient.name}</span>
						<span class="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs text-emerald-400">
							완료 {availableItems.length}종
						</span>
					</div>
					<div class="flex items-center gap-2">
						<button
							onclick={selectAll}
							class="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-300 transition hover:border-slate-600 hover:text-slate-100"
						>
							전체 선택
						</button>
						<button
							onclick={clearAll}
							class="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-400 transition hover:border-slate-600 hover:text-slate-200"
						>
							선택 해제
						</button>
					</div>
				</div>

				{#if availableItems.length === 0}
					<div class="flex flex-1 flex-col items-center justify-center gap-3 text-slate-600">
						<svg class="h-12 w-12 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
						</svg>
						<p class="text-sm font-medium">세탁완료 수량이 있는 품목이 없습니다</p>
						<p class="text-xs text-slate-700">대시보드에서 세탁 완료 처리 후 출고 신청하세요</p>
					</div>
				{:else}
					<!-- Header row -->
					<div class="grid shrink-0 border-b border-slate-800/60 bg-slate-900/20 px-4 py-2"
						style="grid-template-columns: 2rem 1fr repeat(5, 5rem);">
						<div></div>
						<div class="text-[10px] font-semibold uppercase tracking-wider text-slate-500">품목명</div>
						{#each STATUS_FIELDS as field (field)}
							<div class="text-center text-[10px] font-semibold uppercase tracking-wider {statusColors[field]}">
								{STATUS_LABELS[field]}
							</div>
						{/each}
					</div>

					<!-- Items -->
					<div class="min-h-0 flex-1 overflow-y-auto">
						{#each availableItems as item (item.id)}
							<button
								onclick={() => toggleItem(item.id)}
								class="group grid w-full items-center border-b border-slate-800/40 px-4 py-3 text-left transition-all
									{selectedItemIds.has(item.id)
										? 'bg-cyan-500/8 hover:bg-cyan-500/12'
										: 'hover:bg-slate-800/30'}"
								style="grid-template-columns: 2rem 1fr repeat(5, 5rem);"
							>
								<!-- Checkbox -->
								<div class="flex items-center justify-center">
									<div class="flex h-5 w-5 items-center justify-center rounded-md border-2 transition-all
										{selectedItemIds.has(item.id)
											? 'border-cyan-500 bg-cyan-500'
											: 'border-slate-600 bg-slate-800 group-hover:border-slate-500'}">
										{#if selectedItemIds.has(item.id)}
											<svg class="h-3 w-3 text-slate-900" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
												<path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
											</svg>
										{/if}
									</div>
								</div>

								<!-- Name -->
								<div>
									<p class="text-sm font-semibold
										{selectedItemIds.has(item.id) ? 'text-cyan-200' : 'text-slate-200'}">
										{item.name}
									</p>
									<p class="text-[10px] text-slate-500">{item.category}</p>
								</div>

								<!-- Status values -->
								{#each STATUS_FIELDS as field (field)}
									<div class="text-center">
										<span class="text-sm font-bold
											{field === 'done' && item.status[field] > 0 ? 'text-emerald-400' : statusColors[field]}">
											{item.status[field]}
										</span>
									</div>
								{/each}
							</button>
						{/each}
					</div>
				{/if}
			{/if}
		</main>

		<!-- ── RIGHT: Summary + Action ───────────────────────────────────── -->
		<aside class="flex w-64 shrink-0 flex-col border-l border-slate-800/60 bg-slate-900/50">
			<div class="border-b border-slate-800/60 px-4 py-3">
				<p class="text-[10px] font-semibold uppercase tracking-widest text-slate-500">출고 요약</p>
			</div>

			<div class="flex-1 overflow-y-auto p-3">
				{#if selectedItems.length === 0}
					<div class="mt-6 text-center text-xs text-slate-600">
						출고할 품목을 선택하세요
					</div>
				{:else}
					<div class="space-y-1.5">
						{#each selectedItems as item (item.id)}
							<div class="flex items-center justify-between rounded-lg border border-slate-800/60 bg-slate-800/30 px-3 py-2">
								<div>
									<p class="text-xs font-semibold text-slate-200">{item.name}</p>
									<p class="text-[10px] text-slate-500">{item.category}</p>
								</div>
								<div class="text-right">
									<p class="text-sm font-bold text-emerald-400">{item.status.done}개</p>
									<p class="text-[10px] text-slate-500">세탁완료</p>
								</div>
							</div>
						{/each}
					</div>

					<!-- Total -->
					<div class="mt-3 rounded-xl border border-cyan-500/20 bg-cyan-500/5 px-4 py-3">
						<div class="flex items-center justify-between">
							<span class="text-xs text-slate-400">총 품목</span>
							<span class="text-sm font-bold text-cyan-300">{selectedItems.length}종</span>
						</div>
						<div class="mt-1 flex items-center justify-between">
							<span class="text-xs text-slate-400">총 수량</span>
							<span class="text-lg font-bold text-cyan-300">
								{selectedItems.reduce((s, i) => s + i.status.done, 0)}개
							</span>
						</div>
					</div>
				{/if}
			</div>

			<!-- CTA -->
			<div class="border-t border-slate-800/60 p-3">
				<button
					onclick={openConfirmModal}
					disabled={selectedItemIds.size === 0}
					class="flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-cyan-500 to-blue-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg transition-all hover:from-cyan-400 hover:to-blue-500 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
				>
					<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
						<path stroke-linecap="round" stroke-linejoin="round" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
					</svg>
					출고하기
				</button>
			</div>
		</aside>
	</div>
</div>

<!-- ── Confirm Modal ────────────────────────────────────────────────────────── -->
{#if showConfirmModal}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
		<div class="w-full max-w-md rounded-2xl border border-slate-700/60 bg-slate-900 shadow-2xl">
			<!-- Modal Header -->
			<div class="flex items-center justify-between border-b border-slate-800/60 px-6 py-4">
				<h2 class="text-base font-bold text-slate-100">출고 확인</h2>
				<button
						onclick={() => (showConfirmModal = false)}
						aria-label="닫기"
						class="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-800 hover:text-slate-300"
					>
					<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
						<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
					</svg>
				</button>
			</div>

			<div class="space-y-5 p-6">
				<!-- Item summary in modal -->
				<div>
					<p class="mb-2 text-xs font-semibold text-slate-400">출고 품목 ({selectedItems.length}종)</p>
					<div class="max-h-32 space-y-1 overflow-y-auto rounded-xl border border-slate-800/60 bg-slate-800/30 p-3">
						{#each selectedItems as item (item.id)}
							<div class="flex items-center justify-between text-xs">
								<span class="text-slate-300">{item.name}</span>
								<span class="font-bold text-emerald-400">{item.status.done}개</span>
							</div>
						{/each}
					</div>
				</div>

				<!-- Driver -->
				<div>
					<label class="mb-1.5 block text-xs font-semibold text-slate-400" for="driver-select">
						배송 기사 선택
					</label>
					<select
						id="driver-select"
						bind:value={selectedDriverId}
						class="w-full rounded-xl border border-slate-700/60 bg-slate-800/60 px-4 py-2.5 text-sm text-slate-200 outline-none transition focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20"
					>
						{#each DRIVERS as driver (driver.id)}
							<option value={driver.id}>{driver.name} ({driver.phone})</option>
						{/each}
					</select>
				</div>

				<!-- Shipout time -->
				<div>
					<label class="mb-1.5 block text-xs font-semibold text-slate-400" for="time-input">
						출고 시간
					</label>
					<input
						id="time-input"
						type="time"
						bind:value={shipoutTime}
						class="w-full rounded-xl border border-slate-700/60 bg-slate-800/60 px-4 py-2.5 text-sm text-slate-200 outline-none transition focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20"
					/>
					<p class="mt-1 text-[10px] text-slate-600">현재 시간으로 자동 입력됩니다. 수정 가능합니다.</p>
				</div>

				<!-- Memo -->
				<div>
					<label class="mb-1.5 block text-xs font-semibold text-slate-400" for="memo-input">
						메모 (선택)
					</label>
					<textarea
						id="memo-input"
						bind:value={memo}
						rows="2"
						placeholder="전달 사항을 입력하세요..."
						class="w-full resize-none rounded-xl border border-slate-700/60 bg-slate-800/60 px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 outline-none transition focus:border-cyan-500/60 focus:ring-2 focus:ring-cyan-500/20"
					></textarea>
				</div>
			</div>

			<!-- Modal Footer -->
			<div class="flex gap-3 border-t border-slate-800/60 px-6 py-4">
				<button
					onclick={() => (showConfirmModal = false)}
					class="flex-1 rounded-xl border border-slate-700 bg-slate-800 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-700 active:scale-95"
				>
					취소
				</button>
				<button
					onclick={confirmShipout}
					class="flex-1 rounded-xl bg-linear-to-r from-cyan-500 to-blue-600 py-3 text-sm font-bold text-white shadow-lg transition hover:from-cyan-400 hover:to-blue-500 active:scale-95"
				>
					출고 완료
				</button>
			</div>
		</div>
	</div>
{/if}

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