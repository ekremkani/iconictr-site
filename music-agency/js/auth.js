// auth.js - Iconic Booking Admin Kimlik Dogrulama Sistemi
const authSystem = {
// Admin bilgileri (gercek uygulamada backend tarafinda olmali)
adminCredentials: {
username: 'admin_1881_',
password: 'Eko7Eko878'
},

// Sabitler
ADMIN_PANEL_URL: 'manage_x7y9z.html',
LOGIN_PAGE_URL: 'admin-login.html',
INDEX_PAGE_URL: 'index.html',

// Storage anahtarlari
TOKEN_KEY: 'iconic_admin_token',
USERNAME_KEY: 'iconic_admin_username',
LOGIN_TIME_KEY: 'iconic_admin_login_time',
SESSION_ID_KEY: 'iconic_admin_session_id',

// Auth storage stratejisi
// sessionStorage tab bazlidir, localStorage kalicidir.
// file:// uzerinden test ederken sayfalar arasi origin farki olusabildigi icin sessionStorage paylasilmayabilir.
// Bu nedenle auth verilerini hem sessionStorage hem localStorage icine yazariz.
_setAuthItem: function(key, value) {
    try { sessionStorage.setItem(key, value); } catch (e) {}
    try { localStorage.setItem(key, value); } catch (e) {}
},
_getAuthItem: function(key) {
    let value = null;
    try { value = sessionStorage.getItem(key); } catch (e) {}
    if (value === null || value === undefined) {
        try { value = localStorage.getItem(key); } catch (e) {}
        if (value !== null && value !== undefined) {
            try { sessionStorage.setItem(key, value); } catch (e) {}
        }
    }
    return value;
},
_removeAuthItem: function(key) {
    try { sessionStorage.removeItem(key); } catch (e) {}
    try { localStorage.removeItem(key); } catch (e) {}
},

// Guvenlik anahtarlari
FAILED_ATTEMPTS_KEY: 'iconic_failed_attempts',
LOCK_TIME_KEY: 'iconic_lock_time',
MAX_ATTEMPTS: 5,
LOCK_DURATION: 30 * 60 * 1000, // 30 dakika
SESSION_DURATION: 2 * 60 * 60 * 1000, // 2 saat

// Session olustur
createSession: function(username) {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 15);
    const token = btoa(`${username}:${timestamp}:${random}:${navigator.userAgent}`);

    return {
        token: token,
        loginTime: timestamp,
        sessionId: `session_${timestamp}_${random}`,
        userAgent: navigator.userAgent
    };
},

// Giris yap
login: function(username, password) {
    return new Promise((resolve, reject) => {
        try {
            // 1. Kilit kontrolu
            if (this.isAccountLocked()) {
                resolve({
                    success: false,
                    message: 'Hesap gecici olarak kilitlendi. Lutfen daha sonra tekrar deneyin.',
                    locked: true,
                    code: 'ACCOUNT_LOCKED'
                });
                return;
            }

            // 2. Kimlik dogrulama
            const isValid = username === this.adminCredentials.username &&
                           password === this.adminCredentials.password;

            if (isValid) {
                // 3. Session olustur
                const sessionData = this.createSession(username);

                // 4. Storage'a kaydet (hem sessionStorage hem localStorage)
                this._setAuthItem(this.TOKEN_KEY, sessionData.token);
                this._setAuthItem(this.USERNAME_KEY, username);
                this._setAuthItem(this.LOGIN_TIME_KEY, sessionData.loginTime.toString());
                this._setAuthItem(this.SESSION_ID_KEY, sessionData.sessionId);

                // 5. Basarisiz denemeleri sifirla
                this.resetFailedAttempts();

                console.log('Giris basarili! Yonlendirme yapilacak:', this.ADMIN_PANEL_URL);

                resolve({
                    success: true,
                    message: 'Giris basarili! Yonlendiriliyorsunuz...',
                    redirectUrl: this.ADMIN_PANEL_URL,
                    code: 'LOGIN_SUCCESS'
                });
            } else {
                // 6. Basarisiz giris
                this.incrementFailedAttempts();
                const attempts = this.getFailedAttempts();
                const remaining = this.MAX_ATTEMPTS - attempts;

                let message = 'Kullanici adi veya sifre hatali!';
                if (remaining > 0 && remaining <= 3) {
                    message += ` ${remaining} deneme hakkiniz kaldi.`;
                } else if (remaining <= 0) {
                    message = 'Hesabiniz 5 basarisiz deneme sonucu 30 dakika kilitlendi.';
                }

                resolve({
                    success: false,
                    message: message,
                    attempts: attempts,
                    remaining: remaining,
                    code: 'INVALID_CREDENTIALS'
                });
            }
        } catch (error) {
            console.error('Login error:', error);
            reject(error);
        }
    });
},

