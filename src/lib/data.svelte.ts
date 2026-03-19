// ─── Types ───────────────────────────────────────────────────────────────────

export type ItemStatus = {
  incoming: number;
  washing: number;
  done: number;
  defect: number;
  shipped: number;
};

export type LaundryItem = {
  id: string;
  name: string;
  category: string;
  status: ItemStatus;
};

export type Client = {
  id: string;
  name: string;
  type: string;
  items: LaundryItem[];
};

export type ShipoutRecord = {
  id: string;
  clientId: string;
  date: string;
  items: { itemId: string; itemName: string; qty: number }[];
  driver: string;
  memo: string;
  time: string;
};

export type Driver = {
  id: string;
  name: string;
  phone: string;
};

// ─── Mock Drivers ─────────────────────────────────────────────────────────────

export const DRIVERS: Driver[] = [
  { id: 'd1', name: '김기사', phone: '010-1234-5678' },
  { id: 'd2', name: '이기사', phone: '010-2345-6789' },
  { id: 'd3', name: '박기사', phone: '010-3456-7890' },
  { id: 'd4', name: '최기사', phone: '010-4567-8901' },
];

// ─── Helper: fresh status ─────────────────────────────────────────────────────

function st(incoming = 0, washing = 0, done = 0, defect = 0, shipped = 0): ItemStatus {
  return { incoming, washing, done, defect, shipped };
}

// ─── Mock Data Factories ──────────────────────────────────────────────────────

