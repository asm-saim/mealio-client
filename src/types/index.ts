import type { FoodCategory } from "@/constants/food";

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