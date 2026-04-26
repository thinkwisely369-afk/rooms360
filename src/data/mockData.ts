export type RoomStatus = 'available' | 'occupied' | 'reserved' | 'maintenance';
export type HousekeepingStatus = 'clean' | 'dirty' | 'inspected';
export type RoomType = 'standard' | 'deluxe' | 'suite' | 'penthouse';

export interface Room {
  id: string;
  number: string;
  floor: number;
  type: RoomType;
  status: RoomStatus;
  housekeeping: HousekeepingStatus;
  guest?: string;
  checkIn?: string;
  checkOut?: string;
  rate: number;
}

export interface Reservation {
  id: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  roomNumber: string;
  roomType: RoomType;
  checkIn: string;
  checkOut: string;
  status: 'confirmed' | 'checked-in' | 'checked-out' | 'cancelled';
  paymentStatus: 'paid' | 'partial' | 'pending';
  totalAmount: number;
  paidAmount: number;
  notes: string;
}

export interface Guest {
  id: string;
  name: string;
  email: string;
  phone: string;
  nationality: string;
  visits: number;
  totalSpent: number;
  lastVisit: string;
  preferences: string[];
  vip: boolean;
}

export interface InvoiceItem {
  id: string;
  description: string;
  category: 'room' | 'minibar' | 'laundry' | 'restaurant' | 'spa' | 'other';
  quantity: number;
  unitPrice: number;
  total: number;
  date: string;
}

export const rooms: Room[] = [
  { id: '1', number: '101', floor: 1, type: 'standard', status: 'occupied', housekeeping: 'clean', guest: 'John Smith', checkIn: '2026-03-28', checkOut: '2026-04-02', rate: 120 },
  { id: '2', number: '102', floor: 1, type: 'standard', status: 'available', housekeeping: 'inspected', rate: 120 },
  { id: '3', number: '103', floor: 1, type: 'standard', status: 'available', housekeeping: 'dirty', rate: 120 },
  { id: '4', number: '104', floor: 1, type: 'deluxe', status: 'occupied', housekeeping: 'clean', guest: 'Maria Garcia', checkIn: '2026-03-30', checkOut: '2026-04-03', rate: 180 },
  { id: '5', number: '105', floor: 1, type: 'deluxe', status: 'reserved', housekeeping: 'clean', rate: 180 },
  { id: '6', number: '201', floor: 2, type: 'standard', status: 'available', housekeeping: 'clean', rate: 130 },
  { id: '7', number: '202', floor: 2, type: 'standard', status: 'occupied', housekeeping: 'clean', guest: 'James Wilson', checkIn: '2026-03-29', checkOut: '2026-04-01', rate: 130 },
  { id: '8', number: '203', floor: 2, type: 'deluxe', status: 'maintenance', housekeeping: 'dirty', rate: 190 },
  { id: '9', number: '204', floor: 2, type: 'deluxe', status: 'available', housekeeping: 'clean', rate: 190 },
  { id: '10', number: '205', floor: 2, type: 'suite', status: 'occupied', housekeeping: 'clean', guest: 'Sarah Johnson', checkIn: '2026-03-27', checkOut: '2026-04-05', rate: 320 },
  { id: '11', number: '301', floor: 3, type: 'suite', status: 'available', housekeeping: 'inspected', rate: 320 },
  { id: '12', number: '302', floor: 3, type: 'suite', status: 'reserved', housekeeping: 'clean', rate: 320 },
  { id: '13', number: '303', floor: 3, type: 'deluxe', status: 'occupied', housekeeping: 'clean', guest: 'Ahmed Hassan', checkIn: '2026-03-31', checkOut: '2026-04-04', rate: 200 },
  { id: '14', number: '304', floor: 3, type: 'standard', status: 'available', housekeeping: 'dirty', rate: 140 },
  { id: '15', number: '401', floor: 4, type: 'penthouse', status: 'occupied', housekeeping: 'clean', guest: 'Emma Chen', checkIn: '2026-03-25', checkOut: '2026-04-08', rate: 550 },
  { id: '16', number: '402', floor: 4, type: 'penthouse', status: 'available', housekeeping: 'inspected', rate: 550 },
];

