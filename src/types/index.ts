
import type { FoodCategory } from "@/constants/food";
import type {
  BookingStatus,
  PaymentStatus,
  Role,
  TransactionStatus,
} from "@/constants/statuses";

export interface PageMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiItem<T> {
  success: boolean;
  data: T;
}

export interface ApiList<T> {
  success: boolean;
  data: T[];
  meta: PageMeta;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  packageCount?: number;
}

export interface PackageCardData {
  _id: string;
  name: string;
  description: string;
  image: string;
  pricePerPerson: number;
  minGuests: number;
  menuItemCount: number;
  isFeatured: boolean;
  category?: { _id: string; name: string; slug: string };
}

export interface MenuItem {
  _id: string;
  name: string;
  description: string;
  category: FoodCategory;
  image?: string;
}

export interface PackageDetail {
  _id: string;
  name: string;
  description: string;
  image: string;
  gallery: string[];
  pricePerPerson: number;
  minGuests: number;
  additionalInfo?: string;
  menuItems: MenuItem[];
  category: { name: string; slug: string } | null;
  manager: {
    name: string;
    businessName: string;
    businessDescription: string | null;
    businessImage: string | null;
    address: string | null;
  } | null;
}

export interface Testimonial {
  _id: string;
  customerName: string;
  customerImage?: string;
  rating: number;
  comment: string;
  packageName?: string;
}

export interface PublicStats {
  partners: number;
  packages: number;
  dishes: number;
  categories: number;
}

// Booking and notification types

export interface StatusHistoryEntry {
  status: BookingStatus;
  at: string;
}

export interface BookingListItem {
  _id: string;
  packageId: string;
  packageName: string;
  packageImage: string;
  customerName: string;
  contactPhone: string;
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
}

export interface BookingDetail {
  _id: string;
  packageId: string;
  packageSnapshot: {
    name: string;
    image: string;
    category: string;
    pricePerPerson: number;
    minGuests: number;
    menuItems: MenuItem[];
  };
  customerName: string;
  customerEmail: string;
  contactPhone: string;
  eventType: string;
  eventDate: string;
  location: string;
  guestCount: number;
  specialRequirements?: string;
  rejectionReason?: string;
  completedAt?: string;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  statusHistory: StatusHistoryEntry[];
  createdAt: string;
  manager: {
    businessName: string;
    phone: string | null;
    address: string | null;
  } | null;
  payment: BookingPayment | null;
  cancelReason?: string;
  flagged?: boolean;
  adminNote?: string;
}

export interface BookingPayment {
  transactionId: string;
  status: TransactionStatus;
  method: string;
  methodDetail?: string;
  amount: number;
  paidAt?: string;
  receiptUrl?: string;
}

export interface AppNotification {
  _id: string;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface ManagerPackageRow extends PackageCardData {
  visibility: "published" | "hidden";
  createdAt: string;
}

export interface ManagerPackageDoc {
  _id: string;
  name: string;
  description: string;
  categoryId: string;
  image: string;
  gallery: string[];
  pricePerPerson: number;
  minGuests: number;
  additionalInfo?: string;
  visibility: "published" | "hidden";
  menuItems: MenuItem[];
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  image: string | null;
  phone: string;
  role: Role;
  createdAt: string | null;
  business: {
    businessName: string;
    businessDescription: string;
    businessPhone: string;
    businessAddress: string;
    businessImage: string | null;
  } | null;
}

// Payment and transaction types

export interface TransactionRow {
  _id: string;
  transactionId: string;
  bookingId: string;
  packageName: string;
  customerName: string;
  amount: number;
  currency: string;
  method: string;
  methodDetail?: string;
  status: TransactionStatus;
  failureReason?: string;
  paidAt?: string;
  createdAt: string;
}

export interface TransactionDetail extends TransactionRow {
  customerEmail?: string;
  receiptUrl?: string;
}

export interface PaymentSummary {
  totalReceived: number;
  successfulTransactions: number;
  pendingAmount: number;
  awaitingCount: number;
}

export interface VerifyResult {
  status: "paid" | "processing" | "incomplete" | "failed" | "refunded";
  transactionId: string;
  bookingId: string;
  amount: number;
  method?: string;
  methodDetail?: string;
  receiptUrl?: string;
  paidAt?: string;
}

export interface AdminUserRow {
  _id: string;
  name: string;
  email: string;
  image?: string | null;
  phone?: string;
  role: Role;
  isActive: boolean;
  createdAt?: string;
  businessName?: string;
  bookingCount: number;
  packageCount: number;
}

export interface LookupUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: Role;
  isActive: boolean;
}