function makeClients(): Client[] {
  return [
    {
      id: 'c1',
      name: '그랜드 호텔',
      type: '호텔',
      items: [
        { id: 'c1-t1', name: '타올S', category: '타올', status: st(120, 40, 60, 3, 0) },
        { id: 'c1-t2', name: '타올M', category: '타올', status: st(80, 20, 50, 2, 0) },
        { id: 'c1-t3', name: '타올L', category: '타올', status: st(60, 15, 30, 1, 0) },
        { id: 'c1-t4', name: '핸드타올', category: '타올', status: st(200, 80, 100, 5, 0) },
        { id: 'c1-s1', name: '시트S', category: '시트', status: st(90, 30, 45, 2, 0) },
        { id: 'c1-s2', name: '시트D', category: '시트', status: st(70, 25, 35, 1, 0) },
        { id: 'c1-s3', name: '시트Q', category: '시트', status: st(50, 10, 28, 0, 0) },
        { id: 'c1-s4', name: '두베커버K', category: '시트', status: st(40, 8, 20, 1, 0) },
        { id: 'c1-s5', name: '두베커버Q', category: '시트', status: st(35, 7, 18, 0, 0) },
        { id: 'c1-s6', name: '베개커버', category: '시트', status: st(180, 60, 90, 4, 0) },
        { id: 'c1-u1', name: '객실복', category: '유니폼', status: st(30, 10, 15, 1, 0) },
        { id: 'c1-u2', name: '주방복', category: '유니폼', status: st(25, 8, 12, 0, 0) },
        { id: 'c1-u3', name: '프런트복', category: '유니폼', status: st(20, 5, 10, 0, 0) },
      ],
    },
    {
      id: 'c2',
      name: '씨뷰 리조트',
      type: '리조트',
      items: [
        { id: 'c2-t1', name: '타올S', category: '타올', status: st(100, 30, 50, 2, 0) },
        { id: 'c2-t2', name: '타올L', category: '타올', status: st(60, 20, 25, 1, 0) },
        { id: 'c2-t3', name: '풀타올', category: '타올', status: st(150, 50, 70, 4, 0) },
        { id: 'c2-s1', name: '시트S', category: '시트', status: st(80, 20, 40, 1, 0) },
        { id: 'c2-s2', name: '시트D', category: '시트', status: st(60, 15, 30, 1, 0) },
        { id: 'c2-s3', name: '베개커버', category: '시트', status: st(120, 40, 60, 3, 0) },
        { id: 'c2-u1', name: '직원복', category: '유니폼', status: st(40, 12, 20, 2, 0) },
        { id: 'c2-u2', name: '조리복', category: '유니폼', status: st(20, 5, 10, 0, 0) },
      ],
    },
    {
      id: 'c3',
      name: '하늘 펜션',
      type: '펜션',
      items: [
        { id: 'c3-t1', name: '타올S', category: '타올', status: st(50, 10, 25, 1, 0) },
        { id: 'c3-t2', name: '타올M', category: '타올', status: st(40, 8, 20, 0, 0) },
        { id: 'c3-s1', name: '시트S', category: '시트', status: st(30, 8, 15, 0, 0) },
        { id: 'c3-s2', name: '시트D', category: '시트', status: st(25, 5, 12, 1, 0) },
        { id: 'c3-s3', name: '두베커버D', category: '시트', status: st(20, 4, 10, 0, 0) },
        { id: 'c3-s4', name: '베개커버', category: '시트', status: st(60, 20, 30, 2, 0) },
      ],
    },
    {
      id: 'c4',
      name: '오션파크 호텔',
      type: '호텔',
      items: [
        { id: 'c4-t1', name: '타올S', category: '타올', status: st(200, 70, 100, 5, 0) },
        { id: 'c4-t2', name: '타올M', category: '타올', status: st(150, 50, 80, 3, 0) },
        { id: 'c4-t3', name: '타올L', category: '타올', status: st(100, 30, 55, 2, 0) },
        { id: 'c4-t4', name: '풀타올', category: '타올', status: st(300, 100, 150, 8, 0) },
        { id: 'c4-s1', name: '시트S', category: '시트', status: st(120, 40, 60, 3, 0) },
        { id: 'c4-s2', name: '시트D', category: '시트', status: st(100, 35, 50, 2, 0) },
        { id: 'c4-s3', name: '시트K', category: '시트', status: st(80, 25, 40, 1, 0) },
        { id: 'c4-s4', name: '두베커버K', category: '시트', status: st(60, 20, 30, 2, 0) },
        { id: 'c4-s5', name: '베개커버', category: '시트', status: st(240, 80, 120, 6, 0) },
        { id: 'c4-u1', name: '객실복', category: '유니폼', status: st(50, 15, 25, 2, 0) },
        { id: 'c4-u2', name: '주방복', category: '유니폼', status: st(40, 12, 20, 1, 0) },
        { id: 'c4-u3', name: '프런트복', category: '유니폼', status: st(30, 8, 15, 0, 0) },
        { id: 'c4-u4', name: '벨보이복', category: '유니폼', status: st(20, 5, 10, 0, 0) },
      ],
    },
    {
      id: 'c5',
      name: '산속 힐링 펜션',
      type: '펜션',
      items: [
        { id: 'c5-t1', name: '타올S', category: '타올', status: st(40, 10, 20, 1, 0) },
        { id: 'c5-t2', name: '타올L', category: '타올', status: st(30, 8, 15, 0, 0) },
        { id: 'c5-s1', name: '시트D', category: '시트', status: st(20, 5, 10, 0, 0) },
        { id: 'c5-s2', name: '베개커버', category: '시트', status: st(40, 10, 20, 1, 0) },
        { id: 'c5-s3', name: '두베커버D', category: '시트', status: st(15, 4, 8, 0, 0) },
      ],
    },
    {
      id: 'c6',
      name: '코스모 비즈호텔',
      type: '호텔',
      items: [
        { id: 'c6-t1', name: '타올S', category: '타올', status: st(90, 25, 45, 2, 0) },
        { id: 'c6-t2', name: '타올M', category: '타올', status: st(70, 20, 35, 1, 0) },
        { id: 'c6-s1', name: '시트S', category: '시트', status: st(60, 18, 30, 1, 0) },
        { id: 'c6-s2', name: '시트D', category: '시트', status: st(50, 15, 25, 1, 0) },
        { id: 'c6-s3', name: '베개커버', category: '시트', status: st(100, 35, 50, 3, 0) },
        { id: 'c6-u1', name: '직원복', category: '유니폼', status: st(30, 8, 15, 0, 0) },
        { id: 'c6-u2', name: '주방복', category: '유니폼', status: st(25, 6, 12, 1, 0) },
      ],
    },
  ];
}

