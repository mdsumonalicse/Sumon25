

export interface Review {
    id: number;
    user: string;
    rating: number;
    comment: string;
    date: string;
    image?: string;
}

export interface MenuItem {
    id: string;
    label: string;
    view: string;
    icon?: string;
}

export interface ThemeConfig {
    siteName: string;
    primaryColor: string;
    secondaryColor: string;
    backgroundColor: string;
    textColor: string;
    headerBgColor: string;
    headerTextColor: string;
    footerBgColor: string;
    footerTextColor: string;
    productMargin: number;
    productPadding: number;
    borderRadius: number;
    fontSize: string;
    menuItems?: MenuItem[];
}

export interface AppConfig {
    latestVersion: string;
    downloadUrl: string;
    theme?: ThemeConfig;
}

export interface Product {
    id: string | number;
    title: string;
    price: number;
    originalPrice?: number;
    image: string;
    images?: string[];
    sold: number;
    rating?: number;
    reviews?: Review[]; 
    colors?: string[];
    categoryId?: string | number;
    subCategoryId?: string | number;
    description?: string;
    stock?: number; 
    views?: number; // Added views for analytics
}

export interface Category {
    id: string | number;
    name: string;
    icon: string;
}

export interface SubCategory {
    id: string | number;
    categoryId: string | number;
    name: string;
    image?: string;
}

export interface NavItem {
    id: string;
    label: string;
    icon: string;
    active?: boolean;
    badge?: number;
}

export interface CartItem extends Product {
    quantity: number;
    selectedColor?: string;
}

export interface Order {
    id: string;
    date: string;
    status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
    total: number;
    items: CartItem[];
    customerName?: string;
    customerPhone?: string;
    address?: string;
    userId?: string;
    shippingFee?: number;
    paymentMethod?: string;
    transactionId?: string;
}

export interface User {
    id: string | number;
    name: string;
    phone?: string;
    email: string;
    type: 'admin' | 'customer';
    orders: number;
    photoURL?: string;
    createdAt?: string;
}

export interface BannerSlide {
    id: string;
    title: string;
    subtitle: string;
    button: string;
    gradient: string;
    image?: string;
}

export interface QuickLink {
    id: string;
    title: string;
    subtitle: string;
    icon: string;
    color: string;
}
