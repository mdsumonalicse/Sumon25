



import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import HeroBanner from './components/HeroBanner';
import QuickLinks from './components/QuickLinks';
import CategoryList from './components/CategoryList';
import ProductGrid from './components/ProductGrid';
import BottomNav from './components/BottomNav';
import SplashScreen from './components/SplashScreen';
import CategoryScreen from './components/CategoryScreen';
import ProductDetail from './components/ProductDetail';
import AccountScreen from './components/AccountScreen';
import CartScreen from './components/CartScreen';
import CheckoutScreen from './components/CheckoutScreen';
import WishlistScreen from './components/WishlistScreen';
import OrdersScreen from './components/OrdersScreen';
import SearchScreen from './components/SearchScreen';
import AdminPanel from './components/AdminPanel';
import Footer from './components/Footer';
import { Product, CartItem, Order, User, BannerSlide, Category, SubCategory, QuickLink, AppConfig, ThemeConfig, MenuItem } from './types';
import { TRANSLATIONS, APP_VERSION } from './constants';

// Firebase Imports
import { db, auth, googleProvider } from './firebaseConfig';
import { collection, addDoc, updateDoc, deleteDoc, doc, query, orderBy, onSnapshot, setDoc, increment, writeBatch, where, getDoc, runTransaction } from 'firebase/firestore';
import { signInWithPopup, signOut, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth';

import { GoogleGenAI, Type } from "@google/genai";

// Capacitor Imports
import { App as CapacitorApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Capacitor } from '@capacitor/core';

// --- HELPER: Levenshtein Distance for Typos ---
const levenshteinDistance = (a: string, b: string): number => {
    const matrix = [];
    for (let i = 0; i <= b.length; i++) {
        matrix[i] = [i];
    }
    for (let j = 0; j <= a.length; j++) {
        matrix[0][j] = j;
    }
    for (let i = 1; i <= b.length; i++) {
        for (let j = 1; j <= a.length; j++) {
            if (b.charAt(i - 1) === a.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1,
                    Math.min(matrix[i][j - 1] + 1, matrix[i - 1][j] + 1)
                );
            }
        }
    }
    return matrix[b.length][a.length];
};

