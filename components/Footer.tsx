
import React from 'react';

const Footer: React.FC = () => {
    return (
        <footer 
            style={{ backgroundColor: 'var(--footer-bg)', color: 'var(--footer-text)' }}
            className="pt-16 pb-24 md:pb-12 border-t border-gray-100 mt-12"
        >
            <div className="w-full px-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
                    
                    {/* Brand & Mission */}
                    <div className="space-y-6">
                        <div className="flex flex-col">
                            <h2 className="text-2xl font-black tracking-tighter italic" style={{ color: 'var(--primary-color)' }}>Smart Ecomarce</h2>
                            <div className="h-1 w-12 rounded-full mt-1" style={{ backgroundColor: 'var(--primary-color)' }}></div>
                        </div>
                        <p className="text-sm leading-relaxed font-medium opacity-70">
                            Smart Ecomarce is your ultimate destination for sourcing high-quality wholesale products. We bridge the gap between quality and affordability.
                        </p>
                        <div className="flex gap-4">
                            {[
                                { icon: 'fab fa-facebook-f', color: 'hover:bg-[#1877f2]', bg: 'bg-[#f1f5f9]' },
                                { icon: 'fab fa-youtube', color: 'hover:bg-[#ff0000]', bg: 'bg-[#f1f5f9]' },
                                { icon: 'fab fa-instagram', color: 'hover:bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888]', bg: 'bg-[#f1f5f9]' },
                                { icon: 'fab fa-twitter', color: 'hover:bg-[#1da1f2]', bg: 'bg-[#f1f5f9]' }
                            ].map((social, i) => (
                                <a key={i} href="#" className={`w-10 h-10 rounded-xl ${social.bg} text-gray-400 hover:text-white flex items-center justify-center text-sm transition-all duration-300 hover:-translate-y-1 shadow-sm`}>
                                    <i className={social.icon}></i>
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="font-black mb-8 text-xs uppercase tracking-widest opacity-90">Information</h3>
                        <ul className="space-y-4">
                            {['About Us', 'Privacy Policy', 'Terms & Conditions', 'Contact Us'].map((link) => (
                                <li key={link}>
                                    <a href="#" className="text-sm font-medium transition-colors flex items-center gap-2 group opacity-70 hover:opacity-100">
                                        <span className="w-1.5 h-1.5 rounded-full bg-gray-200 group-hover:bg-white transition-colors"></span>
                                        {link}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Customer Service */}
                    <div>
                        <h3 className="font-black text-gray-900 mb-8 text-xs uppercase tracking-widest">Customer Care</h3>
                        <ul className="space-y-4">
                            {['Return Policy', 'Shipping Info', 'Support Center', 'FAQ'].map((link) => (
                                <li key={link}>
                                    <a href="#" className="text-sm text-gray-500 hover:text-[#138596] font-medium transition-colors flex items-center gap-2 group">
                                        <span className="w-1.5 h-1.5 rounded-full bg-gray-200 group-hover:bg-[#138596] transition-colors"></span>
                                        {link}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact & Newsletter */}
                    <div className="space-y-8">
                        <div>
                            <h3 className="font-black text-gray-900 mb-8 text-xs uppercase tracking-widest">Contact Info</h3>
                            <div className="space-y-4">
                                <div className="flex items-start gap-4">
                                    <div className="w-8 h-8 rounded-lg bg-cyan-50 flex items-center justify-center text-[#138596] shrink-0 shadow-sm">
                                        <i className="fas fa-map-marker-alt text-xs"></i>
                                    </div>
                                    <span className="text-sm text-gray-500 font-medium leading-snug">Bagher Bazer, Gazipur Sadar, Gazipur</span>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="w-8 h-8 rounded-lg bg-cyan-50 flex items-center justify-center text-[#138596] shrink-0 shadow-sm">
                                        <i className="fas fa-phone-alt text-xs"></i>
                                    </div>
                                    <span className="text-sm text-gray-500 font-medium">01611065415</span>
                                </div>
                            </div>
                        </div>
                        <div className="bg-[#f1f5f9] p-6 rounded-3xl border border-gray-100">
                            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Newsletter</h4>
                            <div className="flex gap-2">
                                <input type="email" placeholder="Your email" className="bg-white border border-gray-200 px-4 py-2 rounded-xl text-xs flex-1 focus:outline-none focus:border-[#138596]/30" />
                                <button className="bg-[#138596] text-white p-2 rounded-xl hover:bg-[#0e6b7a] transition-all shadow-lg shadow-[#138596]/20">
                                    <i className="fas fa-paper-plane text-xs"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-gray-50 pt-10 flex flex-col md:flex-row justify-between items-center gap-6">
                    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                        &copy; {new Date().getFullYear()} Smart Ecomarce. All rights reserved.
                    </p>
                    <div className="flex items-center gap-6 grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all duration-500">
                        <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/2560px-Visa_Inc._logo.svg.png" className="h-4 w-auto" alt="Visa" />
                        <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/1280px-Mastercard-logo.svg.png" className="h-6 w-auto" alt="Mastercard" />
                        <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/PayPal.svg/1200px-PayPal.svg.png" className="h-4 w-auto" alt="Paypal" />
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
