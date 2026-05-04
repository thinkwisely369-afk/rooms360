import room1 from "@/assets/room-1.jpg";
import room2 from "@/assets/room-2.jpg";
import room3 from "@/assets/room-3.jpg";
import room4 from "@/assets/room-4.jpg";

export interface Property {
  id: string;
  name: string;
  location: string;
  image: string;
  otherImages?: string[];
  pricePerSession: number;
  pricePerDay: number;
  privacyBadges: string[];
  rating: number;
  available: boolean;
  lat: number;
  lng: number;
  verified: boolean;
  verificationRank?: 1 | 2 | 3 | 4 | 5;
  registrationId: string;
  totalRoomsCount?: number;
  acRoomsCount?: number;
  nonAcRoomsCount?: number;
}

export interface HotelRegistration {
  registrationId: string;
  hotelName: string;
  ownerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  acRooms: number;
  nonAcRooms: number;
  rooms: number;
  description?: string;
  createdAt: string;
}

export interface Booking {
  id: string;
  guestName: string;
  phone: string;
  arrivalTime: string;
  propertyId: string;
  propertyName: string;
  durationType: "short-time" | "full-day";
  status: "upcoming" | "checked-in" | "completed";
  createdAt: string;
}

export interface Room {
  id: string;
  name: string;
  status: "available" | "occupied";
  hasAc: boolean;
}

export const properties: Property[] = [
  {
    id: "1",
    name: "The Amber Suite",
    location: "Colombo 03",
    image: room1,
    pricePerSession: 2500,
    pricePerDay: 12000,
    privacyBadges: ["Discreet Entry", "No ID Storage"],
    rating: 4.8,
    available: true,
    lat: 6.9147,
    lng: 79.8586,
    verified: true,
    verificationRank: 5,
    registrationId: "AMB01",
    totalRoomsCount: 5,
    acRoomsCount: 3,
    nonAcRoomsCount: 2,
  },
  {
    id: "2",
    name: "Skyline Retreat",
    location: "Colombo 07",
    image: room2,
    pricePerSession: 3500,
    pricePerDay: 18000,
    privacyBadges: ["Private Parking", "Discreet Entry"],
    rating: 4.9,
    available: true,
    lat: 6.9110,
    lng: 79.8625,
    verified: true,
    verificationRank: 4,
    registrationId: "SKY02",
    totalRoomsCount: 10,
    acRoomsCount: 8,
    nonAcRoomsCount: 2,
  },
  {
    id: "3",
    name: "Garden Hideaway",
    location: "Kandy",
    image: room3,
    pricePerSession: 2000,
    pricePerDay: 9000,
    privacyBadges: ["No ID Storage", "Self Check-in"],
    rating: 4.7,
    available: true,
    lat: 7.2906,
    lng: 80.6337,
    verified: false,
    registrationId: "GRD03",
    totalRoomsCount: 4,
    acRoomsCount: 0,
    nonAcRoomsCount: 4,
  },
  {
    id: "4",
    name: "Panorama Penthouse",
    location: "Galle",
    image: room4,
    pricePerSession: 5000,
    pricePerDay: 25000,
    privacyBadges: ["Discreet Entry", "Private Parking", "No ID Storage"],
    rating: 5.0,
    available: true,
    lat: 6.0535,
    lng: 80.2210,
    verified: true,
    verificationRank: 5,
    registrationId: "PAN04",
    totalRoomsCount: 3,
    acRoomsCount: 3,
    nonAcRoomsCount: 0,
  },
];

export const initialRooms: Room[] = [
  { id: "r1", name: "Room 101", status: "available", hasAc: true },
  { id: "r2", name: "Room 102", status: "available", hasAc: false },
  { id: "r3", name: "Room 103", status: "available", hasAc: true },
  { id: "r4", name: "Room 201", status: "available", hasAc: false },
  { id: "r5", name: "Room 202", status: "available", hasAc: true },
  { id: "r6", name: "Room 203", status: "available", hasAc: false },
  { id: "r7", name: "Room 301", status: "available", hasAc: true },
  { id: "r8", name: "Room 302", status: "available", hasAc: false },
  { id: "r9", name: "Room 303", status: "available", hasAc: true },
];

export const sampleBookings: Booking[] = [
  {
    id: "b1",
    guestName: "Alex",
    phone: "+94 77 123 4567",
    arrivalTime: "2:00 PM",
    propertyId: "1",
    propertyName: "The Amber Suite",
    durationType: "short-time",
    status: "upcoming",
    createdAt: "2026-04-04T10:00:00Z",
  },
  {
    id: "b2",
    guestName: "Jordan",
    phone: "+94 71 987 6543",
    arrivalTime: "4:30 PM",
    propertyId: "2",
    propertyName: "Skyline Retreat",
    durationType: "full-day",
    status: "upcoming",
    createdAt: "2026-04-04T09:30:00Z",
  },
  {
    id: "b3",
    guestName: "Sam",
    phone: "+94 76 555 1234",
    arrivalTime: "6:00 PM",
    propertyId: "3",
    propertyName: "Garden Hideaway",
    durationType: "short-time",
    status: "checked-in",
    createdAt: "2026-04-04T08:15:00Z",
  },
];