const App: React.FC = () => {
    const [isLoading, setIsLoading] = useState(true); // App Boot Loading
    const [isDataLoading, setIsDataLoading] = useState(true); // Content Loading (Skeleton)
    const [currentView, setCurrentView] = useState('home');
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [language, setLanguage] = useState<'English' | 'Bangla'>('English');
    
    // Platform Check & Banner State
    const isWeb = Capacitor.getPlatform() === 'web';
    const [showAppBanner, setShowAppBanner] = useState(true);
    
    // Ref for Back Button Listener
    const currentViewRef = useRef(currentView);
    
    // --- APP DATA STATE ---
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [subCategories, setSubCategories] = useState<SubCategory[]>([]); 
    const [orders, setOrders] = useState<Order[]>([]);
    const [bannerSlides, setBannerSlides] = useState<BannerSlide[]>([]);
    const [quickLinks, setQuickLinks] = useState<QuickLink[]>([]);
    const [browsingHistory, setBrowsingHistory] = useState<Product[]>([]);
    
    // --- USER STATE ---
    const [user, setUser] = useState<User | null>(null); // Custom User Object
    const [allUsers, setAllUsers] = useState<User[]>([]); // For Admin to manage users
    const [guestToken, setGuestToken] = useState<string>('');

    // Cart & Wishlist State
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [checkoutItems, setCheckoutItems] = useState<CartItem[]>([]);
    const [wishlistItems, setWishlistItems] = useState<Product[]>([]);

    // Search State
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<Product[]>([]);
    const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
    const [isAiSearching, setIsAiSearching] = useState(false);

    // Category Selection State
    const [targetCategory, setTargetCategory] = useState<string | number>('all');

    // --- TOAST STATE ---
    const [toast, setToast] = useState<{ message: string, show: boolean }>({ message: '', show: false });

    // --- APP CONFIG STATE ---
    const [appConfig, setAppConfig] = useState<AppConfig>({ 
        latestVersion: APP_VERSION, 
        downloadUrl: '',
        theme: {
            siteName: 'Sinha Hatbari',
            primaryColor: '#138596',
            secondaryColor: '#db2777',
            backgroundColor: '#f1f5f9',
            textColor: '#1f2937',
            headerBgColor: '#ffffff',
            headerTextColor: '#1f2937',
            footerBgColor: '#111827',
            footerTextColor: '#ffffff',
            productMargin: 12,
            productPadding: 12,
            borderRadius: 16,
            fontSize: '16px',
            menuItems: [
                { id: 'home', label: 'Home', view: 'home', icon: 'fas fa-home' },
                { id: 'category', label: 'Categories', view: 'category', icon: 'fas fa-th-large' },
                { id: 'cart', label: 'Cart', view: 'cart', icon: 'fas fa-shopping-cart' },
                { id: 'account', label: 'Account', view: 'account', icon: 'fas fa-user' },
            ]
        }
    });

    // Sync Ref with State
    useEffect(() => {
        currentViewRef.current = currentView;
    }, [currentView]);

    // --- NAVIGATION HELPER: Moved up for use in Auth ---
    const handleNavigate = (view: string) => {
        if (currentView === view) return;
        setCurrentView(view);
        window.history.pushState({ view }, '');
        if (view !== 'product_detail') setSelectedProduct(null);
        const container = document.querySelector('.app-container');
        if (container) container.scrollTop = 0;
    };

    // --- 0. HISTORY, BACK BUTTON & STATUS BAR HANDLING ---
    useEffect(() => {
        // Initialize history state on load
        window.history.replaceState({ view: 'home' }, '');

        const handlePopState = (event: PopStateEvent) => {
            if (event.state && event.state.view) {
                setCurrentView(event.state.view);
                // Clear selected product if leaving product detail
                if (event.state.view !== 'product_detail') {
                    setSelectedProduct(null);
                }
            } else {
                // Fallback to home if state is missing
                setCurrentView('home');
            }
        };

        window.addEventListener('popstate', handlePopState);

        // --- CAPACITOR CONFIG ---
        const setupCapacitor = async () => {
            if (Capacitor.getPlatform() !== 'web') {
                try {
                    // Configure Status Bar for Full Screen
                    await StatusBar.setStyle({ style: Style.Light });
                    await StatusBar.setOverlaysWebView({ overlay: true });

                    // Handle Hardware Back Button
                    await CapacitorApp.removeAllListeners();
                    CapacitorApp.addListener('backButton', ({ canGoBack }) => {
                        if (currentViewRef.current === 'home') {
                            // Exit App if on Home Screen
                            CapacitorApp.exitApp();
                        } else {
                            // Go Back in History if on other screens
                            window.history.back();
                        }
                    });
                } catch (e) {
                    console.log("Capacitor plugins not available or failed");
                }
            }
        };
        setupCapacitor();

        return () => {
            window.removeEventListener('popstate', handlePopState);
            if (Capacitor.getPlatform() !== 'web') {
                CapacitorApp.removeAllListeners();
            }
        };
    }, []);

    // --- 1. LOCAL STORAGE PERSISTENCE (Guest Mode & Browsing History) ---
    // Load Cart/Wishlist/GuestToken/History from LocalStorage on mount
    useEffect(() => {
        const savedCart = localStorage.getItem('skyBuyCart');
        const savedWishlist = localStorage.getItem('skyBuyWishlist');
        const savedHistory = localStorage.getItem('skyBuyHistory');
        const savedLanguage = localStorage.getItem('skyBuyLanguage');
        let token = localStorage.getItem('skyBuyGuestToken');

        if (!token) {
            token = 'guest_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            localStorage.setItem('skyBuyGuestToken', token);
        }
        setGuestToken(token);
        
        if (savedCart) setCartItems(JSON.parse(savedCart));
        if (savedWishlist) setWishlistItems(JSON.parse(savedWishlist));
        if (savedHistory) setBrowsingHistory(JSON.parse(savedHistory));
        if (savedLanguage) setLanguage(savedLanguage as 'English' | 'Bangla');
    }, []);

    // Save Cart to LocalStorage whenever it changes
    useEffect(() => {
        localStorage.setItem('skyBuyCart', JSON.stringify(cartItems));
    }, [cartItems]);

    // Save Wishlist to LocalStorage whenever it changes
    useEffect(() => {
        localStorage.setItem('skyBuyWishlist', JSON.stringify(wishlistItems));
    }, [wishlistItems]);

    // Save Language to LocalStorage
    useEffect(() => {
        localStorage.setItem('skyBuyLanguage', language);
    }, [language]);


    // --- 2. FIREBASE AUTH LISTENER ---
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                // Check if user exists in Firestore to get their Role
                const userRef = doc(db, "users", firebaseUser.uid);
                
                try {
                    const userSnap = await getDoc(userRef);
                    
                    if (userSnap.exists()) {
                        // Load existing user data (including correct role)
                        setUser({ id: userSnap.id, ...userSnap.data() } as User);
                    } else {
                        // Create new user document
                        const email = firebaseUser.email || '';
                        let phone = '';
                        // Detect if email is actually a phone number proxy
                        if (email.endsWith('@sinhahatbari.com')) {
                            phone = email.split('@')[0];
                        }
                        
                        // Default to customer, unless it's a master email
                        const role = (email === 'sinhahatbari@gmail.com' || email === '2231091067@uttarauniversity.edu.bd') ? 'admin' : 'customer';

                        const newUser: User = {
                            id: firebaseUser.uid,
                            name: firebaseUser.displayName || email.split('@')[0] || 'User',
                            email: email,
                            phone: phone,
                            type: role,
                            orders: 0,
                            createdAt: new Date().toISOString()
                        };
                        
                        // Only add photoURL if it exists (Firestore doesn't allow undefined)
                        if (firebaseUser.photoURL) {
                            newUser.photoURL = firebaseUser.photoURL;
                        }
                        
                        await setDoc(userRef, newUser);
                        setUser(newUser);
                    }
                } catch (error) {
                    console.error("Error fetching user data:", error);
                }
            } else {
                // User is signed out
                setUser(null);
            }
            
            // Authentication check is done, hide splash screen
            setIsLoading(false);
        });
        return () => unsubscribe();
    }, []);


    // --- 3. FIREBASE REAL-TIME DATA FETCHING ---
    useEffect(() => {
        setIsDataLoading(true);

        // Products Listener
        const unsubProducts = onSnapshot(collection(db, 'products'), (snapshot) => {
            const productsList = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as Product[];
            setProducts(productsList);
            // Data has arrived
            setIsDataLoading(false);
        }, (error) => {
            console.error("Error fetching products:", error);
            setIsDataLoading(false); // Stop loading even if error
        });

        // Categories Listener
        const unsubCategories = onSnapshot(collection(db, 'categories'), (snapshot) => {
            const categoriesList = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as Category[];
            setCategories(categoriesList);
        });

        // Sub Categories Listener
        const unsubSubCategories = onSnapshot(collection(db, 'subcategories'), (snapshot) => {
            const subList = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as SubCategory[];
            setSubCategories(subList);
        });

        // Banners Listener
        const unsubBanners = onSnapshot(collection(db, 'banners'), (snapshot) => {
            // Priority to doc.id (at the end) to override any ID in data
            const bannersList = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as any[]; 
            const formattedBanners: BannerSlide[] = bannersList.map((b, index) => ({
                id: String(b.id || index),
                title: b.title || '',
                subtitle: b.subtitle || '',
                button: b.button || 'Shop',
                gradient: b.gradient || 'from-blue-500 to-cyan-500',
                image: b.image
            }));
            
            // Sort by ID safely
            setBannerSlides(formattedBanners.sort((a,b) => {
                // If IDs are timestamps/numeric, sort numerically
                if (!isNaN(Number(a.id)) && !isNaN(Number(b.id))) {
                    return Number(a.id) - Number(b.id);
                }
                // Otherwise sort alphabetically
                return String(a.id).localeCompare(String(b.id));
            }));
        });

        // Quick Links Listener
        const unsubQuickLinks = onSnapshot(collection(db, 'quick_links'), (snapshot) => {
            const linksList = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as QuickLink[];
            setQuickLinks(linksList.sort((a,b) => a.id.localeCompare(b.id)));
        });

        // --- APP VERSION CHECKER ---
        const unsubConfig = onSnapshot(doc(db, 'config', 'settings'), (doc) => {
            if (doc.exists()) {
                const data = doc.data();
                const latestVersion = data.latestVersion || APP_VERSION;
                const downloadUrl = data.downloadUrl || '';
                const theme = data.theme || appConfig.theme;
                
                // Update App Config State for Admin Panel
                setAppConfig({ latestVersion, downloadUrl, theme });
            }
        });

        return () => {
            unsubProducts();
            unsubCategories();
            unsubSubCategories();
            unsubBanners();
            unsubQuickLinks();
            unsubConfig();
        };
    }, []);

    // --- 4. ORDERS LISTENER (Conditional) ---
    useEffect(() => {
        let q;
        
        if (user && user.type === 'admin') { // Check User Type for Admin access
             // Admin sees ALL orders
             q = query(collection(db, 'orders'), orderBy('date', 'desc'));
        } else if (user) {
             // Logged in User sees THEIR orders
             q = query(collection(db, 'orders'), where('userId', '==', user.id));
        } else if (guestToken) {
             // Guest sees THEIR orders
             q = query(collection(db, 'orders'), where('userId', '==', guestToken));
        } else {
             setOrders([]); 
             return; 
        }

        const unsubOrders = onSnapshot(q, (snapshot) => {
            const ordersList = snapshot.docs.map(doc => ({
                ...doc.data(),
                id: doc.id
            })) as Order[];
            setOrders(ordersList.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
        });

        return () => unsubOrders();
    }, [user, guestToken]);


    // --- 5. USERS LISTENER (Admin Only) ---
    useEffect(() => {
        if (user && user.type === 'admin') {
            const unsubUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
                const usersList = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                })) as User[];
                setAllUsers(usersList);
            });
            return () => unsubUsers();
        } else {
            setAllUsers([]);
        }
    }, [user]);

    // --- APPLY THEME ---
    useEffect(() => {
        if (appConfig.theme) {
            const root = document.documentElement;
            const theme = appConfig.theme;
            root.style.setProperty('--primary-color', theme.primaryColor);
            root.style.setProperty('--secondary-color', theme.secondaryColor);
            root.style.setProperty('--bg-color', theme.backgroundColor);
            root.style.setProperty('--text-color', theme.textColor);
            root.style.setProperty('--header-bg', theme.headerBgColor);
            root.style.setProperty('--header-text', theme.headerTextColor);
            root.style.setProperty('--footer-bg', theme.footerBgColor);
            root.style.setProperty('--footer-text', theme.footerTextColor);
            root.style.setProperty('--product-margin', `${theme.productMargin}px`);
            root.style.setProperty('--product-padding', `${theme.productPadding}px`);
            root.style.setProperty('--border-radius', `${theme.borderRadius}px`);
            root.style.setProperty('--font-size', theme.fontSize);
        }
    }, [appConfig.theme]);

    // --- AUTH ACTIONS ---
    const formatIdentifier = (identifier: string): string => {
        // If it looks like an email, return as is
        if (identifier.includes('@')) {
            return identifier;
        }
        // If it looks like a phone number (digits), append placeholder domain
        const cleanPhone = identifier.replace(/\D/g, '');
        if (cleanPhone.length > 5) {
            return `${cleanPhone}@sinhahatbari.com`;
        }
        return identifier;
    };

    const handleGoogleLogin = async () => {
        try {
            await signInWithPopup(auth, googleProvider);
            handleNavigate('home');
        } catch (error: any) {
            console.error("Google Login failed", error);
            if (error.code === 'auth/unauthorized-domain') {
                const domain = window.location.hostname;
                alert(`Configuration Error:\nThe domain "${domain}" is not authorized for Google Sign-In.\n\nPlease go to Firebase Console > Authentication > Settings > Authorized Domains and add this domain.`);
            } else {
                alert(`Login Failed: ${error.message}`);
            }
        }
    };

    const handleEmailSignUp = async (name: string, identifier: string, pass: string) => {
        try {
            const formattedEmail = formatIdentifier(identifier);
            const res = await createUserWithEmailAndPassword(auth, formattedEmail, pass);
            await updateProfile(res.user, { displayName: name });
            const phone = formattedEmail.endsWith('@sinhahatbari.com') ? identifier.replace(/\D/g, '') : '';
            
            // Create User Document will be handled by onAuthStateChanged listener to ensure consistency
            alert("Account created successfully!");
            handleNavigate('home');
        } catch (e: any) {
            alert(e.message);
        }
    };

    const handleEmailLogin = async (identifier: string, pass: string) => {
        try {
            const formattedEmail = formatIdentifier(identifier);
            await signInWithEmailAndPassword(auth, formattedEmail, pass);
            handleNavigate('home');
        } catch (e: any) {
            alert("Invalid email/phone or password");
        }
    };

    const handleGuestLogin = () => {
        const guestUser: User = {
            id: guestToken,
            name: 'Guest User',
            email: '',
            type: 'customer',
            orders: 0
        };
        setUser(guestUser);
        showToastNotification("Viewing as Guest");
    };

    const handleLogout = async () => {
        try {
            await signOut(auth);
            setUser(null);
            setOrders([]); 
            showToastNotification("Signed out successfully");
        } catch (error) {
            console.error("Logout failed", error);
        }
    };

    // --- HELPER: SHOW TOAST ---
    const showToastNotification = (message: string) => {
        setToast({ message, show: true });
        setTimeout(() => {
            setToast({ message: '', show: false });
        }, 3000);
    };


    const handleCategoryClick = (category: Category) => {
        setTargetCategory(category.id);
        handleNavigate('category');
    };

    const handleLoadDemoData = async () => {
        alert("Demo Data Load is disabled in production mode. Please use Admin Panel to add real data.");
    };

    const handleProductClick = (product: Product) => {
        // Update Browsing History
        setBrowsingHistory(prev => {
            const filtered = prev.filter(p => p.id !== product.id);
            const updated = [product, ...filtered].slice(0, 20); // Keep last 20 items
            localStorage.setItem('skyBuyHistory', JSON.stringify(updated));
            return updated;
        });

        // Analytics: Increment View Count in Background
        try {
            const productRef = doc(db, "products", String(product.id));
            updateDoc(productRef, { views: increment(1) });
        } catch (e) {
            // Silently fail for analytics if offline or error
            console.error("Analytics error:", e);
        }

        setSelectedProduct(product);
        setCurrentView('product_detail');
        window.history.pushState({ view: 'product_detail' }, '');
        const container = document.querySelector('.app-container');
        if (container) container.scrollTop = 0;
    };

    const handleBack = () => {
        if (window.history.length > 1) {
            window.history.back();
        } else {
            setCurrentView('home');
            window.history.replaceState({ view: 'home' }, '');
        }
    };

    const handleDeleteSlide = async (id: string) => {
        try {
            await deleteDoc(doc(db, "banners", id));
            showToastNotification("Slide deleted successfully");
        } catch (error: any) {
            console.error("Error deleting slide:", error);
            alert("Failed to delete slide: " + error.message);
        }
    };
    
    // Quick Link Handlers
    const handleUpdateQuickLink = async (link: QuickLink) => {
        try {
            await setDoc(doc(db, "quick_links", link.id), link);
            showToastNotification("Quick Link Saved");
        } catch(e: any) {
            console.error("Error saving quick link:", e);
            alert("Failed to save: " + e.message);
        }
    };
    
    const handleDeleteQuickLink = async (id: string) => {
        try {
            await deleteDoc(doc(db, "quick_links", id));
            showToastNotification("Quick Link Deleted");
        } catch(e: any) {
             console.error("Error deleting quick link:", e);
             alert("Failed to delete: " + e.message);
        }
    };

    // --- CART ACTIONS ---
    const handleAddToCart = (product: Product, color?: string, count: number = 1) => {
        setCartItems(prev => {
            const existing = prev.find(item => item.id === product.id && item.selectedColor === color);
            if (existing) {
                return prev.map(item => 
                    (item.id === product.id && item.selectedColor === color) 
                    ? { ...item, quantity: item.quantity + count } 
                    : item
                );
            }
            return [...prev, { ...product, quantity: count, selectedColor: color }];
        });
        showToastNotification("Added to Cart Successfully!");
    };

    const handleUpdateQuantity = (id: number | string, delta: number) => {
        setCartItems(prev => prev.map(item => {
            if (item.id === id) {
                const newQty = Math.max(1, item.quantity + delta);
                return { ...item, quantity: newQty };
            }
            return item;
        }));
    };

    const handleRemoveCartItem = (id: number | string) => {
        setCartItems(prev => prev.filter(item => item.id !== id));
    };

    // --- CHECKOUT ACTIONS ---
    const handleBuyNow = (product: Product, color?: string, count: number = 1) => {
        const item: CartItem = { ...product, quantity: count, selectedColor: color };
        setCheckoutItems([item]);
        setCurrentView('checkout');
        window.history.pushState({ view: 'checkout' }, '');
    };

    const handleCartCheckout = (items: CartItem[]) => {
        setCheckoutItems(items);
        setCurrentView('checkout');
        window.history.pushState({ view: 'checkout' }, '');
    };

    const handlePlaceOrder = async (customerData: any) => {
        try {
            // Retrieve shippingFee from customerData, default to 140 if missing
            const shippingFee = customerData.shippingFee || 140; 
            const paymentMethod = customerData.paymentMethod || 'cod';
            const transactionId = customerData.transactionId || '';

            // Generate Custom Order ID using Transaction
            const orderId = await runTransaction(db, async (transaction) => {
                const counterRef = doc(db, "counters", "orderCounter");
                const counterDoc = await transaction.get(counterRef);
                
                let newCount = 1;
                if (counterDoc.exists()) {
                    newCount = (counterDoc.data().current || 0) + 1;
                }
                
                transaction.set(counterRef, { current: newCount }, { merge: true });
                
                const year = new Date().getFullYear();
                // Format: sinhahatbariYYYY-0000X
                const formattedId = `sinhahatbari${year}-${String(newCount).padStart(5, '0')}`;
                return formattedId;
            });

            const rawOrderData = {
                date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
                status: 'Pending',
                total: checkoutItems.reduce((acc, item) => acc + (item.price * item.quantity), 0) + shippingFee,
                shippingFee: shippingFee,
                paymentMethod: paymentMethod,
                transactionId: transactionId,
                userId: user ? user.id : guestToken, 
                customerName: user ? user.name : customerData.name,
                customerPhone: customerData.phone,
                address: `${customerData.address}, ${customerData.upazila || ''}, ${customerData.city}, ${customerData.district}`.replace(/, ,/g, ','),
                note: customerData.note || '',
                items: [...checkoutItems]
            };

            const newOrderData = JSON.parse(JSON.stringify(rawOrderData));

            // Use setDoc with the custom ID
            await setDoc(doc(db, "orders", orderId), newOrderData);

            // Update product stock (sold count)
            checkoutItems.forEach(async (item) => {
                const productRef = doc(db, "products", String(item.id));
                await updateDoc(productRef, { sold: increment(item.quantity) });
            });
            
            setCartItems([]);
            setCheckoutItems([]);
            showToastNotification("Order Placed Successfully!");
            
            setCurrentView('orders'); 
            window.history.pushState({ view: 'orders' }, '');

        } catch (e) {
            console.error("Error adding order: ", e);
            alert("Failed to place order.");
        }
    };

    const handleCancelOrder = async (orderId: string) => {
        try {
            await updateDoc(doc(db, "orders", orderId), {
                status: 'Cancelled'
            });
            showToastNotification("Order Cancelled");
        } catch (e) {
            console.error("Error cancelling order", e);
            alert("Failed to cancel order");
        }
    };

    // --- WISHLIST ACTIONS ---
    const handleAddToWishlist = (product: Product) => {
        setWishlistItems(prev => {
            if (prev.find(p => p.id === product.id)) {
                showToastNotification("Already in Wishlist");
                return prev;
            }
            showToastNotification("Added to Wishlist");
            return [...prev, product];
        });
    };

    const handleRemoveFromWishlist = (id: number | string) => {
        setWishlistItems(prev => prev.filter(p => p.id !== id));
    };

    // --- SEARCH ---
    const handleSearch = async (query: string) => {
        setSearchQuery(query);
        const lowerQuery = query.toLowerCase().trim();

        if (!lowerQuery) {
            setSearchResults(products);
            setAiSuggestions([]);
            setCurrentView('search');
            window.history.pushState({ view: 'search' }, '');
            return;
        }

        // 1. Initial Local Search (Fast)
        const localResults = products.filter(product => {
            const cat = categories.find(c => String(c.id) === String(product.categoryId))?.name.toLowerCase() || '';
            const sub = subCategories.find(s => String(s.id) === String(product.subCategoryId))?.name.toLowerCase() || '';
            const title = product.title.toLowerCase();

            if (title.includes(lowerQuery) || cat.includes(lowerQuery) || sub.includes(lowerQuery)) {
                return true;
            }

            const queryWords = lowerQuery.split(' ').filter(w => w.length > 0);
            const productString = `${title} ${cat} ${sub}`;
            const productWords = productString.split(' ');

            const isFuzzyMatch = queryWords.every(qWord => {
                const allowedErrors = qWord.length > 6 ? 2 : qWord.length > 3 ? 1 : 0;
                return productWords.some(pWord => {
                    if (Math.abs(pWord.length - qWord.length) > allowedErrors) return false;
                    const dist = levenshteinDistance(qWord, pWord);
                    return dist <= allowedErrors;
                });
            });

            return isFuzzyMatch;
        });

        setSearchResults(localResults);
        setCurrentView('search');
        window.history.pushState({ view: 'search' }, '');

        // 2. AI Smart Search (Background)
        setIsAiSearching(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
            const response = await ai.models.generateContent({
                model: "gemini-3-flash-preview",
                contents: `You are an AI shopping assistant for "Smart Ecomarce", an e-commerce store in Bangladesh.
                The user is searching for: "${query}".
                
                Available Categories: ${categories.map(c => c.name).join(', ')}.
                Available Subcategories: ${subCategories.map(s => s.name).join(', ')}.
                
                Task:
                1. Understand the user's intent (e.g., if they search for "party dress", they might want "Women's Clothing" or "Saree").
                2. Suggest 3-5 alternative search terms or related products that might interest them.
                3. Identify which categories or subcategories are most relevant.
                
                Return the response in JSON format:
                {
                  "suggestions": ["term1", "term2", ...],
                  "relevantCategories": ["cat1", "cat2"],
                  "intent": "brief description of intent"
                }`,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
                            relevantCategories: { type: Type.ARRAY, items: { type: Type.STRING } },
                            intent: { type: Type.STRING }
                        }
                    }
                }
            });

            if (response.text) {
                const aiData = JSON.parse(response.text);
                setAiSuggestions(aiData.suggestions || []);

                // If local results are few, try to expand using AI's relevant categories
                if (localResults.length < 3 && aiData.relevantCategories?.length > 0) {
                    const expandedResults = products.filter(product => {
                        const cat = categories.find(c => String(c.id) === String(product.categoryId))?.name || '';
                        const sub = subCategories.find(s => String(s.id) === String(product.subCategoryId))?.name || '';
                        
                        return aiData.relevantCategories.some((rc: string) => 
                            cat.toLowerCase().includes(rc.toLowerCase()) || 
                            sub.toLowerCase().includes(rc.toLowerCase()) ||
                            rc.toLowerCase().includes(cat.toLowerCase())
                        );
                    });

                    // Merge and remove duplicates
                    const merged = [...localResults];
                    expandedResults.forEach(er => {
                        if (!merged.find(m => m.id === er.id)) merged.push(er);
                    });
                    setSearchResults(merged);
                }
            }
        } catch (error) {
            console.error("AI Search Error:", error);
        } finally {
            setIsAiSearching(false);
        }
    };

    const handleSubCategoryClick = (subCategory: SubCategory) => {
        setSearchQuery(subCategory.name);
        const results = products.filter(p => String(p.subCategoryId) === String(subCategory.id));
        setSearchResults(results);
        setCurrentView('search');
        window.history.pushState({ view: 'search' }, '');
    };

    // --- NEW: Handle "All [Category]" Click ---
    const handleViewCategoryProducts = (category: Category) => {
        setSearchQuery(category.name);
        const results = products.filter(p => String(p.categoryId) === String(category.id));
        setSearchResults(results);
        setCurrentView('search');
        window.history.pushState({ view: 'search' }, '');
    };

    // --- ADMIN ACTIONS ---
    const handleAddProduct = async (product: Product) => {
        try { 
            const { id, ...data } = product; 
            await addDoc(collection(db, "products"), data); 
            showToastNotification("Product added successfully!"); 
        } 
        catch (e: any) { 
            console.error("Error adding product:", e);
            // Alert user that the image might be too big if that's the likely cause
            alert("Error adding product: " + e.message + "\n\nLikely cause: Image size too large or network issue.");
        }
    };
    
    const handleUpdateProduct = async (product: Product) => {
        try { 
            const { id, ...data } = product; 
            if (!id) throw new Error("Product ID missing");
            await updateDoc(doc(db, "products", String(id)), data); 
            showToastNotification("Product Updated!"); 
        } 
        catch (e: any) { 
            console.error("Error updating product:", e);
            alert("Error updating product: " + e.message);
        }
    };

    const handleDeleteProduct = async (id: number | string) => {
        try { await deleteDoc(doc(db, "products", String(id))); showToastNotification("Deleted!"); } 
        catch (e) { console.error(e); }
    };
    const handleAddCategory = async (cat: Category) => {
        try { const { id, ...data } = cat; await addDoc(collection(db, "categories"), data); alert("Category added!"); } 
        catch (e) { console.error(e); }
    };
    const handleUpdateCategory = async (cat: Category) => {
        try { const { id, ...data } = cat; await updateDoc(doc(db, "categories", String(id)), data); alert("Updated!"); } 
        catch (e) { console.error(e); }
    };
    const handleDeleteCategory = async (id: number | string) => {
        try { await deleteDoc(doc(db, "categories", String(id))); alert("Deleted!"); } 
        catch (e) { console.error(e); }
    };
    const handleAddSubCategory = async (sub: SubCategory) => {
        try { const { id, ...data } = sub; await addDoc(collection(db, "subcategories"), data); alert("Sub Added!"); } 
        catch (e) { console.error(e); }
    };
    const handleUpdateSubCategory = async (sub: SubCategory) => {
        try { const { id, ...data } = sub; await updateDoc(doc(db, "subcategories", String(id)), data); alert("Updated!"); } 
        catch (e) { console.error(e); }
    };
    const handleDeleteSubCategory = async (id: number | string) => {
        try { await deleteDoc(doc(db, "subcategories", String(id))); alert("Deleted!"); } 
        catch (e) { console.error(e); }
    };
    const handleUpdateOrderStatus = async (id: string, status: Order['status']) => {
        try { await updateDoc(doc(db, "orders", id), { status }); } catch (e) { console.error(e); }
    };
    const handleUpdateSlide = async (slide: BannerSlide) => {
        try { 
            // Use setDoc to support both create (with specific ID) and update
            // Sanitize slide object to remove undefined fields which crash Firestore
            const safeSlide = JSON.parse(JSON.stringify(slide));
            await setDoc(doc(db, "banners", slide.id), safeSlide); 
            showToastNotification("Banner Saved Successfully");
        } catch (e: any) { 
            console.error(e);
            alert("Failed to save banner: " + e.message);
        }
    };
    const handleUpdateUserRole = async (userId: string, newRole: 'admin' | 'customer') => {
        try {
            await updateDoc(doc(db, "users", userId), { type: newRole });
            alert(`User role updated to ${newRole}`);
        } catch (e) {
            console.error(e);
            alert("Failed to update user role");
        }
    };
    const handleUpdateAppConfig = async (version: string, url: string, theme?: ThemeConfig) => {
        try {
            const updateData: any = { latestVersion: version, downloadUrl: url };
            if (theme) updateData.theme = theme;
            await setDoc(doc(db, 'config', 'settings'), updateData, { merge: true });
            showToastNotification("Settings Updated Successfully!");
        } catch(e: any) {
            alert("Error updating settings: " + e.message);
        }
    };

    // Filter products
    const menProducts = products.filter(p => p.categoryId == 4 || p.categoryId == 1).slice(0, 4);
    const womenProducts = products.filter(p => p.categoryId == 5 || p.categoryId == 2 || p.categoryId == 3).slice(0, 4);
    const beautyProducts = products.filter(p => p.categoryId == 8).slice(0, 2);

    const isFullePage = ['admin', 'account'].includes(currentView);

    return (
        <div className={`app-container w-full bg-[#f1f5f9] h-screen relative ${isFullePage ? 'overflow-hidden' : 'overflow-y-auto no-scrollbar'}`}>
            {isLoading ? <SplashScreen /> : (
                <>
                    {/* App Download Banner (Web Only) */}
                    {isWeb && showAppBanner && !isFullePage && (
                        <div className="bg-[#111827] text-white py-2 px-3 flex items-center justify-between relative z-[60] shadow-md">
                            <div className="flex items-center gap-3">
                                 <button 
                                    onClick={() => setShowAppBanner(false)}
                                    className="text-gray-400 hover:text-white"
                                 >
                                    <i className="fas fa-times"></i>
                                 </button>
                                 <div className="flex flex-col">
                                     <p className="text-sm font-black text-[#138596] tracking-tighter italic">Smart Ecomarce</p>
                                     <p className="text-[10px] text-gray-400">Shop faster on the app</p>
                                 </div>
                            </div>
                            {appConfig.downloadUrl && (
                                <a 
                                    href={appConfig.downloadUrl} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="bg-[#138596] hover:bg-[#0e6b7a] text-white text-xs font-bold px-4 py-1.5 rounded-full transition-colors"
                                >
                                    INSTALL
                                </a>
                            )}
                        </div>
                    )}

                    {/* Header is now visible on all pages except admin */}
                    {!isFullePage && (
                        <Header 
                            showBack={currentView !== 'home'} 
                            onBack={handleBack} 
                            onSearch={handleSearch} 
                            language={language}
                            onNavigate={(view) => {
                                if (view === 'category') setTargetCategory('all');
                                handleNavigate(view);
                            }}
                            currentView={currentView}
                            cartCount={cartItems.length}
                            theme={appConfig.theme}
                        />
                    )}
                    
                    <main className={`${currentView === 'home' ? 'block' : 'hidden'} w-full`}>
                        <HeroBanner slides={bannerSlides} loading={isDataLoading} />
                        <div className="space-y-6 md:space-y-10 py-4 md:py-8">
                            <QuickLinks links={quickLinks} />
                            
                            <CategoryList 
                                categories={categories} 
                                onViewAll={() => { setTargetCategory('all'); handleNavigate('category'); }} 
                                onCategoryClick={handleCategoryClick}
                                loading={isDataLoading}
                            />
                            
                            {/* Always show grids if loading, or if they have products */}
                            {(isDataLoading || menProducts.length > 0) && (
                                <ProductGrid 
                                    title="Men's Collection" 
                                    products={menProducts} 
                                    onProductClick={handleProductClick} 
                                    onAddToCart={(p) => handleAddToCart(p, undefined, 1)} 
                                    onViewAll={() => handleSearch("Men")}
                                    icon="fas fa-tshirt" 
                                    iconColor="text-blue-500" 
                                    scrollable={true} 
                                    loading={isDataLoading}
                                />
                            )}
                            {(isDataLoading || womenProducts.length > 0) && (
                                <ProductGrid 
                                    title="Ladies Corner" 
                                    products={womenProducts} 
                                    onProductClick={handleProductClick} 
                                    onAddToCart={(p) => handleAddToCart(p, undefined, 1)} 
                                    onViewAll={() => handleSearch("Women")}
                                    icon="fas fa-female" 
                                    iconColor="text-pink-500" 
                                    scrollable={true} 
                                    loading={isDataLoading}
                                />
                            )}
                            {(isDataLoading || beautyProducts.length > 0) && (
                                <ProductGrid 
                                    title="Beauty & Care" 
                                    products={beautyProducts} 
                                    onProductClick={handleProductClick} 
                                    onAddToCart={(p) => handleAddToCart(p, undefined, 1)} 
                                    onViewAll={() => handleSearch("Beauty")}
                                    icon="fas fa-magic" 
                                    iconColor="text-purple-500" 
                                    scrollable={true} 
                                    loading={isDataLoading}
                                />
                            )}
                            
                            <ProductGrid 
                                title="You May Love" 
                                products={products} 
                                onProductClick={handleProductClick} 
                                onAddToCart={(p) => handleAddToCart(p, undefined, 1)} 
                                onViewAll={() => handleSearch("")}
                                icon="fas fa-heart" 
                                iconColor="text-red-500 animate-pulse" 
                                scrollable={false} 
                                loading={isDataLoading}
                            />
                        </div>
                        <Footer />
                    </main>

                    {currentView === 'category' && (
                        <CategoryScreen 
                            categories={categories} 
                            subCategories={subCategories} 
                            onSubCategoryClick={handleSubCategoryClick}
                            onCategoryProductClick={handleViewCategoryProducts}
                            initialCategory={targetCategory}
                        />
                    )}
                    
                    {currentView === 'account' && (
                        <AccountScreen 
                            user={user}
                            products={products}
                            browsingHistory={browsingHistory}
                            onProductClick={handleProductClick}
                            onLoginGoogle={handleGoogleLogin}
                            onLoginEmail={handleEmailLogin}
                            onSignUpEmail={handleEmailSignUp}
                            onGuestLogin={handleGuestLogin}
                            onLogout={handleLogout}
                            onBack={handleBack} 
                            onNavigate={handleNavigate}
                            language={language}
                            setLanguage={setLanguage}
                            latestVersion={appConfig.latestVersion}
                            updateUrl={appConfig.downloadUrl}
                        />
                    )}

                    {currentView === 'admin' && (
                        <AdminPanel 
                            products={products} orders={orders} users={allUsers} slides={bannerSlides} quickLinks={quickLinks}
                            categories={categories} subCategories={subCategories}
                            appConfig={appConfig}
                            onAddProduct={handleAddProduct} onUpdateProduct={handleUpdateProduct} onDeleteProduct={handleDeleteProduct}
                            onUpdateOrder={handleUpdateOrderStatus} onUpdateSlide={handleUpdateSlide} onDeleteSlide={handleDeleteSlide}
                            onUpdateQuickLink={handleUpdateQuickLink} onDeleteQuickLink={handleDeleteQuickLink}
                            onAddCategory={handleAddCategory} onUpdateCategory={handleUpdateCategory} onDeleteCategory={handleDeleteCategory}
                            onAddSubCategory={handleAddSubCategory} onUpdateSubCategory={handleUpdateSubCategory} onDeleteSubCategory={handleDeleteSubCategory}
                            onUpdateUserRole={handleUpdateUserRole} onUpdateAppConfig={handleUpdateAppConfig}
                            onLoadDemoData={handleLoadDemoData} onBack={() => handleNavigate('home')}
                        />
                    )}

                    {currentView === 'cart' && <CartScreen cartItems={cartItems} onBack={handleBack} onUpdateQuantity={handleUpdateQuantity} onRemoveItem={handleRemoveCartItem} onCheckout={handleCartCheckout} language={language} />}
                    
                    {currentView === 'checkout' && (
                        <CheckoutScreen 
                            items={checkoutItems} 
                            user={user} 
                            onBack={handleBack} 
                            onPlaceOrder={handlePlaceOrder} 
                            language={language}
                        />
                    )}

                    {currentView === 'wishlist' && <WishlistScreen items={wishlistItems} onProductClick={handleProductClick} onRemoveItem={handleRemoveFromWishlist} onBack={handleBack} />}
                    {currentView === 'orders' && <OrdersScreen orders={orders} onBack={handleBack} onCancelOrder={handleCancelOrder} />}
                    {currentView === 'search' && (
                        <SearchScreen 
                            query={searchQuery} 
                            results={searchResults} 
                            aiSuggestions={aiSuggestions}
                            isSearching={isAiSearching}
                            onProductClick={handleProductClick} 
                            onAddToCart={(p) => handleAddToCart(p, undefined, 1)} 
                            onBack={handleBack} 
                            onSuggestionClick={(suggestion) => handleSearch(suggestion)}
                        />
                    )}
                    {currentView === 'product_detail' && selectedProduct && (
                        <ProductDetail 
                            product={selectedProduct} 
                            allProducts={products}
                            onBack={handleBack} 
                            onProductClick={handleProductClick} 
                            onAddToCart={handleAddToCart} 
                            onBuyNow={handleBuyNow} 
                            onAddToWishlist={handleAddToWishlist} 
                            language={language} 
                        />
                    )}

                    {!['product_detail', 'checkout', 'admin'].includes(currentView) && (
                        <BottomNav 
                            currentView={currentView} 
                            onNavigate={(view) => {
                                if (view === 'category') setTargetCategory('all');
                                handleNavigate(view);
                            }} 
                            cartCount={cartItems.length} 
                            language={language} 
                        />
                    )}

                    {/* Toast Notification - Updated Style */}
                    <div className={`fixed bottom-24 left-1/2 -translate-x-1/2 bg-[#1f2937] text-white px-5 py-2.5 rounded-full shadow-2xl transition-all duration-300 z-[100] flex items-center gap-3 border border-gray-700/50 ${toast.show ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-10 opacity-0 scale-90 pointer-events-none'}`}>
                         <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center shadow-lg shadow-green-500/30">
                            <i className="fas fa-check text-[10px] text-white font-bold"></i>
                         </div>
                         <span className="text-xs font-semibold tracking-wide whitespace-nowrap">{toast.message}</span>
                    </div>
                </>
            )}
        </div>
    );
};

export default App;