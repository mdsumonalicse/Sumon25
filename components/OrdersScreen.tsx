
import React from 'react';
import { Order } from '../types';

interface OrdersScreenProps {
    orders: Order[];
    onBack: () => void;
    onCancelOrder: (orderId: string) => void;
}

const OrdersScreen: React.FC<OrdersScreenProps> = ({ orders, onBack, onCancelOrder }) => {
    return (
        <div className="bg-gray-50 min-h-screen pb-24 flex flex-col items-center">
            <div className="w-full max-w-4xl mx-auto p-4 space-y-6">
                <div className="mb-2">
                    <h1 className="text-2xl font-black text-gray-900 uppercase tracking-tight">My Orders</h1>
                    <p className="text-xs text-gray-400 font-medium mt-1">Track and manage your recent purchases</p>
                </div>

                {orders.length === 0 ? (
                    <div className="flex flex-col items-center justify-center mt-20 text-gray-400 opacity-70">
                        <i className="fas fa-box-open text-6xl mb-4"></i>
                        <p className="text-sm font-medium">No orders yet</p>
                    </div>
                ) : (
                    orders.map((order) => (
                        <div key={order.id} className="bg-white rounded-lg shadow-sm overflow-hidden animate-fade-in">
                            <div className="bg-gray-50 px-4 py-3 border-b border-gray-100 flex justify-between items-center">
                                <div>
                                    <p className="text-xs font-bold text-gray-700">Order #{order.id.slice(-6).toUpperCase()}</p>
                                    <p className="text-[10px] text-gray-500">{order.date}</p>
                                </div>
                                <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${
                                    order.status === 'Delivered' ? 'bg-green-100 text-green-600' :
                                    order.status === 'Processing' ? 'bg-blue-100 text-blue-600' :
                                    order.status === 'Cancelled' ? 'bg-red-100 text-red-600' :
                                    'bg-yellow-100 text-yellow-600'
                                }`}>
                                    {order.status}
                                </span>
                            </div>
                            <div className="p-4">
                                {order.items.map((item, idx) => (
                                    <div key={idx} className="flex gap-3 mb-3 last:mb-0">
                                        <div className="w-12 h-12 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                                            <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="text-xs text-gray-800 line-clamp-1">{item.title}</h4>
                                            <p className="text-[10px] text-gray-500">Qty: {item.quantity}</p>
                                        </div>
                                        <div className="text-sm font-bold text-gray-800">৳ {item.price}</div>
                                    </div>
                                ))}
                                <div className="border-t border-gray-100 mt-3 pt-3 flex justify-between items-center">
                                    <span className="text-xs text-gray-500">Total Amount</span>
                                    <span className="text-sm font-bold text-[#db2777]">৳ {order.total}</span>
                                </div>

                                {/* Cancel Button Logic */}
                                {order.status === 'Pending' && (
                                    <button 
                                        onClick={() => {
                                            if(confirm('Are you sure you want to cancel this order?')) {
                                                onCancelOrder(order.id);
                                            }
                                        }}
                                        className="mt-3 w-full border border-red-500 text-red-500 py-2 rounded-lg text-xs font-bold hover:bg-red-50 transition-colors"
                                    >
                                        Cancel Order
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default OrdersScreen;