export const reservations: Reservation[] = [
  { id: 'R001', guestName: 'John Smith', guestEmail: 'john@email.com', guestPhone: '+1-555-0101', roomNumber: '101', roomType: 'standard', checkIn: '2026-03-28', checkOut: '2026-04-02', status: 'checked-in', paymentStatus: 'paid', totalAmount: 600, paidAmount: 600, notes: 'Late checkout requested' },
  { id: 'R002', guestName: 'Maria Garcia', guestEmail: 'maria@email.com', guestPhone: '+34-555-0202', roomNumber: '104', roomType: 'deluxe', checkIn: '2026-03-30', checkOut: '2026-04-03', status: 'checked-in', paymentStatus: 'partial', totalAmount: 720, paidAmount: 360, notes: '' },
  { id: 'R003', guestName: 'James Wilson', guestEmail: 'james@email.com', guestPhone: '+44-555-0303', roomNumber: '202', roomType: 'standard', checkIn: '2026-03-29', checkOut: '2026-04-01', status: 'checked-in', paymentStatus: 'paid', totalAmount: 390, paidAmount: 390, notes: 'Vegetarian meals' },
  { id: 'R004', guestName: 'Sarah Johnson', guestEmail: 'sarah@email.com', guestPhone: '+1-555-0404', roomNumber: '205', roomType: 'suite', checkIn: '2026-03-27', checkOut: '2026-04-05', status: 'checked-in', paymentStatus: 'pending', totalAmount: 2880, paidAmount: 0, notes: 'VIP - Corporate account' },
  { id: 'R005', guestName: 'Ahmed Hassan', guestEmail: 'ahmed@email.com', guestPhone: '+20-555-0505', roomNumber: '303', roomType: 'deluxe', checkIn: '2026-03-31', checkOut: '2026-04-04', status: 'checked-in', paymentStatus: 'paid', totalAmount: 800, paidAmount: 800, notes: '' },
  { id: 'R006', guestName: 'Emma Chen', guestEmail: 'emma@email.com', guestPhone: '+86-555-0606', roomNumber: '401', roomType: 'penthouse', checkIn: '2026-03-25', checkOut: '2026-04-08', status: 'checked-in', paymentStatus: 'paid', totalAmount: 7700, paidAmount: 7700, notes: 'Anniversary trip' },
  { id: 'R007', guestName: 'Lucas Brown', guestEmail: 'lucas@email.com', guestPhone: '+1-555-0707', roomNumber: '105', roomType: 'deluxe', checkIn: '2026-04-02', checkOut: '2026-04-05', status: 'confirmed', paymentStatus: 'pending', totalAmount: 540, paidAmount: 0, notes: '' },
  { id: 'R008', guestName: 'Sophie Martin', guestEmail: 'sophie@email.com', guestPhone: '+33-555-0808', roomNumber: '302', roomType: 'suite', checkIn: '2026-04-03', checkOut: '2026-04-07', status: 'confirmed', paymentStatus: 'partial', totalAmount: 1280, paidAmount: 640, notes: 'Connecting room if possible' },
  { id: 'R009', guestName: 'David Lee', guestEmail: 'david@email.com', guestPhone: '+82-555-0909', roomNumber: '201', roomType: 'standard', checkIn: '2026-04-01', checkOut: '2026-04-03', status: 'confirmed', paymentStatus: 'paid', totalAmount: 260, paidAmount: 260, notes: '' },
  { id: 'R010', guestName: 'Anna Kowalski', guestEmail: 'anna@email.com', guestPhone: '+48-555-1010', roomNumber: '301', roomType: 'suite', checkIn: '2026-04-05', checkOut: '2026-04-10', status: 'confirmed', paymentStatus: 'pending', totalAmount: 1600, paidAmount: 0, notes: 'Airport transfer needed' },
];

