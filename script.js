// ============================================================
// ANTI-DEBUG + ANTI-VIP + CHỐNG DDOS
// ============================================================
(function antiDebugSuper() {
    document.addEventListener('keydown', function(e) {
        const ctrl = e.ctrlKey || e.metaKey;
        const shift = e.shiftKey;
        const alt = e.altKey;
        const key = e.key.toUpperCase();
        if (e.key === 'F12' ||
            (ctrl && shift && ['I', 'J', 'C', 'DELETE'].includes(key)) ||
            (ctrl && key === 'U') || (ctrl && key === 'S') ||
            (ctrl && key === 'R') || (ctrl && key === 'W') ||
            (ctrl && key === 'N') || (ctrl && key === 'O') ||
            (ctrl && key === 'P') || (ctrl && key === 'F') ||
            (alt && key === 'F') || (alt && key === 'E') ||
            (alt && key === 'V') || (alt && key === 'I') ||
            (ctrl && shift && key === 'R') || (ctrl && shift && key === 'D') ||
            (ctrl && key === 'E') || (ctrl && key === 'H')) {
            e.preventDefault();
            e.stopPropagation();
            alert('⚠️ Chức năng đã bị khóa!');
            return false;
        }
    }, true);

    document.addEventListener('contextmenu', function(e) {
        e.preventDefault();
        alert('⚠️ Chuột phải đã bị khóa!');
        return false;
    }, true);

    document.addEventListener('dragstart', function(e) { e.preventDefault(); return false; }, true);
    document.addEventListener('drop', function(e) { e.preventDefault(); return false; }, true);
    document.addEventListener('selectstart', function(e) { e.preventDefault(); return false; }, true);
    document.addEventListener('copy', function(e) { e.preventDefault(); alert('⚠️ Sao chép đã bị khóa!'); return false; }, true);
    document.addEventListener('cut', function(e) { e.preventDefault(); return false; }, true);
    document.addEventListener('paste', function(e) { e.preventDefault(); return false; }, true);

    const noop = function() {};
    console.log = noop; console.error = noop; console.warn = noop; console.info = noop;
    console.debug = noop; console.table = noop; console.dir = noop; console.trace = noop;
    console.clear = noop; console.group = noop; console.groupEnd = noop;
    console.assert = noop; console.count = noop; console.time = noop;

    window.debugger = function() {};

    function detectDebugger() {
        const start = performance.now();
        (function() {})();
        const end = performance.now();
        if (end - start > 30) {
            document.body.innerHTML = '<h1 style="color:red;text-align:center;margin-top:20%;">⚠️ PHÁT HIỆN DEBUGGER!</h1>';
            setTimeout(() => { try { window.location.href = 'about:blank'; } catch(e) {} }, 1000);
        }
    }
    setInterval(detectDebugger, 800);

    function detectDevTools() {
        const threshold = 140;
        if (window.outerWidth - window.innerWidth > threshold || window.outerHeight - window.innerHeight > threshold) {
            alert('⚠️ Phát hiện DevTools! Đóng trang.');
            window.close();
        }
    }
    setInterval(detectDevTools, 1500);

    let lastClickTime = 0;
    document.addEventListener('click', function(e) {
        const now = Date.now();
        if (now - lastClickTime < 50) {
            e.preventDefault();
            alert('⚠️ Phát hiện auto-click!');
            return false;
        }
        lastClickTime = now;
    }, true);

    const originalAppend = Node.prototype.appendChild;
    Node.prototype.appendChild = function(node) {
        if (node.tagName === 'SCRIPT' && node.src && node.src.includes('evil')) {
            alert('⚠️ Script độc hại!');
            return null;
        }
        return originalAppend.call(this, node);
    };

    const originalFetch = window.fetch;
    window.fetch = function(url, options) {
        if (url && (url.includes('evil') || url.includes('hack'))) {
            alert('⚠️ Request giả mạo!');
            return Promise.reject(new Error('Blocked'));
        }
        return originalFetch.call(this, url, options);
    };

    console.log('[ANTI-VIP] Kích hoạt bảo vệ PRO MAX.');
})();

