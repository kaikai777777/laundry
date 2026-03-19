<script lang="ts">
	import { SvelteSet } from 'svelte/reactivity';
	import { goto } from '$app/navigation';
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
		for (const i of availableItems) selectedItemIds.add(i.id);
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
		incoming: 'text-sky-600',
		washing: 'text-amber-500',
		done: 'text-emerald-600',
		defect: 'text-red-500',
		shipped: 'text-violet-600'
	};
</script>

<svelte:head>
	<title>LaundryFlow — 출고 신청</title>
</svelte:head>

<div class="flex h-screen flex-col overflow-hidden bg-gray-50 text-gray-900">

	<!-- ── Top Nav ─────────────────────────────────────────────────────────── -->
	<header class="flex h-14 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-5 shadow-sm">
		<div class="flex items-center gap-3">
			<button
				onclick={() => goto('/theme2')}
				class="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs text-gray-500 transition hover:border-gray-300 hover:bg-gray-100 hover:text-gray-700"
			>
				<svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
					<path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
				</svg>
				대시보드
			</button>
			<div class="h-4 w-px bg-gray-200"></div>
			<span class="text-sm font-semibold tracking-wide text-sky-600">LaundryFlow</span>
			<span class="rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-xs text-sky-600">클린 라이트</span>
		</div>
		<div class="flex items-center gap-2">
			<h1 class="text-sm font-semibold text-gray-700">출고 신청</h1>
			<button
				onclick={() => goto('/theme2/history')}
				class="rounded-lg border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-medium text-gray-600 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-600"
			>
				출고 현황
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

		<!-- ── CENTER: Items List ─────────────────────────────────────────── -->
		<main class="flex min-w-0 flex-1 flex-col overflow-hidden">
			{#if !selectedClient}
				<div class="flex flex-1 flex-col items-center justify-center gap-3 text-gray-400">
					<svg class="h-14 w-14 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
					</svg>
					<p class="text-sm font-medium text-gray-400">좌측에서 거래처를 선택하세요</p>
					<p class="text-xs text-gray-300">세탁완료 수량이 있는 품목이 표시됩니다</p>
				</div>
			{:else}
				<!-- Toolbar -->
				<div class="flex shrink-0 items-center justify-between border-b border-gray-200 bg-white px-4 py-2.5">
					<div class="flex items-center gap-2">
						<span class="text-sm font-semibold text-gray-800">{selectedClient.name}</span>
						<span class="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs text-emerald-600">
							완료 {availableItems.length}종
						</span>
					</div>
					<div class="flex items-center gap-2">
						<button
							onclick={selectAll}
							class="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-600"
						>
							전체 선택
						</button>
						<button
							onclick={clearAll}
							class="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-500 transition hover:border-gray-300 hover:bg-gray-100 hover:text-gray-700"
						>
							선택 해제
						</button>
					</div>
				</div>

				{#if availableItems.length === 0}
					<div class="flex flex-1 flex-col items-center justify-center gap-3 text-gray-400">
						<svg class="h-12 w-12 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
						</svg>
						<p class="text-sm font-medium text-gray-400">세탁완료 수량이 있는 품목이 없습니다</p>
						<p class="text-xs text-gray-300">대시보드에서 세탁 완료 처리 후 출고 신청하세요</p>
					</div>
				{:else}
					<!-- Header row -->
					<div
						class="grid shrink-0 border-b border-gray-200 bg-gray-50 px-4 py-2"
						style="grid-template-columns: 2rem 1fr repeat(5, 5rem);"
					>
						<div></div>
						<div class="text-[10px] font-semibold uppercase tracking-wider text-gray-400">품목명</div>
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
								class="group grid w-full items-center border-b border-gray-100 px-4 py-3 text-left transition-all
									{selectedItemIds.has(item.id)
										? 'bg-sky-50 hover:bg-sky-100/70'
										: 'bg-white hover:bg-gray-50'}"
								style="grid-template-columns: 2rem 1fr repeat(5, 5rem);"
							>
								<!-- Checkbox -->
								<div class="flex items-center justify-center">
									<div class="flex h-5 w-5 items-center justify-center rounded-md border-2 transition-all
										{selectedItemIds.has(item.id)
											? 'border-sky-500 bg-sky-500'
											: 'border-gray-300 bg-white group-hover:border-sky-400'}">
										{#if selectedItemIds.has(item.id)}
											<svg class="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
												<path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
											</svg>
										{/if}
									</div>
								</div>

								<!-- Name -->
								<div>
									<p class="text-sm font-semibold
										{selectedItemIds.has(item.id) ? 'text-sky-700' : 'text-gray-800'}">
										{item.name}
									</p>
									<p class="text-[10px] text-gray-400">{item.category}</p>
								</div>

								<!-- Status values -->
								{#each STATUS_FIELDS as field (field)}
									<div class="text-center">
										<span class="text-sm font-bold
											{field === 'done' && item.status[field] > 0 ? 'text-emerald-600 font-extrabold' : statusColors[field]}">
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
		<aside class="flex w-64 shrink-0 flex-col border-l border-gray-200 bg-white">
			<div class="border-b border-gray-200 px-4 py-3">
				<p class="text-[10px] font-semibold uppercase tracking-widest text-gray-400">출고 요약</p>
			</div>

			<div class="flex-1 overflow-y-auto p-3">
				{#if selectedItems.length === 0}
					<div class="mt-6 text-center text-xs text-gray-400">
						출고할 품목을 선택하세요
					</div>
				{:else}
					<div class="space-y-1.5">
						{#each selectedItems as item (item.id)}
							<div class="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
								<div>
									<p class="text-xs font-semibold text-gray-800">{item.name}</p>
									<p class="text-[10px] text-gray-400">{item.category}</p>
								</div>
								<div class="text-right">
									<p class="text-sm font-bold text-emerald-600">{item.status.done}개</p>
									<p class="text-[10px] text-gray-400">세탁완료</p>
								</div>
							</div>
						{/each}
					</div>

					<!-- Total -->
					<div class="mt-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3">
						<div class="flex items-center justify-between">
							<span class="text-xs text-gray-500">총 품목</span>
							<span class="text-sm font-bold text-sky-600">{selectedItems.length}종</span>
						</div>
						<div class="mt-1 flex items-center justify-between">
							<span class="text-xs text-gray-500">총 수량</span>
							<span class="text-lg font-bold text-sky-600">
								{selectedItems.reduce((s, i) => s + i.status.done, 0)}개
							</span>
						</div>
					</div>
				{/if}
			</div>

			<!-- CTA -->
			<div class="border-t border-gray-200 p-3">
				<button
					onclick={openConfirmModal}
					disabled={selectedItemIds.size === 0}
					class="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-3.5 text-sm font-bold text-white shadow-md transition-all hover:bg-sky-400 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed"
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
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm p-4">
		<div class="w-full max-w-md rounded-2xl border border-gray-200 bg-white shadow-2xl">

			<!-- Modal Header -->
			<div class="flex items-center justify-between border-b border-gray-200 px-6 py-4">
				<h2 class="text-base font-bold text-gray-900">출고 확인</h2>
				<button
					onclick={() => (showConfirmModal = false)}
					aria-label="닫기"
					class="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
				>
					<svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
						<path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
					</svg>
				</button>
			</div>

			<div class="space-y-5 p-6">
				<!-- Item summary in modal -->
				<div>
					<p class="mb-2 text-xs font-semibold text-gray-500">출고 품목 ({selectedItems.length}종)</p>
					<div class="max-h-32 space-y-1 overflow-y-auto rounded-xl border border-gray-200 bg-gray-50 p-3">
						{#each selectedItems as item (item.id)}
							<div class="flex items-center justify-between text-xs">
								<span class="text-gray-700">{item.name}</span>
								<span class="font-bold text-emerald-600">{item.status.done}개</span>
							</div>
						{/each}
					</div>
				</div>

				<!-- Driver -->
				<div>
					<label class="mb-1.5 block text-xs font-semibold text-gray-500" for="driver-select">
						배송 기사 선택
					</label>
					<select
						id="driver-select"
						bind:value={selectedDriverId}
						class="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
					>
						{#each DRIVERS as driver (driver.id)}
							<option value={driver.id}>{driver.name} ({driver.phone})</option>
						{/each}
					</select>
				</div>

				<!-- Shipout time -->
				<div>
					<label class="mb-1.5 block text-xs font-semibold text-gray-500" for="time-input">
						출고 시간
					</label>
					<input
						id="time-input"
						type="time"
						bind:value={shipoutTime}
						class="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
					/>
					<p class="mt-1 text-[10px] text-gray-400">현재 시간으로 자동 입력됩니다. 수정 가능합니다.</p>
				</div>

				<!-- Memo -->
				<div>
					<label class="mb-1.5 block text-xs font-semibold text-gray-500" for="memo-input">
						메모 (선택)
					</label>
					<textarea
						id="memo-input"
						bind:value={memo}
						rows="2"
						placeholder="전달 사항을 입력하세요..."
						class="w-full resize-none rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 placeholder-gray-300 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
					></textarea>
				</div>
			</div>

			<!-- Modal Footer -->
			<div class="flex gap-3 border-t border-gray-200 px-6 py-4">
				<button
					onclick={() => (showConfirmModal = false)}
					class="flex-1 rounded-xl border border-gray-200 bg-gray-50 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 active:scale-95"
				>
					취소
				</button>
				<button
					onclick={confirmShipout}
					class="flex-1 rounded-xl bg-sky-500 py-3 text-sm font-bold text-white shadow-md transition hover:bg-sky-400 active:scale-95"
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