// Cikis yap
logout: function(redirect = true) {
    // Storage'i temizle (hem sessionStorage hem localStorage)
    this._removeAuthItem(this.TOKEN_KEY);
    this._removeAuthItem(this.USERNAME_KEY);
    this._removeAuthItem(this.LOGIN_TIME_KEY);
    this._removeAuthItem(this.SESSION_ID_KEY);

    // Yonlendirme
    if (redirect) {
        setTimeout(() => {
            window.location.href = `${this.LOGIN_PAGE_URL}?logout=true`;
        }, 300);
    }

    return true;
},

// Oturum kontrolu
isLoggedIn: function() {
    const token = this._getAuthItem(this.TOKEN_KEY);
    const loginTime = this._getAuthItem(this.LOGIN_TIME_KEY);

    // Temel kontroller
    if (!token || !loginTime) {
        return false;
    }

    // Token formatini kontrol et
    try {
        const decoded = atob(token);
        const parts = decoded.split(':');
        if (parts.length < 4) {
            this.logout(false);
            return false;
        }
    } catch (e) {
        this.logout(false);
        return false;
    }

    // Zaman kontrolu
    const currentTime = Date.now();
    const sessionAge = currentTime - parseInt(loginTime);

    if (sessionAge > this.SESSION_DURATION) {
        // Oturum suresi doldu
        this.logout(false);
        window.location.href = `${this.LOGIN_PAGE_URL}?session=expired`;
        return false;
    }

    return true;
},

// Giris gerektiren sayfalar icin koruma
requireAuth: function() {
    if (!this.isLoggedIn()) {
        const currentPath = window.location.pathname.split('/').pop();
        if (currentPath !== this.LOGIN_PAGE_URL) {
            window.location.href = `${this.LOGIN_PAGE_URL}?redirect=${encodeURIComponent(currentPath)}`;
        }
        return false;
    }
    return true;
},

// Oturum bilgilerini getir
getSessionInfo: function() {
    if (!this.isLoggedIn()) {
        return null;
    }

    return {
        username: this._getAuthItem(this.USERNAME_KEY),
        loginTime: this._getAuthItem(this.LOGIN_TIME_KEY),
        sessionId: this._getAuthItem(this.SESSION_ID_KEY),
        token: this._getAuthItem(this.TOKEN_KEY)
    };
},

// Admin panel URL'sini getir
getAdminPanelUrl: function() {
    return this.ADMIN_PANEL_URL;
},

// Basarisiz denemeleri artir
incrementFailedAttempts: function() {
    let attempts = this.getFailedAttempts();
    attempts++;
    localStorage.setItem(this.FAILED_ATTEMPTS_KEY, attempts.toString());

    // Maksimum denemeyi astiysa kilit suresini baslat
    if (attempts >= this.MAX_ATTEMPTS) {
        localStorage.setItem(this.LOCK_TIME_KEY, Date.now().toString());
    }
},

// Basarisiz deneme sayisini getir
getFailedAttempts: function() {
    const attempts = localStorage.getItem(this.FAILED_ATTEMPTS_KEY);
    return attempts ? parseInt(attempts) : 0;
},

// Basarisiz denemeleri sifirla
resetFailedAttempts: function() {
    localStorage.removeItem(this.FAILED_ATTEMPTS_KEY);
    localStorage.removeItem(this.LOCK_TIME_KEY);
},

// Hesap kilitli mi kontrol et
isAccountLocked: function() {
    const lockTime = localStorage.getItem(this.LOCK_TIME_KEY);
    if (!lockTime) {
        return false;
    }

    const currentTime = Date.now();
    const lockStartTime = parseInt(lockTime);
    const lockAge = currentTime - lockStartTime;

    if (lockAge > this.LOCK_DURATION) {
        // Kilit suresi doldu, kilidi kaldir
        this.resetFailedAttempts();
        return false;
    }

    return true;
},

// Kilit suresi kalanini getir
getLockTimeRemaining: function() {
    const lockTime = localStorage.getItem(this.LOCK_TIME_KEY);
    if (!lockTime) {
        return 0;
    }

    const currentTime = Date.now();
    const lockStartTime = parseInt(lockTime);
    const lockAge = currentTime - lockStartTime;
    const remaining = this.LOCK_DURATION - lockAge;

    return remaining > 0 ? remaining : 0;
},

// Oturum suresini yenile
refreshSession: function() {
    if (this.isLoggedIn()) {
        this._setAuthItem(this.LOGIN_TIME_KEY, Date.now().toString());
        return true;
    }
    return false;
},

// Sistem durumunu kontrol et
getSystemStatus: function() {
    const isLoggedIn = this.isLoggedIn();
    const failedAttempts = this.getFailedAttempts();
    const isLocked = this.isAccountLocked();
    const lockRemaining = this.getLockTimeRemaining();
    const sessionInfo = this.getSessionInfo();

    return {
        isLoggedIn: isLoggedIn,
        failedAttempts: failedAttempts,
        isLocked: isLocked,
        lockRemaining: lockRemaining,
        sessionInfo: sessionInfo
    };
}


};

// Global erisim
window.authSystem = authSystem;