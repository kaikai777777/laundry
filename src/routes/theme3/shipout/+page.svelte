<script lang="ts">
	import { goto } from '$app/navigation';
	import {
		store,
		DRIVERS,
		STATUS_FIELDS,
		STATUS_LABELS,
		type ShipoutRecord,
		type ItemStatus
	} from '$lib/data.svelte';
	import { SvelteSet } from 'svelte/reactivity';

	// ── State ──────────────────────────────────────────────────────────────────
	let selectedClientId = $state<string | null>(null);
	let selectedItemIds = new SvelteSet<string>();
	let showConfirmModal = $state(false);
	let selectedDriverId = $state<string>('');
	let memo = $state('');
	let shipoutTime = $state('');
	let toast = $state<{ msg: string; type: 'success' | 'info' } | null>(null);

	// ── Time helpers ─────────────────────────────────────────────────────────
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

	let totalSelectedQty = $derived(
		selectedItems.reduce((s, i) => s + i.status.done, 0)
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

		// Update shipped count and reset done to 0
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
			<h1 class="text-base font-bold text-zinc-200">출고 신청</h1>
			<button
				onclick={() => goto('/theme3/history')}
				class="flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:border-orange-500/50 hover:bg-zinc-700 hover:text-orange-300 active:scale-95"
			>
				<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
					<path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
				</svg>
				출고 현황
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
					{@const doneCount = store.getClientItems(client.id, '전체').filter(i => i.status.done > 0).length}
					<button
						onclick={() => selectClient(client.id)}
						class="group flex w-full items-center gap-3 px-3 py-4 text-left transition-all
							{selectedClientId === client.id
								? 'bg-orange-500/10 border-r-2 border-orange-400'
								: 'border-r-2 border-transparent hover:bg-zinc-800/60 hover:border-zinc-600'}"
					>
						<div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl
							{selectedClientId === client.id
								? 'bg-orange-500/20'
								: 'bg-zinc-800 group-hover:bg-zinc-700'}">
							<span class="text-lg leading-none">
								{client.type === '호텔' ? '🏨' : client.type === '리조트' ? '🏖️' : '🏡'}
							</span>
						</div>
						<div class="min-w-0 flex-1">
							<p class="truncate text-sm font-semibold
								{selectedClientId === client.id
									? 'text-orange-300'
									: 'text-zinc-300 group-hover:text-zinc-100'}">
								{client.name}
							</p>
							<div class="mt-0.5 flex items-center gap-1.5">
								<span class="text-xs text-zinc-500">{client.type}</span>
								{#if doneCount > 0}
									<span class="rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-500">
										완료 {doneCount}종
									</span>
								{/if}
							</div>
						</div>
					</button>
				{/each}
			</div>
		</aside>

		<!-- ── CENTER: Items List ─────────────────────────────────────────── -->
		<main class="flex min-w-0 flex-1 flex-col overflow-hidden">
			{#if !selectedClient}
				<div class="flex flex-1 flex-col items-center justify-center gap-4">
					<svg class="h-16 w-16 opacity-20 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
					</svg>
					<p class="text-base font-medium text-zinc-500">좌측에서 거래처를 선택하세요</p>
					<p class="text-sm text-zinc-700">세탁완료 수량이 있는 품목이 표시됩니다</p>
				</div>
			{:else}
				<!-- Toolbar -->
				<div class="flex shrink-0 items-center justify-between border-b border-zinc-800 bg-zinc-900/60 px-5 py-3.5">
					<div class="flex items-center gap-3">
						<span class="text-base font-bold text-zinc-200">{selectedClient.name}</span>
						<span class="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-sm font-semibold text-emerald-400">
							완료 {availableItems.length}종
						</span>
					</div>
					<div class="flex items-center gap-2.5">
						<button
							onclick={selectAll}
							class="rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm font-semibold text-zinc-300 transition hover:border-zinc-600 hover:text-zinc-100 active:scale-95"
						>
							전체 선택
						</button>
						<button
							onclick={clearAll}
							class="rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm font-semibold text-zinc-400 transition hover:border-zinc-600 hover:text-zinc-200 active:scale-95"
						>
							선택 해제
						</button>
					</div>
				</div>

				{#if availableItems.length === 0}
					<div class="flex flex-1 flex-col items-center justify-center gap-4">
						<svg class="h-14 w-14 opacity-20 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
						</svg>
						<p class="text-base font-medium text-zinc-500">세탁완료 수량이 있는 품목이 없습니다</p>
						<p class="text-sm text-zinc-700">대시보드에서 세탁 완료 처리 후 출고 신청하세요</p>
					</div>
				{:else}
					<!-- Header row -->
					<div
						class="grid shrink-0 border-b border-zinc-800 bg-zinc-900/40 px-5 py-3"
						style="grid-template-columns: 3rem 1fr repeat(5, 5.5rem);"
					>
						<div></div>
						<div class="text-xs font-bold uppercase tracking-wider text-zinc-500">품목명</div>
						{#each STATUS_FIELDS as field (field)}
							<div class="text-center text-xs font-bold uppercase tracking-wider {statusColors[field]}">
								{STATUS_LABELS[field]}
							</div>
						{/each}
					</div>

					<!-- Items -->
					<div class="min-h-0 flex-1 overflow-y-auto">
						{#each availableItems as item (item.id)}
							<button
								onclick={() => toggleItem(item.id)}
								class="group grid w-full items-center border-b border-zinc-800/50 px-5 py-4 text-left transition-all
									{selectedItemIds.has(item.id)
										? 'bg-orange-500/8 hover:bg-orange-500/12'
										: 'hover:bg-zinc-800/40'}"
								style="grid-template-columns: 3rem 1fr repeat(5, 5.5rem);"
							>
								<!-- Checkbox -->
								<div class="flex items-center justify-center">
									<div class="flex h-7 w-7 items-center justify-center rounded-xl border-2 transition-all
										{selectedItemIds.has(item.id)
											? 'border-orange-500 bg-orange-500'
											: 'border-zinc-600 bg-zinc-800/80 group-hover:border-zinc-500'}">
										{#if selectedItemIds.has(item.id)}
											<svg class="h-4 w-4 text-zinc-950" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3.5">
												<path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
											</svg>
										{/if}
									</div>
								</div>

								<!-- Name + Category -->
								<div>
									<p class="text-sm font-bold
										{selectedItemIds.has(item.id) ? 'text-orange-200' : 'text-zinc-200'}">
										{item.name}
									</p>
									<p class="mt-0.5 text-xs text-zinc-500">{item.category}</p>
								</div>

								<!-- Status values -->
								{#each STATUS_FIELDS as field (field)}
									<div class="text-center">
										<span class="text-sm font-bold
											{field === 'done' && item.status[field] > 0
												? 'text-emerald-400'
												: statusColors[field]}">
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
		<aside class="flex w-64 shrink-0 flex-col border-l border-zinc-800 bg-zinc-900">
			<div class="border-b border-zinc-800 px-4 py-3.5">
				<p class="text-[11px] font-bold uppercase tracking-widest text-zinc-500">출고 요약</p>
			</div>

			<div class="flex-1 overflow-y-auto p-3">
				{#if selectedItems.length === 0}
					<div class="mt-10 flex flex-col items-center gap-3 text-center">
						<svg class="h-10 w-10 text-zinc-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
						</svg>
						<p class="text-sm text-zinc-600">출고할 품목을 선택하세요</p>
					</div>
				{:else}
					<div class="space-y-2">
						{#each selectedItems as item (item.id)}
							<div class="flex items-center justify-between rounded-xl border border-zinc-800/80 bg-zinc-800/40 px-4 py-3">
								<div>
									<p class="text-sm font-bold text-zinc-200">{item.name}</p>
									<p class="mt-0.5 text-xs text-zinc-500">{item.category}</p>
								</div>
								<div class="text-right">
									<p class="text-base font-bold text-emerald-400">{item.status.done}개</p>
									<p class="text-xs text-zinc-500">세탁완료</p>
								</div>
							</div>
						{/each}
					</div>

					<!-- Total summary card -->
					<div class="mt-3 rounded-xl border border-orange-500/25 bg-orange-500/8 px-4 py-4">
						<div class="flex items-center justify-between">
							<span class="text-sm text-zinc-400">총 품목</span>
							<span class="text-sm font-bold text-orange-300">{selectedItems.length}종</span>
						</div>
						<div class="mt-2 flex items-center justify-between border-t border-orange-500/15 pt-2">
							<span class="text-sm text-zinc-400">총 수량</span>
							<span class="text-xl font-bold text-orange-300">{totalSelectedQty}개</span>
						</div>
					</div>
				{/if}
			</div>

			<!-- CTA Button -->
			<div class="border-t border-zinc-800 p-3">
				<button
					onclick={openConfirmModal}
					disabled={selectedItemIds.size === 0}
					class="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-linear-to-r from-orange-500 to-amber-500 px-4 py-4 text-base font-bold text-zinc-950 shadow-lg shadow-orange-500/20 transition-all hover:from-orange-400 hover:to-amber-400 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
				>
					<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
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
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
		<div class="w-full max-w-lg rounded-3xl border border-zinc-700/60 bg-zinc-900 shadow-2xl shadow-black/60">

			<!-- Modal Header -->
			<div class="flex items-center justify-between border-b border-zinc-800 px-6 py-5">
				<div class="flex items-center gap-3">
					<div class="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/20">
						<svg class="h-5 w-5 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
							<path stroke-linecap="round" stroke-linejoin="round" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
						</svg>
					</div>
					<h2 class="text-lg font-bold text-zinc-100">출고 확인</h2>
				</div>
				<button
					onclick={() => (showConfirmModal = false)}
					class="flex h-10 w-10 items-center justify-center rounded-xl text-zinc-500 transition hover:bg-zinc-800 hover:text-zinc-300 active:scale-95"
					aria-label="닫기"
				>
					<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
						<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
					</svg>
				</button>
			</div>

			<div class="space-y-5 p-6">
				<!-- Item summary in modal -->
				<div>
					<p class="mb-2.5 text-sm font-bold text-zinc-400">
						출고 품목
						<span class="ml-1.5 rounded-full bg-orange-500/15 px-2.5 py-0.5 text-xs font-semibold text-orange-400">
							{selectedItems.length}종 · 총 {totalSelectedQty}개
						</span>
					</p>
					<div class="max-h-36 space-y-1 overflow-y-auto rounded-2xl border border-zinc-800/80 bg-zinc-800/30 p-3">
						{#each selectedItems as item (item.id)}
							<div class="flex items-center justify-between rounded-lg px-2 py-1.5">
								<span class="text-sm text-zinc-300">{item.name}</span>
								<span class="text-sm font-bold text-emerald-400">{item.status.done}개</span>
							</div>
						{/each}
					</div>
				</div>

				<!-- Driver -->
				<div>
					<label class="mb-2 block text-sm font-bold text-zinc-400" for="driver-select">
						배송 기사 선택
					</label>
					<select
						id="driver-select"
						bind:value={selectedDriverId}
						class="w-full rounded-xl border border-zinc-700/80 bg-zinc-800/70 px-4 py-3.5 text-sm font-medium text-zinc-200 outline-none transition focus:border-orange-500/60 focus:ring-2 focus:ring-orange-500/20"
					>
						{#each DRIVERS as driver (driver.id)}
							<option value={driver.id}>{driver.name} ({driver.phone})</option>
						{/each}
					</select>
				</div>

				<!-- Shipout time -->
				<div>
					<label class="mb-2 block text-sm font-bold text-zinc-400" for="time-input">
						출고 시간
					</label>
					<input
						id="time-input"
						type="time"
						bind:value={shipoutTime}
						class="w-full rounded-xl border border-zinc-700/80 bg-zinc-800/70 px-4 py-3.5 text-sm font-medium text-zinc-200 outline-none transition focus:border-orange-500/60 focus:ring-2 focus:ring-orange-500/20"
					/>
					<p class="mt-1.5 text-xs text-zinc-600">현재 시간으로 자동 입력됩니다. 수정 가능합니다.</p>
				</div>

				<!-- Memo -->
				<div>
					<label class="mb-2 block text-sm font-bold text-zinc-400" for="memo-input">
						메모 <span class="font-normal text-zinc-600">(선택)</span>
					</label>
					<textarea
						id="memo-input"
						bind:value={memo}
						rows="2"
						placeholder="전달 사항을 입력하세요..."
						class="w-full resize-none rounded-xl border border-zinc-700/80 bg-zinc-800/70 px-4 py-3.5 text-sm text-zinc-200 placeholder-zinc-600 outline-none transition focus:border-orange-500/60 focus:ring-2 focus:ring-orange-500/20"
					></textarea>
				</div>
			</div>

			<!-- Modal Footer -->
			<div class="flex gap-3 border-t border-zinc-800 px-6 py-5">
				<button
					onclick={() => (showConfirmModal = false)}
					class="flex-1 rounded-2xl border border-zinc-700 bg-zinc-800 py-4 text-sm font-bold text-zinc-300 transition hover:bg-zinc-700 active:scale-95"
				>
					취소
				</button>
				<button
					onclick={confirmShipout}
					class="flex-1 rounded-2xl bg-linear-to-r from-orange-500 to-amber-500 py-4 text-sm font-bold text-zinc-950 shadow-lg shadow-orange-500/20 transition hover:from-orange-400 hover:to-amber-400 active:scale-95"
				>
					출고 완료
				</button>
			</div>
		</div>
	</div>
{/if}

<!-- Toast -->
{#if toast}
	<div class="pointer-events-none fixed bottom-8 left-1/2 z-50 -translate-x-1/2">
		<div class="flex items-center gap-3 rounded-2xl border px-6 py-4 text-sm font-bold shadow-2xl backdrop-blur-md
			{toast.type === 'success'
				? 'border-orange-500/40 bg-zinc-900/95 text-orange-300'
				: 'border-sky-500/40 bg-zinc-900/95 text-sky-300'}">
			{#if toast.type === 'success'}
				<svg class="h-5 w-5 shrink-0 text-orange-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
					<path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
				</svg>
			{:else}
				<svg class="h-5 w-5 shrink-0 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
					<path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
				</svg>
			{/if}
			{toast.msg}
		</div>
	</div>
{/if}