function makeShipoutRecords(): ShipoutRecord[] {
  return [
    {
      id: 'sh1',
      clientId: 'c1',
      date: '2024-10-02',
      items: [
        { itemId: 'c1-t1', itemName: '타올S', qty: 60 },
        { itemId: 'c1-t2', itemName: '타올M', qty: 50 },
        { itemId: 'c1-s1', itemName: '시트S', qty: 45 },
      ],
      driver: 'd1',
      memo: '오전 배송 요청',
      time: '09:30',
    },
    {
      id: 'sh2',
      clientId: 'c1',
      date: '2024-11-15',
      items: [
        { itemId: 'c1-t3', itemName: '타올L', qty: 30 },
        { itemId: 'c1-s2', itemName: '시트D', qty: 35 },
        { itemId: 'c1-s4', itemName: '두베커버K', qty: 20 },
      ],
      driver: 'd2',
      memo: '',
      time: '14:00',
    },
    {
      id: 'sh3',
      clientId: 'c2',
      date: '2024-10-10',
      items: [
        { itemId: 'c2-t1', itemName: '타올S', qty: 50 },
        { itemId: 'c2-t3', itemName: '풀타올', qty: 70 },
      ],
      driver: 'd3',
      memo: '풀장 오픈 시즌 추가 배송',
      time: '10:00',
    },
    {
      id: 'sh4',
      clientId: 'c4',
      date: '2025-01-20',
      items: [
        { itemId: 'c4-t1', itemName: '타올S', qty: 100 },
        { itemId: 'c4-t4', itemName: '풀타올', qty: 150 },
        { itemId: 'c4-s1', itemName: '시트S', qty: 60 },
        { itemId: 'c4-s2', itemName: '시트D', qty: 50 },
      ],
      driver: 'd1',
      memo: '신년 행사 준비 긴급 배송',
      time: '08:00',
    },
    {
      id: 'sh5',
      clientId: 'c3',
      date: '2025-02-14',
      items: [
        { itemId: 'c3-t1', itemName: '타올S', qty: 25 },
        { itemId: 'c3-s1', itemName: '시트S', qty: 15 },
        { itemId: 'c3-s4', itemName: '베개커버', qty: 30 },
      ],
      driver: 'd4',
      memo: '발렌타인 시즌',
      time: '11:30',
    },
    {
      id: 'sh6',
      clientId: 'c1',
      date: '2025-03-01',
      items: [
        { itemId: 'c1-u1', itemName: '객실복', qty: 15 },
        { itemId: 'c1-u2', itemName: '주방복', qty: 12 },
        { itemId: 'c1-s6', itemName: '베개커버', qty: 90 },
      ],
      driver: 'd2',
      memo: '봄 시즌 유니폼 교체',
      time: '13:00',
    },
  ];
}

// ─── Reactive Store Class ─────────────────────────────────────────────────────

class LaundryStore {
  clients = $state<Client[]>(makeClients());
  shipoutRecords = $state<ShipoutRecord[]>(makeShipoutRecords());

  getClient(id: string): Client | undefined {
    return this.clients.find((c) => c.id === id);
  }

  getClientItems(clientId: string, category: string): LaundryItem[] {
    const client = this.clients.find((c) => c.id === clientId);
    if (!client) return [];
    if (category === '전체') return client.items;
    return client.items.filter((i) => i.category === category);
  }

  getCategories(clientId: string): string[] {
    const client = this.clients.find((c) => c.id === clientId);
    if (!client) return ['전체'];
    const cats = [...new Set(client.items.map((i) => i.category))];
    return ['전체', ...cats];
  }

  updateItemStatus(
    clientId: string,
    itemId: string,
    field: keyof ItemStatus,
    value: number
  ): void {
    const client = this.clients.find((c) => c.id === clientId);
    if (!client) return;
    const item = client.items.find((i) => i.id === itemId);
    if (!item) return;
    item.status[field] = Math.max(0, value);
  }

  markAllDone(clientId: string, itemId: string): void {
    const client = this.clients.find((c) => c.id === clientId);
    if (!client) return;
    const item = client.items.find((i) => i.id === itemId);
    if (!item) return;
    item.status.done = item.status.incoming - item.status.defect;
    item.status.washing = 0;
  }

  addShipoutRecord(record: ShipoutRecord): void {
    this.shipoutRecords.push(record);
  }

  getShipoutsByClient(clientId: string): ShipoutRecord[] {
    return this.shipoutRecords.filter((r) => r.clientId === clientId);
  }

  getShipoutsByClientAndDate(clientId: string, date: string): ShipoutRecord[] {
    return this.shipoutRecords.filter(
      (r) => r.clientId === clientId && r.date === date
    );
  }

  getShipoutDates(clientId: string): string[] {
    const dates = this.shipoutRecords
      .filter((r) => r.clientId === clientId)
      .map((r) => r.date);
    return [...new Set(dates)].sort((a, b) => b.localeCompare(a));
  }
}

// ─── Singleton export ─────────────────────────────────────────────────────────

export const store = new LaundryStore();

// ─── Constants ────────────────────────────────────────────────────────────────

export const CATEGORIES = ['전체', '타올', '시트', '유니폼'];

export const STATUS_LABELS: Record<keyof ItemStatus, string> = {
  incoming: '입고',
  washing: '세탁중',
  done: '세탁완료',
  defect: '불량',
  shipped: '출고',
};

export const STATUS_FIELDS: (keyof ItemStatus)[] = [
  'incoming',
  'washing',
  'done',
  'defect',
  'shipped',
];