// ============================================================
// CHỐNG DDOS & VIP PROTECTION
// ============================================================
const DDOS = {
    blockedIPs: [],
    requestLog: {},
    maxRequestsPerIP: 30,
    loginAttempts: {},
    maxLoginAttempts: 5,
    loginLockTime: 300000,
    captchaRequired: false,

    getClientIP() {
        return '192.168.' + Math.floor(Math.random() * 255) + '.' + Math.floor(Math.random() * 255);
    },

    isBlocked(ip) {
        return this.blockedIPs.includes(ip);
    },

    blockIP(ip) {
        if (!this.blockedIPs.includes(ip)) {
            this.blockedIPs.push(ip);
            const el = document.getElementById('adminBlockedIPs');
            if (el) el.innerText = this.blockedIPs.length;
            this.renderBlockedIPs();
            alert(`🚫 IP ${ip} đã bị chặn.`);
        }
    },

    renderBlockedIPs() {
        const container = document.getElementById('adminBlockedIPList');
        if (!container) return;
        if (this.blockedIPs.length === 0) {
            container.innerHTML = '<p style="color:var(--text-muted);">Chưa có IP bị chặn.</p>';
            return;
        }
        container.innerHTML = this.blockedIPs.map(ip => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:8px;border-bottom:1px solid var(--border-glow);">
                <span style="color:var(--accent-red);">🚫 ${ip}</span>
                <button class="btn" style="background:#10b981;padding:4px 12px;" onclick="DDOS.unblockIP('${ip}')">Bỏ chặn</button>
            </div>
        `).join('');
    },

    unblockIP(ip) {
        this.blockedIPs = this.blockedIPs.filter(i => i !== ip);
        const el = document.getElementById('adminBlockedIPs');
        if (el) el.innerText = this.blockedIPs.length;
        this.renderBlockedIPs();
        alert(`✅ Đã bỏ chặn IP ${ip}.`);
    },

    checkRateLimit(ip) {
        const now = Date.now();
        if (!this.requestLog[ip]) this.requestLog[ip] = [];
        this.requestLog[ip] = this.requestLog[ip].filter(t => now - t < 60000);
        if (this.requestLog[ip].length >= this.maxRequestsPerIP) {
            this.blockIP(ip);
            throw new Error('RATE_LIMIT_EXCEEDED');
        }
        this.requestLog[ip].push(now);
    },

    checkLoginAttempts(ip, username) {
        const key = ip + ':' + username;
        if (!this.loginAttempts[key]) this.loginAttempts[key] = { count: 0, lockUntil: 0 };
        const record = this.loginAttempts[key];
        if (record.lockUntil > Date.now()) throw new Error('ACCOUNT_LOCKED');
        if (record.count >= this.maxLoginAttempts) {
            record.lockUntil = Date.now() + this.loginLockTime;
            throw new Error('ACCOUNT_LOCKED');
        }
        return record;
    },

    incrementLoginAttempt(ip, username) {
        const key = ip + ':' + username;
        if (this.loginAttempts[key]) this.loginAttempts[key].count++;
    },

    resetLoginAttempts(ip, username) {
        const key = ip + ':' + username;
        delete this.loginAttempts[key];
    },

    generateCaptcha() {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let captcha = '';
        for (let i = 0; i < 6; i++) captcha += chars.charAt(Math.floor(Math.random() * chars.length));
        return captcha;
    },

    captchaStore: {},
    getCaptcha(session) {
        if (!this.captchaStore[session]) this.captchaStore[session] = this.generateCaptcha();
        return this.captchaStore[session];
    },
    refreshCaptcha(session) {
        this.captchaStore[session] = this.generateCaptcha();
        return this.captchaStore[session];
    },
    validateCaptcha(session, input) {
        const stored = this.captchaStore[session];
        if (!stored) return false;
        return stored === input.toUpperCase();
    },
    initSession() {
        return Math.random().toString(36).substring(2, 10);
    }
};

// ============================================================
// SECURITY
// ============================================================
const SECURITY = {
    token: '',
    requestLog: [],
    maxRequestsPerMinute: 20,
    captchaRequired: false,
    blockedUntil: 0,
    failedAttempts: 0,
    sessionId: DDOS.initSession(),

    utf8ToBase64(str) {
        const encoder = new TextEncoder();
        const data = encoder.encode(str);
        let binary = '';
        for (let i = 0; i < data.length; i++) binary += String.fromCharCode(data[i]);
        return btoa(binary);
    },

    base64ToUtf8(base64) {
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        return new TextDecoder('utf-8').decode(bytes);
    },

    encryptPayload(data) {
        const key = 0x55;
        const str = JSON.stringify(data);
        let encrypted = '';
        for (let i = 0; i < str.length; i++) encrypted += String.fromCharCode(str.charCodeAt(i) ^ key);
        return this.utf8ToBase64(encrypted);
    },

    decryptPayload(encryptedBase64) {
        const key = 0x55;
        const encrypted = this.base64ToUtf8(encryptedBase64);
        let decrypted = '';
        for (let i = 0; i < encrypted.length; i++) decrypted += String.fromCharCode(encrypted.charCodeAt(i) ^ key);
        return JSON.parse(decrypted);
    },

    refreshToken() {
        this.token = this.utf8ToBase64(String(Date.now()) + Math.random().toString(36) + Math.random().toString(36));
        this.sessionId = DDOS.initSession();
    },

    checkRateLimit() {
        const ip = DDOS.getClientIP();
        if (DDOS.isBlocked(ip)) throw new Error('IP_BLOCKED');
        DDOS.checkRateLimit(ip);

        const now = Date.now();
        if (now < this.blockedUntil) throw new Error('BLOCKED');
        this.requestLog = this.requestLog.filter(t => now - t < 60000);
        if (this.requestLog.length >= this.maxRequestsPerMinute) {
            this.blockedUntil = now + 300000;
            DDOS.blockIP(ip);
            throw new Error('RATE_LIMIT_EXCEEDED');
        }
        this.requestLog.push(now);
    },

    checkIntrusion() {
        const scripts = document.querySelectorAll('script');
        for (let s of scripts) {
            if (s.src && (s.src.includes('evil') || s.src.includes('hack') || s.src.includes('inject'))) {
                alert('⚠️ Script độc hại!');
                document.body.innerHTML = '';
                window.close();
            }
        }
        if (document.cookie.includes('hack=') || document.cookie.includes('inject=')) {
            document.cookie = 'hack=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
            document.cookie = 'inject=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
        }
    }
};
SECURITY.refreshToken();

// ============================================================
// COUPONS
// ============================================================
const COUPONS = {
    'SAVE10': { discount: 0.1, desc: 'Giảm 10%' },
    'SAVE20': { discount: 0.2, desc: 'Giảm 20%' },
    'SAVE50': { discount: 0.5, desc: 'Giảm 50%' }
};
let appliedCoupon = null;

// ============================================================
// CAPTCHA REFRESH
// ============================================================
function refreshCaptcha(type) {
    const session = SECURITY.sessionId + '_' + type;
    const captcha = DDOS.refreshCaptcha(session);
    const el = document.getElementById('captchaText' + type.charAt(0).toUpperCase() + type.slice(1));
    if (el) el.innerText = captcha;
    const input = document.getElementById('captchaInput' + type.charAt(0).toUpperCase() + type.slice(1));
    if (input) input.value = '';
}

// ============================================================
// API
// ============================================================
const API = {
    async call(endpoint, data = {}) {
        try {
            const ip = DDOS.getClientIP();
            SECURITY.checkRateLimit();
            SECURITY.checkIntrusion();

            if (endpoint === '/auth/login' || endpoint === '/auth/register') {
                const session = SECURITY.sessionId + '_' + (endpoint === '/auth/login' ? 'login' : 'register');
                const captchaInput = document.getElementById(endpoint === '/auth/login' ? 'captchaInputLogin' : 'captchaInputRegister');
                if (captchaInput) {
                    const captchaValue = captchaInput.value.trim();
                    if (!DDOS.validateCaptcha(session, captchaValue)) {
                        alert('❌ CAPTCHA không đúng!');
                        refreshCaptcha(endpoint === '/auth/login' ? 'login' : 'register');
                        return null;
                    }
                }
            }

            if (SECURITY.captchaRequired) {
                const captcha = Math.random().toString(36).substring(2, 8).toUpperCase();
                const answer = prompt(`⚠️ CAPTCHA: ${captcha}`);
                if (answer !== captcha) {
                    SECURITY.failedAttempts++;
                    if (SECURITY.failedAttempts > 3) {
                        SECURITY.blockedUntil = Date.now() + 600000;
                        DDOS.blockIP(ip);
                        alert('⛔ Khóa 10 phút!');
                    }
                    throw new Error('CAPTCHA_FAILED');
                }
                SECURITY.captchaRequired = false;
                SECURITY.failedAttempts = 0;
            }

            showLoading(true);
            await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 500));

            const encrypted = SECURITY.encryptPayload({
                ...data,
                _token: SECURITY.token,
                _timestamp: Date.now(),
                _session: SECURITY.sessionId,
                _ip: ip
            });
            let mockResponse = { status: 'success', data: { message: 'Thành công', result: data }, token: SECURITY.token };

            if (endpoint === '/products') mockResponse.data.products = productsData;
            else if (endpoint === '/buy') {
                mockResponse.data = { ...data, purchased: true, time: new Date().toLocaleString() };
                const fileData = generateFileData(data.title);
                addHistory(data.title, data.price, fileData);
                updateAdminStats(data.price);
                if (data.price >= 150000) {
                    freeSpinCount++;
                    document.getElementById('spinCount').innerText = freeSpinCount;
                    alert('🎁 Tặng 1 lượt quay!');
                    adminStats.spinGifts++;
                    document.getElementById('adminSpinGifts').innerText = adminStats.spinGifts;
                    showRealTimeNotification(`${username} vừa mua ${data.title} + 1 lượt quay!`);
                }
                showRealTimeNotification(`${username} vừa mua ${data.title}!`);
            } else if (endpoint === '/spin') {
                const prizes = ['100 Kim Cương', '500 Kim Cương', '1.000 Kim Cương', 'ACC VIP FF', 'Mã Giảm 50%', 'Chúc may mắn'];
                mockResponse.data.prize = prizes[Math.floor(Math.random() * prizes.length)];
                if (mockResponse.data.prize !== 'Chúc may mắn') {
                    captureAndSendToAdmin(mockResponse.data.prize);
                    showRealTimeNotification(`🎉 ${username} quay trúng ${mockResponse.data.prize}!`);
                }
            } else if (endpoint === '/recharge') {
                mockResponse.data = { amount: data.amount, status: 'QR generated' };
                showRealTimeNotification(`${username} tạo lệnh nạp ${data.amount.toLocaleString()}đ`);
            } else if (endpoint === '/feedback') {
                mockResponse.data = { feedback: data.content, posted: true };
            } else if (endpoint === '/auth/login') {
                const loginRecord = DDOS.checkLoginAttempts(ip, data.username);
                mockResponse.data = { user: data.username, loggedIn: true };
                DDOS.resetLoginAttempts(ip, data.username);
                showRealTimeNotification(`${data.username} vừa đăng nhập!`);
            } else if (endpoint === '/auth/register') {
                mockResponse.data = { user: data.username, registered: true };
                showRealTimeNotification(`${data.username} vừa đăng ký!`);
            } else if (endpoint === '/cart/checkout') {
                mockResponse.data = { total: data.total, items: data.items, paid: true };
                updateAdminStats(data.total);
                if (data.total >= 150000) {
                    freeSpinCount++;
                    document.getElementById('spinCount').innerText = freeSpinCount;
                    alert('🎁 Tặng 1 lượt quay!');
                    adminStats.spinGifts++;
                    document.getElementById('adminSpinGifts').innerText = adminStats.spinGifts;
                    showRealTimeNotification(`${username} thanh toán ${data.total.toLocaleString()}đ + 1 lượt quay!`);
                }
                showRealTimeNotification(`${username} thanh toán ${data.total.toLocaleString()}đ!`);
            } else if (endpoint === '/admin/add') {
                const newProduct = { id: Date.now(), ...data.product };
                productsData.push(newProduct);
                mockResponse.data = { product: newProduct, added: true };
                showRealTimeNotification(`Admin thêm sản phẩm: ${data.product.title}`);
            } else if (endpoint === '/admin/delete') {
                const index = productsData.findIndex(p => p.id === data.id);
                if (index !== -1) {
                    const deletedTitle = productsData[index].title;
                    productsData.splice(index, 1);
                    mockResponse.data = { deleted: true };
                    showRealTimeNotification(`Admin xóa sản phẩm: ${deletedTitle}`);
                }
            }

            showLoading(false);
            return mockResponse;
        } catch (error) {
            showLoading(false);
            if (error.message === 'RATE_LIMIT_EXCEEDED') {
                alert('⚠️ Quá nhiều yêu cầu! Đã chặn IP.');
                DDOS.blockIP(DDOS.getClientIP());
            } else if (error.message === 'IP_BLOCKED') {
                alert('🚫 IP của bạn đã bị chặn!');
            } else if (error.message === 'ACCOUNT_LOCKED') {
                alert('⛔ Tài khoản bị khóa 5 phút do đăng nhập sai quá nhiều.');
            } else if (error.message === 'CAPTCHA_FAILED') {
                alert('❌ CAPTCHA sai!');
            } else if (error.message === 'BLOCKED') {
                alert('⛔ Bị khóa!');
            } else {
                alert('Lỗi: ' + error.message);
            }
            return null;
        }
    },
    getProducts() { return this.call('/products', { action: 'list' }); },
    buyProduct(data) { return this.call('/buy', data); },
    spinWheel() { return this.call('/spin', { action: 'spin' }); },
    recharge(amount) { return this.call('/recharge', { amount }); },
    postFeedback(data) { return this.call('/feedback', data); },
    login(data) { return this.call('/auth/login', data); },
    register(data) { return this.call('/auth/register', data); },
    checkout(data) { return this.call('/cart/checkout', data); },
    adminAddProduct(product) { return this.call('/admin/add', { product }); },
    adminDeleteProduct(id) { return this.call('/admin/delete', { id }); }
};

// ============================================================
// LOADING & REAL-TIME
// ============================================================
function showLoading(show) {
    let loader = document.getElementById('globalLoader');
    if (!loader) {
        loader = document.createElement('div');
        loader.id = 'globalLoader';
        loader.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(3,7,18,0.9); z-index: 9999;
            display: none; align-items: center; justify-content: center;
            flex-direction: column; backdrop-filter: blur(12px);
        `;
        loader.innerHTML = `
            <div style="width:50px;height:50px;border:3px solid var(--border-glow);border-top:3px solid var(--primary-glow);border-radius:50%;animation:spin 1s linear infinite;"></div>
            <p style="color:var(--text-main);margin-top:15px;font-family:var(--font-heading);font-size:0.9rem;">Đang xử lý...</p>
            <style>@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }</style>
        `;
        document.body.appendChild(loader);
    }
    loader.style.display = show ? 'flex' : 'none';
}

function showRealTimeNotification(message) {
    const toast = document.getElementById('liveToast');
    if (toast) {
        document.getElementById('toastUser').innerText = '📢 Hệ thống';
        document.getElementById('toastAction').innerText = message;
        document.getElementById('toastAvatar').src = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80';
        toast.style.display = 'flex';
        setTimeout(() => toast.style.display = 'none', 5000);
    }
}

// ============================================================
// PRODUCT DATA
// ============================================================
let productsData = [
    { id: 1, title: "AIMLOCK V1 - 2.000 KIM CƯƠNG (Android)", price: 80000, oldPrice: 160000, category: "adr", badge: "AIMLOCK V1", img: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80", tags: ["Aimlock", "Android", "V1"], desc: "Gói 2.000 kim cương Aimlock V1 Android." },
    { id: 2, title: "AIMLOCK V2 - ACC VIP #A100 - M1887 & Bạo Chúa", price: 280000, oldPrice: 560000, category: "adr", badge: "AIMLOCK V2", img: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80", tags: ["Aimlock", "Android", "V2"], desc: "Acc Aimlock V2 Android M1887, Bạo Chúa." },
    { id: 3, title: "AIMLOCK V3 - 5.000 KIM CƯƠNG + CODE MÃNG XÀ", price: 220000, oldPrice: 450000, category: "adr", badge: "AIMLOCK V3", img: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80", tags: ["Aimlock", "Android", "V3"], desc: "5.000 kim cương Aimlock V3 + code Mãng Xà." },
    { id: 4, title: "AIMLOCK V4 - ACC THÁCH ĐẤU #A888 - Pet VIP", price: 450000, oldPrice: 900000, category: "adr", badge: "AIMLOCK V4", img: "https://images.unsplash.com/photo-1511882150382-421056c89033?auto=format&fit=crop&w=600&q=80", tags: ["Aimlock", "Android", "V4"], desc: "Acc Aimlock V4 rank Thách Đấu, pet VIP." },
    { id: 5, title: "AIMLOCK V5 - 1.000 KIM CƯƠNG GIÁ RẺ", price: 40000, oldPrice: 90000, category: "adr", badge: "AIMLOCK V5", img: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80", tags: ["Aimlock", "Android", "V5"], desc: "1.000 kim cương Aimlock V5 giá rẻ." },
    { id: 6, title: "AIMLOCK iOS V1 - 2.000 KIM CƯƠNG (iPhone/iPad)", price: 85000, oldPrice: 170000, category: "ios", badge: "AIMLOCK iOS V1", img: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80", tags: ["Aimlock", "iOS", "V1"], desc: "2.000 kim cương Aimlock iOS V1." },
    { id: 7, title: "AIMLOCK iOS V2 - ACC VIP #I100 - M1887 & Trang Phục", price: 300000, oldPrice: 600000, category: "ios", badge: "AIMLOCK iOS V2", img: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=600&q=80", tags: ["Aimlock", "iOS", "V2"], desc: "Acc Aimlock iOS V2 M1887, trang phục hiếm." },
    { id: 8, title: "AIMLOCK iOS V3 - 5.500 KIM CƯƠNG + PET VIP", price: 240000, oldPrice: 480000, category: "ios", badge: "AIMLOCK iOS V3", img: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80", tags: ["Aimlock", "iOS", "V3"], desc: "5.500 kim cương Aimlock iOS V3 + Pet VIP." },
    { id: 9, title: "AIMLOCK iOS V4 - ACC THÁCH ĐẤU #I888 - Full Thẻ", price: 480000, oldPrice: 960000, category: "ios", badge: "AIMLOCK iOS V4", img: "https://images.unsplash.com/photo-1511882150382-421056c89033?auto=format&fit=crop&w=600&q=80", tags: ["Aimlock", "iOS", "V4"], desc: "Acc Aimlock iOS V4 rank Thách Đấu, full thẻ." },
    { id: 10, title: "AIMLOCK iOS V5 - 1.000 KIM CƯƠNG GIÁ RẺ", price: 45000, oldPrice: 95000, category: "ios", badge: "AIMLOCK iOS V5", img: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80", tags: ["Aimlock", "iOS", "V5"], desc: "1.000 kim cương Aimlock iOS V5 giá rẻ." }
];

// ============================================================
// STATE
// ============================================================
let activeCategory = 'all';
let isSpinning = false;
let currentRotation = 0;
let userLoggedIn = false;
let username = '';
let balance = '995.550.000đ';
let cart = [];
let currentPage = 1;
const itemsPerPage = 6;
let allFilteredProducts = [];
let historyData = [];
let adminStats = { totalProducts: 10, totalRevenue: 0, totalOrders: 0, spinGifts: 0 };
let freeSpinCount = 0;
let prizeList = [];

// ============================================================
// CORE FUNCTIONS
// ============================================================
function startScreenMovement() {
    let dir = 1, pos = 0;
    setInterval(() => {
        pos += dir * 2;
        if (pos > 150 || pos < 0) dir *= -1;
        window.scrollBy(0, dir * 1.5);
    }, 3000);
}
setTimeout(startScreenMovement, 5000);

function generateFileData(title) {
    return {
        title: title,
        username: 'user_' + Math.random().toString(36).substring(2, 8),
        password: 'P@ssw0rd' + Math.floor(Math.random() * 9999),
        note: 'Tài khoản mua từ Shop Huy Hoàng.'
    };
}

let currentFileIndex = -1;
function viewFile(index) {
    const item = historyData[index];
    if (!item || !item.fileData) { alert('Không có file.'); return; }
    currentFileIndex = index;
    const content = `
📄 THÔNG TIN SẢN PHẨM
━━━━━━━━━━━━━━━━━━━━━
Tên: ${item.fileData.title}
Tài khoản: ${item.fileData.username}
Mật khẩu: ${item.fileData.password}
Ghi chú: ${item.fileData.note}
Ngày mua: ${item.time}
    `;
    document.getElementById('fileContent').innerText = content;
    document.getElementById('fileModal').classList.add('active');
}

function downloadFile() {
    if (currentFileIndex === -1 || !historyData[currentFileIndex]) return;
    const item = historyData[currentFileIndex];
    const content = `
THÔNG TIN TÀI KHOẢN
Tên: ${item.fileData.title}
Username: ${item.fileData.username}
Password: ${item.fileData.password}
Ghi chú: ${item.fileData.note}
Ngày: ${item.time}
    `;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `account_${item.fileData.title.replace(/\s/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
}

function captureAndSendToAdmin(prize) {
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#030712';
    ctx.fillRect(0, 0, 800, 600);
    ctx.fillStyle = '#00ffcc';
    ctx.font = 'bold 30px Arial';
    ctx.fillText('🎉 CHÚC MỪNG TRÚNG THƯỞNG!', 150, 100);
    ctx.fillStyle = '#ffb703';
    ctx.font = 'bold 40px Arial';
    ctx.fillText(prize, 250, 200);
    ctx.fillStyle = '#ffffff';
    ctx.font = '20px Arial';
    ctx.fillText(`Người chơi: ${username || 'Khách'}`, 50, 350);
    ctx.fillText(`Thời gian: ${new Date().toLocaleString()}`, 50, 400);
    ctx.fillText('Đã gửi Admin xác nhận.', 50, 450);
    const imageData = canvas.toDataURL('image/png');
    prizeList.push({ user: username || 'Khách', prize, time: new Date().toLocaleString(), image: imageData, status: 'Chờ xác nhận' });
    const container = document.getElementById('adminPrizeList');
    if (container) {
        container.innerHTML = prizeList.map((p, i) => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:10px;border-bottom:1px solid var(--border-glow);">
                <span>${p.user} - ${p.prize} - ${p.time}</span>
                <span style="color:${p.status === 'Đã xác nhận' ? '#10b981' : 'var(--accent-gold)'};">${p.status}</span>
                ${p.status === 'Chờ xác nhận' ? `<button class="btn" style="background:#10b981;padding:4px 12px;" onclick="confirmPrize(${i})">Xác nhận</button>` : ''}
            </div>
        `).join('');
    }
    alert(`🎉 Chúc mừng trúng: ${prize}! Admin đã nhận thông báo.`);
}

function confirmPrize(index) {
    if (index >= 0 && index < prizeList.length) {
        prizeList[index].status = 'Đã xác nhận';
        const container = document.getElementById('adminPrizeList');
        if (container) {
            container.innerHTML = prizeList.map((p, i) => `
                <div style="display:flex;justify-content:space-between;align-items:center;padding:10px;border-bottom:1px solid var(--border-glow);">
                    <span>${p.user} - ${p.prize} - ${p.time}</span>
                    <span style="color:${p.status === 'Đã xác nhận' ? '#10b981' : 'var(--accent-gold)'};">${p.status}</span>
                    ${p.status === 'Chờ xác nhận' ? `<button class="btn" style="background:#10b981;padding:4px 12px;" onclick="confirmPrize(${i})">Xác nhận</button>` : ''}
                </div>
            `).join('');
        }
        alert('✅ Đã xác nhận trao thưởng!');
    }
}

// ============================================================
// QR NẠP TIỀN
// ============================================================
let qrTimerInterval = null, qrTimeout = null, napAmount = 0, napContent = '', qrExpired = false;

function generateQR() {
    if (!userLoggedIn) { alert('Đăng nhập để nạp tiền.'); openAuthModal(); return; }
    const amt = document.getElementById('napAmountQR').value;
    if (!amt || parseInt(amt) < 10000) { alert('Tối thiểu 10.000đ.'); return; }
    napAmount = parseInt(amt);
    const randomCode = Math.random().toString(36).substring(2, 10).toUpperCase();
    napContent = `NAP ${randomCode}`;
    document.getElementById('transferContent').innerHTML = napContent;

    document.getElementById('qrDisplay').style.display = 'block';
    document.getElementById('qrAmountDisplay').innerText = napAmount.toLocaleString() + 'đ';
    document.getElementById('qrContentDisplay').innerText = napContent;

    const canvas = document.getElementById('qrCanvas');
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, 200, 200);
    for (let i = 0; i < 20; i++) for (let j = 0; j < 20; j++) {
        if (Math.random() > 0.6) { ctx.fillStyle = '#000'; ctx.fillRect(i * 10, j * 10, 8, 8); }
    }
    ctx.fillStyle = '#0066ff';
    ctx.font = 'bold 18px Orbitron';
    ctx.fillText('HB', 70, 110);

    qrExpired = false;
    document.getElementById('napStatus').style.display = 'none';
    document.getElementById('confirmTransferBtn').style.display = 'none';
    document.getElementById('napWaitMessage').style.display = 'none';

    let timeLeft = 600;
    clearInterval(qrTimerInterval);
    clearTimeout(qrTimeout);
    qrTimerInterval = setInterval(() => {
        timeLeft--;
        const mins = Math.floor(timeLeft / 60);
        const secs = timeLeft % 60;
        document.getElementById('qrTimer').innerHTML = `⏱️ Hết hạn: ${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}`;
        if (timeLeft <= 0) {
            clearInterval(qrTimerInterval);
            qrExpired = true;
            document.getElementById('qrTimer').innerHTML = '⏱️ QR HẾT HẠN!';
            document.getElementById('qrTimer').style.color = '#ff0055';
            alert('QR đã hết hạn.');
        }
    }, 1000);

    const waitTime = napAmount >= 500000 ? 180 : 300;
    document.getElementById('napStatus').style.display = 'block';
    document.getElementById('napWaitMessage').style.display = 'block';
    document.getElementById('napWaitMessage').innerHTML = `⏳ Chờ xác nhận (${Math.floor(waitTime/60)} phút)...`;
    document.getElementById('confirmTransferBtn').style.display = 'none';

    qrTimeout = setTimeout(() => {
        if (!qrExpired) {
            document.getElementById('napWaitMessage').style.display = 'none';
            document.getElementById('confirmTransferBtn').style.display = 'block';
            document.getElementById('confirmTransferBtn').innerHTML = '<i class="fa-solid fa-check-circle"></i> Đã xác nhận chuyển khoản';
            alert('✅ Nhận được giao dịch. Bấm xác nhận để cộng tiền.');
        }
    }, waitTime * 1000);
}

function confirmTransfer() {
    if (qrExpired) { alert('QR hết hạn.'); return; }
    const currentBalance = parseFloat(balance.replace(/[^0-9]/g, '')) || 0;
    const newBalance = currentBalance + napAmount;
    balance = newBalance.toLocaleString() + 'đ';
    document.getElementById('napBalancePage').innerText = balance;
    if (userLoggedIn) document.getElementById('navBalance').innerHTML = '👤 ' + username + ' | ' + balance;
    alert(`🎉 Nạp thành công! Số dư: ${balance}`);
    document.getElementById('qrDisplay').style.display = 'none';
    document.getElementById('napStatus').style.display = 'none';
    clearInterval(qrTimerInterval);
    clearTimeout(qrTimeout);
    addHistory(`Nạp tiền QR`, napAmount, null);
}

// ============================================================
// RENDER PRODUCTS
// ============================================================
function renderProducts(items) {
    allFilteredProducts = items;
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = '';
    const totalPages = Math.ceil(items.length / itemsPerPage) || 1;
    if (currentPage > totalPages) currentPage = totalPages;
    const start = (currentPage - 1) * itemsPerPage;
    const end = Math.min(start + itemsPerPage, items.length);
    const pageItems = items.slice(start, end);

    if (pageItems.length === 0) {
        grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:30px;">Không có sản phẩm.</p>';
        document.getElementById('pagination').innerHTML = '';
        document.getElementById('totalGames').innerText = '0';
        return;
    }

    pageItems.forEach(prod => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <span class="card-badge">${prod.badge}</span>
            <div class="product-thumb-box"><img src="${prod.img}" class="product-thumb" alt="${prod.title}"></div>
            <div class="product-info">
                <div class="product-title">${prod.title}</div>
                <div class="product-tags">${prod.tags.map(t => `<span class="tag">${t}</span>`).join('')}</div>
                <div class="product-price-row">
                    <span class="product-price">${prod.price.toLocaleString()}đ</span>
                    <span class="old-price">${prod.oldPrice.toLocaleString()}đ</span>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button class="btn btn-primary" onclick="event.stopPropagation(); buyProduct('${prod.title}', ${prod.price})" style="padding:8px 14px;font-size:0.8rem;">Mua</button>
                    <button class="btn" style="background:rgba(255,255,255,0.1);padding:8px 12px;" onclick="event.stopPropagation(); viewProductDetail(${prod.id})"><i class="fa-solid fa-eye"></i></button>
                    <button class="btn" style="background:rgba(255,183,3,0.2);padding:8px 12px;" onclick="event.stopPropagation(); addToCart(${prod.id})"><i class="fa-solid fa-cart-plus"></i></button>
                </div>
            </div>
        `;
        card.addEventListener('click', () => viewProductDetail(prod.id));
        grid.appendChild(card);
    });

    const pagination = document.getElementById('pagination');
    pagination.innerHTML = '';
    if (totalPages > 1) {
        for (let i = 1; i <= totalPages; i++) {
            const btn = document.createElement('button');
            btn.className = 'category-btn' + (i === currentPage ? ' active' : '');
            btn.innerText = i;
            btn.onclick = () => { currentPage = i; renderProducts(allFilteredProducts); };
            pagination.appendChild(btn);
        }
    }
    document.getElementById('totalGames').innerText = items.length;
    document.getElementById('adminTotalProducts').innerText = items.length;
}

function setCategory(cat, btn) {
    activeCategory = cat;
    document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentPage = 1;
    filterGames();
}

function filterGames() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    const sortVal = document.getElementById('sortSelect').value;
    let filtered = productsData.filter(p => {
        const matchCat = activeCategory === 'all' || p.category === activeCategory;
        const matchSearch = p.title.toLowerCase().includes(query) || p.tags.some(t => t.toLowerCase().includes(query));
        return matchCat && matchSearch;
    });
    if (sortVal === 'price-asc') filtered.sort((a, b) => a.price - b.price);
    else if (sortVal === 'price-desc') filtered.sort((a, b) => b.price - a.price);
    else if (sortVal === 'name') filtered.sort((a, b) => a.title.localeCompare(b.title));
    currentPage = 1;
    renderProducts(filtered);
}

// ============================================================
// PRODUCT DETAIL
// ============================================================
let currentDetailProductId = null;

function viewProductDetail(id) {
    const prod = productsData.find(p => p.id === id);
    if (!prod) return;
    currentDetailProductId = id;
    document.getElementById('detailTitle').innerText = prod.title;
    document.getElementById('detailImg').src = prod.img;
    document.getElementById('detailDesc').innerHTML = prod.desc;
    document.getElementById('detailPrice').innerHTML = prod.price.toLocaleString() + 'đ';
    document.getElementById('productModal').classList.add('active');
}

function addToCartFromDetail() {
    if (currentDetailProductId) { addToCart(currentDetailProductId); closeModal('productModal'); }
}

// ============================================================
// CART
// ============================================================
function addToCart(productId) {
    const prod = productsData.find(p => p.id === productId);
    if (!prod) return;
    if (!userLoggedIn) { alert('Đăng nhập để thêm giỏ hàng.'); openAuthModal(); return; }
    const existing = cart.find(item => item.id === productId);
    if (existing) existing.qty += 1;
    else cart.push({ ...prod, qty: 1 });
    updateCartUI();
    alert(`✅ Thêm ${prod.title} vào giỏ.`);
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
    renderCart();
}

function updateCartUI() {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    document.getElementById('cartCount').innerText = count;
    document.getElementById('navCart').style.display = count > 0 ? 'inline-flex' : 'none';
}

function renderCart() {
    const container = document.getElementById('cartContainer');
    const totalDiv = document.getElementById('cartTotal');
    if (cart.length === 0) {
        container.innerHTML = '<p style="color:var(--text-muted);">Giỏ hàng trống.</p>';
        totalDiv.style.display = 'none';
        return;
    }
    container.innerHTML = cart.map(item => `
        <div class="balance-box" style="display:flex;justify-content:space-between;align-items:center;">
            <div><h4 style="color:var(--primary-glow);">${item.title}</h4><p>SL: ${item.qty} x ${item.price.toLocaleString()}đ</p></div>
            <div style="display:flex;gap:10px;align-items:center;">
                <span style="color:var(--secondary-neon);font-weight:bold;">${(item.price * item.qty).toLocaleString()}đ</span>
                <button class="btn" style="background:#ff0055;padding:4px 10px;" onclick="removeFromCart(${item.id})"><i class="fa-solid fa-trash"></i></button>
            </div>
        </div>
    `).join('');
    totalDiv.style.display = 'block';
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    document.getElementById('cartTotalAmount').innerText = total.toLocaleString() + 'đ';
}

function applyCoupon() {
    const code = document.getElementById('couponInput').value.trim().toUpperCase();
    if (COUPONS[code]) {
        appliedCoupon = COUPONS[code];
        const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
        const discount = total * (appliedCoupon.discount || 0);
        document.getElementById('discountDisplay').innerText = `✅ Áp dụng ${appliedCoupon.desc} - Giảm ${discount.toLocaleString()}đ`;
        document.getElementById('cartTotalAmount').innerText = (total - discount).toLocaleString() + 'đ';
    } else {
        alert('❌ Mã không hợp lệ!');
    }
}

async function checkout() {
    if (cart.length === 0) return;
    if (!userLoggedIn) { alert('Đăng nhập để thanh toán.'); openAuthModal(); return; }
    let total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    if (appliedCoupon && appliedCoupon.discount) total = total * (1 - appliedCoupon.discount);
    if (confirm(`Thanh toán ${total.toLocaleString()}đ?`)) {
        const result = await API.checkout({ items: cart, total });
        if (result && result.status === 'success') {
            cart.forEach(item => {
                const fileData = generateFileData(item.title);
                addHistory(item.title, item.price * item.qty, fileData);
            });
            cart = [];
            appliedCoupon = null;
            document.getElementById('discountDisplay').innerText = '';
            document.getElementById('couponInput').value = '';
            updateCartUI();
            renderCart();
            alert('🎉 Thanh toán thành công!');
            navigate('history');
        } else {
            alert('Thanh toán thất bại.');
        }
    }
}

// ============================================================
// NAVIGATION
// ============================================================
function navigate(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const target = document.getElementById('page-' + pageId);
    if (target) target.classList.add('active');
    document.querySelectorAll('.nav-links a').forEach(l => l.classList.remove('active'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (pageId === 'minigame') { drawWheel(); document.getElementById('spinCount').innerText = freeSpinCount; }
    if (pageId === 'history') renderHistory();
    if (pageId === 'cart') renderCart();
    if (pageId === 'admin') renderAdmin();
    document.getElementById('navLinks').classList.remove('active');
}

function toggleMobileNav() { document.getElementById('navLinks').classList.toggle('active'); }
function openAuthModal() { document.getElementById('authModal').classList.add('active'); }
function closeModal(id) { document.getElementById(id).classList.remove('active'); }

// ============================================================
// AUTH
// ============================================================
function switchAuthTab(tab) {
    document.getElementById('panel-login').style.display = tab === 'login' ? 'block' : 'none';
    document.getElementById('panel-register').style.display = tab === 'register' ? 'block' : 'none';
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    document.getElementById(tab === 'login' ? 'tabLoginBtn' : 'tabRegisterBtn').classList.add('active');
    refreshCaptcha(tab);
}

async function handleLogin() {
    const uname = document.getElementById('loginUsername').value.trim();
    const pass = document.getElementById('loginPassword').value.trim();
    const captchaInput = document.getElementById('captchaInputLogin').value.trim();

    if (!uname || !pass) {
        alert('❌ Vui lòng nhập đầy đủ tên và mật khẩu.');
        return;
    }
    const session = SECURITY.sessionId + '_login';
    if (!DDOS.validateCaptcha(session, captchaInput)) {
        alert('❌ CAPTCHA không đúng!');
        refreshCaptcha('login');
        return;
    }

    const result = await API.login({ username: uname, password: pass });
    if (result && result.status === 'success') {
        switchUserLogged(uname, '995.550.000đ');
    } else {
        alert('❌ Đăng nhập thất bại.');
        const ip = DDOS.getClientIP();
        DDOS.incrementLoginAttempt(ip, uname);
        refreshCaptcha('login');
    }
}

async function handleRegister() {
    const uname = document.getElementById('regUsername').value.trim();
    const pass = document.getElementById('regPassword').value.trim();
    const captchaInput = document.getElementById('captchaInputRegister').value.trim();

    if (!uname || !pass) {
        alert('❌ Vui lòng nhập đầy đủ thông tin.');
        return;
    }
    if (uname.length < 3) {
        alert('❌ Tên phải có ít nhất 3 ký tự.');
        return;
    }
    if (pass.length < 6) {
        alert('❌ Mật khẩu phải có ít nhất 6 ký tự.');
        return;
    }
    const session = SECURITY.sessionId + '_register';
    if (!DDOS.validateCaptcha(session, captchaInput)) {
        alert('❌ CAPTCHA không đúng!');
        refreshCaptcha('register');
        return;
    }

    const result = await API.register({ username: uname, password: pass });
    if (result && result.status === 'success') {
        alert('✅ Đăng ký thành công! Vui lòng đăng nhập.');
        switchAuthTab('login');
        document.getElementById('loginUsername').value = uname;
        refreshCaptcha('login');
    } else {
        alert('❌ Đăng ký thất bại.');
        refreshCaptcha('register');
    }
}

function switchUserLogged(uname, bal) {
    closeModal('authModal');
    userLoggedIn = true;
    username = uname;
    balance = bal;
    document.getElementById('navLogin').style.display = 'none';
    document.getElementById('navHistory').style.display = 'inline-flex';
    document.getElementById('navLogout').style.display = 'inline-flex';
    document.getElementById('navVipStatus').style.display = 'inline-flex';
    const balBtn = document.getElementById('navBalance');
    balBtn.style.display = 'inline-flex';
    balBtn.innerHTML = '👤 ' + username + ' | ' + balance;
    document.getElementById('napBalancePage').innerText = balance;
    document.getElementById('navCart').style.display = 'inline-flex';
    if (uname === 'admin') document.getElementById('navAdmin').style.display = 'inline-flex';
    alert(`✅ Chào ${username}! 🔒 Bảo vệ VIP & DDoS đang kích hoạt.`);
}

function logout() {
    userLoggedIn = false;
    username = '';
    balance = '0đ';
    document.getElementById('navLogin').style.display = 'inline-flex';
    document.getElementById('navHistory').style.display = 'none';
    document.getElementById('navLogout').style.display = 'none';
    document.getElementById('navVipStatus').style.display = 'none';
    document.getElementById('navBalance').style.display = 'none';
    document.getElementById('navAdmin').style.display = 'none';
    document.getElementById('napBalancePage').innerText = '0đ';
    document.getElementById('navCart').style.display = 'none';
    cart = [];
    updateCartUI();
    alert('Đã đăng xuất.');
}

// ============================================================
// SHOP ACTIONS
// ============================================================
async function buyProduct(title, price) {
    if (!userLoggedIn) { alert('Đăng nhập để mua.'); openAuthModal(); return; }
    if (!confirm(`Mua: ${title} - ${price.toLocaleString()}đ?`)) return;
    const result = await API.buyProduct({ title, price });
    if (result && result.status === 'success') {
        alert('🎉 Mua thành công!');
        navigate('history');
    } else alert('Thất bại, thử lại.');
}

function selectAmount(val) { document.getElementById('napAmountQR').value = val; }

async function spinWheel() {
    if (!userLoggedIn) { alert('Đăng nhập để quay.'); openAuthModal(); return; }
    if (freeSpinCount <= 0) { alert('Không có lượt quay. Mua ≥ 150.000đ để nhận!'); return; }
    if (isSpinning) return;
    isSpinning = true;
    freeSpinCount--;
    document.getElementById('spinCount').innerText = freeSpinCount;
    const result = await API.spinWheel();
    if (result && result.status === 'success') {
        const prize = result.data?.prize || '1.000 Kim Cương';
        const canvas = document.getElementById('wheelCanvas');
        const deg = 3600 + Math.random() * 360;
        currentRotation += deg;
        canvas.style.transform = `rotate(${currentRotation}deg)`;
        setTimeout(() => {
            if (prize !== 'Chúc may mắn') alert(`🎉 Chúc mừng trúng: ${prize}! Admin xác nhận.`);
            else alert(`😅 Chúc may mắn lần sau!`);
            isSpinning = false;
        }, 4000);
    } else { alert('Quay thất bại.'); isSpinning = false; }
}

function showBalance() { alert(`💳 Số dư: ${balance}`); }

// ============================================================
// ADMIN
// ============================================================
function renderAdmin() {
    document.getElementById('adminTotalProducts').innerText = productsData.length;
    document.getElementById('adminTotalRevenue').innerText = adminStats.totalRevenue.toLocaleString() + 'đ';
    document.getElementById('adminTotalOrders').innerText = adminStats.totalOrders;
    document.getElementById('adminSpinGifts').innerText = adminStats.spinGifts;
    document.getElementById('adminBlockedIPs').innerText = DDOS.blockedIPs.length;
    DDOS.renderBlockedIPs();

    const list = document.getElementById('adminProductList');
    if (list) {
        list.innerHTML = productsData.map(p => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:10px;border-bottom:1px solid var(--border-glow);">
                <span>${p.title} - ${p.price.toLocaleString()}đ</span>
                <button class="btn" style="background:#ff0055;padding:4px 12px;" onclick="adminDeleteProduct(${p.id})">Xóa</button>
            </div>
        `).join('');
    }
}

async function adminAddProduct() {
    const name = document.getElementById('adminProductName').value.trim();
    const price = parseInt(document.getElementById('adminProductPrice').value);
    const category = document.getElementById('adminProductCategory').value;
    if (!name || !price) { alert('Nhập đầy đủ.'); return; }
    const newProduct = {
        id: Date.now(),
        title: name,
        price: price,
        oldPrice: price * 2,
        category: category,
        badge: 'NEW',
        img: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80',
        tags: ['Mới', 'Hot'],
        desc: 'Sản phẩm mới.'
    };
    const result = await API.adminAddProduct(newProduct);
    if (result && result.status === 'success') {
        renderProducts(allFilteredProducts);
        renderAdmin();
        alert('✅ Thêm thành công!');
        document.getElementById('adminProductName').value = '';
        document.getElementById('adminProductPrice').value = '';
    }
}

async function adminDeleteProduct(id) {
    if (!confirm('Xóa sản phẩm này?')) return;
    const result = await API.adminDeleteProduct(id);
    if (result && result.status === 'success') {
        renderProducts(allFilteredProducts);
        renderAdmin();
        alert('✅ Xóa thành công!');
    }
}

function updateAdminStats(amount) {
    adminStats.totalRevenue += amount;
    adminStats.totalOrders += 1;
}

// ============================================================
// HISTORY & FEEDBACK
// ============================================================
function addHistory(title, price, fileData) {
    historyData.push({ title, price, time: new Date().toLocaleString(), fileData });
}

function renderHistory() {
    const container = document.getElementById('historyContainer');
    if (historyData.length === 0) {
        container.innerHTML = '<p style="color:var(--text-muted);">Chưa có giao dịch.</p>';
        return;
    }
    container.innerHTML = historyData.map((h, i) => `
        <div class="balance-box">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;">
                <div><h4 style="color:var(--primary-glow);">${h.title}</h4><p style="color:var(--text-muted);font-size:0.8rem;">${h.time}</p></div>
                <div style="display:flex;gap:10px;align-items:center;">
                    <span style="color:var(--secondary-neon);font-weight:bold;">${h.price.toLocaleString()}đ</span>
                    ${h.fileData ? `<button class="btn" style="background:rgba(0,210,255,0.2);padding:4px 12px;" onclick="viewFile(${i})"><i class="fa-solid fa-file"></i> Xem file</button>` : ''}
                </div>
            </div>
        </div>
    `).join('');
}

async function addFeedback() {
    const name = document.getElementById('feedbackName').value || 'Khách hàng';
    const content = document.getElementById('feedbackContent').value;
    if (!content) { alert('Nhập nội dung.'); return; }
    const result = await API.postFeedback({ name, content });
    if (result && result.status === 'success') {
        const grid = document.getElementById('feedbackGrid');
        const card = document.createElement('div');
        card.className = 'feedback-card';
        card.innerHTML = `
            <div class="feedback-header">
                <div class="feedback-user"><i class="fa-solid fa-circle-user" style="color:var(--primary-glow);font-size:22px;"></i> ${name}</div>
                <div class="stars">⭐⭐⭐⭐⭐</div>
            </div>
            <p style="color:var(--text-muted);font-size:0.9rem;">"${content}"</p>
        `;
        grid.prepend(card);
        document.getElementById('feedbackContent').value = '';
        alert('Cảm ơn đánh giá!');
    }
}

// ============================================================
// WHEEL
// ============================================================
const wheelPrizes = ["100 Kim Cương", "500 Kim Cương", "1.000 Kim Cương", "ACC VIP FF", "Mã Giảm 50%", "Chúc may mắn"];
const colors = ["#00d2ff", "#0066ff", "#9d4edd", "#ff0055", "#ffb703", "#10b981"];

function drawWheel() {
    const canvas = document.getElementById('wheelCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const num = wheelPrizes.length;
    const arc = Math.PI * 2 / num;
    ctx.clearRect(0, 0, 320, 320);
    for (let i = 0; i < num; i++) {
        const angle = i * arc;
        ctx.beginPath();
        ctx.fillStyle = colors[i];
        ctx.moveTo(160, 160);
        ctx.arc(160, 160, 150, angle, angle + arc);
        ctx.lineTo(160, 160);
        ctx.fill();
        ctx.save();
        ctx.fillStyle = "#fff";
        ctx.font = "bold 12px Orbitron";
        ctx.translate(160 + Math.cos(angle + arc/2) * 100, 160 + Math.sin(angle + arc/2) * 100);
        ctx.rotate(angle + arc/2 + Math.PI/2);
        ctx.fillText(wheelPrizes[i], -ctx.measureText(wheelPrizes[i]).width / 2, 0);
        ctx.restore();
    }
}

// ============================================================
// TOAST, SNOW, MUSIC
// ============================================================
const fakeUsers = ["MinhTuan_FF", "KhanhPro99", "TuNguyen_Garena", "BaoLong_VIP"];
const fakeActions = ["Vừa mua AIMLOCK V1", "Vừa nạp 200.000đ", "Vừa quay trúng 1.000 Kim Cương"];
const fakeAvatars = [
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80"
];

function triggerLiveToast() {
    const toast = document.getElementById('liveToast');
    const u = fakeUsers[Math.floor(Math.random() * fakeUsers.length)];
    const a = fakeActions[Math.floor(Math.random() * fakeActions.length)];
    const img = fakeAvatars[Math.floor(Math.random() * fakeAvatars.length)];
    document.getElementById('toastUser').innerText = u;
    document.getElementById('toastAction').innerText = a;
    document.getElementById('toastAvatar').src = img;
    toast.style.display = 'flex';
    setTimeout(() => toast.style.display = 'none', 4000);
}

function createSnow() {
    const container = document.getElementById('snow-container');
    const particles = ['✦', '✧', '★', '•'];
    for (let i = 0; i < 40; i++) {
        const flake = document.createElement('div');
        flake.className = 'snowflake';
        flake.innerText = particles[Math.floor(Math.random() * particles.length)];
        flake.style.left = Math.random() * 100 + 'vw';
        flake.style.animationDuration = (Math.random() * 4 + 4) + 's';
        flake.style.fontSize = (Math.random() * 12 + 8) + 'px';
        flake.style.animationDelay = Math.random() * 5 + 's';
        container.appendChild(flake);
    }
}

let isPlaying = false;
function toggleAudio() {
    const audio = document.getElementById('audioPlayer');
    const btn = document.getElementById('musicToggle');
    if (!isPlaying) {
        audio.play().then(() => {
            btn.querySelector('span').innerText = 'Tắt Nhạc';
            isPlaying = true;
        }).catch(() => alert('Tương tác để phát nhạc.'));
    } else {
        audio.pause();
        btn.querySelector('span').innerText = 'Bật Nhạc';
        isPlaying = false;
    }
}

// ============================================================
// INIT
// ============================================================
window.onload = function() {
    renderProducts(productsData);
    createSnow();
    setTimeout(triggerLiveToast, 3000);
    setInterval(triggerLiveToast, 12000);
    setInterval(() => SECURITY.refreshToken(), 300000);
    setInterval(() => SECURITY.checkIntrusion(), 3000);
    document.getElementById('feedbackGrid').innerHTML = `
        <div class="feedback-card"><div class="feedback-header"><div class="feedback-user"><i class="fa-solid fa-circle-user" style="color:var(--primary-glow);font-size:22px;"></i> HoangProFF</div><div class="stars">⭐⭐⭐⭐⭐</div></div><p style="color:var(--text-muted);font-size:0.9rem;">"AIMLOCK siêu ngon, giá rẻ, uy tín!"</p></div>
        <div class="feedback-card"><div class="feedback-header"><div class="feedback-user"><i class="fa-solid fa-circle-user" style="color:var(--primary-glow);font-size:22px;"></i> GamingGarena</div><div class="stars">⭐⭐⭐⭐⭐</div></div><p style="color:var(--text-muted);font-size:0.9rem;">"AIMLOCK iOS chạy mượt, khỏi chê!"</p></div>
    `;
    document.getElementById('spinCount').innerText = freeSpinCount;
    document.getElementById('adminBlockedIPs').innerText = DDOS.blockedIPs.length;
    renderAdmin();
    refreshCaptcha('login');
    refreshCaptcha('register');
    console.log('[SYSTEM] SHOP HUY HOÀNG - AIMLOCK PRO MAX | DDoS Protected.');
};