export const guests: Guest[] = [
  { id: 'G001', name: 'John Smith', email: 'john@email.com', phone: '+1-555-0101', nationality: 'US', visits: 5, totalSpent: 4200, lastVisit: '2026-03-28', preferences: ['High floor', 'Extra pillows', 'Late checkout'], vip: false },
  { id: 'G002', name: 'Maria Garcia', email: 'maria@email.com', phone: '+34-555-0202', nationality: 'ES', visits: 2, totalSpent: 1440, lastVisit: '2026-03-30', preferences: ['Ocean view', 'Hypoallergenic bedding'], vip: false },
  { id: 'G003', name: 'Sarah Johnson', email: 'sarah@email.com', phone: '+1-555-0404', nationality: 'US', visits: 12, totalSpent: 28500, lastVisit: '2026-03-27', preferences: ['Suite', 'Welcome champagne', 'Daily newspaper'], vip: true },
  { id: 'G004', name: 'Emma Chen', email: 'emma@email.com', phone: '+86-555-0606', nationality: 'CN', visits: 8, totalSpent: 18200, lastVisit: '2026-03-25', preferences: ['Penthouse', 'Green tea', 'Airport transfer'], vip: true },
  { id: 'G005', name: 'James Wilson', email: 'james@email.com', phone: '+44-555-0303', nationality: 'GB', visits: 3, totalSpent: 2100, lastVisit: '2026-03-29', preferences: ['Vegetarian meals', 'Quiet room'], vip: false },
  { id: 'G006', name: 'Ahmed Hassan', email: 'ahmed@email.com', phone: '+20-555-0505', nationality: 'EG', visits: 1, totalSpent: 800, lastVisit: '2026-03-31', preferences: ['Prayer mat', 'Halal meals'], vip: false },
  { id: 'G007', name: 'Lucas Brown', email: 'lucas@email.com', phone: '+1-555-0707', nationality: 'US', visits: 1, totalSpent: 0, lastVisit: '', preferences: [], vip: false },
  { id: 'G008', name: 'Sophie Martin', email: 'sophie@email.com', phone: '+33-555-0808', nationality: 'FR', visits: 4, totalSpent: 6400, lastVisit: '2025-12-20', preferences: ['French press coffee', 'Feather pillows'], vip: false },
];

export const sampleInvoiceItems: InvoiceItem[] = [
  { id: 'INV001', description: 'Room Charge - Suite 205', category: 'room', quantity: 9, unitPrice: 320, total: 2880, date: '2026-04-01' },
  { id: 'INV002', description: 'Mini Bar - Wine', category: 'minibar', quantity: 2, unitPrice: 25, total: 50, date: '2026-03-28' },
  { id: 'INV003', description: 'Mini Bar - Snacks', category: 'minibar', quantity: 3, unitPrice: 8, total: 24, date: '2026-03-29' },
  { id: 'INV004', description: 'Laundry Service - Express', category: 'laundry', quantity: 1, unitPrice: 45, total: 45, date: '2026-03-30' },
  { id: 'INV005', description: 'Restaurant - Dinner (2 pax)', category: 'restaurant', quantity: 1, unitPrice: 180, total: 180, date: '2026-03-29' },
  { id: 'INV006', description: 'Restaurant - Breakfast', category: 'restaurant', quantity: 3, unitPrice: 35, total: 105, date: '2026-03-30' },
  { id: 'INV007', description: 'Spa - Deep Tissue Massage', category: 'spa', quantity: 1, unitPrice: 120, total: 120, date: '2026-03-31' },
  { id: 'INV008', description: 'Room Service - Late Night', category: 'restaurant', quantity: 1, unitPrice: 55, total: 55, date: '2026-04-01' },
];

export const analyticsData = {
  occupancyRate: 62.5,
  adr: 215.40,
  revpar: 134.63,
  totalRevenue: 48500,
  monthlyOccupancy: [
    { month: 'Oct', rate: 58 },
    { month: 'Nov', rate: 65 },
    { month: 'Dec', rate: 82 },
    { month: 'Jan', rate: 45 },
    { month: 'Feb', rate: 52 },
    { month: 'Mar', rate: 63 },
  ],
  revenueBySource: [
    { source: 'Room Revenue', value: 32000 },
    { source: 'F&B', value: 8500 },
    { source: 'Spa', value: 3200 },
    { source: 'Mini Bar', value: 1800 },
    { source: 'Laundry', value: 1200 },
    { source: 'Other', value: 1800 },
  ],
  dailyRevenue: [
    { date: 'Mar 25', revenue: 1850 },
    { date: 'Mar 26', revenue: 2100 },
    { date: 'Mar 27', revenue: 2450 },
    { date: 'Mar 28', revenue: 2800 },
    { date: 'Mar 29', revenue: 3100 },
    { date: 'Mar 30', revenue: 2950 },
    { date: 'Mar 31', revenue: 3200 },
    { date: 'Apr 01', revenue: 2700 },
  ],
  roomTypePerformance: [
    { type: 'Standard', occupancy: 50, adr: 128, revenue: 7680 },
    { type: 'Deluxe', occupancy: 60, adr: 192, revenue: 11520 },
    { type: 'Suite', occupancy: 67, adr: 320, revenue: 12800 },
    { type: 'Penthouse', occupancy: 50, adr: 550, revenue: 7700 },
  ],
};
