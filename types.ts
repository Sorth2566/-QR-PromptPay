
export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  price: number;
}

export interface SellerDetails {
  name: string;
  address: string;
  taxId: string;
  phone: string;
  promptPayId: string; // 0973215252
}

export interface CustomerDetails {
  name: string;
  address: string;
  taxId: string;
}

export interface InvoiceData {
  invoiceNumber: string;
  date: string;
  dueDate: string;
  seller: SellerDetails;
  customer: CustomerDetails;
  items: LineItem[];
  taxRate: number; // Percentage (e.g., 7 for 7%)
  notes: string;
}

export interface CustomerDatabaseEntry {
  name: string;
  address: string;
  taxId: string;
  phone: string;
  email: string;
  contactPerson: string;
  notes: string;
}
