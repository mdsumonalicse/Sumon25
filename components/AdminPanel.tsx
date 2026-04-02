import React, { useState, useEffect } from 'react';
import { Product, Order, User, BannerSlide, Category, SubCategory, QuickLink, CartItem, AppConfig, ThemeConfig, MenuItem } from '../types';
import { APP_VERSION } from '../constants';
import { auth } from '../firebaseConfig';
import { GoogleGenAI } from "@google/genai";
import SidebarContent from './SidebarContent';
import DesignPanel from './DesignPanel';

interface AdminPanelProps {
    products: Product[];
    orders: Order[];
    users: User[];
    slides: BannerSlide[];
    categories: Category[];
    subCategories: SubCategory[];
    quickLinks: QuickLink[];
    appConfig: AppConfig; 
    onAddProduct: (product: Product) => void;
    onUpdateProduct: (product: Product) => void;
    onDeleteProduct: (id: string | number) => void;
    onUpdateOrder: (orderId: string, status: Order['status']) => void;
    onUpdateSlide: (slide: BannerSlide) => void;
    onDeleteSlide: (id: string) => void;
    onUpdateQuickLink: (link: QuickLink) => void;
    onDeleteQuickLink: (id: string) => void;
    onAddCategory: (category: Category) => void;
    onUpdateCategory: (category: Category) => void;
    onDeleteCategory: (id: string | number) => void;
    onAddSubCategory: (subCategory: SubCategory) => void;
    onUpdateSubCategory: (subCategory: SubCategory) => void;
    onDeleteSubCategory: (id: string | number) => void;
    onUpdateUserRole: (userId: string, newRole: 'admin' | 'customer') => void;
    onUpdateAppConfig: (version: string, url: string, theme?: ThemeConfig) => void;
    onLoadDemoData: () => void;
    onBack: () => void;
}

// Helper to resize/compress image to avoid Firestore limits
const processImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            img.src = event.target?.result as string;
        };
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 1024; 
            const MAX_HEIGHT = 1024;
            
            let width = img.width;
            let height = img.height;
            
            if (width > height) {
                if (width > MAX_WIDTH) {
                    height *= MAX_WIDTH / width;
                    width = MAX_WIDTH;
                }
            } else {
                if (height > MAX_HEIGHT) {
                    width *= MAX_HEIGHT / height;
                    height = MAX_HEIGHT;
                }
            }

            canvas.width = width;
            canvas.height = height;

            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.drawImage(img, 0, 0, width, height);
                const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
                resolve(dataUrl);
            } else {
                reject(new Error("Canvas context failed"));
            }
        };
        reader.onerror = (error) => reject(error);
    });
};