export interface AdminUserDetail {
  id: string;
  name: string;
  email: string;
  image: string | null;
  phone: string;
  role: Role;
  isActive: boolean;
  emailVerified: boolean;
  createdAt: string | null;
  business: {
    businessName: string;
    businessDescription: string;
    businessPhone: string;
    businessAddress: string;
    businessImage: string | null;
  } | null;
  stats: { bookings: number; completed: number; packages: number; published: number; paidTotal: number };
}

export interface ManagerOption {
  id: string;
  name: string;
}

export interface AdminPackageRow {
  _id: string;
  name: string;
  image: string;
  pricePerPerson: number;
  minGuests: number;
  visibility: "published" | "hidden";
  isFeatured: boolean;
  ownerSuspended?: boolean;
  menuItemCount: number;
  managerId: string;
  managerName?: string;
  category?: { _id: string; name: string; slug: string };
  createdAt: string;
}

export interface AdminBookingRow extends BookingListItem {
  managerName?: string;
  flagged?: boolean;
  adminNote?: string;
}

export interface AdminTransactionRow extends TransactionRow {
  managerName?: string;
}

export interface TransactionsSummary {
  totalRevenue: number;
  paidCount: number;
  pendingCount: number;
  failedCount: number;
  refundedCount: number;
  refundedAmount: number;
  awaitingAmount: number;
  awaitingCount: number;
}

export interface MonthPoint {
  month: string;
  label: string;
  fullLabel: string;
  amount: number;
  bookings: number;
}

export interface StatusCount {
  status: BookingStatus;
  count: number;
}

export interface PopularPackage {
  packageId: string;
  name: string;
  image: string;
  bookings: number;
  guests: number;
  revenue: number;
}

export interface ManagerBookingStat {
  managerId: string;
  name: string;
  bookings: number;
  completed: number;
  revenue: number;
}

export interface AwaitingBooking extends BookingListItem {
  managerName?: string;
  completedAt?: string;
}

export interface CustomerAnalytics {
  stats: {
    totalBookings: number;
    pending: number;
    confirmed: number;
    completed: number;
    totalPaid: number;
    paymentsMade: number;
    awaitingCount: number;
    awaitingAmount: number;
  };
  statusDistribution: StatusCount[];
  monthly: MonthPoint[];
  recent: BookingListItem[];
}

export interface ManagerAnalytics {
  stats: {
    packages: number;
    publishedPackages: number;
    totalRequests: number;
    pending: number;
    confirmed: number;
    completed: number;
    revenue: number;
    successfulTransactions: number;
    awaitingCount: number;
    awaitingAmount: number;
  };
  statusDistribution: StatusCount[];
  monthly: MonthPoint[];
  popularPackages: PopularPackage[];
  recent: BookingListItem[];
}

export interface AdminAnalytics {
  stats: {
    customers: number;
    managers: number;
    activeManagers: number;
    packages: number;
    publishedPackages: number;
    totalBookings: number;
    completedEvents: number;
    revenue: number;
    successfulTransactions: number;
    awaitingCount: number;
    awaitingAmount: number;
  };
  statusDistribution: StatusCount[];
  monthly: MonthPoint[];
  popularPackages: PopularPackage[];
  bookingsPerManager: ManagerBookingStat[];
  awaiting: AwaitingBooking[];
  recent: AdminBookingRow[];
}

export interface ChatSuggestion {
  id: string;
  name: string;
  image: string;
  pricePerPerson: number;
  minGuests: number;
  category: string;
}
