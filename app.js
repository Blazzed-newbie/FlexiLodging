(function () {
    "use strict";

    function projectNotice(takesPayment) {
        return "FlexiLodging is a college project and is not connected to this hotel. Booking here does not reserve a room with the hotel, " +
            (takesPayment ? "any payment goes to the project owner" : "no payment is taken") + ", and the price is a project price, not the hotel’s own rate.";
    }
    const { destinations, listingPhoto, FX_RATES, currencyNames, languages, translations } = window.FlexiLodgingSite;

    const typeOptions = ["Hotel", "Resort", "Homestay", "Guesthouse", "Hostel", "Villa", "Lodge"];
    const typeKeys = { Hotel: "hotel", Resort: "resort", Homestay: "homestay", Guesthouse: "guesthouse", Hostel: "hostel", Villa: "villa", Lodge: "lodge" };
    const categoryIcons = ["✦", "⌂", "≈", "♡", "⌂", "₨", "✧", "♧"];
    const WISHLIST_KEY = "flexilodging.wishlist.v1";
    const PREFERENCES_KEY = "flexilodging.preferences.v1";
    let preferences = readPreferences();
    const FALLBACK_IMAGE = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 650"><rect width="900" height="650" fill="#e9eee6"/><path d="M0 430 210 250l150 130 175-210 365 280v200H0Z" fill="#b7c9b5"/><path d="m0 525 240-160 180 140 170-115 310 170v90H0Z" fill="#73967c"/><circle cx="700" cy="145" r="52" fill="#f3d6a9"/></svg>'
    );

    const elements = {
        searchForm: document.getElementById("searchForm"),
        locationInput: document.getElementById("locationInput"),
        checkinInput: document.getElementById("checkinInput"),
        checkoutInput: document.getElementById("checkoutInput"),
        guestInput: document.getElementById("guestInput"),
        clearSearchBtn: document.getElementById("clearSearchBtn"),
        destinationGrid: document.getElementById("destinationGrid"),
        destinationSummary: document.getElementById("destinationSummary"),
        destinationEmpty: document.getElementById("destinationEmpty"),
        destinationSection: document.getElementById("destinations"),
        categoryBar: document.getElementById("categoryBar"),
        destinationFilter: document.getElementById("destinationFilter"),
        minPriceInput: document.getElementById("minPriceInput"),
        maxPriceInput: document.getElementById("maxPriceInput"),
        sortSelect: document.getElementById("sortSelect"),
        listingTitle: document.getElementById("listingTitle"),
        activeFilterText: document.getElementById("activeFilterText"),
        clearFiltersBtn: document.getElementById("clearFiltersBtn"),
        wishlistCount: document.getElementById("wishlistCount"),
        modalBackdrop: document.getElementById("modalBackdrop"),
        modalPanel: document.getElementById("modalPanel"),
        modalClose: document.getElementById("modalClose"),
        modalContent: document.getElementById("modalContent"),
        toast: document.getElementById("toast"),
        customerTrips: document.getElementById("customerTrips"),
        flexAiToggle: document.getElementById("flexAiToggle"),
        flexAiPanel: document.getElementById("flexAiPanel"),
        flexAiClose: document.getElementById("flexAiClose"),
        flexAiMessages: document.getElementById("flexAiMessages"),
        flexAiSuggestions: document.getElementById("flexAiSuggestions"),
        flexAiError: document.getElementById("flexAiError"),
        flexAiForm: document.getElementById("flexAiForm"),
        flexAiInput: document.getElementById("flexAiInput"),
        flexAiSend: document.getElementById("flexAiSend"),
        liveOwnerLayout: document.getElementById("liveOwnerLayout"),
        liveOwnerMap: document.getElementById("liveOwnerMap"),
        liveOwnerMapFallback: document.getElementById("liveOwnerMapFallback"),
        liveOwnerMapStatus: document.getElementById("liveOwnerMapStatus"),
        liveOwnerMapLayerNotice: document.getElementById("liveOwnerMapLayerNotice"),
        liveOwnerAmenityFilter: document.getElementById("liveOwnerAmenityFilter")
    };

    function readPreferences() {
        const defaults = { theme: "light", currency: "NPR", language: "en" };
        try {
            const stored = JSON.parse(localStorage.getItem(PREFERENCES_KEY) || "{}");
            return {
                theme: stored.theme === "dark" ? "dark" : defaults.theme,
                currency: Object.prototype.hasOwnProperty.call(FX_RATES, stored.currency) ? stored.currency : defaults.currency,
                language: languages.some(function (language) { return language.code === stored.language; }) ? stored.language : defaults.language
            };
        } catch (error) {
            return defaults;
        }
    }

    function savePreferences() {
        try {
            localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
        } catch (error) {
            showToast("Browser storage is unavailable in this tab.");
        }
    }

    function t(key, values) {
        let value = (translations[preferences.language] && translations[preferences.language][key]) || translations.en[key] || key;
        if (values) Object.keys(values).forEach(function (name) {
            value = value.replace(new RegExp("\\{" + name + "\\}", "g"), String(values[name]));
        });
        return value;
    }

    function guestCountLabel(count) {
        const localizedCount = new Intl.NumberFormat(localeForLanguage(), { useGrouping: false }).format(count);
        return count === 1 ? t("guestOne") : t("guestsMany", { count: localizedCount });
    }

    function applyTheme() {
        document.documentElement.dataset.theme = preferences.theme;
        document.documentElement.style.colorScheme = preferences.theme;
        const themeColor = document.querySelector('meta[name="theme-color"]');
        if (themeColor) themeColor.content = preferences.theme === "dark" ? "#18231c" : "#c8102e";
    }

    function localeForLanguage(language) {
        const item = languages.find(function (entry) { return entry.code === (language || preferences.language); });
        return item ? item.locale : "en-US";
    }

    function renderPreferenceOptions() {
        const languageMarkup = languages.map(function (language) {
            return '<option value="' + language.code + '">' + language.name + '</option>';
        }).join("");
        const currencyMarkup = Object.keys(FX_RATES).map(function (code) {
            return '<option value="' + code + '" title="' + currencyNames[code] + '">' + code + '</option>';
        }).join("");
        const homeLanguage = document.getElementById("homeLanguageSelect");
        const homeCurrency = document.getElementById("homeCurrencySelect");
        if (homeLanguage) homeLanguage.innerHTML = languageMarkup;
        if (homeCurrency) homeCurrency.innerHTML = currencyMarkup;
    }

    function syncThemeControls() {
        const nextLabel = preferences.theme === "dark" ? t("lightTheme") : t("darkTheme");
        const profileButton = document.getElementById("themeToggle");
        const homeButton = document.getElementById("homeThemeToggle");
        if (profileButton) {
            profileButton.textContent = nextLabel;
            profileButton.setAttribute("aria-label", nextLabel);
            profileButton.setAttribute("aria-pressed", String(preferences.theme === "dark"));
        }
        if (homeButton) {
            homeButton.setAttribute("aria-label", nextLabel);
            homeButton.setAttribute("aria-pressed", String(preferences.theme === "dark"));
            homeButton.title = nextLabel;
        }
    }

    function applyStaticTranslations() {
        document.documentElement.lang = preferences.language;
        document.documentElement.dir = preferences.language === "ar" || preferences.language === "ur" ? "rtl" : "ltr";
        document.querySelectorAll("[data-i18n]").forEach(function (node) {
            node.textContent = t(node.dataset.i18n);
        });
        document.querySelectorAll("[data-i18n-placeholder]").forEach(function (node) {
            node.placeholder = t(node.dataset.i18nPlaceholder);
        });
        document.querySelectorAll("[data-i18n-aria]").forEach(function (node) {
            node.setAttribute("aria-label", t(node.dataset.i18nAria));
        });
        Array.from(elements.guestInput.options).forEach(function (option) {
            const count = Number(option.value);
            option.textContent = guestCountLabel(count);
        });
        document.getElementById("minCurrencyLabel").textContent = preferences.currency + " " + t("currencyNight");
        document.getElementById("maxCurrencyLabel").textContent = preferences.currency + " " + t("currencyNight");
        const homeLanguage = document.getElementById("homeLanguageSelect");
        const homeCurrency = document.getElementById("homeCurrencySelect");
        const profileLanguage = document.getElementById("languageSelect");
        const profileCurrency = document.getElementById("currencySelect");
        if (homeLanguage) homeLanguage.value = preferences.language;
        if (homeCurrency) homeCurrency.value = preferences.currency;
        if (profileLanguage) profileLanguage.value = preferences.language;
        if (profileCurrency) profileCurrency.value = preferences.currency;
        document.getElementById("sortSelect").value = document.getElementById("sortSelect").value || "recommended";
        Array.from(document.getElementById("sortSelect").options).forEach(function (option) {
            option.textContent = t(option.dataset.i18n);
        });
        const minStep = FX_RATES.NPR / FX_RATES[preferences.currency] * 500;
        elements.minPriceInput.step = String(Math.max(1, Number(minStep.toFixed(2))));
        elements.maxPriceInput.step = String(Math.max(1, Number(minStep.toFixed(2))));
        syncThemeControls();
        updateAuthControls();
    }

    let searchTerm = "";
    let selectedType = "";
    let activeView = "explore";
    let savedIds = readArray(WISHLIST_KEY);
    let previousFocus = null;
    let toastTimer = null;
    let flexAiHistory = [];
    let flexAiSearches = [];
    let flexAiLastMessage = "";
    let flexAiBusy = false;
    let liveOwnerProperties = [];
    let liveOwnerLoaded = false;
    let liveOwnerRequest = 0;
    let liveOwnerRequestController = null;
    let liveOwnerRefreshTimer = null;
    let liveOwnerMap = null;
    let liveOwnerMapMarkers = new Map();
    let liveOwnerBaseLayers = {};
    let liveOwnerOverlayLayers = {};
    let liveOwnerActiveBaseStyle = "standard";
    let liveOwnerActiveOverlays = new Set();
    let liveOwnerOverlayErrors = {};
    let liveOwnerMapView = "split";
    let liveOwnerMapSelectedId = null;
    let liveOwnerMapBounds = null;
    let liveOwnerMapMovedByUser = false;
    let selectedLiveAmenities = [];
    let liveOwnerAmenityOptions = new Set();
    let liveOwnerStayFilters = {};
    let authUser = null;
    let authLoaded = false;
    let hostActionBusy = false;
    let customerTripsData = [];
    let customerTripsCategory = "upcoming";
    let customerTripsRequest = 0;

    function readArray(key) {
        try {
            const value = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(value) ? value : [];
        } catch (error) {
            return [];
        }
    }

    function writeArray(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            showToast("Browser storage is unavailable in this tab.");
            return false;
        }
    }

    function hasRole(user, role) {
        return Boolean(user && (Array.isArray(user.roles) ? user.roles.includes(role) : user.role === role));
    }

    async function authRequest(path, options) {
        const config = options || {};
        const headers = new Headers(config.headers || {});
        let body = config.body;
        if (body != null && typeof body !== "string") {
            headers.set("Content-Type", "application/json");
            body = JSON.stringify(body);
        }
        let response;
        try {
            response = await fetch(path, { ...config, headers, body, credentials: "same-origin" });
        } catch {
            throw new Error("Unable to reach the FlexiLodging server. Start it with npm.cmd start and try again.");
        }
        let result = {};
        try { result = await response.json(); } catch {}
        if (!response.ok) {
            const error = new Error(result.error || "The request could not be completed.");
            error.status = response.status;
            throw error;
        }
        return result;
    }

    function renderTravellerAuthMessage(message, success) {
        const node = document.getElementById("travellerAuthMessage");
        if (!node) return;
        node.textContent = message || "";
        node.classList.toggle("success", Boolean(success));
    }

    function setAdminAuthMode(isAdminMode) {
        const travellerGate = document.getElementById("travellerAuthGate");
        const adminGate = document.getElementById("adminAuthGate");
        if (travellerGate) travellerGate.classList.toggle("hidden", Boolean(isAdminMode));
        if (adminGate) adminGate.classList.toggle("hidden", !isAdminMode);
        const message = document.getElementById("adminAuthMessage");
        if (message) { message.textContent = ""; message.classList.remove("success"); }
        const focusTarget = isAdminMode ? document.querySelector("#adminLoginForm input[name=email]") : document.querySelector("#travellerLoginForm input[name=email]");
        if (focusTarget) focusTarget.focus();
    }

    function setTravellerAuthTab(tab) {
        const register = tab === "register";
        document.querySelectorAll("[data-traveller-auth-tab]").forEach(function (button) {
            const active = button.dataset.travellerAuthTab === tab;
            button.classList.toggle("active", active);
            button.setAttribute("aria-selected", String(active));
        });
        const loginForm = document.getElementById("travellerLoginForm");
        const registerForm = document.getElementById("travellerRegisterForm");
        if (loginForm) loginForm.classList.toggle("hidden", register);
        if (registerForm) registerForm.classList.toggle("hidden", !register);
        renderTravellerAuthMessage("");
    }

    function setTravellerAuthState(authenticated) {
        const gate = document.getElementById("travellerAuthGate");
        const adminGate = document.getElementById("adminAuthGate");
        const header = document.getElementById("siteHeader");
        const main = document.getElementById("top");
        const footer = document.getElementById("siteFooter");
        if (gate) gate.classList.toggle("hidden", authenticated);
        if (adminGate && authenticated) adminGate.classList.add("hidden");
        if (header) header.classList.toggle("hidden", !authenticated);
        if (main) main.classList.toggle("hidden", !authenticated);
        if (footer) footer.classList.toggle("hidden", !authenticated);
        document.body.classList.toggle("auth-gate-active", !authenticated);
        if (authenticated) window.setTimeout(function () {
            ensureLiveOwnerMap();
            if (liveOwnerMap) liveOwnerMap.invalidateSize({ pan: false });
            scheduleLiveOwnerPropertiesRefresh();
        }, 0);
    }

    // A stay opened from a destination page survives the sign-in step.
    function pendingStayQuery() {
        return new URLSearchParams(window.location.search).has("property") ? window.location.search : "";
    }

    function applyRouteStaySearch(routeParams) {
        const isDate = /^\d{4}-\d{2}-\d{2}$/;
        const checkIn = routeParams.get("checkIn") || "";
        const checkOut = routeParams.get("checkOut") || "";
        const guests = routeParams.get("guests") || "";
        if (isDate.test(checkIn) && isDate.test(checkOut) && checkIn >= nepalToday() && checkOut > checkIn) {
            elements.checkinInput.value = checkIn;
            elements.checkoutInput.value = checkOut;
        }
        if (Array.from(elements.guestInput.options).some(function (option) { return option.value === guests; })) elements.guestInput.value = guests;
    }

    function redirectToTravellerHomepage() {
        window.location.href = "/index.html" + pendingStayQuery();
    }

    function redirectForRole(user) {
        window.location.href = hasRole(user, "admin") ? "/admin.html" : "/index.html" + pendingStayQuery();
    }

    async function submitTravellerLogin(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const button = form.querySelector("button[type=submit]");
        button.disabled = true;
        button.textContent = "Logging in…";
        renderTravellerAuthMessage("");
        try {
            const data = new FormData(form);
            const result = await authRequest("/api/auth/login", { method: "POST", body: {
                email: data.get("email"), password: data.get("password")
            } });
            authUser = result.user;
            authLoaded = true;
            redirectForRole(authUser);
        } catch (error) {
            renderTravellerAuthMessage(error.message);
        } finally {
            button.disabled = false;
            button.textContent = "Log in";
        }
    }

    async function submitTravellerRegistration(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        if (data.get("password") !== data.get("confirmPassword")) {
            renderTravellerAuthMessage("Passwords do not match.");
            return;
        }
        const button = form.querySelector("button[type=submit]");
        button.disabled = true;
        button.textContent = "Creating account…";
        renderTravellerAuthMessage("");
        try {
            const result = await authRequest("/api/auth/register-traveller", { method: "POST", body: {
                fullName: data.get("fullName"), email: data.get("email"), phone: data.get("phone"), password: data.get("password")
            } });
            authUser = result.user;
            authLoaded = true;
            redirectToTravellerHomepage();
        } catch (error) {
            renderTravellerAuthMessage(error.message);
        } finally {
            button.disabled = false;
            button.textContent = "Sign up";
        }
    }

    async function submitAdminLogin(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const button = form.querySelector("button[type=submit]");
        const message = document.getElementById("adminAuthMessage");
        button.disabled = true;
        button.textContent = "Signing in…";
        message.textContent = "";
        try {
            const data = new FormData(form);
            const result = await authRequest("/api/auth/admin-login", { method: "POST", body: {
                email: data.get("email"), password: data.get("password")
            } });
            if (!hasRole(result.user, "admin")) throw new Error("Administrator sign-in could not be verified.");
            authUser = result.user;
            authLoaded = true;
            window.location.href = "/admin.html";
        } catch (error) {
            message.textContent = error.message;
        } finally {
            button.disabled = false;
            button.textContent = "Log in to Admin View";
        }
    }

    function updateAuthControls() {
        const hostButton = document.getElementById("hostBtn");
        const hostLabel = hostButton && hostButton.querySelector("[data-i18n='host']");
        if (hostLabel) hostLabel.textContent = hasRole(authUser, "admin") ? "Admin Dashboard" : hasRole(authUser, "owner") ? "Switch to Owner View" : t("host");
        const avatar = document.getElementById("homeAccountAvatar");
        if (avatar) avatar.textContent = authUser ? (authUser.fullName || "F").trim().charAt(0).toUpperCase() : "B";
    }

    async function loadAuthUser(force) {
        if (authLoaded && !force) return authUser;
        if (window.location.protocol === "file:") {
            authLoaded = true;
            authUser = null;
            setTravellerAuthState(false);
            renderTravellerAuthMessage("Open the FlexiLodging server to sign in.");
            updateAuthControls();
            return null;
        }
        try {
            const result = await authRequest("/api/auth/me");
            authUser = result.user || null;
        } catch (error) {
            authUser = null;
            renderTravellerAuthMessage("Start the FlexiLodging server to sign in.");
        }
        authLoaded = true;
        setTravellerAuthState(Boolean(authUser));
        updateAuthControls();
        return authUser;
    }

    function escapeHtml(value) {
        return String(value == null ? "" : value)
            .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    }

    function money(value) {
        const currency = preferences.currency;
        const locale = localeForLanguage();
        const converted = Number(value) / FX_RATES[currency];
        return new Intl.NumberFormat(locale, {
            style: "currency", currency: currency, maximumFractionDigits: currency === "NPR" || currency === "INR" || currency === "JPY" ? 0 : 2
        }).format(converted);
    }

    function toNpr(value, currency) {
        return Number(value) * FX_RATES[currency || preferences.currency];
    }

    function convertCurrency(value, fromCurrency, toCurrency) {
        return Number(value) * FX_RATES[fromCurrency] / FX_RATES[toCurrency];
    }

    function destinationById(id) {
        return destinations.find(function (destination) { return destination.id === id; });
    }

    function localizedType(type) {
        return typeKeys[type] ? t(typeKeys[type]) : type;
    }

    function localizedDestinationCategory(category) {
        const categories = {
            "Culture & heritage": preferences.language === "ne" ? "संस्कृति र सम्पदा" : category,
            "Lakes & outdoors": preferences.language === "ne" ? "ताल र बाहिरी गतिविधि" : category,
            "Mountain views": preferences.language === "ne" ? "हिमाली दृश्य" : category,
            "Wildlife & culture": preferences.language === "ne" ? "वन्यजन्तु र संस्कृति" : category,
            "Spiritual & heritage": preferences.language === "ne" ? "आध्यात्मिक र सम्पदा" : category,
            "Highland trekking": preferences.language === "ne" ? "उच्च हिमाली पदयात्रा" : category,
            "Heritage hill town": preferences.language === "ne" ? "सम्पदायुक्त पहाडी सहर" : category,
            "Village trekking": preferences.language === "ne" ? "गाउँ र पदयात्रा" : category,
            "Tea & nature": preferences.language === "ne" ? "चिया र प्रकृति" : category,
            "Culture & pilgrimage": preferences.language === "ne" ? "संस्कृति र तीर्थयात्रा" : category,
            "Remote nature": preferences.language === "ne" ? "दुर्गम प्रकृति" : category,
            "High-altitude trekking": preferences.language === "ne" ? "उच्च हिमाली पदयात्रा" : category
        };
        const translated = {
            hi: { "Culture & heritage": "संस्कृति और विरासत", "Lakes & outdoors": "झीलें और बाहरी गतिविधियाँ", "Mountain views": "पहाड़ी नज़ारे", "Wildlife & culture": "वन्यजीव और संस्कृति", "Spiritual & heritage": "आध्यात्मिकता और विरासत", "Highland trekking": "ऊँचाई वाले ट्रेक", "Heritage hill town": "विरासत वाला पहाड़ी शहर", "Village trekking": "गाँव और ट्रेक", "Tea & nature": "चाय और प्रकृति", "Culture & pilgrimage": "संस्कृति और तीर्थ", "Remote nature": "दूरस्थ प्रकृति", "High-altitude trekking": "ऊँचाई वाले ट्रेक" },
            zh: { "Culture & heritage": "文化与遗产", "Lakes & outdoors": "湖泊与户外", "Mountain views": "山景", "Wildlife & culture": "野生动物与文化", "Spiritual & heritage": "宗教与遗产", "Highland trekking": "高地徒步", "Heritage hill town": "山间古镇", "Village trekking": "村落徒步", "Tea & nature": "茶园与自然", "Culture & pilgrimage": "文化与朝圣", "Remote nature": "秘境自然", "High-altitude trekking": "高海拔徒步" },
            es: { "Culture & heritage": "Cultura y patrimonio", "Lakes & outdoors": "Lagos y aire libre", "Mountain views": "Vistas de montaña", "Wildlife & culture": "Fauna y cultura", "Spiritual & heritage": "Espiritualidad y patrimonio", "Highland trekking": "Senderismo de altura", "Heritage hill town": "Pueblo histórico de montaña", "Village trekking": "Rutas entre aldeas", "Tea & nature": "Té y naturaleza", "Culture & pilgrimage": "Cultura y peregrinación", "Remote nature": "Naturaleza remota", "High-altitude trekking": "Trekking de gran altitud" },
            ar: { "Culture & heritage": "الثقافة والتراث", "Lakes & outdoors": "البحيرات والأنشطة الخارجية", "Mountain views": "إطلالات جبلية", "Wildlife & culture": "الحياة البرية والثقافة", "Spiritual & heritage": "الروحانية والتراث", "Highland trekking": "المشي في المرتفعات", "Heritage hill town": "بلدة جبلية تراثية", "Village trekking": "المشي بين القرى", "Tea & nature": "الشاي والطبيعة", "Culture & pilgrimage": "الثقافة والحج", "Remote nature": "طبيعة نائية", "High-altitude trekking": "المشي على ارتفاعات عالية" },
            fr: { "Culture & heritage": "Culture et patrimoine", "Lakes & outdoors": "Lacs et plein air", "Mountain views": "Vues sur les montagnes", "Wildlife & culture": "Faune et culture", "Spiritual & heritage": "Spiritualité et patrimoine", "Highland trekking": "Trek en altitude", "Heritage hill town": "Ville historique des collines", "Village trekking": "Trek de village", "Tea & nature": "Thé et nature", "Culture & pilgrimage": "Culture et pèlerinage", "Remote nature": "Nature isolée", "High-altitude trekking": "Trek en haute altitude" },
            bn: { "Culture & heritage": "সংস্কৃতি ও ঐতিহ্য", "Lakes & outdoors": "হ্রদ ও বাইরের ভ্রমণ", "Mountain views": "পাহাড়ের দৃশ্য", "Wildlife & culture": "বন্যপ্রাণী ও সংস্কৃতি", "Spiritual & heritage": "আধ্যাত্মিকতা ও ঐতিহ্য", "Highland trekking": "উঁচু পাহাড়ে ট্রেকিং", "Heritage hill town": "ঐতিহ্যবাহী পাহাড়ি শহর", "Village trekking": "গ্রামের পথে ট্রেকিং", "Tea & nature": "চা ও প্রকৃতি", "Culture & pilgrimage": "সংস্কৃতি ও তীর্থযাত্রা", "Remote nature": "দূরবর্তী প্রকৃতি", "High-altitude trekking": "উচ্চতায় ট্রেকিং" },
            ja: { "Culture & heritage": "文化・歴史遺産", "Lakes & outdoors": "湖とアウトドア", "Mountain views": "山の眺め", "Wildlife & culture": "野生動物と文化", "Spiritual & heritage": "信仰と歴史遺産", "Highland trekking": "高地トレッキング", "Heritage hill town": "歴史ある山の町", "Village trekking": "村を歩く旅", "Tea & nature": "茶畑と自然", "Culture & pilgrimage": "文化と巡礼", "Remote nature": "秘境の自然", "High-altitude trekking": "高山トレッキング" },
            pt: { "Culture & heritage": "Cultura e patrimônio", "Lakes & outdoors": "Lagos e atividades ao ar livre", "Mountain views": "Vistas das montanhas", "Wildlife & culture": "Vida selvagem e cultura", "Spiritual & heritage": "Espiritualidade e patrimônio", "Highland trekking": "Trekking em altitude", "Heritage hill town": "Cidade histórica nas colinas", "Village trekking": "Trekking entre vilarejos", "Tea & nature": "Chá e natureza", "Culture & pilgrimage": "Cultura e peregrinação", "Remote nature": "Natureza remota", "High-altitude trekking": "Trekking em grande altitude" },
            mr: { "Culture & heritage": "संस्कृती आणि वारसा", "Lakes & outdoors": "तलाव आणि मैदानी उपक्रम", "Mountain views": "डोंगरांची दृश्ये", "Wildlife & culture": "वन्यजीव आणि संस्कृती", "Spiritual & heritage": "आध्यात्मिकता आणि वारसा", "Highland trekking": "उंच भागातील ट्रेक", "Heritage hill town": "वारसास्थळ असलेले डोंगरी शहर", "Village trekking": "गावांमधील ट्रेक", "Tea & nature": "चहा आणि निसर्ग", "Culture & pilgrimage": "संस्कृती आणि तीर्थयात्रा", "Remote nature": "दुर्गम निसर्ग", "High-altitude trekking": "उंच पर्वतीय ट्रेक" },
            gu: { "Culture & heritage": "સંસ્કૃતિ અને વારસો", "Lakes & outdoors": "તળાવો અને બહારની પ્રવૃત્તિઓ", "Mountain views": "પર્વતીય દૃશ્યો", "Wildlife & culture": "વન્યજીવન અને સંસ્કૃતિ", "Spiritual & heritage": "આધ્યાત્મિકતા અને વારસો", "Highland trekking": "ઊંચાઈ પર ટ્રેકિંગ", "Heritage hill town": "વારસાવાળું પર્વતીય શહેર", "Village trekking": "ગામડાંમાં ટ્રેકિંગ", "Tea & nature": "ચા અને પ્રકૃતિ", "Culture & pilgrimage": "સંસ્કૃતિ અને યાત્રા", "Remote nature": "દૂરસ્થ પ્રકૃતિ", "High-altitude trekking": "ઊંચાઈવાળું ટ્રેકિંગ" },
            kn: { "Culture & heritage": "ಸಂಸ್ಕೃತಿ ಮತ್ತು ಪರಂಪರೆ", "Lakes & outdoors": "ಸರೋವರಗಳು ಮತ್ತು ಹೊರಾಂಗಣ", "Mountain views": "ಪರ್ವತ ದೃಶ್ಯಗಳು", "Wildlife & culture": "ವನ್ಯಜೀವಿ ಮತ್ತು ಸಂಸ್ಕೃತಿ", "Spiritual & heritage": "ಆಧ್ಯಾತ್ಮಿಕತೆ ಮತ್ತು ಪರಂಪರೆ", "Highland trekking": "ಎತ್ತರ ಪ್ರದೇಶದ ಟ್ರೆಕ್ಕಿಂಗ್", "Heritage hill town": "ಪರಂಪರೆಯ ಬೆಟ್ಟದ ಪಟ್ಟಣ", "Village trekking": "ಹಳ್ಳಿಗಳ ಟ್ರೆಕ್ಕಿಂಗ್", "Tea & nature": "ಚಹಾ ಮತ್ತು ಪ್ರಕೃತಿ", "Culture & pilgrimage": "ಸಂಸ್ಕೃತಿ ಮತ್ತು ತೀರ್ಥಯಾತ್ರೆ", "Remote nature": "ದೂರದ ಪ್ರಕೃತಿ", "High-altitude trekking": "ಎತ್ತರದ ಟ್ರೆಕ್ಕಿಂಗ್" },
            ta: { "Culture & heritage": "கலாச்சாரம் மற்றும் பாரம்பரியம்", "Lakes & outdoors": "ஏரிகள் மற்றும் வெளிப்புறம்", "Mountain views": "மலைக் காட்சிகள்", "Wildlife & culture": "வனவிலங்கு மற்றும் கலாச்சாரம்", "Spiritual & heritage": "ஆன்மிகம் மற்றும் பாரம்பரியம்", "Highland trekking": "மலைப்பகுதி நடைபயணம்", "Heritage hill town": "பாரம்பரிய மலை நகரம்", "Village trekking": "கிராம நடைபயணம்", "Tea & nature": "தேநீர் மற்றும் இயற்கை", "Culture & pilgrimage": "கலாச்சாரம் மற்றும் புனிதப் பயணம்", "Remote nature": "தொலைதூர இயற்கை", "High-altitude trekking": "உயரமான மலை நடைபயணம்" },
            te: { "Culture & heritage": "సంస్కృతి మరియు వారసత్వం", "Lakes & outdoors": "సరస్సులు మరియు బహిరంగ ప్రదేశాలు", "Mountain views": "పర్వత దృశ్యాలు", "Wildlife & culture": "వన్యప్రాణులు మరియు సంస్కృతి", "Spiritual & heritage": "ఆధ్యాత్మికత మరియు వారసత్వం", "Highland trekking": "ఎత్తైన ప్రాంత ట్రెక్కింగ్", "Heritage hill town": "వారసత్వ పర్వత పట్టణం", "Village trekking": "గ్రామీణ ట్రెక్కింగ్", "Tea & nature": "టీ మరియు ప్రకృతి", "Culture & pilgrimage": "సంస్కృతి మరియు తీర్థయాత్ర", "Remote nature": "దూర ప్రాంత ప్రకృతి", "High-altitude trekking": "ఎత్తైన పర్వత ట్రెక్కింగ్" },
            ml: { "Culture & heritage": "സംസ്കാരവും പൈതൃകവും", "Lakes & outdoors": "തടാകങ്ങളും ഔട്ട്ഡോറും", "Mountain views": "മലനിര കാഴ്ചകൾ", "Wildlife & culture": "വന്യജീവികളും സംസ്കാരവും", "Spiritual & heritage": "ആത്മീയതയും പൈതൃകവും", "Highland trekking": "ഉയർന്ന പ്രദേശ ട്രെക്കിംഗ്", "Heritage hill town": "പൈതൃക മലനഗരം", "Village trekking": "ഗ്രാമങ്ങളിലൂടെയുള്ള ട്രെക്കിംഗ്", "Tea & nature": "ചായയും പ്രകൃതിയും", "Culture & pilgrimage": "സംസ്കാരവും തീർത്ഥാടനവും", "Remote nature": "വിദൂര പ്രകൃതി", "High-altitude trekking": "ഉയർന്ന മലനിര ട്രെക്കിംഗ്" },
            pa: { "Culture & heritage": "ਸੱਭਿਆਚਾਰ ਅਤੇ ਵਿਰਾਸਤ", "Lakes & outdoors": "ਝੀਲਾਂ ਅਤੇ ਬਾਹਰੀ ਗਤੀਵਿਧੀਆਂ", "Mountain views": "ਪਹਾੜੀ ਨਜ਼ਾਰੇ", "Wildlife & culture": "ਜੰਗਲੀ ਜੀਵਨ ਅਤੇ ਸੱਭਿਆਚਾਰ", "Spiritual & heritage": "ਅਧਿਆਤਮਿਕਤਾ ਅਤੇ ਵਿਰਾਸਤ", "Highland trekking": "ਉੱਚਾਈ ਵਾਲੀ ਟ੍ਰੈਕਿੰਗ", "Heritage hill town": "ਵਿਰਾਸਤੀ ਪਹਾੜੀ ਸ਼ਹਿਰ", "Village trekking": "ਪਿੰਡਾਂ ਵਿੱਚ ਟ੍ਰੈਕਿੰਗ", "Tea & nature": "ਚਾਹ ਅਤੇ ਕੁਦਰਤ", "Culture & pilgrimage": "ਸੱਭਿਆਚਾਰ ਅਤੇ ਤੀਰਥ", "Remote nature": "ਦੂਰਲਾ ਕੁਦਰਤ", "High-altitude trekking": "ਉੱਚੇ ਪਹਾੜਾਂ ਦੀ ਟ੍ਰੈਕਿੰਗ" },
            ur: { "Culture & heritage": "ثقافت اور ورثہ", "Lakes & outdoors": "جھیلیں اور بیرونی سرگرمیاں", "Mountain views": "پہاڑی مناظر", "Wildlife & culture": "جنگلی حیات اور ثقافت", "Spiritual & heritage": "روحانیت اور ورثہ", "Highland trekking": "بلند علاقوں کی ٹریکنگ", "Heritage hill town": "ورثے والا پہاڑی شہر", "Village trekking": "دیہاتی ٹریکنگ", "Tea & nature": "چائے اور فطرت", "Culture & pilgrimage": "ثقافت اور زیارت", "Remote nature": "دور دراز فطرت", "High-altitude trekking": "بلند پہاڑی ٹریکنگ" }
        };
        return (translated[preferences.language] && translated[preferences.language][category]) || categories[category] || category;
    }

    function normalize(value) {
        return String(value || "").trim().toLocaleLowerCase();
    }

    function matchesSearch(text) {
        return !searchTerm || normalize(text).includes(normalize(searchTerm));
    }

    function destinationMatches(destination) {
        if (!searchTerm) return true;
        const directMatch = [destination.name, destination.region].join(" ");
        if (matchesSearch(directMatch)) return true;
        return liveOwnerProperties.some(function (property) { return property.destinationId === destination.id && liveOwnerPropertyMatches(property); });
    }

    function imageTag(src, alt, className) {
        return '<img class="' + escapeHtml(className || "") + '" src="' + escapeHtml(src) + '" alt="' + escapeHtml(alt) + '" loading="lazy" data-fallback="true">';
    }

    function bindImageFallbacks(container) {
        container.querySelectorAll("img[data-fallback]").forEach(function (image) {
            const useFallback = function () {
                if (image.src !== FALLBACK_IMAGE) {
                    image.src = FALLBACK_IMAGE;
                    image.classList.add("image-fallback");
                }
            };
            image.addEventListener("error", useFallback, { once: true });
            if (image.complete && image.naturalWidth === 0) useFallback();
        });
    }

    // Destination pages open in their own tab and keep the dates and guests already searched for.
    function destinationUrl(id) {
        const params = new URLSearchParams({ id: id });
        if (liveOwnerStayFilters.checkIn && liveOwnerStayFilters.checkOut) {
            params.set("checkIn", liveOwnerStayFilters.checkIn);
            params.set("checkOut", liveOwnerStayFilters.checkOut);
        }
        if (liveOwnerStayFilters.guests) params.set("guests", String(liveOwnerStayFilters.guests));
        return "destination.html?" + params.toString();
    }

    function destinationCard(destination) {
        return '<a class="destination-card" href="' + escapeHtml(destinationUrl(destination.id)) + '" target="_blank" rel="noopener" aria-label="Explore ' + escapeHtml(destination.name) + ' (opens in a new tab)">' +
            '<span class="destination-photo-wrap">' + imageTag(destination.image, destination.imageAlt, "destination-image") +
            '<span class="destination-tag">' + escapeHtml(localizedDestinationCategory(destination.category)) + '</span></span>' +
            '<span class="destination-copy"><span class="destination-card-heading"><strong>' + escapeHtml(destination.name) + '</strong><span aria-hidden="true">↗</span></span>' +
            '<span class="destination-region">' + escapeHtml(destination.region) + '</span>' +
            '<span class="destination-description">' + escapeHtml(destination.description) + '</span>' +
            '<span class="destination-explore">' + t("exploreDestination") + ' <span aria-hidden="true">→</span></span></span></a>';
    }

    function renderDestinations() {
        const matches = destinations.filter(destinationMatches);
        elements.destinationGrid.innerHTML = matches.map(destinationCard).join("");
        elements.destinationEmpty.classList.toggle("hidden", matches.length > 0);
        elements.destinationSummary.textContent = searchTerm
            ? (matches.length === 1 ? t("destinationMatch", { count: matches.length }) : t("destinationMatches", { count: matches.length })) + ' "' + searchTerm + '".'
            : t("destinationIntro");
        bindImageFallbacks(elements.destinationGrid);
    }

    function renderTypeOptions() {
        const selectedDestination = elements.destinationFilter.value;
        const options = ['<button class="category active" type="button" data-type-filter="" aria-pressed="true"><span class="category-icon">✦</span><span>' + t("allStays") + '</span></button>'];
        typeOptions.forEach(function (type, index) {
            const label = localizedType(type);
            options.push('<button class="category" type="button" data-type-filter="' + escapeHtml(type) + '" aria-pressed="false"><span class="category-icon">' +
                categoryIcons[index + 1] + '</span><span>' + escapeHtml(label) + '</span></button>');
        });
        elements.categoryBar.innerHTML = options.join("");
        elements.destinationFilter.innerHTML = '<option value="">' + t("allDestinations") + '</option>' + destinations.map(function (destination) {
            return '<option value="' + escapeHtml(destination.id) + '">' + escapeHtml(destination.name) + '</option>';
        }).join("");
        elements.destinationFilter.value = selectedDestination;
    }

    function setActiveTypeButtons() {
        elements.categoryBar.querySelectorAll("[data-type-filter]").forEach(function (button) {
            const active = button.dataset.typeFilter === selectedType;
            button.classList.toggle("active", active);
            button.setAttribute("aria-pressed", String(active));
        });
    }

    function stayDatesLabel() {
        return formatDate(liveOwnerStayFilters.checkIn) + " – " + formatDate(liveOwnerStayFilters.checkOut);
    }

    function updateFilterSummary() {
        const active = [];
        if (elements.destinationFilter.value) {
            const destination = destinationById(elements.destinationFilter.value);
            if (destination) active.push(destination.name);
        }
        if (selectedType) active.push(localizedType(selectedType));
        if (elements.minPriceInput.value) active.push(t("from") + " " + money(toNpr(elements.minPriceInput.value)));
        if (elements.maxPriceInput.value) active.push(t("to") + " " + money(toNpr(elements.maxPriceInput.value)));
        if (liveOwnerStayFilters.checkIn) active.push(stayDatesLabel());
        if (liveOwnerStayFilters.guests > 1) active.push(guestCountLabel(liveOwnerStayFilters.guests));
        elements.activeFilterText.textContent = active.length ? t("filtersPrefix") + " " + active.join(" · ") : "";
    }

    function renderListingHeader() {
        elements.listingTitle.textContent = activeView === "wishlist" ? t("wishlist") : searchTerm ? t("matching") : t("staysAcross");
        elements.destinationSection.classList.toggle("hidden", activeView === "wishlist");
        elements.wishlistCount.textContent = String(savedIds.length);
        updateFilterSummary();
        setActiveTypeButtons();
    }

    function renderAll() {
        renderDestinations();
        renderListingHeader();
        renderLiveOwnerProperties();
    }

    function liveOwnerPropertyMatches(property) {
        if (activeView === "wishlist" && !savedIds.includes(property.id)) return false;
        const haystack = [property.name, property.destinationName, property.destinationRegion, property.municipality, property.district, property.propertyType, property.businessName, property.ownerName, property.streetAddress, property.description].join(" ");
        if (searchTerm && !normalize(haystack).includes(normalize(searchTerm))) return false;
        if (elements.destinationFilter.value && property.destinationId !== elements.destinationFilter.value) return false;
        if (selectedType && property.propertyType !== selectedType) return false;
        const min = elements.minPriceInput.value === "" ? null : toNpr(elements.minPriceInput.value);
        const max = elements.maxPriceInput.value === "" ? null : toNpr(elements.maxPriceInput.value);
        // The server matches individual rooms; this only hides clear mismatches until its answer arrives.
        if (min !== null && property.priceToNpr < Math.round(min)) return false;
        if (max !== null && property.priceFromNpr > Math.round(max)) return false;
        if (selectedLiveAmenities.some(function (amenity) {
            return !property.amenities.some(function (propertyAmenity) { return normalize(propertyAmenity) === normalize(amenity); });
        })) return false;
        return true;
    }

    function hasValidCoordinates(property) {
        return Boolean(property && property.hasCoordinates && Number.isFinite(Number(property.latitude)) && Number.isFinite(Number(property.longitude)) &&
            Number(property.latitude) >= -90 && Number(property.latitude) <= 90 && Number(property.longitude) >= -180 && Number(property.longitude) <= 180);
    }

    function liveOwnerQueryParams() {
        const params = new URLSearchParams({ limit: "100" });
        if (elements.destinationFilter.value) params.set("destinationId", elements.destinationFilter.value);
        if (selectedType) params.set("type", selectedType);
        if (searchTerm) params.set("q", searchTerm.slice(0, 80));
        if (elements.minPriceInput.value !== "") params.set("minPriceNpr", String(Math.max(0, Math.round(toNpr(elements.minPriceInput.value)))));
        if (elements.maxPriceInput.value !== "") params.set("maxPriceNpr", String(Math.max(0, Math.round(toNpr(elements.maxPriceInput.value)))));
        if (selectedLiveAmenities.length) params.set("amenities", selectedLiveAmenities.join(","));
        if (liveOwnerStayFilters.guests != null) params.set("guestCount", String(liveOwnerStayFilters.guests));
        if (liveOwnerStayFilters.checkIn) params.set("checkIn", liveOwnerStayFilters.checkIn);
        if (liveOwnerStayFilters.checkOut) params.set("checkOut", liveOwnerStayFilters.checkOut);
        if (liveOwnerMapMovedByUser && liveOwnerMapBounds) {
            params.set("minLat", String(liveOwnerMapBounds.minLat));
            params.set("maxLat", String(liveOwnerMapBounds.maxLat));
            params.set("minLng", String(liveOwnerMapBounds.minLng));
            params.set("maxLng", String(liveOwnerMapBounds.maxLng));
        }
        return params;
    }

    function liveOwnerMapIsVisible() {
        const panel = document.getElementById("liveOwnerMapPanel");
        if (!panel || window.getComputedStyle(panel).display === "none") return false;
        const rect = panel.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
    }

    function captureLiveOwnerMapBounds() {
        if (!liveOwnerMap || !liveOwnerMapIsVisible()) return;
        const bounds = liveOwnerMap.getBounds();
        const southWest = bounds.getSouthWest();
        const northEast = bounds.getNorthEast();
        if (![southWest.lat, northEast.lat, southWest.lng, northEast.lng].every(Number.isFinite)) return;
        liveOwnerMapBounds = { minLat: southWest.lat, maxLat: northEast.lat, minLng: southWest.lng, maxLng: northEast.lng };
    }

    function updateLiveOwnerAmenityOptions(properties) {
        const select = elements.liveOwnerAmenityFilter;
        if (!select) return;
        properties.forEach(function (property) {
            (property.amenities || []).forEach(function (amenity) { liveOwnerAmenityOptions.add(amenity); });
        });
        const options = Array.from(liveOwnerAmenityOptions).sort(function (a, b) { return a.localeCompare(b); });
        select.innerHTML = options.length ? options.map(function (amenity) {
            return '<option value="' + escapeHtml(amenity) + '"' + (selectedLiveAmenities.includes(amenity) ? ' selected' : '') + '>' + escapeHtml(amenity) + '</option>';
        }).join("") : '<option value="" disabled>No amenity filters available</option>';
    }

    function liveOwnerPopup(property) {
        const photo = listingPhoto(property);
        return '<div class="map-popup">' + (photo ? '<img class="map-popup-image" src="' + escapeHtml(photo.image) + '" alt="' + escapeHtml(photo.imageAlt) + '" data-fallback="true">' : "") +
            '<h3>' + escapeHtml(property.name) + '</h3><p>' + escapeHtml(property.destinationName + " · " + property.municipality) + '</p>' +
            '<p><strong>' + priceLabel(property) + ' ' + escapeHtml(money(property.priceFromNpr)) + ' / night</strong></p>' +
            '<button class="map-preview-button" type="button" data-book-live-property="' + escapeHtml(property.id) + '">Book Now →</button></div>';
    }

    function updateLiveOwnerMarkerIcons() {
        liveOwnerMapMarkers.forEach(function (marker, id) {
            const property = liveOwnerProperties.find(function (item) { return item.id === id; });
            if (!property) return;
            marker.setIcon(window.L.divIcon({
                className: "map-price-marker-wrap",
                html: '<span class="map-price-marker' + (id === liveOwnerMapSelectedId ? ' selected' : '') + '">' + escapeHtml(money(property.priceFromNpr)) + '</span>',
                iconSize: [0, 0],
                iconAnchor: [0, 0],
                popupAnchor: [0, -10]
            }));
        });
    }

    function syncLiveOwnerMap(matches) {
        const map = ensureLiveOwnerMap();
        if (!map) return;
        const mapped = matches.filter(hasValidCoordinates);
        const mappedIds = new Set(mapped.map(function (property) { return property.id; }));
        liveOwnerMapMarkers.forEach(function (marker, id) {
            if (!mappedIds.has(id)) {
                marker.removeFrom(map);
                liveOwnerMapMarkers.delete(id);
            }
        });
        mapped.forEach(function (property) {
            let marker = liveOwnerMapMarkers.get(property.id);
            if (!marker) {
                marker = window.L.marker([Number(property.latitude), Number(property.longitude)], {
                    title: property.name,
                    alt: property.name,
                    keyboard: true
                }).addTo(map);
                marker.on("click", function () { selectLiveOwnerProperty(property.id, true); });
                liveOwnerMapMarkers.set(property.id, marker);
            } else {
                marker.setLatLng([Number(property.latitude), Number(property.longitude)]);
            }
            marker.bindPopup(liveOwnerPopup(property), { closeButton: true, autoPan: true });
        });
        updateLiveOwnerMarkerIcons();
        const locatedCount = mapped.length;
        const unlocatedCount = matches.length - locatedCount;
        if (elements.liveOwnerMapStatus) {
            elements.liveOwnerMapStatus.textContent = matches.length
                ? matches.length + " matching stay" + (matches.length === 1 ? "" : "s") + " · " + locatedCount + " on map" + (unlocatedCount ? " · " + unlocatedCount + " without coordinates" : "")
                : "No matching stays";
        }
    }

    function updateLiveOwnerMapStyleControls() {
        document.querySelectorAll("[data-live-map-style]").forEach(function (button) {
            const active = button.dataset.liveMapStyle === liveOwnerActiveBaseStyle;
            button.classList.toggle("active", active);
            button.setAttribute("aria-pressed", String(active));
        });
        document.querySelectorAll("[data-live-map-overlay]").forEach(function (input) {
            input.checked = liveOwnerActiveOverlays.has(input.dataset.liveMapOverlay);
        });
    }

    function updateLiveOwnerMapLayerNotice(message) {
        if (elements.liveOwnerMapLayerNotice) elements.liveOwnerMapLayerNotice.textContent = message;
    }

    function switchLiveOwnerBaseStyle(style) {
        if (!liveOwnerMap || !liveOwnerBaseLayers[style] || style === liveOwnerActiveBaseStyle) return;
        const previousLayer = liveOwnerBaseLayers[liveOwnerActiveBaseStyle];
        if (previousLayer && liveOwnerMap.hasLayer(previousLayer)) liveOwnerMap.removeLayer(previousLayer);
        liveOwnerMap.addLayer(liveOwnerBaseLayers[style]);
        liveOwnerActiveBaseStyle = style;
        updateLiveOwnerMapStyleControls();
        updateLiveOwnerMapLayerNotice(style === "satellite"
            ? "Satellite imagery is provided by Esri; attribution is shown on the map."
            : style === "terrain"
                ? "Terrain styling is provided by OpenTopoMap; attribution is shown on the map."
                : "Street map is provided by OpenStreetMap; attribution is shown on the map.");
        window.setTimeout(function () { liveOwnerMap.invalidateSize({ pan: false }); }, 0);
    }

    function toggleLiveOwnerOverlay(overlay, enabled) {
        if (!liveOwnerMap) return;
        const layer = liveOwnerOverlayLayers[overlay];
        if (!layer) {
            const input = document.querySelector('[data-live-map-overlay="' + overlay + '"]');
            if (input) input.checked = false;
            updateLiveOwnerMapLayerNotice(overlay === "traffic"
                ? "Traffic is unavailable because no live traffic provider/API key is configured."
                : "Transit is unavailable because no supported transit provider is configured.");
            return;
        }
        if (enabled) {
            liveOwnerOverlayErrors[overlay] = 0;
            liveOwnerMap.addLayer(layer);
            liveOwnerActiveOverlays.add(overlay);
        } else {
            liveOwnerMap.removeLayer(layer);
            liveOwnerActiveOverlays.delete(overlay);
        }
        updateLiveOwnerMapStyleControls();
        updateLiveOwnerMapLayerNotice(enabled ? "Biking overlay enabled. CyclOSM uses OpenStreetMap cycling data." : "Biking overlay disabled.");
    }

    function monitorLiveOwnerOverlay(overlay, layer) {
        layer.on("tileerror", function () {
            liveOwnerOverlayErrors[overlay] = Number(liveOwnerOverlayErrors[overlay] || 0) + 1;
            if (liveOwnerOverlayErrors[overlay] < 2) return;
            if (liveOwnerMap && liveOwnerMap.hasLayer(layer)) liveOwnerMap.removeLayer(layer);
            liveOwnerActiveOverlays.delete(overlay);
            const input = document.querySelector('[data-live-map-overlay="' + overlay + '"]');
            if (input) {
                input.checked = false;
                input.disabled = true;
                const label = input.closest("label");
                if (label) {
                    label.classList.add("is-unavailable");
                    const note = label.querySelector("small");
                    if (note) note.textContent = "Provider failed to load";
                }
            }
            updateLiveOwnerMapStyleControls();
            updateLiveOwnerMapLayerNotice("Biking data could not be loaded from CyclOSM, so the overlay was disabled.");
        });
    }

    function initializeLiveOwnerMapLayers() {
        liveOwnerBaseLayers = {
            standard: window.L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
                maxZoom: 19,
                attribution: "&copy; OpenStreetMap contributors"
            }),
            satellite: window.L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
                maxZoom: 22,
                attribution: "Sources: Esri, Maxar, Earthstar Geographics, and the GIS User Community"
            }),
            terrain: window.L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
                maxZoom: 17,
                attribution: "Map data: &copy; OpenStreetMap contributors, SRTM | Map style: &copy; OpenTopoMap (CC-BY-SA)"
            })
        };
        liveOwnerOverlayLayers = {
            biking: window.L.tileLayer("https://{s}.tile-cyclosm.openstreetmap.fr/cyclosm-lite/{z}/{x}/{y}.png", {
                maxZoom: 20,
                opacity: 0.86,
                attribution: "CyclOSM | Map data: &copy; OpenStreetMap contributors"
            })
        };
        monitorLiveOwnerOverlay("biking", liveOwnerOverlayLayers.biking);
        liveOwnerBaseLayers[liveOwnerActiveBaseStyle].addTo(liveOwnerMap);
        updateLiveOwnerMapStyleControls();
    }

    function ensureLiveOwnerMap() {
        if (liveOwnerMap) return liveOwnerMap;
        if (!elements.liveOwnerMap || window.location.protocol === "file:") return null;
        const main = document.getElementById("top");
        if (main && main.classList.contains("hidden")) return null;
        if (!window.L) {
            if (elements.liveOwnerMapFallback) elements.liveOwnerMapFallback.classList.remove("hidden");
            if (elements.liveOwnerMapStatus) elements.liveOwnerMapStatus.textContent = "Interactive map unavailable";
            return null;
        }
        liveOwnerMap = window.L.map(elements.liveOwnerMap, { zoomControl: false, scrollWheelZoom: true, preferCanvas: true }).setView([28.3949, 84.1240], 7);
        // The map style buttons sit in the top corners.
        window.L.control.zoom({ position: "bottomleft" }).addTo(liveOwnerMap);
        initializeLiveOwnerMapLayers();
        const markMoved = function () { liveOwnerMapMovedByUser = true; };
        liveOwnerMap.on("dragstart", markMoved);
        ["wheel", "dblclick"].forEach(function (name) { elements.liveOwnerMap.addEventListener(name, markMoved, { passive: true }); });
        elements.liveOwnerMap.addEventListener("touchmove", markMoved, { passive: true });
        elements.liveOwnerMap.addEventListener("click", function (event) { if (event.target.closest(".leaflet-control-zoom")) markMoved(); }, true);
        elements.liveOwnerMap.addEventListener("keydown", function (event) { if (/^(Arrow|[+=_-]$)/.test(event.key)) markMoved(); }, true);
        liveOwnerMap.on("moveend", refreshForMapMove);
        liveOwnerMap.on("zoomend", refreshForMapMove);
        liveOwnerMap.whenReady(function () { window.setTimeout(function () { liveOwnerMap.invalidateSize({ pan: false }); }, 0); });
        if (elements.liveOwnerMapFallback) elements.liveOwnerMapFallback.classList.add("hidden");
        return liveOwnerMap;
    }

    function setLiveOwnerMapView(view) {
        if (!["split", "map", "list"].includes(view)) return;
        liveOwnerMapView = view;
        if (elements.liveOwnerLayout) {
            elements.liveOwnerLayout.classList.remove("live-owner-layout-split", "live-owner-layout-map", "live-owner-layout-list");
            elements.liveOwnerLayout.classList.add("live-owner-layout-" + view);
        }
        document.querySelectorAll("[data-live-map-view]").forEach(function (button) {
            const active = button.dataset.liveMapView === view;
            button.classList.toggle("active", active);
            button.setAttribute("aria-selected", String(active));
        });
        ensureLiveOwnerMap();
        if (liveOwnerMap) window.setTimeout(function () {
            liveOwnerMap.invalidateSize({ pan: false });
            if (view !== "list") scheduleLiveOwnerPropertiesRefresh();
        }, 50);
    }

    function selectLiveOwnerProperty(id, openPreview) {
        const property = liveOwnerProperties.find(function (item) { return item.id === id; });
        if (!property) return;
        liveOwnerMapSelectedId = id;
        document.querySelectorAll("[data-live-property-card]").forEach(function (card) {
            const selected = card.dataset.livePropertyCard === id;
            card.classList.toggle("is-selected", selected);
            card.setAttribute("aria-selected", String(selected));
        });
        updateLiveOwnerMarkerIcons();
        const marker = liveOwnerMapMarkers.get(id);
        if (marker && liveOwnerMap) {
            if (openPreview) {
                liveOwnerMap.panTo(marker.getLatLng(), { animate: true });
                marker.openPopup();
            }
        }
        if (openPreview) {
            const card = Array.from(document.querySelectorAll("[data-live-property-card]")).find(function (item) { return item.dataset.livePropertyCard === id; });
            if (card && liveOwnerMapView !== "map") card.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
    }

    // The map narrows results only after the traveller moves it; a new search looks everywhere again.
    function refreshForMapMove() {
        if (!liveOwnerMapMovedByUser || !liveOwnerMapIsVisible()) return;
        captureLiveOwnerMapBounds();
        scheduleLiveOwnerPropertiesRefresh();
    }

    function releaseLiveOwnerMapBounds() {
        liveOwnerMapMovedByUser = false;
        liveOwnerMapBounds = null;
    }

    function livePrice(property) {
        return Number(property.matchedPriceFromNpr || property.priceFromNpr);
    }

    function placeLabel(parts) {
        return parts.filter(function (part, index) { return part && parts.indexOf(part) === index; }).join(", ");
    }

    function priceLabel(property) {
        return property.projectListing ? "Project price" : "From";
    }

    function photoCredit(photo) {
        return photo.photoCredit ? '<span class="property-image-credit"><a class="photo-credit" href="' + escapeHtml(photo.photoSource) + '" target="_blank" rel="noopener noreferrer">' +
            escapeHtml(photo.photoCredit) + '</a></span>' : "";
    }

    function liveOwnerPropertyCard(property) {
        const photo = listingPhoto(property);
        const isSaved = savedIds.includes(property.id);
        const imageMarkup = photo
            ? imageTag(photo.image, photo.imageAlt, "property-image") + photoCredit(photo)
            : '<div class="live-owner-photo-placeholder" aria-label="No photo available">No photo yet</div>';
        const amenities = property.amenities.slice(0, 3).map(function (item) {
            return '<span class="amenity-chip">' + escapeHtml(item) + '</span>';
        }).join("");
        return '<article class="property-card live-owner-card' + (hasValidCoordinates(property) ? "" : " is-unlocated") + '" data-live-property-card="' + escapeHtml(property.id) + '" tabindex="0" aria-selected="' + String(property.id === liveOwnerMapSelectedId) + '"><div class="property-image-wrap">' +
            imageMarkup +
            (property.projectListing ? "" : '<span class="image-tag">✓ Approved stay</span>') +
            '<button class="heart-button' + (isSaved ? " saved" : "") + '" type="button" data-favorite="' + escapeHtml(property.id) +
            '" aria-label="' + (isSaved ? "Remove " : "Save ") + escapeHtml(property.name) + (isSaved ? ' from wishlist' : ' to wishlist') +
            '" aria-pressed="' + String(isSaved) + '">' + (isSaved ? "♥" : "♡") + '</button></div><div class="property-info">' +
            '<div class="property-title-row"><strong class="property-title">' + escapeHtml(property.name) + '</strong>' +
            '<span class="property-type-tag">' + escapeHtml(localizedType(property.propertyType)) + '</span></div>' +
            '<p class="property-distance">' + escapeHtml(placeLabel([property.streetAddress, property.municipality, property.destinationName])) + '</p>' +
            '<p class="property-description">' + escapeHtml(property.description) + '</p>' +
            '<div class="property-amenities">' + amenities + '</div>' +
            '<p class="property-price">' + priceLabel(property) + ' ' + money(livePrice(property)) + ' <span>' + t("currencyNight") + '</span></p>' +
            '<div class="live-owner-card-actions"><button class="secondary-button" type="button" data-open-live-property="' + escapeHtml(property.id) + '">View details</button>' +
            '<button class="primary-button" type="button" data-book-live-property="' + escapeHtml(property.id) + '">Book Now <span aria-hidden="true">→</span></button></div></div></article>';
    }

    function renderLiveOwnerProperties() {
        const section = document.getElementById("liveOwnerSection");
        if (!section) return;
        if (window.location.protocol === "file:") {
            section.hidden = true;
            return;
        }
        section.hidden = false;
        const grid = document.getElementById("liveOwnerGrid");
        const status = document.getElementById("liveOwnerStatus");
        ensureLiveOwnerMap();
        updateLiveOwnerAmenityOptions(liveOwnerProperties);
        const matches = liveOwnerProperties.filter(liveOwnerPropertyMatches);
        if (elements.sortSelect.value === "price-low") matches.sort(function (a, b) { return livePrice(a) - livePrice(b); });
        if (elements.sortSelect.value === "price-high") matches.sort(function (a, b) { return livePrice(b) - livePrice(a); });
        if (elements.sortSelect.value === "name") matches.sort(function (a, b) { return a.name.localeCompare(b.name); });
        if (liveOwnerMapSelectedId && !matches.some(function (property) { return property.id === liveOwnerMapSelectedId; })) liveOwnerMapSelectedId = null;
        if (matches.length) {
            grid.innerHTML = matches.map(liveOwnerPropertyCard).join("");
            bindImageFallbacks(grid);
            status.textContent = matches.length + (matches.length === 1 ? " stay" : " stays") +
                (liveOwnerStayFilters.checkIn ? " available " + stayDatesLabel() : "");
        } else {
            grid.innerHTML = '<p class="live-owner-grid-empty">' + (liveOwnerLoaded ?
                activeView === "wishlist" ? "Nothing saved yet. Tap ♡ on a stay to keep it here." :
                (liveOwnerStayFilters.checkIn ? "No stays are available " + escapeHtml(stayDatesLabel()) + " for " + escapeHtml(guestCountLabel(liveOwnerStayFilters.guests || 1)) + " with these filters. Try other dates or fewer guests." :
                liveOwnerProperties.length || hasActiveLiveFilters() ? "No stays match these filters." : "No stays are available yet. Check back as local hosts join FlexiLodging.") :
                "Stays are loading…") + '</p>';
            status.textContent = liveOwnerLoaded ? "No matching stays" : "Loading stays…";
        }
        syncLiveOwnerMap(matches);
        if (liveOwnerMapSelectedId) selectLiveOwnerProperty(liveOwnerMapSelectedId, false);
    }

    async function loadLiveOwnerProperties() {
        if (window.location.protocol === "file:") return;
        ensureLiveOwnerMap();
        if (liveOwnerRequestController) liveOwnerRequestController.abort();
        const requestId = ++liveOwnerRequest;
        liveOwnerRequestController = new AbortController();
        try {
            const response = await fetch("/api/public/properties?" + liveOwnerQueryParams().toString(), {
                credentials: "same-origin", signal: liveOwnerRequestController.signal
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || "Stays are temporarily unavailable.");
            if (requestId !== liveOwnerRequest) return;
            liveOwnerProperties = result.data;
            liveOwnerLoaded = true;
            if (searchTerm) renderDestinations();
            renderLiveOwnerProperties();
        } catch (error) {
            if (error.name === "AbortError") return;
            if (requestId !== liveOwnerRequest) return;
            liveOwnerLoaded = true;
            liveOwnerProperties = [];
            const status = document.getElementById("liveOwnerStatus");
            if (status) status.textContent = "Stays are temporarily unavailable";
            const grid = document.getElementById("liveOwnerGrid");
            if (grid) grid.innerHTML = '<p class="live-owner-grid-empty">' + escapeHtml(error.message) + '</p>';
        }
    }

    function scheduleLiveOwnerPropertiesRefresh() {
        window.clearTimeout(liveOwnerRefreshTimer);
        liveOwnerRefreshTimer = window.setTimeout(loadLiveOwnerProperties, 320);
    }

    function setFlexAiOpen(open) {
        if (!elements.flexAiPanel || !elements.flexAiToggle) return;
        const isOpen = Boolean(open);
        elements.flexAiPanel.classList.toggle("hidden", !isOpen);
        elements.flexAiPanel.setAttribute("aria-hidden", String(!isOpen));
        elements.flexAiToggle.setAttribute("aria-expanded", String(isOpen));
        if (isOpen && elements.flexAiInput) elements.flexAiInput.focus();
        else elements.flexAiToggle.focus();
    }

    function appendFlexAiMessage(role, message) {
        if (!elements.flexAiMessages) return null;
        const article = document.createElement("article");
        article.className = "flex-ai-message " + (role === "user" ? "user" : "assistant");
        if (role !== "user") {
            const avatar = document.createElement("div");
            avatar.className = "flex-ai-message-avatar";
            avatar.setAttribute("aria-hidden", "true");
            avatar.textContent = "✦";
            article.appendChild(avatar);
        }
        const bubble = document.createElement("div");
        bubble.className = "flex-ai-bubble";
        bubble.textContent = message;
        article.appendChild(bubble);
        elements.flexAiMessages.appendChild(article);
        elements.flexAiMessages.scrollTop = elements.flexAiMessages.scrollHeight;
        return article;
    }

    function setFlexAiBusy(busy) {
        flexAiBusy = Boolean(busy);
        if (elements.flexAiSend) elements.flexAiSend.disabled = flexAiBusy;
        if (elements.flexAiInput) elements.flexAiInput.disabled = flexAiBusy;
        if (!elements.flexAiMessages) return;
        const existing = elements.flexAiMessages.querySelector(".flex-ai-typing");
        if (flexAiBusy && !existing) {
            const row = document.createElement("article");
            row.className = "flex-ai-message assistant flex-ai-typing";
            row.setAttribute("aria-label", "Flexi AI is thinking");
            row.innerHTML = '<div class="flex-ai-message-avatar" aria-hidden="true">✦</div><div class="flex-ai-bubble"><i></i><i></i><i></i></div>';
            elements.flexAiMessages.appendChild(row);
        } else if (!flexAiBusy && existing) existing.remove();
        elements.flexAiMessages.scrollTop = elements.flexAiMessages.scrollHeight;
    }

    function showFlexAiError(message) {
        const node = elements.flexAiError;
        if (!node) return;
        node.textContent = message;
        const retry = document.createElement("button");
        retry.className = "flex-ai-retry";
        retry.type = "button";
        retry.dataset.flexAiRetry = "true";
        retry.textContent = "Retry";
        node.appendChild(retry);
        node.classList.remove("hidden");
    }

    function clearFlexAiError() {
        if (!elements.flexAiError) return;
        elements.flexAiError.textContent = "";
        elements.flexAiError.classList.add("hidden");
    }

    function flexAiFriendlyError(error) {
        const code = String(error && error.code || "");
        if (error && error.name === "AbortError") return "Flexi AI took too long to respond. Please try again.";
        if (code === "BACKEND_UNAVAILABLE") {
            return "I can't reach the FlexiLodging server at " + window.location.host + ". Start it with npm.cmd start, then reopen the website from that server address.";
        }
        if (code === "INVALID_SERVER_RESPONSE") return "The FlexiLodging server returned an unreadable response. Check the server logs and try again.";
        if (code === "RATE_LIMITED") return "Flexi AI is receiving too many requests. Please wait a moment and retry.";
        // The server writes these messages for the chat and keeps private details out of them.
        if (code.startsWith("AI_")) return error.message;
        if (code === "INVALID_REQUEST" || Number(error && error.status) === 400) {
            return "I couldn't process that message. " + (error.message || "Please check it and try again.");
        }
        if (code === "NOT_FOUND" || Number(error && error.status) === 404) return "The Flexi AI endpoint was not found. Restart FlexiLodging from the project folder and reload this page.";
        if (code === "INTERNAL_SERVER_ERROR" || Number(error && error.status) >= 500) return "Flexi AI hit a server error. Please retry; if it continues, check the Node.js server log.";
        if (Number(error && error.status) === 401 || Number(error && error.status) === 403) return "Your request could not be authorized. Refresh the page and try again.";
        return error && error.message && error.message !== "Failed to fetch"
            ? error.message
            : "Flexi AI could not complete that request. Please retry.";
    }

    function renderFlexAiProperty(property, guests) {
        const photo = listingPhoto(property);
        const amenities = (property.amenities || []).slice(0, 4).join(" · ");
        const price = property.matchedPriceFromNpr || property.priceFromNpr;
        const availability = property.availableForDates
            ? '<span class="flex-ai-property-meta">Inventory currently available for selected dates; rechecked at booking.</span>'
            : "";
        return '<article class="flex-ai-property-card">' + (photo ? '<img src="' + escapeHtml(photo.image) + '" alt="' + escapeHtml(photo.imageAlt) + '" loading="lazy" data-fallback="true">' : "") +
            '<div class="flex-ai-property-info"><strong>' + escapeHtml(property.name) + '</strong>' +
            '<span class="flex-ai-property-meta">' + escapeHtml([property.destinationName, property.municipality, property.district].filter(Boolean).join(" · ")) + '</span>' +
            '<span class="flex-ai-property-meta">' + escapeHtml(property.propertyType) + (amenities ? " · " + escapeHtml(amenities) : "") + '</span>' +
            '<span class="flex-ai-property-price">' + priceLabel(property) + ' ' + escapeHtml(money(price)) + ' / night</span>' + availability +
            '<div class="flex-ai-property-actions"><button type="button" data-open-live-property="' + escapeHtml(property.id) + '">View property</button>' +
            '<button type="button" data-book-live-property="' + escapeHtml(property.id) +
            (property.checkIn && property.checkOut ? '" data-check-in="' + escapeHtml(property.checkIn) + '" data-check-out="' + escapeHtml(property.checkOut) : "") +
            (guests ? '" data-guests="' + escapeHtml(guests) : "") + '">Book Now</button></div></div></article>';
    }

    function renderFlexAiSearchResults(searches, fallbackProperties, fallbackFilters) {
        if (!elements.flexAiMessages) return;
        const groups = Array.isArray(searches) && searches.length
            ? searches
            : (Array.isArray(fallbackProperties) && fallbackProperties.length ? [{ filters: fallbackFilters || {}, total: fallbackProperties.length, properties: fallbackProperties }] : []);
        if (!groups.length) return;
        flexAiSearches = groups;
        const resultContainer = document.createElement("div");
        resultContainer.className = "flex-ai-results-wrap";
        resultContainer.innerHTML = groups.map(function (group, index) {
            const props = Array.isArray(group.properties) ? group.properties : [];
            const filterSummary = [group.filters && group.filters.destination, group.filters && group.filters.propertyType,
                group.filters && group.filters.maxPriceNpr != null ? "up to " + money(group.filters.maxPriceNpr) : ""]
                .filter(Boolean).join(" · ");
            const heading = groups.length > 1 ? '<div class="flex-ai-results-heading">' + escapeHtml(filterSummary || ("Search " + (index + 1))) + '</div>' : "";
            const cards = props.map(function (property) { return renderFlexAiProperty(property, group.filters && group.filters.guests); }).join("");
            const empty = !props.length ? '<div class="flex-ai-more">No public listings matched this search.</div>' : "";
            const more = group.truncated ? '<div class="flex-ai-more">Showing the first verified matches. Add a filter to narrow the results.</div>' : "";
            const apply = group.filters && Object.keys(group.filters).length
                ? '<button type="button" data-ai-apply-filters="' + index + '">Apply filters</button>' : "";
            return '<section class="flex-ai-results">' + heading + cards + empty + more +
                (apply ? '<div class="flex-ai-property-actions">' + apply + '</div>' : "") + '</section>';
        }).join("");
        elements.flexAiMessages.appendChild(resultContainer);
        bindImageFallbacks(resultContainer);
        elements.flexAiMessages.scrollTop = elements.flexAiMessages.scrollHeight;
    }

    async function sendFlexAiMessage(rawMessage, appendUserMessage) {
        if (flexAiBusy) return;
        const message = String(rawMessage || "").trim();
        if (!message || message.length > 1000) return;
        clearFlexAiError();
        flexAiLastMessage = message;
        const shouldAppend = appendUserMessage !== false;
        if (shouldAppend) {
            appendFlexAiMessage("user", message);
            flexAiHistory.push({ role: "user", content: message });
        }
        const requestHistory = flexAiHistory.slice(-9).map(function (item) { return { role: item.role, content: item.content.slice(0, 1200) }; });
        if (requestHistory.length && requestHistory[requestHistory.length - 1].role === "user" && requestHistory[requestHistory.length - 1].content === message) requestHistory.pop();
        requestHistory.splice(0, Math.max(0, requestHistory.length - 8));
        while (flexAiHistory.length > 12) flexAiHistory.shift();
        setFlexAiBusy(true);
        if (elements.flexAiInput) elements.flexAiInput.value = "";

        const controller = new AbortController();
        const timeout = window.setTimeout(function () { controller.abort(); }, 25000);
        try {
            let response;
            try {
                response = await fetch("/api/ai/chat", {
                    method: "POST",
                    credentials: "same-origin",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ message: message, history: requestHistory }),
                    signal: controller.signal
                });
            } catch (error) {
                if (error && error.name === "AbortError") throw error;
                const unavailable = new Error("FlexiLodging backend request failed.");
                unavailable.code = "BACKEND_UNAVAILABLE";
                throw unavailable;
            }
            let result;
            try {
                result = await response.json();
            } catch {
                const invalidResponse = new Error("FlexiLodging returned invalid JSON.");
                invalidResponse.code = "INVALID_SERVER_RESPONSE";
                invalidResponse.status = response.status;
                throw invalidResponse;
            }
            if (!response.ok) {
                const apiError = new Error(result.error || "Flexi AI could not answer right now.");
                apiError.code = result.code;
                apiError.status = response.status;
                throw apiError;
            }
            if (typeof result.message !== "string" || !result.message.trim()) throw new Error("Flexi AI returned an empty reply. Please try again.");
            flexAiSearches = Array.isArray(result.searches) ? result.searches : [];
            appendFlexAiMessage("assistant", result.message);
            flexAiHistory.push({ role: "assistant", content: result.message });
            while (flexAiHistory.length > 12) flexAiHistory.shift();
            renderFlexAiSearchResults(result.searches, result.properties, result.filters);
        } catch (error) {
            showFlexAiError(flexAiFriendlyError(error));
        } finally {
            window.clearTimeout(timeout);
            setFlexAiBusy(false);
            if (elements.flexAiInput) elements.flexAiInput.focus();
        }
    }

    function applyFlexAiFilters(searchIndex) {
        const group = flexAiSearches[Number(searchIndex)];
        const filters = group && group.filters;
        if (!filters || typeof filters !== "object") return;
        // Start clean so the page shows the same search Flexi AI ran.
        clearFilterControls(true);
        if (filters.destination) {
            const normalizedDestination = normalize(filters.destination);
            const destination = destinations.find(function (item) {
                return normalize(item.id) === normalizedDestination || normalize(item.name) === normalizedDestination || normalize(item.name).includes(normalizedDestination);
            });
            if (destination) elements.destinationFilter.value = destination.id;
            else {
                elements.destinationFilter.value = "";
                searchTerm = filters.destination;
                elements.locationInput.value = filters.destination;
            }
        }
        if (filters.keywords) {
            searchTerm = filters.keywords;
            elements.locationInput.value = filters.keywords;
        }
        if (filters.propertyType) selectedType = filters.propertyType;
        if (filters.minPriceNpr != null) {
            const value = convertCurrency(Number(filters.minPriceNpr), "NPR", preferences.currency);
            elements.minPriceInput.value = String(Number(value.toFixed(preferences.currency === "NPR" || preferences.currency === "INR" || preferences.currency === "JPY" ? 0 : 2)));
        }
        if (filters.maxPriceNpr != null) {
            const value = convertCurrency(Number(filters.maxPriceNpr), "NPR", preferences.currency);
            elements.maxPriceInput.value = String(Number(value.toFixed(preferences.currency === "NPR" || preferences.currency === "INR" || preferences.currency === "JPY" ? 0 : 2)));
        }
        if (Array.isArray(filters.amenities)) {
            selectedLiveAmenities = filters.amenities.slice();
            liveOwnerAmenityOptions = new Set(Array.from(liveOwnerAmenityOptions).concat(selectedLiveAmenities));
            updateLiveOwnerAmenityOptions(liveOwnerProperties);
            Array.from(elements.liveOwnerAmenityFilter.options).forEach(function (option) { option.selected = selectedLiveAmenities.includes(option.value); });
        }
        if (filters.checkIn) {
            elements.checkinInput.value = filters.checkIn;
            elements.checkoutInput.min = addDaysToDateString(filters.checkIn, 1);
        }
        if (filters.checkOut) elements.checkoutInput.value = filters.checkOut;
        if (filters.checkIn || filters.checkOut || filters.guests != null) {
            if (filters.checkIn) liveOwnerStayFilters.checkIn = filters.checkIn;
            if (filters.checkOut) liveOwnerStayFilters.checkOut = filters.checkOut;
            if (filters.guests != null) liveOwnerStayFilters.guests = Number(filters.guests);
        }
        if (filters.guests != null) {
            const guests = String(Number(filters.guests));
            if (!Array.from(elements.guestInput.options).some(function (option) { return option.value === guests; })) {
                elements.guestInput.add(new Option(guestCountLabel(Number(guests)), guests));
            }
            elements.guestInput.value = guests;
        }
        activeView = "explore";
        updateNav("explore");
        renderAll();
        scheduleLiveOwnerPropertiesRefresh();
        const section = document.getElementById("liveOwnerSection");
        if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
        setFlexAiOpen(false);
        if ((filters.guests || filters.checkIn || filters.checkOut) && elements.toast) {
            showToast("Filters, dates and guests applied. Availability is checked again when you book.");
        }
    }

    function liveBookingDates() {
        const defaults = defaultBookingDates();
        const checkin = elements.checkinInput.value && elements.checkinInput.value >= nepalToday() ? elements.checkinInput.value : defaults.checkin;
        const checkout = elements.checkoutInput.value > checkin ? elements.checkoutInput.value : addDaysToDateString(checkin, 1);
        return { checkin: checkin, checkout: checkout };
    }

    // Session storage carries the selection; the URL fragment is the fallback when storage is blocked.
    function openPaymentPage(key, details, query) {
        const payload = JSON.stringify(details);
        let fragment = "";
        try {
            sessionStorage.removeItem("flexilodging.lastConfirmedBooking");
            sessionStorage.setItem(key, payload);
        } catch {
            fragment = "#checkout=" + encodeURIComponent(payload);
        }
        window.location.assign("/payment.html" + (query || "") + fragment);
    }

    // The payment page picks the room when none is selected, checks availability and reports any problem there.
    function startLiveCheckout(propertyId, selection) {
        const selected = selection || {};
        const dates = selected.checkIn && selected.checkOut ? { checkin: selected.checkIn, checkout: selected.checkOut } : liveBookingDates();
        openPaymentPage("flexilodging.checkoutIntent.v1", {
            propertyId: propertyId,
            roomId: selected.roomId || "",
            checkinDate: dates.checkin,
            checkoutDate: dates.checkout,
            adults: Math.max(1, Number(selected.guests) || Number(elements.guestInput.value) || 1),
            children: 0,
            idempotencyKey: window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID() :
                "fl-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2),
            createdAt: Date.now()
        });
    }

    function coverPhotoMarkup(property) {
        const photo = listingPhoto(property);
        if (!photo) return '<div class="live-detail-no-photo" aria-label="No photo available">No photo yet</div>';
        return '<figure><img src="' + escapeHtml(photo.image) + '" alt="' + escapeHtml(photo.imageAlt) + '" loading="lazy" data-fallback="true"><figcaption>' +
            escapeHtml(property.name) + (photo.photoCredit ? '<a class="gallery-credit" href="' + escapeHtml(photo.photoSource) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(photo.photoCredit) + '</a>' : "") + '</figcaption></figure>';
    }

    async function openLiveProperty(id) {
        try {
            const user = await loadAuthUser();
            const canBook = hasRole(user, "traveller");
            const response = await fetch("/api/public/properties/" + encodeURIComponent(id), { credentials: "same-origin" });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || "This property is no longer available.");
            const property = result.property;
            const dates = liveBookingDates();
            const guestCount = Math.max(1, Number(elements.guestInput.value) || 1);
            const gallery = property.images.length ? property.images.slice(0, 3) : [];
            const photoMarkup = gallery.map(function (photo, index) {
                return '<figure><img src="' + escapeHtml(photo.url) + '" alt="' + escapeHtml(property.name + " photo " + (index + 1)) + '" loading="lazy"></figure>';
            }).join("") || coverPhotoMarkup(property);
            const roomMarkup = property.rooms.map(function (room) {
                return '<option value="' + escapeHtml(room.id) + '">' + escapeHtml(room.name + " · " + room.roomType + " · " + money(room.nightlyPriceNpr) + "/night · " + room.unitCount + " units") + '</option>';
            }).join("");
            const contact = '<div class="live-listing-contact">' + (property.contactPhone ? '<span>Phone: ' + escapeHtml(property.contactPhone) + '</span>' : "") +
                (property.contactEmail ? '<span>Email: ' + escapeHtml(property.contactEmail) + '</span>' : "") +
                (property.website ? '<a href="' + escapeHtml(property.website) + '" target="_blank" rel="noopener noreferrer">Hotel website ↗</a>' : "") +
                '<a href="https://www.google.com/maps/search/?api=1&query=' + Number(property.latitude) + ',' + Number(property.longitude) + '" target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a>' +
                (property.projectListing ? "" : '<span>Host: ' + escapeHtml(property.businessName || property.ownerName) + '</span>') + '</div>' +
                (property.projectListing ? '<p class="notice project-notice">' + projectNotice(property.takesPayment) + '</p>' : "");
            const bookingSection = canBook && property.rooms.length
                ? '<section class="detail-booking" id="liveBookingSection"><p class="modal-kicker">BOOK THIS STAY</p><h3>Choose a room</h3>' +
                    '<label class="live-room-choice" for="liveRoomSelect">Room type<select id="liveRoomSelect">' + roomMarkup + '</select></label>' +
                    '<p class="live-booking-context">Check-in ' + escapeHtml(formatDate(dates.checkin)) + ' · Check-out ' + escapeHtml(formatDate(dates.checkout)) +
                    ' · ' + guestCount + (guestCount === 1 ? ' guest' : ' guests') + ' from Explore search.</p>' +
                    '<p class="notice">Current price and availability are checked on checkout, then checked again when you confirm.</p>' +
                    '<button class="secondary-button live-booking-edit-search" type="button" data-edit-search-booking>Adjust dates &amp; guests</button>' +
                    '<button class="primary-button booking-confirm" type="button" data-start-live-checkout="' + escapeHtml(property.id) + '"><span>Book Now</span><span aria-hidden="true">→</span></button></section>'
                : '<section class="detail-booking" id="liveBookingSection"><p class="modal-kicker">BOOK THIS STAY</p>' +
                    '<p class="notice">' + (canBook ? "No enabled rooms are currently available for this property." : "Sign in with a traveller account to book this property.") + '</p></section>';
            elements.modalContent.innerHTML = '<div class="modal-body property-detail"><div class="detail-gallery destination-gallery' + (gallery.length > 1 ? "" : " single-photo") + '">' + photoMarkup + '</div>' +
                '<p class="modal-kicker">' + (property.projectListing ? "" : 'VERIFIED OWNER LISTING · ') + escapeHtml(property.propertyType) + '</p>' +
                '<div class="detail-topline"><div><h2 id="modalTitle">' + escapeHtml(property.name) + '</h2><p class="detail-meta">' +
                escapeHtml(placeLabel([property.streetAddress, property.municipality, property.district, property.province])) + '</p></div>' + (property.projectListing ? "" : '<span class="status-badge status-verified">Approved listing</span>') + '</div>' +
                '<p class="detail-description">' + escapeHtml(property.description) + '</p>' +
                '<div class="amenities">' + property.amenities.map(item => '<span class="amenity">' + escapeHtml(item) + '</span>').join("") + '</div>' +
                (property.houseRules ? '<p class="detail-description"><strong>House rules:</strong> ' + escapeHtml(property.houseRules) + '</p>' : "") + contact + bookingSection + '</div>';
            bindImageFallbacks(elements.modalContent);
            openModal();
        } catch (error) {
            showToast(error.message, true);
        }
    }

    function nepalToday() {
        return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    }

    function dateString(date) {
        return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
    }

    function addDaysToDateString(value, days) {
        const date = new Date(value + "T12:00:00");
        date.setDate(date.getDate() + days);
        return dateString(date);
    }

    function defaultBookingDates() {
        const searchCheckin = elements.checkinInput.value;
        const searchCheckout = elements.checkoutInput.value;
        if (searchCheckin && searchCheckout && searchCheckout > searchCheckin) return { checkin: searchCheckin, checkout: searchCheckout };
        if (searchCheckin) return { checkin: searchCheckin, checkout: addDaysToDateString(searchCheckin, 1) };
        const today = nepalToday();
        return { checkin: addDaysToDateString(today, 1), checkout: addDaysToDateString(today, 2) };
    }

    function nightsBetween(checkin, checkout) {
        if (!checkin || !checkout || checkout <= checkin) return 0;
        return Math.round((Date.parse(checkout + "T00:00:00Z") - Date.parse(checkin + "T00:00:00Z")) / 86400000);
    }

    function formatDate(value) {
        if (!value) return "Choose a date";
        return new Intl.DateTimeFormat(localeForLanguage(), { day: "numeric", month: "short", year: "numeric" }).format(new Date(value + "T12:00:00"));
    }

    let notificationTimer = 0;
    let knownNotificationIds = null;
    let notifications = [];

    // Checks while the page is open, so a payment marked as received shows up without a refresh.
    async function refreshNotifications() {
        window.clearTimeout(notificationTimer);
        if (!hasRole(authUser, "traveller")) return;
        try {
            const result = await authRequest("/api/traveller/notifications");
            notifications = result.data;
            const count = document.getElementById("notificationCount");
            count.textContent = result.unread > 9 ? "9+" : String(result.unread);
            count.classList.toggle("hidden", !result.unread);
            document.getElementById("notificationBtn").setAttribute("aria-label", "Notifications" + (result.unread ? ", " + result.unread + " unread" : ""));
            document.getElementById("notificationArea").classList.remove("hidden");
            const fresh = knownNotificationIds && notifications.filter(function (item) { return !knownNotificationIds.has(item.id); });
            knownNotificationIds = new Set(notifications.map(function (item) { return item.id; }));
            if (fresh && fresh.length) {
                showToast(fresh[0].title + ". " + fresh[0].body, 7000);
                if (activeView === "trips" && elements.modalBackdrop.classList.contains("hidden")) showCustomerTripsView();
            }
        } catch {}
        notificationTimer = window.setTimeout(refreshNotifications, 8000);
    }

    async function setNotificationsOpen(open) {
        const panel = document.getElementById("notificationPanel");
        panel.classList.toggle("hidden", !open);
        document.getElementById("notificationBtn").setAttribute("aria-expanded", String(open));
        if (!open) return;
        panel.innerHTML = '<h2>Notifications</h2>' + (notifications.length ? notifications.map(function (item) {
            return '<a class="notification-item' + (item.readAt ? "" : " is-unread") + '" href="/payment.html?reference=' + encodeURIComponent(item.bookingReference) + '"><strong>' + escapeHtml(item.title) +
                '</strong><span>' + escapeHtml(item.body) + '</span><time>' + escapeHtml(new Date(item.createdAt).toLocaleString(localeForLanguage(), { dateStyle: "medium", timeStyle: "short" })) + '</time></a>';
        }).join("") : '<p>Payment updates for your bookings will appear here.</p>');
        try {
            await authRequest("/api/traveller/notifications/read", { method: "POST", body: {} });
            document.getElementById("notificationCount").classList.add("hidden");
        } catch {}
    }

    function setCustomerTripsVisible(visible) {
        document.querySelectorAll("#top > section:not(#customerTrips), #top > .flex-ai-root").forEach(function (section) {
            section.classList.toggle("hidden", Boolean(visible));
        });
        if (elements.customerTrips) elements.customerTrips.classList.toggle("hidden", !visible);
        if (!visible) window.setTimeout(function () {
            ensureLiveOwnerMap();
            if (liveOwnerMap) liveOwnerMap.invalidateSize({ pan: false });
            scheduleLiveOwnerPropertiesRefresh();
        }, 0);
    }

    function customerTripCategory(booking) {
        const status = String(booking.bookingStatus || "");
        if (status === "cancelled" || status === "rejected") return "cancelled";
        if (status === "completed") return "completed";
        const today = nepalToday();
        if (booking.checkOut <= today) return "completed";
        if (booking.checkIn <= today) return "ongoing";
        return "upcoming";
    }

    function tripStatusLabel(status) {
        const labels = { confirmed: "Confirmed", pending: "Pending", rejected: "Declined", cancelled: "Cancelled", completed: "Completed",
            qr_awaiting_payment: "Not paid yet", qr_submitted: "Checking payment", qr_received: "Payment received", qr_not_received: "Payment not found" };
        return labels[status] || String(status || "Booking");
    }

    function customerTripCard(booking) {
        const category = customerTripCategory(booking);
        const photo = listingPhoto(booking);
        const image = photo
            ? '<img src="' + escapeHtml(photo.image) + '" alt="' + escapeHtml(photo.imageAlt) + '" loading="lazy">'
            : "";
        return '<article class="customer-trip-card"><div class="customer-trip-photo">' + image +
            '<span class="trip-image-placeholder"' + (image ? ' hidden' : '') + ' aria-hidden="true">⌂</span></div>' +
            '<div class="customer-trip-content"><div class="customer-trip-topline"><span class="trip-category-pill trip-category-' + category + '">' +
            escapeHtml(category === "upcoming" ? "Upcoming trip" : category === "ongoing" ? "Ongoing trip" : category === "completed" ? "Completed trip" : "Cancelled trip") +
            '</span><span class="trip-booking-status trip-status-' + escapeHtml(booking.bookingStatus) + '">' + escapeHtml(tripStatusLabel(booking.bookingStatus)) + '</span></div>' +
            '<h3>' + escapeHtml(booking.propertyName) + '</h3><p class="customer-trip-location">' + escapeHtml(booking.location || "Nepal") + '</p>' +
            '<div class="customer-trip-meta"><span><small>Booking ID</small><strong>' + escapeHtml(booking.id) + '</strong></span>' +
            '<span><small>Reference</small><strong>' + escapeHtml(booking.bookingReference) + '</strong></span>' +
            '<span><small>Check-in / out</small><strong>' + escapeHtml(formatDate(booking.checkIn)) + ' – ' + escapeHtml(formatDate(booking.checkOut)) + '</strong></span>' +
            '<span><small>Guests</small><strong>' + escapeHtml(String(booking.guests)) + (Number(booking.guests) === 1 ? ' guest' : ' guests') + '</strong></span>' +
            '<span><small>Total price</small><strong>' + escapeHtml(money(booking.totalAmount)) + '</strong></span>' +
            '<span><small>Payment</small><strong class="trip-payment-status">' + escapeHtml(tripStatusLabel(booking.paymentStatus)) + '</strong></span></div>' +
            '<div class="customer-trip-actions"><button class="secondary-button" type="button" data-trip-action="details" data-booking-reference="' + escapeHtml(booking.bookingReference) + '">View Details</button>' +
            '<button class="secondary-button" type="button" data-trip-action="property" data-property-id="' + escapeHtml(booking.propertyId) + '">View Property</button>' +
            '<button class="primary-button" type="button" data-trip-action="confirmation" data-booking-reference="' + escapeHtml(booking.bookingReference) + '">View Confirmation</button>' + tripManagementActions(booking) + '</div>' +
            tripStatusNote(booking) + '</div></article>';
    }

    function tripManagementActions(booking) {
        const reference = '" data-booking-reference="' + escapeHtml(booking.bookingReference) + '">';
        const canPay = booking.payment && booking.bookingStatus === "pending" && ["awaiting_payment", "not_received"].includes(booking.payment.status);
        return (canPay ? '<button class="primary-button" type="button" data-trip-action="confirmation' + reference + 'Pay now</button>' : "") +
            (booking.canCancel ? '<button class="secondary-button trip-cancel-button" type="button" data-trip-action="cancel' + reference + 'Cancel booking</button>' : "") +
            (booking.canReview ? '<button class="secondary-button" type="button" data-trip-action="review' + reference + 'Write a review</button>' : "");
    }

    function tripStatusNote(booking) {
        if (booking.review) {
            const rating = Number(booking.review.rating);
            return '<div class="trip-review"><strong>Your review <span aria-label="' + rating + ' out of 5">' + "★".repeat(rating) + "☆".repeat(5 - rating) + '</span></strong><p>' +
                escapeHtml(booking.review.comment) + '</p>' + (booking.review.hostReply ? '<p><strong>Host reply:</strong> ' + escapeHtml(booking.review.hostReply) + '</p>' : "") + '</div>';
        }
        if (booking.payment && booking.bookingStatus === "pending") {
            const notes = {
                awaiting_payment: "Pay by QR to confirm this booking.",
                submitted: "We’re checking your payment. Reference " + booking.payment.payerReference + ".",
                not_received: "We couldn’t find your payment: " + booking.payment.note
            };
            return '<p class="trip-note">' + escapeHtml(notes[booking.payment.status] || "") + '</p>';
        }
        if (["cancelled", "rejected"].includes(booking.bookingStatus) && booking.statusReason) return '<p class="trip-note">Reason: ' + escapeHtml(booking.statusReason) + '</p>';
        if (booking.bookingStatus === "confirmed" && customerTripCategory(booking) === "completed") return '<p class="trip-note">You can leave a review once your host marks this stay as completed.</p>';
        return "";
    }

    function findTrip(reference) {
        return customerTripsData.find(function (booking) { return booking.bookingReference === reference; });
    }

    function openTripForm(config) {
        elements.modalContent.innerHTML = '<div class="modal-body trip-form-modal"><p class="modal-kicker">' + config.kicker + '</p><h2 id="modalTitle">' + escapeHtml(config.title) + '</h2>' +
            '<p class="modal-lead">' + escapeHtml(config.lead) + '</p><form class="host-auth-form">' + config.fields +
            '<p class="host-auth-message" role="alert"></p><div class="host-flow-actions"><button class="secondary-button" type="button" data-trip-action="dismiss">' + config.dismissLabel + '</button>' +
            '<button class="primary-button" type="submit">' + config.submitLabel + '</button></div></form></div>';
        const form = elements.modalContent.querySelector("form");
        form.addEventListener("submit", async function (event) {
            event.preventDefault();
            const button = form.querySelector("button[type=submit]");
            if (button.disabled) return;
            button.disabled = true;
            form.querySelector(".host-auth-message").textContent = "";
            try {
                await config.submit(new FormData(form));
            } catch (error) {
                form.querySelector(".host-auth-message").textContent = error.message;
                button.disabled = false;
                return;
            }
            await showCustomerTripsView();
            showToast(config.success);
        });
        openModal();
    }

    function openCancelTrip(reference) {
        const booking = findTrip(reference);
        if (!booking || !booking.canCancel) return;
        openTripForm({
            kicker: "CANCEL BOOKING", title: "Cancel your stay at " + booking.propertyName + "?",
            lead: formatDate(booking.checkIn) + " – " + formatDate(booking.checkOut) + " · " + booking.bookingReference + ". The room is released immediately and this cannot be undone.",
            fields: '<label>Reason for the host (optional)<textarea name="reason" rows="3" maxlength="500"></textarea></label>',
            dismissLabel: "Keep booking", submitLabel: "Cancel booking", success: "Your booking was cancelled.",
            submit: async function (data) {
                await authRequest("/api/public/bookings/" + encodeURIComponent(reference) + "/cancel", { method: "POST", body: { reason: data.get("reason") } });
                customerTripsCategory = "cancelled";
            }
        });
    }

    function openReviewTrip(reference) {
        const booking = findTrip(reference);
        if (!booking || !booking.canReview) return;
        openTripForm({
            kicker: "REVIEW YOUR STAY", title: "How was " + booking.propertyName + "?",
            lead: "Your review is linked to this completed stay and is visible to the host. You can submit one review per stay.",
            fields: '<fieldset class="trip-rating"><legend>Rating</legend>' + [1, 2, 3, 4, 5].map(function (value) {
                return '<label><input type="radio" name="rating" value="' + value + '" required><span>' + value + ' ★</span></label>';
            }).join("") + '</fieldset><label>Your review<textarea name="comment" rows="5" minlength="10" maxlength="2000" required></textarea><small>At least 10 characters.</small></label>',
            dismissLabel: "Not now", submitLabel: "Submit review", success: "Thank you. Your review was submitted.",
            submit: async function (data) {
                await authRequest("/api/public/bookings/" + encodeURIComponent(reference) + "/review", {
                    method: "POST", body: { rating: Number(data.get("rating")), comment: data.get("comment") }
                });
                customerTripsCategory = "completed";
            }
        });
    }

    function renderCustomerTripsView() {
        if (!elements.customerTrips) return;
        const categories = [
            { id: "upcoming", label: "Upcoming Trips" },
            { id: "ongoing", label: "Ongoing Trips" },
            { id: "completed", label: "Completed Trips" },
            { id: "cancelled", label: "Cancelled Trips" }
        ];
        const byCategory = {};
        categories.forEach(function (category) {
            byCategory[category.id] = customerTripsData.filter(function (booking) { return customerTripCategory(booking) === category.id; });
        });
        const selected = byCategory[customerTripsCategory] || [];
        let content;
        if (!customerTripsData.length) {
            content = '<div class="customer-trips-empty"><div class="trips-empty-icon" aria-hidden="true">⌂</div><h3>Your next stay starts here</h3>' +
                '<p>Your bookings will appear here. Your trips are saved to your FlexiLodging account.</p>' +
                '<button class="primary-button" type="button" data-trip-action="explore">Explore stays <span aria-hidden="true">→</span></button></div>';
        } else if (!selected.length) {
            const label = categories.find(function (category) { return category.id === customerTripsCategory; }).label;
            content = '<div class="customer-trips-empty compact"><div class="trips-empty-icon" aria-hidden="true">▦</div><h3>No ' + escapeHtml(label.toLowerCase()) + '</h3>' +
                '<p>Bookings in this category will show here when they match their stay dates and status.</p></div>';
        } else {
            content = '<div class="customer-trip-list">' + selected.map(customerTripCard).join("") + '</div>';
        }
        elements.customerTrips.innerHTML = '<div class="customer-trips-inner"><div class="customer-trips-heading"><div><p class="eyebrow"><span class="eyebrow-dot"></span> YOUR FLEXILODGING ACCOUNT</p>' +
            '<h1 id="customerTripsTitle">My Trips</h1><p>Your real bookings, all in one place.</p></div><button class="secondary-button" type="button" data-trip-action="explore">Find a stay <span aria-hidden="true">↗</span></button></div>' +
            '<div class="customer-trip-tabs" role="tablist" aria-label="Filter bookings by trip status">' + categories.map(function (category) {
                return '<button type="button" role="tab" aria-selected="' + String(category.id === customerTripsCategory) + '" class="customer-trip-tab' + (category.id === customerTripsCategory ? ' active' : '') +
                    '" data-trip-category="' + category.id + '">' + category.label + '<span>' + byCategory[category.id].length + '</span></button>';
            }).join("") + '</div><div id="customerTripsList" aria-live="polite">' + content + '</div></div>';
        elements.customerTrips.querySelectorAll(".customer-trip-photo img").forEach(function (image) {
            image.addEventListener("error", function () {
                image.remove();
                const placeholder = image.parentElement.querySelector(".trip-image-placeholder");
                if (placeholder) placeholder.hidden = false;
            }, { once: true });
        });
    }

    async function showCustomerTripsView() {
        closeModal();
        activeView = "trips";
        updateNav("trips");
        setCustomerTripsVisible(true);
        if (!elements.customerTrips) return;
        const requestId = ++customerTripsRequest;
        elements.customerTrips.innerHTML = '<div class="customer-trips-inner"><div class="customer-trips-heading"><div><p class="eyebrow">YOUR FLEXILODGING ACCOUNT</p>' +
            '<h1 id="customerTripsTitle">My Trips</h1><p>Your real bookings, all in one place.</p></div></div>' +
            '<div class="customer-trips-loading" role="status"><span class="spinner" aria-hidden="true"></span><strong>Loading your bookings…</strong></div></div>';
        try {
            const user = await loadAuthUser();
            if (!hasRole(user, "traveller")) throw new Error("Sign in with a traveller account to see your trips.");
            const result = await authRequest("/api/traveller/bookings");
            if (requestId !== customerTripsRequest) return;
            customerTripsData = Array.isArray(result.data) ? result.data : [];
            renderCustomerTripsView();
        } catch (error) {
            if (requestId !== customerTripsRequest) return;
            elements.customerTrips.innerHTML = '<div class="customer-trips-inner"><div class="customer-trips-heading"><div><p class="eyebrow">YOUR FLEXILODGING ACCOUNT</p>' +
                '<h1 id="customerTripsTitle">My Trips</h1><p>Your real bookings, all in one place.</p></div></div>' +
                '<div class="customer-trips-error" role="alert"><strong>We couldn’t load your trips.</strong><p>' + escapeHtml(error.message) + '</p>' +
                '<button class="primary-button" type="button" data-trip-action="retry">Try again <span aria-hidden="true">↻</span></button></div></div>';
        }
    }

    async function openCustomerBooking(reference, confirmation) {
        elements.modalContent.innerHTML = '<div class="modal-body"><p class="modal-kicker">FLEXILODGING BOOKING</p><h2 id="modalTitle">Loading booking…</h2><p class="modal-lead">Retrieving your account booking details.</p></div>';
        openModal();
        try {
            const suffix = confirmation ? "/confirmation" : "";
            const result = await authRequest("/api/traveller/bookings/" + encodeURIComponent(reference) + suffix);
            const booking = confirmation ? result.confirmation : result.booking;
            const photo = listingPhoto(booking);
            const image = photo ? '<img class="booking-modal-image" src="' + escapeHtml(photo.image) + '" alt="' + escapeHtml(photo.imageAlt) + '">' :
                '<div class="booking-modal-placeholder" aria-hidden="true">⌂</div>';
            elements.modalContent.innerHTML = '<div class="modal-body customer-booking-detail"><p class="modal-kicker">' + (confirmation ? 'BOOKING CONFIRMATION' : 'BOOKING DETAILS') +
                '</p><h2 id="modalTitle">' + escapeHtml(booking.propertyName) + '</h2><p class="modal-lead">' + escapeHtml(booking.location || "Nepal") + '</p>' +
                '<div class="booking-modal-property">' + image + '<div><span class="trip-booking-status trip-status-' + escapeHtml(booking.bookingStatus) + '">' +
                escapeHtml(tripStatusLabel(booking.bookingStatus)) + '</span><p>' + escapeHtml(booking.bookingReference) + '</p></div></div>' +
                (booking.projectListing ? '<p class="notice project-notice">' + projectNotice(booking.payment) + '</p>' : "") +
                '<div class="booking-modal-grid"><div><span>Customer</span><strong>' + escapeHtml(booking.customerName) + '</strong></div>' +
                '<div><span>Booking ID</span><strong>' + escapeHtml(booking.id) + '</strong></div>' +
                '<div><span>Check-in</span><strong>' + escapeHtml(formatDate(booking.checkIn)) + '</strong></div>' +
                '<div><span>Check-out</span><strong>' + escapeHtml(formatDate(booking.checkOut)) + '</strong></div>' +
                '<div><span>Guests</span><strong>' + escapeHtml(String(booking.guests)) + (Number(booking.guests) === 1 ? ' guest' : ' guests') + '</strong></div>' +
                '<div><span>Rooms</span><strong>' + escapeHtml(String(booking.roomCount)) + '</strong></div>' +
                '<div><span>Room</span><strong>' + escapeHtml([booking.roomName, booking.roomType].filter(Boolean).join(" · ")) + '</strong></div>' +
                '<div><span>Payment method</span><strong>' + (booking.payment ? 'QR (UPI)' : booking.projectListing ? 'No payment taken' : 'Pay at the property') + '</strong></div>' +
                '<div><span>Payment status</span><strong>' + escapeHtml(tripStatusLabel(booking.paymentStatus)) + '</strong></div>' +
                '<div><span>Total price</span><strong>' + escapeHtml(money(booking.totalAmount)) + '</strong></div></div>' +
                '<div class="booking-modal-actions"><button class="primary-button" type="button" data-trip-action="property" data-property-id="' + escapeHtml(booking.propertyId) + '">View Property</button>' +
                (confirmation ? '<button class="secondary-button" type="button" data-trip-action="trips">View My Trips</button>' :
                    '<button class="secondary-button" type="button" data-trip-action="confirmation" data-booking-reference="' + escapeHtml(booking.bookingReference) + '">View Confirmation</button>') +
                '</div></div>';
        } catch (error) {
            elements.modalContent.innerHTML = '<div class="modal-body"><p class="modal-kicker">FLEXILODGING BOOKING</p><h2 id="modalTitle">Booking unavailable</h2>' +
                '<p class="modal-lead">' + escapeHtml(error.message) + '</p></div>';
        }
    }

    async function openProfileMenu() {
        await loadAuthUser();
        const shouldOpen = elements.modalBackdrop.classList.contains("hidden");
        const currencyOptions = Object.keys(FX_RATES).map(function (code) {
            return '<option value="' + code + '">' + code + ' · ' + currencyNames[code] + '</option>';
        }).join("");
        const languageOptions = languages.map(function (language) {
            return '<option value="' + language.code + '">' + language.name + '</option>';
        }).join("");
        const accountMarkup = authUser
            ? '<p class="profile-account"><strong>' + escapeHtml(authUser.fullName) + '</strong><span>' + escapeHtml(authUser.email) + '</span></p>' +
                (hasRole(authUser, "owner") ? '<button type="button" data-profile-action="owner-view">Switch to Owner View <span aria-hidden="true">↗</span></button>' : '') +
                '<button type="button" data-profile-action="logout">Log out</button>'
            : '<button type="button" data-profile-action="sign-in">Sign in to your FlexiLodging account</button>';
        elements.modalContent.innerHTML = '<div class="modal-body"><p class="modal-kicker">FLEXILODGING</p><h2 id="modalTitle">' + t("profileTitle") + '</h2>' +
            '<div class="profile-menu">' +
            // Small screens hide the header navigation, so these must be reachable from here.
            (hasRole(authUser, "traveller") ? '<button type="button" data-profile-action="my-bookings">' + t("trips") + '</button>' : '') +
            (authUser && !hasRole(authUser, "owner") ? '<button type="button" data-profile-action="become-host">' + t("host") + '</button>' : '') +
            '<button type="button" data-profile-action="wishlist">' + t("openWishlist", { count: savedIds.length }) + '</button>' +
            '<button type="button" data-profile-action="explore">' + t("returnExplore") + '</button>' + accountMarkup + '</div>' +
            '<section class="preferences-panel" aria-labelledby="preferencesTitle"><h3 id="preferencesTitle">' + t("preferences") + '</h3>' +
            '<div class="preference-grid"><label for="currencySelect">' + t("currency") + '<select id="currencySelect">' + currencyOptions + '</select></label>' +
            '<label for="languageSelect">' + t("language") + '<select id="languageSelect">' + languageOptions + '</select></label></div>' +
            '<button class="theme-toggle" id="themeToggle" type="button" aria-pressed="' + String(preferences.theme === "dark") + '">' +
            (preferences.theme === "dark" ? t("lightTheme") : t("darkTheme")) + '</button><p class="preference-note">' + t("fxNote") + '</p>' +
            '<p class="preference-note">' + t("savePrefs") + '</p></section></div>';
        document.getElementById("currencySelect").value = preferences.currency;
        document.getElementById("languageSelect").value = preferences.language;
        if (shouldOpen) openModal();
    }

    function renderHostAuthMessage(message, success) {
        const node = document.getElementById("hostAuthMessage") || document.getElementById("hostFlowMessage");
        if (!node) return;
        node.textContent = message || "";
        node.classList.toggle("success", Boolean(success));
    }

    function setHostAuthTab(tab) {
        const register = tab === "register";
        document.querySelectorAll("[data-host-auth-tab]").forEach(function (button) {
            const active = button.dataset.hostAuthTab === tab;
            button.classList.toggle("active", active);
            button.setAttribute("aria-selected", String(active));
        });
        const loginForm = document.getElementById("hostLoginForm");
        const registerForm = document.getElementById("hostRegisterForm");
        if (loginForm) loginForm.classList.toggle("hidden", register);
        if (registerForm) registerForm.classList.toggle("hidden", !register);
        renderHostAuthMessage("");
    }

    function openHostAuth() {
        elements.modalContent.innerHTML = '<div class="modal-body host-flow-modal"><p class="modal-kicker">FLEXILODGING ACCOUNT</p><h2 id="modalTitle">Sign in to become a host</h2>' +
            '<p class="modal-lead">Use your existing account to keep traveller access and continue to host onboarding. Your password and session stay protected by FlexiLodging.</p>' +
            '<div class="host-auth-tabs" role="tablist" aria-label="Account access"><button type="button" class="host-auth-tab active" data-host-auth-tab="login" role="tab" aria-selected="true">Sign in</button>' +
            '<button type="button" class="host-auth-tab" data-host-auth-tab="register" role="tab" aria-selected="false">Create account</button></div>' +
            '<form id="hostLoginForm" class="host-auth-form"><label>Email address<input name="email" type="email" autocomplete="username" required maxlength="254"></label><label>Password<input name="password" type="password" autocomplete="current-password" required maxlength="200"></label>' +
            '<button class="primary-button" type="submit">Sign in and continue</button></form>' +
            '<form id="hostRegisterForm" class="host-auth-form hidden"><label>Full name<input name="fullName" autocomplete="name" required minlength="2" maxlength="100"></label><label>Email address<input name="email" type="email" autocomplete="email" required maxlength="254"></label>' +
            '<label>Phone number<input name="phone" type="tel" autocomplete="tel" required minlength="7" maxlength="30"></label><label>Password<input name="password" type="password" autocomplete="new-password" required minlength="10" maxlength="200"><small>At least 10 characters, with a letter and a number.</small></label>' +
            '<label>Confirm password<input name="confirmPassword" type="password" autocomplete="new-password" required minlength="10" maxlength="200"></label><button class="primary-button" type="submit">Create account and continue</button></form>' +
            '<p class="host-auth-message" id="hostAuthMessage" role="status" aria-live="polite"></p></div>';
        document.querySelectorAll("[data-host-auth-tab]").forEach(function (button) {
            button.addEventListener("click", function () { setHostAuthTab(button.dataset.hostAuthTab); });
        });
        document.getElementById("hostLoginForm").addEventListener("submit", submitHostLogin);
        document.getElementById("hostRegisterForm").addEventListener("submit", submitHostRegistration);
        openModal();
    }

    function openHostConfirmation() {
        elements.modalContent.innerHTML = '<div class="modal-body host-flow-modal"><p class="modal-kicker">FLEXILODGING HOST ACCESS</p><h2 id="modalTitle">Become a Host?</h2>' +
            '<p class="modal-lead">Would you like to switch to Owner View and start managing your accommodation listings on FlexiLodging?</p>' +
            '<div class="host-flow-account">Signed in as <strong>' + escapeHtml(authUser ? authUser.email : "your account") + '</strong><span>Your traveller access and current session will stay active.</span></div>' +
            '<p class="host-auth-message" id="hostFlowMessage" role="status" aria-live="polite"></p><div class="host-flow-actions"><button class="secondary-button" type="button" data-host-action="cancel">Cancel</button><button class="primary-button" type="button" data-host-action="continue">Yes, Continue</button></div></div>';
        openModal();
    }

    function openHostOnboarding() {
        const user = authUser || {};
        elements.modalContent.innerHTML = '<div class="modal-body host-flow-modal"><p class="modal-kicker">HOST ONBOARDING</p><h2 id="modalTitle">Tell us about your hosting business</h2>' +
            '<p class="modal-lead">We’ll add Owner access to your existing account. Your traveller access, bookings, and current session remain unchanged.</p>' +
            '<div class="host-flow-account"><span>Account</span><strong>' + escapeHtml(user.fullName || "FlexiLodging traveller") + '</strong><span>' + escapeHtml(user.email || "") + '</span></div>' +
            '<form id="hostOnboardingForm" class="host-auth-form"><label>Business or hosting name<input name="businessName" autocomplete="organization" required minlength="2" maxlength="120" value="' + escapeHtml(user.businessName || "") + '"></label>' +
            '<p class="host-form-note">Owner verification remains pending until an administrator reviews your account. Listing approval is a separate step.</p>' +
            '<div class="host-flow-actions"><button class="secondary-button" type="button" data-host-action="cancel">Cancel</button><button class="primary-button" type="submit">Continue to Owner View</button></div></form>' +
            '<p class="host-auth-message" id="hostOnboardingMessage" role="status" aria-live="polite"></p></div>';
        document.getElementById("hostOnboardingForm").addEventListener("submit", submitHostOnboarding);
        openModal();
        const input = document.querySelector("#hostOnboardingForm input");
        if (input) input.focus();
    }

    function showHostAdminMessage() {
        elements.modalContent.innerHTML = '<div class="modal-body host-flow-modal"><p class="modal-kicker">ADMINISTRATOR ACCOUNT</p><h2 id="modalTitle">Owner onboarding is not available</h2>' +
            '<p class="modal-lead">Administrator access is kept separate from owner permissions. Use the existing Owner Workspace link for administration.</p>' +
            '<div class="host-flow-actions"><button class="primary-button" type="button" data-host-action="cancel">Close</button></div></div>';
    }

    async function submitHostLogin(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const button = form.querySelector("button[type=submit]");
        button.disabled = true;
        button.textContent = "Signing in…";
        renderHostAuthMessage("");
        try {
            const data = new FormData(form);
            const result = await authRequest("/api/auth/login", { method: "POST", body: { email: data.get("email"), password: data.get("password") } });
            authUser = result.user;
            authLoaded = true;
            updateAuthControls();
            if (hasRole(authUser, "admin")) window.location.href = "/admin.html";
            else openHostOnboarding();
        } catch (error) {
            renderHostAuthMessage(error.message);
        } finally {
            button.disabled = false;
            button.textContent = "Sign in and continue";
        }
    }

    async function submitHostRegistration(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        if (data.get("password") !== data.get("confirmPassword")) {
            renderHostAuthMessage("Passwords do not match.");
            return;
        }
        const button = form.querySelector("button[type=submit]");
        button.disabled = true;
        button.textContent = "Creating account…";
        renderHostAuthMessage("");
        try {
            const result = await authRequest("/api/auth/register-traveller", { method: "POST", body: {
                fullName: data.get("fullName"), email: data.get("email"), phone: data.get("phone"), password: data.get("password")
            } });
            authUser = result.user;
            authLoaded = true;
            updateAuthControls();
            openHostOnboarding();
        } catch (error) {
            renderHostAuthMessage(error.message);
        } finally {
            button.disabled = false;
            button.textContent = "Create account and continue";
        }
    }

    async function submitHostOnboarding(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const button = form.querySelector("button[type=submit]");
        const message = document.getElementById("hostOnboardingMessage");
        button.disabled = true;
        button.textContent = "Setting up Owner View…";
        if (message) message.textContent = "Checking permissions and creating your owner profile…";
        try {
            const data = new FormData(form);
            const result = await authRequest("/api/auth/become-owner", { method: "POST", body: { businessName: data.get("businessName") } });
            authUser = result.user;
            authLoaded = true;
            updateAuthControls();
            elements.modalContent.innerHTML = '<div class="modal-body host-flow-modal"><p class="modal-kicker">OWNER ACCESS READY</p><h2 id="modalTitle">Welcome to Owner View</h2>' +
                '<p class="modal-lead">Your owner profile was created on the same account. Verification is <strong>' + escapeHtml(result.verificationStatus || "pending") + '</strong>; an administrator must verify it before listings can be published.</p>' +
                '<p class="host-form-note">Opening your Owner Workspace…</p></div>';
            window.setTimeout(function () { window.location.href = "/owner.html"; }, 700);
        } catch (error) {
            if (message) message.textContent = error.message;
            button.disabled = false;
            button.textContent = "Continue to Owner View";
        }
    }

    async function continueHostFlow(button) {
        if (button) {
            button.disabled = true;
            button.textContent = "Checking permissions…";
        }
        try {
            const result = await authRequest("/api/auth/me");
            authUser = result.user || null;
            authLoaded = true;
            updateAuthControls();
            if (!authUser) {
                closeModal();
                openHostAuth();
            } else if (hasRole(authUser, "admin")) {
                window.location.href = "/admin.html";
            } else if (hasRole(authUser, "owner")) {
                window.location.href = "/owner.html";
            } else {
                openHostOnboarding();
            }
        } catch (error) {
            renderHostAuthMessage(error.message);
        } finally {
            if (button && document.body.contains(button)) {
                button.disabled = false;
                button.textContent = "Yes, Continue";
            }
        }
    }

    async function openHostInfo() {
        if (hostActionBusy) return;
        hostActionBusy = true;
        const hostButton = document.getElementById("hostBtn");
        if (hostButton) hostButton.disabled = true;
        try {
            const user = await loadAuthUser(true);
            if (user && hasRole(user, "admin")) window.location.href = "/admin.html";
            else if (user) openHostConfirmation();
            else openHostAuth();
        } finally {
            hostActionBusy = false;
            if (hostButton) hostButton.disabled = false;
        }
    }

    function openModal() {
        if (elements.modalBackdrop.classList.contains("hidden")) previousFocus = document.activeElement;
        elements.modalBackdrop.classList.remove("hidden");
        document.body.classList.add("modal-open");
        elements.modalPanel.setAttribute("aria-labelledby", "modalTitle");
        elements.modalClose.focus();
    }

    function closeModal() {
        if (elements.modalBackdrop.classList.contains("hidden")) return;
        elements.modalBackdrop.classList.add("hidden");
        document.body.classList.remove("modal-open");
        elements.modalContent.innerHTML = "";
        if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
    }

    function showToast(message, duration) {
        elements.toast.textContent = message;
        elements.toast.classList.add("show");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(function () { elements.toast.classList.remove("show"); }, duration > 0 ? duration : 3000);
    }

    function updateNav(view) {
        document.querySelectorAll("[data-nav]").forEach(function (button) {
            button.classList.toggle("active", button.dataset.nav === view);
        });
    }

    function hasActiveLiveFilters() {
        return Boolean(searchTerm || elements.activeFilterText.textContent || selectedLiveAmenities.length);
    }

    function clearFilterControls(alsoSearch, keepStay) {
        selectedType = "";
        elements.destinationFilter.value = "";
        elements.minPriceInput.value = "";
        elements.maxPriceInput.value = "";
        selectedLiveAmenities = [];
        if (elements.liveOwnerAmenityFilter) Array.from(elements.liveOwnerAmenityFilter.options).forEach(function (option) { option.selected = false; });
        if (!keepStay) {
            liveOwnerStayFilters = {};
            elements.checkinInput.value = "";
            elements.checkoutInput.value = "";
            elements.checkoutInput.min = addDaysToDateString(nepalToday(), 1);
            elements.guestInput.value = "2";
        }
        if (alsoSearch) {
            searchTerm = "";
            elements.locationInput.value = "";
        }
        releaseLiveOwnerMapBounds();
    }

    function readStaySearch() {
        const checkIn = elements.checkinInput.value;
        const checkOut = elements.checkoutInput.value;
        const guests = Number(elements.guestInput.value);
        if (Boolean(checkIn) !== Boolean(checkOut)) return { error: "Choose both check-in and check-out dates.", field: checkIn ? elements.checkoutInput : elements.checkinInput };
        if (checkIn && checkIn < nepalToday()) return { error: "Check-in date cannot be in the past.", field: elements.checkinInput };
        if (checkIn && checkOut <= checkIn) return { error: "Check-out must be after check-in.", field: elements.checkoutInput };
        if (checkIn && nightsBetween(checkIn, checkOut) > 90) return { error: "A stay can be at most 90 nights.", field: elements.checkoutInput };
        if (!Number.isInteger(guests) || guests < 1 || guests > 30) return { error: "Choose between 1 and 30 guests.", field: elements.guestInput };
        return { filters: { guests: guests, ...(checkIn ? { checkIn: checkIn, checkOut: checkOut } : {}) } };
    }

    function resetFilters(alsoSearch, keepStay) {
        clearFilterControls(alsoSearch, keepStay);
        elements.sortSelect.value = "recommended";
        activeView = "explore";
        updateNav("explore");
        renderAll();
        scheduleLiveOwnerPropertiesRefresh();
    }

    elements.searchForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        const stay = readStaySearch();
        if (stay.error) {
            showToast(stay.error);
            stay.field.focus();
            return;
        }
        liveOwnerStayFilters = stay.filters;
        releaseLiveOwnerMapBounds();
        searchTerm = elements.locationInput.value.trim();
        activeView = "explore";
        updateNav("explore");
        setCustomerTripsVisible(false);
        renderDestinations();
        renderListingHeader();
        await new Promise(function (resolve) { window.setTimeout(resolve, 0); });
        await loadLiveOwnerProperties();
        document.getElementById("discover").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    elements.locationInput.addEventListener("input", function () {
        searchTerm = elements.locationInput.value.trim();
        activeView = "explore";
        updateNav("explore");
        renderAll();
        scheduleLiveOwnerPropertiesRefresh();
    });

    elements.clearSearchBtn.addEventListener("click", function () {
        elements.locationInput.value = "";
        searchTerm = "";
        activeView = "explore";
        updateNav("explore");
        renderAll();
        scheduleLiveOwnerPropertiesRefresh();
        elements.locationInput.focus();
    });

    elements.categoryBar.addEventListener("click", function (event) {
        const button = event.target.closest("[data-type-filter]");
        if (!button) return;
        selectedType = button.dataset.typeFilter || "";
        activeView = "explore";
        renderAll();
        scheduleLiveOwnerPropertiesRefresh();
    });

    elements.destinationFilter.addEventListener("change", function () { releaseLiveOwnerMapBounds(); activeView = "explore"; renderAll(); scheduleLiveOwnerPropertiesRefresh(); });
    elements.minPriceInput.addEventListener("input", function () { activeView = "explore"; renderAll(); scheduleLiveOwnerPropertiesRefresh(); });
    elements.maxPriceInput.addEventListener("input", function () { activeView = "explore"; renderAll(); scheduleLiveOwnerPropertiesRefresh(); });
    elements.sortSelect.addEventListener("change", renderAll);
    if (elements.liveOwnerAmenityFilter) elements.liveOwnerAmenityFilter.addEventListener("change", function () {
        selectedLiveAmenities = Array.from(elements.liveOwnerAmenityFilter.selectedOptions).map(function (option) { return option.value; }).filter(Boolean);
        renderLiveOwnerProperties();
        scheduleLiveOwnerPropertiesRefresh();
    });
    elements.clearFiltersBtn.addEventListener("click", function () { resetFilters(false); });

    document.querySelectorAll("[data-nav]").forEach(function (button) {
        button.addEventListener("click", function () {
            const view = button.dataset.nav;
            if (view === "trips") {
                showCustomerTripsView();
                return;
            }
            setCustomerTripsVisible(false);
            if (view === "wishlist") {
                activeView = "wishlist";
                clearFilterControls(true);
                updateNav("wishlist");
                renderAll();
                scheduleLiveOwnerPropertiesRefresh();
                document.getElementById("discover").scrollIntoView({ behavior: "smooth", block: "start" });
            } else if (view === "destinations") {
                activeView = "explore";
                updateNav("destinations");
                renderAll();
                document.getElementById("destinations").scrollIntoView({ behavior: "smooth", block: "start" });
            } else {
                activeView = "explore";
                updateNav("explore");
                renderAll();
                document.getElementById("discover").scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") setNotificationsOpen(false);
    });

    document.addEventListener("click", function (event) {
        const notificationPanel = document.getElementById("notificationPanel");
        if (event.target.closest("#notificationBtn")) {
            setNotificationsOpen(notificationPanel.classList.contains("hidden"));
            return;
        }
        if (!event.target.closest("#notificationPanel")) setNotificationsOpen(false);

        const tripCategoryButton = event.target.closest("[data-trip-category]");
        if (tripCategoryButton) {
            customerTripsCategory = tripCategoryButton.dataset.tripCategory;
            renderCustomerTripsView();
            return;
        }

        const tripActionButton = event.target.closest("[data-trip-action]");
        if (tripActionButton) {
            const action = tripActionButton.dataset.tripAction;
            if (action === "details") openCustomerBooking(tripActionButton.dataset.bookingReference, false);
            else if (action === "confirmation") window.location.assign("/payment.html?reference=" + encodeURIComponent(tripActionButton.dataset.bookingReference));
            else if (action === "property") {
                closeModal();
                openLiveProperty(tripActionButton.dataset.propertyId);
            } else if (action === "trips") showCustomerTripsView();
            else if (action === "retry") showCustomerTripsView();
            else if (action === "cancel") openCancelTrip(tripActionButton.dataset.bookingReference);
            else if (action === "review") openReviewTrip(tripActionButton.dataset.bookingReference);
            else if (action === "dismiss") closeModal();
            else if (action === "explore") document.querySelector('[data-nav="explore"]').click();
            return;
        }

        const flexAiSuggestion = event.target.closest("[data-flex-ai-suggestion]");
        if (flexAiSuggestion) {
            setFlexAiOpen(true);
            sendFlexAiMessage(flexAiSuggestion.dataset.flexAiSuggestion, true);
            return;
        }

        const flexAiRetry = event.target.closest("[data-flex-ai-retry]");
        if (flexAiRetry) {
            sendFlexAiMessage(flexAiLastMessage, false);
            return;
        }

        const flexAiApply = event.target.closest("[data-ai-apply-filters]");
        if (flexAiApply) {
            applyFlexAiFilters(flexAiApply.dataset.aiApplyFilters);
            return;
        }

        const themeToggle = event.target.closest("#themeToggle, #homeThemeToggle");
        if (themeToggle) {
            preferences.theme = preferences.theme === "dark" ? "light" : "dark";
            savePreferences();
            applyTheme();
            syncThemeControls();
            return;
        }

        const liveViewButton = event.target.closest("[data-live-map-view]");
        if (liveViewButton) {
            setLiveOwnerMapView(liveViewButton.dataset.liveMapView);
            return;
        }

        const liveMapStyleButton = event.target.closest("[data-live-map-style]");
        if (liveMapStyleButton) {
            switchLiveOwnerBaseStyle(liveMapStyleButton.dataset.liveMapStyle);
            return;
        }

        const favoriteButton = event.target.closest("[data-favorite]");
        if (favoriteButton) {
            const id = favoriteButton.dataset.favorite;
            if (savedIds.includes(id)) savedIds = savedIds.filter(function (savedId) { return savedId !== id; });
            else savedIds.push(id);
            writeArray(WISHLIST_KEY, savedIds);
            renderAll();
            return;
        }

        const livePropertyCard = event.target.closest("[data-live-property-card]");
        if (livePropertyCard && !event.target.closest("button, a, input, select, textarea")) {
            selectLiveOwnerProperty(livePropertyCard.dataset.livePropertyCard, true);
            return;
        }

        const livePropertyButton = event.target.closest("[data-open-live-property]");
        if (livePropertyButton) {
            openLiveProperty(livePropertyButton.dataset.openLiveProperty);
            return;
        }

        const bookLivePropertyButton = event.target.closest("[data-book-live-property]");
        if (bookLivePropertyButton) {
            const selected = bookLivePropertyButton.dataset;
            startLiveCheckout(selected.bookLiveProperty, { checkIn: selected.checkIn, checkOut: selected.checkOut, guests: selected.guests });
            return;
        }

        const startLiveCheckoutButton = event.target.closest("[data-start-live-checkout]");
        if (startLiveCheckoutButton) {
            startLiveCheckout(startLiveCheckoutButton.dataset.startLiveCheckout, { roomId: document.getElementById("liveRoomSelect")?.value });
            return;
        }

        if (event.target.closest("[data-edit-search-booking]")) {
            closeModal();
            setCustomerTripsVisible(false);
            elements.searchForm.scrollIntoView({ behavior: "smooth", block: "center" });
            elements.checkinInput.focus();
            return;
        }

        const profileActionButton = event.target.closest("[data-profile-action]");
        if (profileActionButton) {
            const action = profileActionButton.dataset.profileAction;
            if (action === "wishlist") {
                closeModal();
                document.querySelector('[data-nav="wishlist"]').click();
            } else if (action === "my-bookings") {
                showCustomerTripsView();
            } else if (action === "become-host") {
                openHostInfo();
            } else if (action === "owner-view") {
                openHostConfirmation();
            } else if (action === "sign-in") {
                openHostAuth();
            } else if (action === "logout") {
                authRequest("/api/auth/logout", { method: "POST", body: {} }).catch(function () {}).finally(function () {
                    authUser = null;
                    authLoaded = true;
                    setTravellerAuthState(false);
                    setTravellerAuthTab("login");
                    updateAuthControls();
                    closeModal();
                    showToast("You have been logged out.");
                });
            } else {
                closeModal();
                activeView = "explore";
                updateNav("explore");
                renderAll();
                document.getElementById("discover").scrollIntoView({ behavior: "smooth", block: "start" });
            }
            return;
        }

        const hostAction = event.target.closest("[data-host-action]");
        if (hostAction) {
            if (hostAction.dataset.hostAction === "continue") continueHostFlow(hostAction);
            else closeModal();
            return;
        }

        if (event.target.closest("[data-close-modal]")) closeModal();
    });

    document.addEventListener("change", function (event) {
        if (event.target.id === "currencySelect" || event.target.id === "homeCurrencySelect") {
            const nextCurrency = event.target.value;
            const previousCurrency = preferences.currency;
            if (!Object.prototype.hasOwnProperty.call(FX_RATES, nextCurrency) || nextCurrency === previousCurrency) return;
            [elements.minPriceInput, elements.maxPriceInput].forEach(function (input) {
                if (input.value !== "") {
                    const converted = convertCurrency(Number(input.value), previousCurrency, nextCurrency);
                    input.value = String(Number(converted.toFixed(nextCurrency === "NPR" || nextCurrency === "INR" || nextCurrency === "JPY" ? 0 : 2)));
                }
            });
            preferences.currency = nextCurrency;
            savePreferences();
            applyStaticTranslations();
            renderAll();
        } else if (event.target.id === "languageSelect" || event.target.id === "homeLanguageSelect") {
            preferences.language = languages.some(function (language) { return language.code === event.target.value; }) ? event.target.value : "en";
            savePreferences();
            applyStaticTranslations();
            renderTypeOptions();
            renderAll();
            if (event.target.id === "languageSelect") {
                openProfileMenu();
                document.getElementById("languageSelect").focus();
            }
        }
    });

    document.querySelectorAll("[data-traveller-auth-tab]").forEach(function (button) {
        button.addEventListener("click", function () { setTravellerAuthTab(button.dataset.travellerAuthTab); });
    });
    document.getElementById("travellerLoginForm").addEventListener("submit", submitTravellerLogin);
    document.getElementById("travellerRegisterForm").addEventListener("submit", submitTravellerRegistration);
    document.getElementById("adminLoginForm").addEventListener("submit", submitAdminLogin);
    document.getElementById("showAdminLogin").addEventListener("click", function () { setAdminAuthMode(true); });
    document.getElementById("backToTravellerLogin").addEventListener("click", function () { setAdminAuthMode(false); });

    document.getElementById("profileBtn").addEventListener("click", function () { openProfileMenu(); });
    document.getElementById("hostBtn").addEventListener("click", function () {
        openHostInfo();
    });
    document.getElementById("inspireBtn").addEventListener("click", function () {
        const destination = destinations[Math.floor(Math.random() * destinations.length)];
        window.open(destinationUrl(destination.id), "_blank", "noopener");
    });

    elements.modalClose.addEventListener("click", closeModal);
    elements.modalBackdrop.addEventListener("click", function (event) {
        if (event.target === elements.modalBackdrop) closeModal();
    });

    document.addEventListener("change", function (event) {
        if (event.target.matches && event.target.matches("[data-live-map-overlay]")) {
            toggleLiveOwnerOverlay(event.target.dataset.liveMapOverlay, event.target.checked);
            return;
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && elements.modalBackdrop.classList.contains("hidden") &&
            elements.flexAiPanel && !elements.flexAiPanel.classList.contains("hidden")) {
            setFlexAiOpen(false);
            return;
        }
        if (elements.modalBackdrop.classList.contains("hidden")) {
            const liveCard = event.target.closest && event.target.closest("[data-live-property-card]");
            if (liveCard && (event.key === "Enter" || event.key === " ")) {
                event.preventDefault();
                selectLiveOwnerProperty(liveCard.dataset.livePropertyCard, true);
            }
            return;
        }
        if (event.key === "Escape") {
            closeModal();
            return;
        }
        if (event.key === "Tab") {
            const focusable = Array.from(elements.modalPanel.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), [tabindex="0"]'));
            if (!focusable.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });

    const today = nepalToday();
    elements.checkinInput.min = today;
    elements.checkoutInput.min = addDaysToDateString(today, 1);

    if (elements.flexAiToggle) elements.flexAiToggle.addEventListener("click", function () {
        setFlexAiOpen(elements.flexAiPanel.classList.contains("hidden"));
    });
    if (elements.flexAiClose) elements.flexAiClose.addEventListener("click", function () { setFlexAiOpen(false); });
    if (elements.flexAiForm) elements.flexAiForm.addEventListener("submit", function (event) {
        event.preventDefault();
        sendFlexAiMessage(elements.flexAiInput.value, true);
    });
    if (elements.flexAiInput) elements.flexAiInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            if (elements.flexAiForm && elements.flexAiForm.requestSubmit) elements.flexAiForm.requestSubmit();
        }
    });

    elements.checkinInput.addEventListener("change", function () {
        if (!elements.checkinInput.value) return;
        elements.checkoutInput.min = addDaysToDateString(elements.checkinInput.value, 1);
        if (elements.checkoutInput.value && elements.checkoutInput.value <= elements.checkinInput.value) {
            elements.checkoutInput.value = elements.checkoutInput.min;
        }
    });

    renderPreferenceOptions();
    applyTheme();
    applyStaticTranslations();
    renderTypeOptions();
    renderAll();
    loadLiveOwnerProperties();
    loadAuthUser().then(function (user) {
        renderLiveOwnerProperties();
        if (!hasRole(user, "traveller")) return;
        refreshNotifications();
        const routeParams = new URLSearchParams(window.location.search);
        const propertyId = routeParams.get("property");
        if (propertyId) {
            applyRouteStaySearch(routeParams);
            openLiveProperty(propertyId);
        } else if (routeParams.get("view") === "trips") showCustomerTripsView();
    });

    // The wishlist is shared with destination pages open in other tabs.
    window.addEventListener("storage", function (event) {
        if (event.key !== WISHLIST_KEY) return;
        savedIds = readArray(WISHLIST_KEY);
        renderAll();
    });

    window.FlexiLodgingData = Object.freeze({
        destinations: destinations,
        getVisiblePropertyIds: function () { return liveOwnerProperties.filter(liveOwnerPropertyMatches).map(function (property) { return property.id; }); }
    });
})(); 