/* --- ORDER DETAILS MODAL --- */
const OrderDetailsModal: React.FC<{ order: Order; onClose: () => void; onUpdateStatus: (id: string, status: Order['status']) => void }> = ({ order, onClose, onUpdateStatus }) => {
    const shippingFee = order.shippingFee || 60;
    const subTotal = order.total - shippingFee;

    const handlePrintInvoice = () => {
        const printWindow = window.open('', '_blank');
        if (!printWindow) return;
        
        const invoiceHtml = `
            <html>
                <head>
                    <title>Invoice - ${order.id}</title>
                    <style>
                        body { font-family: sans-serif; padding: 40px; color: #333; }
                        .header { display: flex; justify-content: space-between; border-bottom: 2px solid #eee; padding-bottom: 20px; }
                        .logo { font-size: 24px; font-bold: true; color: #138596; }
                        .info { margin-top: 30px; display: grid; grid-template-columns: 1fr 1fr; gap: 40px; }
                        table { width: 100%; border-collapse: collapse; margin-top: 40px; }
                        th { text-align: left; background: #f9f9f9; padding: 12px; border-bottom: 1px solid #eee; }
                        td { padding: 12px; border-bottom: 1px solid #eee; }
                        .totals { margin-top: 30px; text-align: right; }
                        .footer { margin-top: 50px; font-size: 12px; color: #999; text-align: center; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <div class="logo">Smart Ecomarce</div>
                        <div>
                            <h2 style="margin:0">INVOICE</h2>
                            <p style="margin:5px 0">Order ID: ${order.id}</p>
                            <p style="margin:5px 0">Date: ${new Date(order.date).toLocaleDateString()}</p>
                        </div>
                    </div>
                    <div class="info">
                        <div>
                            <h4 style="margin-bottom:10px">Shipping To:</h4>
                            <p style="margin:2px 0"><strong>${order.customerName}</strong></p>
                            <p style="margin:2px 0">${order.address}</p>
                            <p style="margin:2px 0">${order.customerPhone}</p>
                        </div>
                        <div>
                            <h4 style="margin-bottom:10px">Payment Details:</h4>
                            <p style="margin:2px 0">Method: ${order.paymentMethod}</p>
                            <p style="margin:2px 0">Status: ${order.status}</p>
                        </div>
                    </div>
                    <table>
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Price</th>
                                <th>Qty</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${order.items.map(item => `
                                <tr>
                                    <td>${item.title} ${item.selectedColor ? `(${item.selectedColor})` : ''}</td>
                                    <td>৳${item.price}</td>
                                    <td>${item.quantity}</td>
                                    <td>৳${item.price * item.quantity}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                    <div class="totals">
                        <p>Subtotal: ৳${subTotal}</p>
                        <p>Shipping: ৳${shippingFee}</p>
                        <h3 style="color:#db2777">Total: ৳${order.total}</h3>
                    </div>
                    <div class="footer">
                        <p>Thank you for shopping with Smart Ecomarce!</p>
                        <p>This is a computer generated invoice.</p>
                    </div>
                    <script>window.print();</script>
                </body>
            </html>
        `;
        printWindow.document.write(invoiceHtml);
        printWindow.document.close();
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-10">
                    <div>
                        <h3 className="font-bold text-lg text-gray-800">Order Details</h3>
                        <p className="text-xs text-gray-500 font-mono mt-0.5">{order.id}</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button onClick={handlePrintInvoice} className="h-8 px-3 rounded-full bg-[#138596] text-white flex items-center justify-center text-xs font-bold gap-2 shadow hover:bg-[#10707e] transition-colors">
                            <i className="fas fa-print"></i> Invoice / Print
                        </button>
                        <button onClick={onClose} className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-red-50 hover:text-red-500 transition-colors">
                            <i className="fas fa-times"></i>
                        </button>
                    </div>
                </div>
                <div className="p-6 space-y-6 flex-1 overflow-y-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                            <h4 className="text-[10px] font-bold text-gray-400 uppercase mb-3 tracking-wider">Customer Information</h4>
                            <div className="space-y-2">
                                <p className="text-sm font-bold text-gray-800">{order.customerName}</p>
                                <p className="text-sm text-gray-600 flex items-center gap-2"><i className="fas fa-phone text-xs text-gray-400"></i> {order.customerPhone}</p>
                                <p className="text-sm text-gray-600 flex items-start gap-2"><i className="fas fa-map-marker-alt text-xs text-gray-400 mt-1"></i> {order.address}</p>
                            </div>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                            <h4 className="text-[10px] font-bold text-gray-400 uppercase mb-3 tracking-wider">Order Status</h4>
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-gray-500">Payment Method</span>
                                    <span className="text-xs font-bold bg-blue-50 text-blue-600 px-2 py-1 rounded-md">{order.paymentMethod}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-gray-500">Order Date</span>
                                    <span className="text-xs font-bold text-gray-700">{new Date(order.date).toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-gray-500">Current Status</span>
                                    <span className={`text-xs font-bold px-2 py-1 rounded-md ${
                                        order.status === 'Delivered' ? 'bg-green-50 text-green-600' :
                                        order.status === 'Cancelled' ? 'bg-red-50 text-red-600' :
                                        'bg-orange-50 text-orange-600'
                                    }`}>{order.status}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div>
                        <h4 className="text-[10px] font-bold text-gray-400 uppercase mb-3 tracking-wider">Items Summary</h4>
                        <div className="space-y-3">
                            {order.items.map((item, idx) => (
                                <div key={idx} className="flex items-center gap-4 p-3 bg-white border border-gray-100 rounded-xl">
                                    <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                                        <img src={item.image} className="w-full h-full object-cover" alt="" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-bold text-gray-800 truncate">{item.title}</p>
                                        <p className="text-xs text-gray-500">Qty: {item.quantity} × ৳{item.price}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-bold text-gray-800">৳{item.price * item.quantity}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="bg-gray-50 p-6 border-t border-gray-200 rounded-b-xl">
                    <div className="flex flex-col md:flex-row gap-6 justify-between items-end">
                        <div className="w-full md:w-auto flex-1">
                            <label className="text-[10px] font-bold text-gray-500 uppercase mb-2 block">Update Status</label>
                            <select 
                                value={order.status} 
                                onChange={(e) => onUpdateStatus(order.id, e.target.value as Order['status'])} 
                                className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#138596]"
                            >
                                <option value="Pending">Pending</option>
                                <option value="Processing">Processing</option>
                                <option value="Shipped">Shipped</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Cancelled">Cancelled</option>
                            </select>
                        </div>
                        <div className="w-full md:w-64 space-y-2 text-right">
                            <div className="flex justify-between text-sm text-gray-500">
                                <span>Subtotal</span>
                                <span>৳{subTotal}</span>
                            </div>
                            <div className="flex justify-between text-sm text-gray-500">
                                <span>Shipping</span>
                                <span>৳{shippingFee}</span>
                            </div>
                            <div className="flex justify-between text-lg font-bold text-[#db2777] pt-2 border-t border-gray-200">
                                <span>Total</span>
                                <span>৳{order.total}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

/* --- PRODUCT MODAL --- */
const ProductModal: React.FC<{ 
    product: Product | null; 
    categories: Category[]; 
    subCategories: SubCategory[];
    onClose: () => void; 
    onSave: (p: Product) => void;
}> = ({ product, categories, subCategories, onClose, onSave }) => {
    const [formData, setFormData] = useState<Partial<Product>>(product ? {
        ...product,
        images: product.images || (product.image ? [product.image] : [])
    } : {
        title: '',
        price: 0,
        originalPrice: 0,
        description: '',
        image: '',
        images: [],
        categoryId: categories[0]?.id || 0,
        subCategoryId: 0,
        stock: 10,
        sold: 0,
        rating: 4.5,
        reviews: []
    });

    const [isProcessing, setIsProcessing] = useState(false);

    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setIsProcessing(true);
            try {
                const newImages: string[] = [...(formData.images || [])];
                for (let i = 0; i < e.target.files.length; i++) {
                    const base64 = await processImage(e.target.files[i]);
                    newImages.push(base64);
                }
                
                setFormData({ 
                    ...formData, 
                    images: newImages,
                    image: formData.image || newImages[0]
                });
            } catch (err) {
                console.error(err);
                alert("Image processing failed");
            }
            setIsProcessing(false);
        }
    };

    const removeImage = (index: number) => {
        const newImages = [...(formData.images || [])];
        const removedImage = newImages[index];
        newImages.splice(index, 1);
        
        let nextMainImage = formData.image;
        if (formData.image === removedImage) {
            nextMainImage = newImages.length > 0 ? newImages[0] : '';
        }

        setFormData({ 
            ...formData, 
            images: newImages,
            image: nextMainImage
        });
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl">
                <div className="p-6 border-b sticky top-0 bg-white z-10 flex justify-between items-center">
                    <h3 className="font-bold text-xl">{product ? 'Edit Product' : 'Add New Product'}</h3>
                    <button onClick={onClose} className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-red-50 hover:text-red-500"><i className="fas fa-times"></i></button>
                </div>
                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Product Title</label>
                            <input type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-[#138596]" placeholder="e.g. Premium Cotton T-Shirt" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Price (৳)</label>
                                <input type="number" value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-[#138596]" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Old Price (৳)</label>
                                <input type="number" value={formData.originalPrice} onChange={e => setFormData({...formData, originalPrice: Number(e.target.value)})} className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-[#138596]" />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Category</label>
                                <select value={formData.categoryId} onChange={e => setFormData({...formData, categoryId: e.target.value})} className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-[#138596]">
                                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Sub Category</label>
                                <select value={formData.subCategoryId} onChange={e => setFormData({...formData, subCategoryId: e.target.value})} className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-[#138596]">
                                    <option value={0}>None</option>
                                    {subCategories.filter(s => s.categoryId === formData.categoryId).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Description</label>
                            <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full p-3 border rounded-xl h-32 outline-none focus:ring-2 focus:ring-[#138596]" placeholder="Product details..."></textarea>
                        </div>
                    </div>
                    <div className="space-y-6">
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Product Images (Multiple)</label>
                            <div className="grid grid-cols-3 gap-2 mb-4">
                                {(formData.images || []).map((img, idx) => (
                                    <div key={idx} className="aspect-square relative rounded-lg overflow-hidden border group">
                                        <img src={img} className="w-full h-full object-cover" alt="" />
                                        <button 
                                            onClick={() => removeImage(idx)}
                                            className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-opacity z-20"
                                        >
                                            <i className="fas fa-times"></i>
                                        </button>
                                        {formData.image === img && (
                                            <div className="absolute bottom-0 inset-x-0 bg-[#138596]/80 text-white text-[8px] py-0.5 text-center font-bold z-10">MAIN</div>
                                        )}
                                        <button 
                                            onClick={() => setFormData({...formData, image: img})}
                                            className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-end justify-center pb-1 transition-opacity z-10"
                                        >
                                            <span className="text-[8px] text-white font-bold bg-black/40 px-1 rounded">Set Main</span>
                                        </button>
                                    </div>
                                ))}
                                <div className="aspect-square bg-gray-50 border-2 border-dashed rounded-lg flex flex-col items-center justify-center relative cursor-pointer hover:bg-gray-100 transition-colors">
                                    <i className="fas fa-plus text-gray-300"></i>
                                    <input type="file" accept="image/*" multiple onChange={handleImageChange} className="absolute inset-0 opacity-0 cursor-pointer" />
                                </div>
                            </div>
                            {isProcessing && <div className="flex items-center gap-2 text-xs text-[#138596] font-bold mb-4"><i className="fas fa-spinner animate-spin"></i> Processing images...</div>}
                        </div>
                        <button 
                            onClick={() => onSave(formData as Product)} 
                            className="w-full bg-[#138596] text-white py-4 rounded-2xl font-bold shadow-lg hover:bg-[#10707e] transition-all"
                        >
                            {product ? 'Update Product' : 'Add Product'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const AdminPanel: React.FC<AdminPanelProps> = ({ 
    products, orders, users, slides, quickLinks, categories, subCategories, appConfig,
    onAddProduct, onUpdateProduct, onDeleteProduct, onUpdateOrder,
    onUpdateSlide, onDeleteSlide, onUpdateQuickLink, onDeleteQuickLink,
    onAddCategory, onUpdateCategory, onDeleteCategory, onAddSubCategory, onUpdateSubCategory, onDeleteSubCategory,
    onUpdateUserRole, onUpdateAppConfig, onLoadDemoData, onBack 
}) => {
    const [mainMode, setMainMode] = useState<'sales' | 'design'>('sales');
    const [activeTab, setActiveTab] = useState<'dashboard' | 'orders' | 'products' | 'categories' | 'subcategories' | 'users' | 'website' | 'ai-tools' | 'app-update' | 'general' | 'colors' | 'layout' | 'menu' | 'typography'>('dashboard');
    const [isSidebarOpen, setSidebarOpen] = useState(false);

    // Design State
    const [designForm, setDesignForm] = useState<ThemeConfig>(appConfig.theme || {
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
        fontSize: '16px'
    });

    useEffect(() => {
        if (appConfig.theme) {
            setDesignForm(appConfig.theme);
        }
    }, [appConfig.theme]);
    
    // AI Image Generator State
    const [aiPrompt, setAiPrompt] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedImageUrl, setGeneratedImageUrl] = useState('');

    const handleGenerateAiImage = async () => {
        if (!aiPrompt) return;
        setIsGenerating(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: [{ parts: [{ text: `High resolution professional e-commerce product photography: ${aiPrompt}. White background, studio lighting, 4k.` }] }],
                config: { imageConfig: { aspectRatio: "1:1" } }
            });

            if (response.candidates?.[0]?.content?.parts) {
                for (const part of response.candidates[0].content.parts) {
                    if (part.inlineData) {
                        const base64Data = part.inlineData.data;
                        setGeneratedImageUrl(`data:image/png;base64,${base64Data}`);
                        break;
                    }
                }
            }
        } catch (error) {
            console.error("AI Generation failed:", error);
            alert("Failed to generate image. Please try again.");
        }
        setIsGenerating(false);
    };

    // Modal States
    const [showProductModal, setShowProductModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

    // Dashboard Stats
    const totalRevenue = orders.filter(o => o.status === 'Delivered').reduce((acc, o) => acc + o.total, 0);
    const pendingOrders = orders.filter(o => o.status === 'Pending').length;
    const totalProducts = products.length;
    const totalUsers = users.length;

    return (
        <div className="flex h-screen bg-gray-100 overflow-hidden font-sans">
            {/* Mobile Sidebar Overlay */}
            {isSidebarOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 lg:hidden" onClick={() => setSidebarOpen(false)}></div>
            )}

            {/* Sidebar */}
            <aside className={`fixed lg:static inset-y-0 left-0 w-72 flex flex-col bg-[#111827] flex-shrink-0 border-r border-gray-800 z-50 transition-transform duration-300 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
                <SidebarContent 
                    mainMode={mainMode}
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    setMainMode={setMainMode}
                    setSidebarOpen={setSidebarOpen}
                    onLoadDemoData={onLoadDemoData}
                    onBack={onBack}
                />
            </aside>

            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                <header className="bg-white shadow-sm flex items-center justify-between px-6 py-4 z-30">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-500"><i className="fas fa-bars text-xl"></i></button>
                        <h2 className="text-xl font-bold text-gray-800 capitalize">
                            {mainMode === 'sales' ? activeTab.replace('-', ' ') : `Design: ${activeTab.replace('-', ' ')}`}
                        </h2>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="text-right hidden sm:block">
                            <p className="text-xs font-bold text-gray-800">{auth.currentUser?.displayName || 'Admin User'}</p>
                            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Administrator</p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-[#138596] flex items-center justify-center text-white text-sm font-bold shadow-inner border-2 border-white">
                            {auth.currentUser?.displayName?.[0] || 'A'}
                        </div>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-4 md:p-8 no-scrollbar">
                    {mainMode === 'sales' ? (
                        <>
                            {activeTab === 'dashboard' && (
                                <div className="space-y-8 animate-fade-in">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                                        {[
                                            { label: 'Total Revenue', value: `৳${totalRevenue}`, icon: 'fas fa-coins', color: 'text-green-600', bg: 'bg-green-50' },
                                            { label: 'Pending Orders', value: pendingOrders, icon: 'fas fa-clock', color: 'text-orange-600', bg: 'bg-orange-50' },
                                            { label: 'Total Products', value: totalProducts, icon: 'fas fa-box', color: 'text-blue-600', bg: 'bg-blue-50' },
                                            { label: 'Total Users', value: totalUsers, icon: 'fas fa-users', color: 'text-purple-600', bg: 'bg-purple-50' },
                                        ].map((stat, i) => (
                                            <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-5">
                                                <div className={`w-14 h-14 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center text-2xl shadow-sm`}>
                                                    <i className={stat.icon}></i>
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{stat.label}</p>
                                                    <p className="text-2xl font-black text-gray-800">{stat.value}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                                    <div className="p-6 border-b flex justify-between items-center">
                                        <h3 className="font-bold text-gray-800">Recent Orders</h3>
                                        <button onClick={() => setActiveTab('orders')} className="text-xs font-bold text-[#138596]">View All</button>
                                    </div>
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left">
                                            <thead className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                                <tr>
                                                    <th className="px-6 py-4">Order ID</th>
                                                    <th className="px-6 py-4">Customer</th>
                                                    <th className="px-6 py-4">Total</th>
                                                    <th className="px-6 py-4">Status</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100">
                                                {orders.slice(0, 5).map(order => (
                                                    <tr key={order.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => setSelectedOrder(order)}>
                                                        <td className="px-6 py-4 text-xs font-mono text-gray-500">#{order.id.slice(-6)}</td>
                                                        <td className="px-6 py-4 text-sm font-bold text-gray-800">{order.customerName}</td>
                                                        <td className="px-6 py-4 text-sm font-bold text-[#db2777]">৳{order.total}</td>
                                                        <td className="px-6 py-4">
                                                            <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${
                                                                order.status === 'Delivered' ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'
                                                            }`}>{order.status}</span>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                                    <h3 className="font-bold text-gray-800 mb-6">Quick Actions</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <button onClick={() => { setEditingProduct(null); setShowProductModal(true); }} className="p-4 bg-gray-50 rounded-xl border hover:border-[#138596] transition-all text-left group">
                                            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-[#138596] shadow-sm mb-3 group-hover:bg-[#138596] group-hover:text-white transition-all">
                                                <i className="fas fa-plus"></i>
                                            </div>
                                            <p className="text-sm font-bold text-gray-800">Add Product</p>
                                            <p className="text-[10px] text-gray-500">List a new item</p>
                                        </button>
                                        <button onClick={() => setActiveTab('website')} className="p-4 bg-gray-50 rounded-xl border hover:border-[#138596] transition-all text-left group">
                                            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-[#138596] shadow-sm mb-3 group-hover:bg-[#138596] group-hover:text-white transition-all">
                                                <i className="fas fa-image"></i>
                                            </div>
                                            <p className="text-sm font-bold text-gray-800">Update Banner</p>
                                            <p className="text-[10px] text-gray-500">Change hero slides</p>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'orders' && (
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in">
                            <div className="p-6 border-b flex flex-col sm:flex-row justify-between items-center gap-4">
                                <h3 className="font-bold text-gray-800">Manage Orders ({orders.length})</h3>
                                <div className="flex gap-2 w-full sm:w-auto">
                                    <div className="relative flex-1 sm:w-64">
                                        <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs"></i>
                                        <input type="text" placeholder="Search by ID or Name..." className="w-full pl-9 pr-4 py-2 bg-gray-50 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-[#138596]" />
                                    </div>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                        <tr>
                                            <th className="px-6 py-4">Order ID</th>
                                            <th className="px-6 py-4">Date</th>
                                            <th className="px-6 py-4">Customer</th>
                                            <th className="px-6 py-4">Items</th>
                                            <th className="px-6 py-4">Total</th>
                                            <th className="px-6 py-4">Status</th>
                                            <th className="px-6 py-4">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {orders.map(order => (
                                            <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4 text-xs font-mono text-gray-500">#{order.id.slice(-8)}</td>
                                                <td className="px-6 py-4 text-xs text-gray-600">{new Date(order.date).toLocaleDateString()}</td>
                                                <td className="px-6 py-4">
                                                    <p className="text-sm font-bold text-gray-800">{order.customerName}</p>
                                                    <p className="text-[10px] text-gray-500">{order.customerPhone}</p>
                                                </td>
                                                <td className="px-6 py-4 text-xs text-gray-600">{order.items.length} items</td>
                                                <td className="px-6 py-4 text-sm font-bold text-[#db2777]">৳{order.total}</td>
                                                <td className="px-6 py-4">
                                                    <select 
                                                        value={order.status} 
                                                        onChange={(e) => onUpdateOrder(order.id, e.target.value as Order['status'])}
                                                        className={`text-[10px] font-bold px-2 py-1 rounded-lg border-none outline-none cursor-pointer ${
                                                            order.status === 'Delivered' ? 'bg-green-50 text-green-600' :
                                                            order.status === 'Cancelled' ? 'bg-red-50 text-red-600' :
                                                            'bg-orange-50 text-orange-600'
                                                        }`}
                                                    >
                                                        <option value="Pending">Pending</option>
                                                        <option value="Processing">Processing</option>
                                                        <option value="Shipped">Shipped</option>
                                                        <option value="Delivered">Delivered</option>
                                                        <option value="Cancelled">Cancelled</option>
                                                    </select>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <button onClick={() => setSelectedOrder(order)} className="w-8 h-8 rounded-lg bg-gray-100 text-gray-500 hover:bg-[#138596] hover:text-white transition-all">
                                                        <i className="fas fa-eye"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'products' && (
                        <div className="space-y-6 animate-fade-in">
                             <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                                <div>
                                    <h3 className="font-bold text-xl text-gray-800">Product Inventory</h3>
                                    <p className="text-xs text-gray-500">Manage your store's items and stock</p>
                                </div>
                                <button 
                                    onClick={() => { setEditingProduct(null); setShowProductModal(true); }} 
                                    className="bg-[#138596] text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-[#138596]/20 flex items-center gap-2"
                                >
                                    <i className="fas fa-plus"></i> Add New Product
                                </button>
                             </div>

                             <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                                {products.map(p => (
                                    <div key={p.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden group relative flex flex-col">
                                        <div className="aspect-square w-full bg-gray-50 relative overflow-hidden">
                                            <img src={p.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="" />
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                                <button onClick={() => { setEditingProduct(p); setShowProductModal(true); }} className="w-8 h-8 bg-white rounded-full text-blue-600 flex items-center justify-center shadow-lg"><i className="fas fa-edit"></i></button>
                                                <button onClick={() => onDeleteProduct(p.id)} className="w-8 h-8 bg-white rounded-full text-red-600 flex items-center justify-center shadow-lg"><i className="fas fa-trash"></i></button>
                                            </div>
                                        </div>
                                        <div className="p-3 flex-1 flex flex-col">
                                            <h4 className="text-xs font-bold text-gray-800 truncate mb-1">{p.title}</h4>
                                            <div className="mt-auto flex justify-between items-center">
                                                <p className="text-sm font-black text-[#db2777]">৳{p.price}</p>
                                                <p className="text-[10px] text-gray-400">Stock: {p.stock}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                             </div>
                        </div>
                    )}

                    {activeTab === 'categories' && (
                        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                                <h3 className="font-bold text-gray-800 mb-6">Add New Category</h3>
                                <form onSubmit={(e) => {
                                    e.preventDefault();
                                    const form = e.target as HTMLFormElement;
                                    const name = (form.elements.namedItem('name') as HTMLInputElement).value;
                                    const icon = (form.elements.namedItem('icon') as HTMLInputElement).value;
                                    onAddCategory({ id: Date.now(), name, icon });
                                    form.reset();
                                }} className="flex flex-col sm:flex-row gap-4">
                                    <input name="name" placeholder="Category Name" className="flex-1 p-3 border rounded-xl outline-none focus:ring-2 focus:ring-[#138596]" required />
                                    <input name="icon" placeholder="Icon URL" className="flex-1 p-3 border rounded-xl outline-none focus:ring-2 focus:ring-[#138596]" required />
                                    <button type="submit" className="bg-[#138596] text-white px-8 py-3 rounded-xl font-bold">Add</button>
                                </form>
                            </div>

                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                                <table className="w-full text-left">
                                    <thead className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                        <tr>
                                            <th className="px-6 py-4">Icon</th>
                                            <th className="px-6 py-4">Name</th>
                                            <th className="px-6 py-4">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {categories.map(cat => (
                                            <tr key={cat.id}>
                                                <td className="px-6 py-4"><img src={cat.icon} className="w-8 h-8 object-contain" alt=""/></td>
                                                <td className="px-6 py-4 font-bold text-gray-800">{cat.name}</td>
                                                <td className="px-6 py-4">
                                                    <button onClick={() => onDeleteCategory(cat.id)} className="text-red-500 hover:text-red-700"><i className="fas fa-trash"></i></button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'subcategories' && (
                        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                                <h3 className="font-bold text-gray-800 mb-6">Add New Sub Category</h3>
                                <form onSubmit={(e) => {
                                    e.preventDefault();
                                    const form = e.target as HTMLFormElement;
                                    const name = (form.elements.namedItem('name') as HTMLInputElement).value;
                                    const categoryId = (form.elements.namedItem('categoryId') as HTMLSelectElement).value;
                                    onAddSubCategory({ id: Date.now(), name, categoryId });
                                    form.reset();
                                }} className="flex flex-col sm:flex-row gap-4">
                                    <select name="categoryId" className="flex-1 p-3 border rounded-xl outline-none focus:ring-2 focus:ring-[#138596]" required>
                                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                    <input name="name" placeholder="Sub Category Name" className="flex-1 p-3 border rounded-xl outline-none focus:ring-2 focus:ring-[#138596]" required />
                                    <button type="submit" className="bg-[#138596] text-white px-8 py-3 rounded-xl font-bold">Add</button>
                                </form>
                            </div>

                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                                <table className="w-full text-left">
                                    <thead className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                        <tr>
                                            <th className="px-6 py-4">Category</th>
                                            <th className="px-6 py-4">Sub Category Name</th>
                                            <th className="px-6 py-4">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {subCategories.map(sub => (
                                            <tr key={sub.id}>
                                                <td className="px-6 py-4 text-xs font-bold text-gray-400">{categories.find(c => c.id === sub.categoryId)?.name || 'Unknown'}</td>
                                                <td className="px-6 py-4 font-bold text-gray-800">{sub.name}</td>
                                                <td className="px-6 py-4">
                                                    <button onClick={() => onDeleteSubCategory(sub.id)} className="text-red-500 hover:text-red-700"><i className="fas fa-trash"></i></button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'users' && (
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in">
                            <div className="p-6 border-b">
                                <h3 className="font-bold text-gray-800">User Management ({users.length})</h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                        <tr>
                                            <th className="px-6 py-4">User</th>
                                            <th className="px-6 py-4">Email</th>
                                            <th className="px-6 py-4">Joined</th>
                                            <th className="px-6 py-4">Role</th>
                                            <th className="px-6 py-4">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {users.map(user => (
                                            <tr key={user.id}>
                                                <td className="px-6 py-4 flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-500">
                                                        {user.name?.charAt(0) || 'U'}
                                                    </div>
                                                    <span className="text-sm font-bold text-gray-800">{user.name || 'No Name'}</span>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-600">{user.email}</td>
                                                <td className="px-6 py-4 text-sm text-gray-500">{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${user.type === 'admin' ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600'}`}>
                                                        {user.type}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <button 
                                                        onClick={() => onUpdateUserRole(String(user.id), user.type === 'admin' ? 'customer' : 'admin')}
                                                        className="text-xs font-bold text-[#138596] hover:underline"
                                                    >
                                                        Make {user.type === 'admin' ? 'Customer' : 'Admin'}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'website' && (
                        <div className="space-y-8 animate-fade-in">
                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                                <h3 className="font-bold text-gray-800 mb-6">Hero Banners</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {slides.map(slide => (
                                        <div key={slide.id} className="bg-gray-50 rounded-xl border overflow-hidden relative group">
                                            <img src={slide.image} className="w-full aspect-video object-cover" alt=""/>
                                            <div className="p-4">
                                                <p className="text-xs font-bold text-gray-800">{slide.title}</p>
                                                <button onClick={() => onDeleteSlide(slide.id)} className="absolute top-2 right-2 w-8 h-8 bg-white/90 rounded-full text-red-500 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center shadow-lg"><i className="fas fa-trash"></i></button>
                                            </div>
                                        </div>
                                    ))}
                                    <button 
                                        onClick={() => {
                                            const title = prompt("Banner Title:");
                                            const image = prompt("Image URL:");
                                            if(title && image) onUpdateSlide({ id: 'banner_' + Date.now(), title, image, subtitle: '', button: '', gradient: '' });
                                        }}
                                        className="aspect-video border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-gray-400 hover:border-[#138596] hover:text-[#138596] transition-all"
                                    >
                                        <i className="fas fa-plus text-2xl mb-2"></i>
                                        <span className="text-xs font-bold">Add Banner</span>
                                    </button>
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                                <h3 className="font-bold text-gray-800 mb-6">Quick Links</h3>
                                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
                                    {quickLinks.map(link => (
                                        <div key={link.id} className="bg-gray-50 p-4 rounded-xl border text-center relative group">
                                            <img src={link.icon} className="w-10 h-10 mx-auto mb-2 object-contain" alt=""/>
                                            <p className="text-[10px] font-bold text-gray-800">{link.title}</p>
                                            <button onClick={() => onDeleteQuickLink(link.id)} className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full text-[10px] opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"><i className="fas fa-times"></i></button>
                                        </div>
                                    ))}
                                    <button 
                                        onClick={() => {
                                            const title = prompt("Link Title:");
                                            const icon = prompt("Icon URL:");
                                            if(title && icon) onUpdateQuickLink({ id: 'link_' + Date.now(), title, icon, subtitle: '', color: '' });
                                        }}
                                        className="p-4 border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-gray-400 hover:border-[#138596] hover:text-[#138596] transition-all"
                                    >
                                        <i className="fas fa-plus mb-1"></i>
                                        <span className="text-[10px] font-bold">Add Link</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'ai-tools' && (
                        <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
                            <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 text-center">
                                <div className="w-20 h-20 bg-cyan-50 text-[#138596] rounded-full flex items-center justify-center text-4xl mx-auto mb-6">
                                    <i className="fas fa-wand-magic-sparkles"></i>
                                </div>
                                <h3 className="text-2xl font-bold text-gray-800 mb-2">High-Quality AI Image Generator</h3>
                                <p className="text-sm text-gray-500 mb-8">Generate professional 4K product photos with a simple prompt.</p>
                                
                                <div className="space-y-4">
                                    <textarea 
                                        value={aiPrompt}
                                        onChange={(e) => setAiPrompt(e.target.value)}
                                        placeholder="Describe your product (e.g. A luxury leather handbag in minimalist studio setting)"
                                        className="w-full p-4 border rounded-xl h-32 focus:ring-2 focus:ring-[#138596] outline-none"
                                    />
                                    <button 
                                        onClick={handleGenerateAiImage}
                                        disabled={isGenerating || !aiPrompt}
                                        className="w-full bg-[#138596] text-white py-3 rounded-xl font-bold shadow-lg disabled:bg-gray-400 flex items-center justify-center gap-2"
                                    >
                                        {isGenerating ? <><i className="fas fa-spinner animate-spin"></i> Generating...</> : <><i className="fas fa-bolt"></i> Generate High Quality Image</>}
                                    </button>
                                </div>

                                {generatedImageUrl && (
                                    <div className="mt-8 space-y-4">
                                        <div className="aspect-square w-full rounded-2xl overflow-hidden border shadow-lg">
                                            <img src={generatedImageUrl} className="w-full h-full object-cover" alt="Generated" />
                                        </div>
                                        <button 
                                            onClick={() => {
                                                const link = document.createElement('a');
                                                link.href = generatedImageUrl;
                                                link.download = `ai-product-${Date.now()}.png`;
                                                link.click();
                                            }}
                                            className="bg-gray-100 text-gray-800 px-6 py-2 rounded-full font-bold text-sm"
                                        >
                                            <i className="fas fa-download mr-2"></i> Download HD Image
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'app-update' && (
                        <div className="max-w-xl mx-auto animate-fade-in">
                            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-2xl mb-6">
                                    <i className="fas fa-mobile-alt"></i>
                                </div>
                                <h3 className="text-xl font-bold text-gray-800 mb-2">App Update Settings</h3>
                                <p className="text-sm text-gray-500 mb-8">Control the latest version and download URL for your mobile app.</p>
                                
                                <form onSubmit={(e) => {
                                    e.preventDefault();
                                    const form = e.target as HTMLFormElement;
                                    const version = (form.elements.namedItem('version') as HTMLInputElement).value;
                                    const url = (form.elements.namedItem('url') as HTMLInputElement).value;
                                    onUpdateAppConfig(version, url);
                                }} className="space-y-6">
                                    <div>
                                        <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Latest Version</label>
                                        <input name="version" defaultValue={appConfig.latestVersion} className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-[#138596]" placeholder="e.g. 1.0.5" required />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Download URL (APK/IPA)</label>
                                        <input name="url" defaultValue={appConfig.downloadUrl} className="w-full p-3 border rounded-xl outline-none focus:ring-2 focus:ring-[#138596]" placeholder="https://..." required />
                                    </div>
                                    <button type="submit" className="w-full bg-[#138596] text-white py-3 rounded-xl font-bold shadow-lg">Save Settings</button>
                                </form>
                                <div className="mt-8 p-4 bg-gray-50 rounded-xl border border-gray-100">
                                    <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Current App Version</p>
                                    <p className="text-sm font-bold text-gray-800">{APP_VERSION}</p>
                                </div>
                            </div>
                        </div>
                    )}
                        </>
                    ) : (
                        <DesignPanel 
                            activeTab={activeTab}
                            designForm={designForm}
                            setDesignForm={setDesignForm}
                            onUpdateAppConfig={onUpdateAppConfig}
                            appConfig={appConfig}
                        />
                    )}
                </main>
            </div>
            
            {/* Modals */}
            {selectedOrder && <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrder(null)} onUpdateStatus={onUpdateOrder} />}
            {showProductModal && (
                <ProductModal 
                    product={editingProduct} 
                    categories={categories} 
                    subCategories={subCategories}
                    onClose={() => setShowProductModal(false)} 
                    onSave={(p) => {
                        if (editingProduct) onUpdateProduct(p);
                        else onAddProduct(p);
                        setShowProductModal(false);
                    }} 
                />
            )}
        </div>
    );
};

export default AdminPanel;
