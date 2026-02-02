(function () {
if (window.authSystem && window.authSystem.ICONIC_AUTH_V2) {
return;
}

function safeJsonParse(s) {
    try { return JSON.parse(s); } catch (e) { return null; }
}

function safeJsonStringify(obj) {
    try { return JSON.stringify(obj); } catch (e) { return ""; }
}

function canUseStorage(storage) {
    try {
        const k = "__t_" + Math.random().toString(36).slice(2);
        storage.setItem(k, "1");
        storage.removeItem(k);
        return true;
    } catch (e) {
        return false;
    }
}

const hasLocal = (() => { try { return !!window.localStorage; } catch (e) { return false; } })();
const hasSession = (() => { try { return !!window.sessionStorage; } catch (e) { return false; } })();
const localOk = hasLocal && canUseStorage(window.localStorage);
const sessionOk = hasSession && canUseStorage(window.sessionStorage);

const STORAGE_PREFIX = "iconic_admin_v2_";
const NAME_SLOT = "__ICONIC_AUTH_V2__";

function readWindowNameState() {
    const raw = window.name || "";
    if (!raw) return null;
    const obj = safeJsonParse(raw);
    if (!obj) return null;
    if (!obj[NAME_SLOT]) return null;
    return obj[NAME_SLOT];
}

function writeWindowNameState(state) {
    const raw = window.name || "";
    const obj = safeJsonParse(raw) || {};
    obj[NAME_SLOT] = state;
    window.name = safeJsonStringify(obj);
}

function clearWindowNameState() {
    const raw = window.name || "";
    const obj = safeJsonParse(raw);
    if (!obj) {
        window.name = "";
        return;
    }
    if (obj[NAME_SLOT]) delete obj[NAME_SLOT];
    window.name = safeJsonStringify(obj);
}

function setItem(key, value) {
    const k = STORAGE_PREFIX + key;

    if (sessionOk) {
        try { sessionStorage.setItem(k, value); } catch (e) {}
    }
    if (localOk) {
        try { localStorage.setItem(k, value); } catch (e) {}
    }

    const state = readWindowNameState() || {};
    state[k] = value;
    writeWindowNameState(state);
}

function getItem(key) {
    const k = STORAGE_PREFIX + key;

    let v = null;

    if (sessionOk) {
        try { v = sessionStorage.getItem(k); } catch (e) { v = null; }
    }
    if (v === null && localOk) {
        try { v = localStorage.getItem(k); } catch (e) { v = null; }
    }
    if (v === null) {
        const state = readWindowNameState();
        if (state && typeof state[k] !== "undefined") {
            v = state[k];
            if (sessionOk) {
                try { sessionStorage.setItem(k, v); } catch (e) {}
            }
            if (localOk) {
                try { localStorage.setItem(k, v); } catch (e) {}
            }
        }
    }

    return v;
}

function removeItem(key) {
    const k = STORAGE_PREFIX + key;

    if (sessionOk) {
        try { sessionStorage.removeItem(k); } catch (e) {}
    }
    if (localOk) {
        try { localStorage.removeItem(k); } catch (e) {}
    }

    const state = readWindowNameState() || {};
    if (typeof state[k] !== "undefined") {
        delete state[k];
        writeWindowNameState(state);
    }
}

function now() { return Date.now(); }

function b64encode(str) {
    try { return btoa(unescape(encodeURIComponent(str))); } catch (e) { return btoa(str); }
}

function b64decode(str) {
    try { return decodeURIComponent(escape(atob(str))); } catch (e) { return atob(str); }
}

const authSystem = {
    __ICONIC_AUTH_V2__: true,

    ADMIN_PANEL_URL: "manage_x7y9z.html",
    LOGIN_PAGE_URL: "admin-login.html",
    INDEX_PAGE_URL: "index.html",

    TOKEN_KEY: "token",
    USERNAME_KEY: "username",
    LOGIN_TIME_KEY: "login_time",
    SESSION_ID_KEY: "session_id",

    FAILED_ATTEMPTS_KEY: "failed_attempts",
    LOCK_TIME_KEY: "lock_time",

    MAX_ATTEMPTS: 5,
    LOCK_DURATION_MS: 30 * 60 * 1000,
    SESSION_DURATION_MS: 2 * 60 * 60 * 1000,

    adminCredentials: {
        username: "admin_1881_",
        password: "Eko7Eko878"
    },

    createSession: function (username) {
        const t = now();
        const rnd = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
        const ua = navigator.userAgent || "";
        const tokenPayload = username + ":" + t + ":" + rnd + ":" + ua;
        const token = b64encode(tokenPayload);

        return {
            token: token,
            loginTime: t,
            sessionId: "sess_" + t + "_" + rnd
        };
    },

    isAccountLocked: function () {
        const lockTimeStr = getItem(this.LOCK_TIME_KEY);
        if (!lockTimeStr) return false;

        const lockTime = parseInt(lockTimeStr, 10);
        if (!lockTime || Number.isNaN(lockTime)) {
            removeItem(this.LOCK_TIME_KEY);
            removeItem(this.FAILED_ATTEMPTS_KEY);
            return false;
        }

        const age = now() - lockTime;
        if (age > this.LOCK_DURATION_MS) {
            removeItem(this.LOCK_TIME_KEY);
            removeItem(this.FAILED_ATTEMPTS_KEY);
            return false;
        }

        return true;
    },

    getLockTimeRemaining: function () {
        const lockTimeStr = getItem(this.LOCK_TIME_KEY);
        if (!lockTimeStr) return 0;

        const lockTime = parseInt(lockTimeStr, 10);
        if (!lockTime || Number.isNaN(lockTime)) return 0;

        const age = now() - lockTime;
        const remaining = this.LOCK_DURATION_MS - age;
        return remaining > 0 ? remaining : 0;
    },

    getFailedAttempts: function () {
        const s = getItem(this.FAILED_ATTEMPTS_KEY);
        const n = s ? parseInt(s, 10) : 0;
        return Number.isNaN(n) ? 0 : n;
    },

    resetFailedAttempts: function () {
        removeItem(this.FAILED_ATTEMPTS_KEY);
        removeItem(this.LOCK_TIME_KEY);
    },

    incrementFailedAttempts: function () {
        let attempts = this.getFailedAttempts();
        attempts += 1;
        setItem(this.FAILED_ATTEMPTS_KEY, String(attempts));

        if (attempts >= this.MAX_ATTEMPTS) {
            setItem(this.LOCK_TIME_KEY, String(now()));
        }
    },

    login: function (username, password) {
        const self = this;

        return new Promise(function (resolve) {
            if (self.isAccountLocked()) {
                resolve({
                    success: false,
                    locked: true,
                    message: "Hesap geçici olarak kilitlendi. Lütfen daha sonra tekrar deneyin."
                });
                return;
            }

            const u = (username || "").trim();
            const p = password || "";

            const isValid = (u === self.adminCredentials.username && p === self.adminCredentials.password);

            if (!isValid) {
                self.incrementFailedAttempts();

                const attempts = self.getFailedAttempts();
                const remaining = Math.max(0, self.MAX_ATTEMPTS - attempts);

                let msg = "Kullanıcı adı veya şifre hatalı!";
                if (remaining > 0 && remaining <= 3) {
                    msg = msg + " " + remaining + " deneme hakkınız kaldı.";
                }
                if (remaining <= 0 || self.isAccountLocked()) {
                    msg = "Hesabınız 5 başarısız deneme sonucu 30 dakika kilitlendi.";
                }

                resolve({
                    success: false,
                    message: msg,
                    attempts: attempts,
                    remaining: remaining,
                    locked: self.isAccountLocked()
                });
                return;
            }

            const session = self.createSession(u);

            setItem(self.TOKEN_KEY, session.token);
            setItem(self.USERNAME_KEY, u);
            setItem(self.LOGIN_TIME_KEY, String(session.loginTime));
            setItem(self.SESSION_ID_KEY, session.sessionId);

            self.resetFailedAttempts();

            resolve({
                success: true,
                message: "Giriş başarılı! Yönlendiriliyorsunuz...",
                redirectUrl: self.ADMIN_PANEL_URL
            });
        });
    },

    logout: function (redirect) {
        removeItem(this.TOKEN_KEY);
        removeItem(this.USERNAME_KEY);
        removeItem(this.LOGIN_TIME_KEY);
        removeItem(this.SESSION_ID_KEY);

        this.resetFailedAttempts();

        if (redirect !== false) {
            window.location.replace(this.LOGIN_PAGE_URL + "?logout=true");
        }
        return true;
    },

    _validateToken: function (token) {
        if (!token) return false;
        try {
            const decoded = b64decode(token);
            const parts = decoded.split(":");
            if (parts.length < 4) return false;
            return true;
        } catch (e) {
            return false;
        }
    },

    isLoggedIn: function () {
        const token = getItem(this.TOKEN_KEY);
        const loginTimeStr = getItem(this.LOGIN_TIME_KEY);

        if (!token || !loginTimeStr) return false;
        if (!this._validateToken(token)) return false;

        const loginTime = parseInt(loginTimeStr, 10);
        if (!loginTime || Number.isNaN(loginTime)) return false;

        const age = now() - loginTime;
        if (age > this.SESSION_DURATION_MS) {
            this.logout(false);
            return false;
        }

        return true;
    },

    refreshSession: function () {
        if (this.isLoggedIn()) {
            setItem(this.LOGIN_TIME_KEY, String(now()));
            return true;
        }
        return false;
    },

    getSessionInfo: function () {
        if (!this.isLoggedIn()) return null;

        return {
            username: getItem(this.USERNAME_KEY),
            loginTime: getItem(this.LOGIN_TIME_KEY),
            sessionId: getItem(this.SESSION_ID_KEY)
        };
    },

    getAdminPanelUrl: function () {
        return this.ADMIN_PANEL_URL;
    },

    requireAuth: function () {
        const current = (window.location.pathname || "").split("/").pop() || "";
        if (current === this.LOGIN_PAGE_URL) return true;

        if (!this.isLoggedIn()) {
            window.location.replace(this.LOGIN_PAGE_URL + "?redirect=" + encodeURIComponent(current));
            return false;
        }
        return true;
    },

    debugStatus: function () {
        const info = {
            url: window.location.href,
            sessionOk: sessionOk,
            localOk: localOk,
            isLoggedIn: this.isLoggedIn(),
            sessionInfo: this.getSessionInfo(),
            failedAttempts: this.getFailedAttempts(),
            locked: this.isAccountLocked(),
            lockRemainingMs: this.getLockTimeRemaining()
        };
        try { console.log("ICONIC AUTH V2 DEBUG", info); } catch (e) {}
        return info;
    }
};

window.authSystem = authSystem;


})();