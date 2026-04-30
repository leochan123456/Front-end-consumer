import { useState } from 'react';

export type Role = 'customer' | 'staff' | 'driver' | 'proxy';

export const PREDEFINED_CATEGORIES = [
  'Clothing',
  'Documents',
  'Electronics',
  'Gear',
  'Home & Kitchen',
  'Toys & Games',
  'Books',
  'Decor',
  'Tools',
  'Other'
];

export interface StorageBox {
  id: string;
  name: string;
  location: string;
  status: 'stored' | 'in-transit' | 'retrieved';
}

export interface InventoryItem {
  id: string;
  boxId: string;
  name: string;
  category: string;
  imageUrl?: string;
  visualPins?: VisualPin[];
}

export interface VisualPin {
  id: string;
  x: number;
  y: number;
  itemId: string; // the specific item ID tagged
  label: string;
}

export interface RetrievalRequest {
  id: string;
  itemId: string;
  boxId: string;
  customerId: string;
  proxyId?: string;
  status: 'pending' | 'in-transit' | 'ready';
  timestamp: string;
  shipMode?: 'box' | 'item';
  speed?: 'instant' | 'standard';
}

// Initial Mock Data
export const mockBoxes: StorageBox[] = [
  { id: 'box-101', name: 'Winter Clothes', location: 'Zone C, Aisle 4, Shelf 2', status: 'stored' },
  { id: 'box-102', name: 'Office Documents 2024', location: 'Zone A, Aisle 1, Shelf 3', status: 'stored' },
];

export const mockItems: InventoryItem[] = [
  { id: 'item-1', boxId: 'box-101', name: 'Blue winter jacket', category: 'Clothing' },
  { id: 'item-2', boxId: 'box-101', name: 'Ski goggles', category: 'Gear' },
  { id: 'item-3', boxId: 'box-102', name: 'Tax Returns', category: 'Documents' },
];

export const mockRequests: RetrievalRequest[] = [
  {
    id: 'req-900',
    itemId: 'item-1',
    boxId: 'box-101',
    customerId: 'user-1',
    status: 'in-transit',
    timestamp: new Date().toISOString(),
    shipMode: 'box',
    speed: 'instant'
  }
];
