(function () {
    "use strict";

    const { destinations, listingPhoto, FX_RATES, currencyNames, languages, translations } = window.FlexiLodgingSite;
    const guides = window.FlexiLodgingGuides;
    const PREFERENCES_KEY = "flexilodging.preferences.v1";
    const WISHLIST_KEY = "flexilodging.wishlist.v1";
    const main = document.getElementById("guide");
    const query = new URLSearchParams(window.location.search);
    const destination = destinations.find(function (item) { return item.id === query.get("id"); });
    const guide = destination && guides[destination.id];
    const typeKeys = { Hotel: "hotel", Resort: "resort", Homestay: "homestay", Guesthouse: "guesthouse", Hostel: "hostel", Villa: "villa", Lodge: "lodge" };

    let preferences = readPreferences();
    let liveStays = [];
    let liveState = window.location.protocol === "file:" ? "offline" : "loading";
    let liveRequest = 0;
    let placeKind = "";
    let hiddenTypes = new Set();
    let sortOrder = "recommended";
    let maxPrice = null;
    const stay = readStayFromUrl();

    function readJson(key, fallback) {
        try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; }
    }

    function writeJson(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Private browsing: the choice lasts for this page only. */ }
    }

    function readPreferences() {
        const stored = readJson(PREFERENCES_KEY, {});
        return {
            theme: stored.theme === "dark" ? "dark" : "light",
            currency: Object.prototype.hasOwnProperty.call(FX_RATES, stored.currency) ? stored.currency : "NPR",
            language: languages.some(function (item) { return item.code === stored.language; }) ? stored.language : "en"
        };
    }

    function savedIds() {
        const value = readJson(WISHLIST_KEY, []);
        return Array.isArray(value) ? value : [];
    }

    function t(key) {
        return (translations[preferences.language] && translations[preferences.language][key]) || translations.en[key] || key;
    }

    function escapeHtml(value) {
        return String(value == null ? "" : value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    }

    function locale() {
        return languages.find(function (item) { return item.code === preferences.language; }).locale;
    }

    function money(npr) {
        const currency = preferences.currency;
        return new Intl.NumberFormat(locale(), {
            style: "currency", currency: currency, maximumFractionDigits: ["NPR", "INR", "JPY"].includes(currency) ? 0 : 2
        }).format(Number(npr) / FX_RATES[currency]);
    }

    function nepalToday() {
        return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    }

    function addDays(value, days) {
        const date = new Date(value + "T00:00:00Z");
        date.setUTCDate(date.getUTCDate() + days);
        return date.toISOString().slice(0, 10);
    }

    function nights() {
        return stay.checkIn ? Math.round((Date.parse(stay.checkOut) - Date.parse(stay.checkIn)) / 86400000) : 0;
    }

    function formatDate(value) {
        return new Intl.DateTimeFormat(locale(), { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(value + "T00:00:00Z"));
    }

    function readStayFromUrl() {
        const isDate = /^\d{4}-\d{2}-\d{2}$/;
        const checkIn = query.get("checkIn") || "";
        const checkOut = query.get("checkOut") || "";
        const guests = Number(query.get("guests"));
        const valid = isDate.test(checkIn) && isDate.test(checkOut) && checkIn >= nepalToday() && checkOut > checkIn;
        return { checkIn: valid ? checkIn : "", checkOut: valid ? checkOut : "", guests: Number.isInteger(guests) && guests >= 1 && guests <= 8 ? guests : 2 };
    }

    function photoUrl(file, width) {
        return "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(file) + "?width=" + width;
    }

    function photoPage(file) {
        return "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(file.replace(/ /g, "_"));
    }

    function photo(item, width, eager) {
        const source = item[3];
        return '<img src="' + escapeHtml(photoUrl(source[0], width)) + '" alt="' + escapeHtml(item[0]) + '" loading="' + (eager ? "eager" : "lazy") + '" decoding="async">' +
            '<a class="guide-credit" href="' + escapeHtml(photoPage(source[0])) + '" target="_blank" rel="noopener noreferrer" aria-label="' +
            escapeHtml("Photo credit for " + item[0] + ": " + source[1] + ", " + source[2]) + '">Photo: ' + escapeHtml(source[1]) + " · " + escapeHtml(source[2]) + '</a>';
    }

    function mapUrl(name) {
        return "https://www.google.com/maps/search/?" + new URLSearchParams({ api: "1", query: name + ", " + destination.name + ", Nepal" });
    }

    function placeCard(item, index) {
        return '<article class="guide-card" data-kind="' + escapeHtml(item[1]) + '"><div class="guide-photo">' + photo(item, 500) + '<span class="guide-rank">' + (index + 1) + '</span></div>' +
            '<div class="guide-card-copy"><span class="guide-kind">' + escapeHtml(item[1]) + '</span><h3>' + escapeHtml(item[0]) + '</h3><p>' + escapeHtml(item[2]) + '</p>' +
            '<a class="guide-link" href="' + escapeHtml(mapUrl(item[0])) + '" target="_blank" rel="noopener noreferrer">See on map <span aria-hidden="true">↗</span></a></div></article>';
    }

    function experienceCard(item) {
        return '<article class="guide-experience"><div class="guide-photo">' + photo(item, 500) + '</div><div class="guide-card-copy"><span class="guide-kind">' +
            escapeHtml(item[1]) + '</span><h3>' + escapeHtml(item[0]) + '</h3><p>' + escapeHtml(item[2]) + '</p></div></article>';
    }

    function heading(id, title, text) {
        return '<div class="guide-heading"><h2 id="' + id + 'Title">' + escapeHtml(title) + '</h2><p>' + escapeHtml(text) + '</p></div>';
    }

    function uniquePhotos() {
        const seen = new Set();
        return guide.places.concat(guide.experiences).filter(function (item) {
            if (seen.has(item[3][0])) return false;
            seen.add(item[3][0]);
            return true;
        });
    }

    function renderGuide() {
        const name = escapeHtml(destination.name);
        const gallery = uniquePhotos().slice(0, 5);
        const kinds = Array.from(new Set(guide.places.map(function (item) { return item[1]; })));
        const related = destinations.filter(function (item) { return item.id !== destination.id; }).sort(function (a, b) {
            return Number(b.visualGroup === destination.visualGroup) - Number(a.visualGroup === destination.visualGroup);
        }).slice(0, 4);
        document.title = destination.name + " travel guide and stays — FlexiLodging";
        main.innerHTML =
            '<nav class="guide-breadcrumb" aria-label="Breadcrumb"><a href="index.html">FlexiLodging</a><span aria-hidden="true">›</span><a href="index.html#destinations">' + escapeHtml(t("destinations")) +
            '</a><span aria-hidden="true">›</span><span aria-current="page">' + name + '</span></nav>' +
            '<div class="guide-title"><div><h1>' + name + '</h1><p>' + escapeHtml(destination.region) + ' · ' + escapeHtml(destination.category) + '</p></div>' +
            '<a class="primary-button" href="#stays">See places to stay</a></div>' +
            '<div class="guide-gallery" role="group" aria-label="' + name + ' photos">' + gallery.map(function (item, index) {
                return '<figure class="guide-photo">' + photo(item, index ? 500 : 1280, true) + '<figcaption>' + escapeHtml(item[0]) + '</figcaption></figure>';
            }).join("") + '</div>' +
            '<nav class="guide-tabs" aria-label="On this page"><a href="#overview">Overview</a><a href="#places">' + escapeHtml(t("popularPlaces")) + '</a><a href="#experiences">' + escapeHtml(t("knownExperiences")) +
            '</a><a href="#what-to-do">What to do</a><a href="#stays">Hotels &amp; stays</a></nav>' +
            '<section class="guide-overview" id="overview" aria-label="Overview"><p class="guide-lead">' + escapeHtml(destination.description) + '</p><dl>' + guide.facts.map(function (fact) {
                return '<div><dt>' + escapeHtml(fact[0]) + '</dt><dd>' + escapeHtml(fact[1]) + '</dd></div>';
            }).join("") + '</dl></section>' +
            '<section id="places" aria-labelledby="placesTitle">' + heading("places", t("popularPlaces"), "The sights most people come to " + destination.name + " for.") +
            '<div class="guide-chips" role="group" aria-label="Filter places by type"><button type="button" data-kind-filter="" aria-pressed="true">All ' + guide.places.length + '</button>' + kinds.map(function (kind) {
                return '<button type="button" data-kind-filter="' + escapeHtml(kind) + '" aria-pressed="false">' + escapeHtml(kind) + '</button>';
            }).join("") + '</div><div class="guide-grid">' + guide.places.map(placeCard).join("") + '</div></section>' +
            '<section id="experiences" aria-labelledby="experiencesTitle">' + heading("experiences", t("knownExperiences"), "What " + destination.name + " is best known for.") +
            '<div class="guide-experiences">' + guide.experiences.map(experienceCard).join("") + '</div></section>' +
            '<section id="what-to-do" aria-labelledby="what-to-doTitle">' + heading("what-to-do", "What to do", "A simple plan you can follow or mix up.") +
            '<ol class="guide-plan">' + guide.plan.map(function (step) {
                return '<li><span>' + escapeHtml(step[0]) + '</span><div><h3>' + escapeHtml(step[1]) + '</h3><p>' + escapeHtml(step[2]) + '</p></div></li>';
            }).join("") + '</ol></section>' +
            '<section id="stays" aria-labelledby="staysTitle">' + heading("stays", "Hotels & stays in " + destination.name, "Compare places to stay, then choose your dates and book.") +
            '<form class="stay-search" id="staySearch" novalidate><label>' + escapeHtml(t("checkin")) + '<input type="date" name="checkIn"></label><label>' + escapeHtml(t("checkout")) +
            '<input type="date" name="checkOut"></label><label>' + escapeHtml(t("guests")) + '<select name="guests">' + [1, 2, 3, 4, 5, 6, 7, 8].map(function (count) {
                return '<option value="' + count + '">' + count + '</option>';
            }).join("") + '</select></label><button class="primary-button" type="submit">' + escapeHtml(t("searchStays")) + '</button></form><p class="stay-error" id="stayError" role="alert"></p>' +
            '<div class="stay-layout"><aside class="stay-filters" id="stayFilters" aria-label="Filter stays"></aside><div><div class="stay-toolbar"><p id="staySummary" role="status"></p><label>' + escapeHtml(t("sortBy")) +
            '<select id="staySort"><option value="recommended">' + escapeHtml(t("recommended")) + '</option><option value="price-low">' + escapeHtml(t("priceLow")) + '</option><option value="price-high">' + escapeHtml(t("priceHigh")) +
            '</option></select></label></div><div class="stay-list" id="stayList"></div></div></div></section>' +
            '<section aria-labelledby="moreTitle"><div class="guide-heading"><h2 id="moreTitle">More places to explore</h2></div><div class="guide-more">' + related.map(function (item) {
                return '<a href="destination.html?id=' + encodeURIComponent(item.id) + '"><img src="' + escapeHtml(item.image) + '" alt="" loading="lazy"><strong>' + escapeHtml(item.name) + '</strong><span>' + escapeHtml(item.category) + '</span></a>';
            }).join("") + '</div></section>' +
            '<p class="guide-sources">Place notes are short summaries from the <a href="' + escapeHtml(destination.source) + '" target="_blank" rel="noopener noreferrer">Nepal Tourism Board</a> and Wikipedia. Check routes, permits and opening times before you travel. Photos are from Wikimedia Commons, with the photographer and licence on each one.</p>';
        document.getElementById("staySort").value = sortOrder;
        const form = document.getElementById("staySearch");
        form.elements.checkIn.min = nepalToday();
        form.elements.checkOut.min = addDays(stay.checkIn || nepalToday(), 1);
        form.elements.checkIn.value = stay.checkIn;
        form.elements.checkOut.value = stay.checkOut;
        form.elements.guests.value = String(stay.guests);
        main.querySelectorAll(".guide-photo img, .guide-more img").forEach(bindImageFallback);
        applyPlaceFilter();
        renderStays();
        watchSections();
    }

    function bindImageFallback(image) {
        const fail = function () { image.classList.add("is-missing"); };
        image.addEventListener("error", fail, { once: true });
        if (image.complete && image.src && image.naturalWidth === 0) fail();
    }

    function applyPlaceFilter() {
        main.querySelectorAll("[data-kind-filter]").forEach(function (button) {
            button.setAttribute("aria-pressed", String(button.dataset.kindFilter === placeKind));
        });
        main.querySelectorAll("#places [data-kind]").forEach(function (card) {
            card.hidden = Boolean(placeKind) && card.dataset.kind !== placeKind;
        });
    }

    function allStays() {
        return liveStays.map(function (item) {
            const photo = listingPhoto(item) || {};
            return {
                id: item.id, name: item.name, type: item.propertyType, price: item.matchedPriceFromNpr || item.priceFromNpr, description: item.description,
                place: Array.from(new Set([item.streetAddress, item.municipality, item.district].filter(Boolean))).join(", "), amenities: item.amenities || [], rating: item.rating, reviewCount: item.reviewCount || 0,
                projectListing: item.projectListing, image: photo.image, imageAlt: photo.imageAlt, credit: photo.photoCredit, creditUrl: photo.photoSource
            };
        });
    }

    function bookingUrl(id) {
        const params = new URLSearchParams({ property: id, guests: String(stay.guests) });
        if (stay.checkIn) {
            params.set("checkIn", stay.checkIn);
            params.set("checkOut", stay.checkOut);
        }
        return "/index.html?" + params;
    }

    function typeLabel(type) {
        return typeKeys[type] ? t(typeKeys[type]) : type;
    }

    function stayCard(item) {
        const saved = savedIds().includes(item.id);
        const count = nights();
        const image = item.image ? '<img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.imageAlt) + '" loading="lazy">' : '<span class="stay-no-photo">No photo yet</span>';
        const credit = item.credit ? '<a class="guide-credit" href="' + escapeHtml(item.creditUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(item.credit) + '</a>' : '';
        const rating = item.reviewCount ? '<p class="stay-rating"><strong>' + escapeHtml(Number(item.rating).toFixed(1)) + '</strong> out of 5 · ' + item.reviewCount + (item.reviewCount === 1 ? " guest review" : " guest reviews") + '</p>'
            : '<p class="stay-rating">No guest reviews yet</p>';
        const price = (item.projectListing ? '<span>Project price</span>' : "") + '<strong>' + escapeHtml(money(item.price)) + '</strong><span>' + escapeHtml(t("currencyNight")) + '</span>' +
            (count > 1 ? '<span>From ' + escapeHtml(money(item.price * count)) + ' per room for ' + count + ' nights</span>' : "");
        return '<article class="stay-card"><div class="guide-photo">' + image + credit + '</div><div class="stay-copy"><div class="stay-tags"><span class="guide-kind">' + escapeHtml(typeLabel(item.type)) + '</span>' +
            (item.projectListing ? "" : '<span class="stay-verified">✓ Approved stay</span>') + '</div><h3>' + escapeHtml(item.name) + '</h3><p class="stay-place">' + escapeHtml(item.place) + '</p>' + rating +
            '<p>' + escapeHtml(item.description) + '</p><ul>' + item.amenities.slice(0, 4).map(function (amenity) { return '<li>' + escapeHtml(amenity) + '</li>'; }).join("") + '</ul></div><div class="stay-price">' + price +
            '<a class="primary-button" href="' + escapeHtml(bookingUrl(item.id)) + '" target="_blank" rel="noopener">See rooms &amp; book</a>' +
            '<button class="secondary-button" type="button" data-save-stay="' + escapeHtml(item.id) + '" aria-pressed="' + saved + '">' + (saved ? "♥ Saved" : "♡ Save") + '</button></div></article>';
    }

    function renderStays() {
        const stays = allStays();
        const prices = stays.map(function (item) { return item.price; });
        const ceiling = Math.ceil(Math.max(0, ...prices) / 500) * 500;
        const floor = Math.floor(Math.min(ceiling, ...prices) / 500) * 500;
        const types = Array.from(new Set(stays.map(function (item) { return item.type; })));
        const limit = maxPrice == null ? ceiling : Math.min(maxPrice, ceiling);
        const visible = stays.filter(function (item) { return !hiddenTypes.has(item.type) && item.price <= limit; });
        if (sortOrder === "price-low") visible.sort(function (a, b) { return a.price - b.price; });
        if (sortOrder === "price-high") visible.sort(function (a, b) { return b.price - a.price; });
        const focused = document.activeElement && document.activeElement.id;
        document.getElementById("stayFilters").innerHTML = stays.length ? '<h3>' + escapeHtml(t("filters")) + '</h3><label class="stay-range" for="stayMaxPrice">' + escapeHtml(t("maxPrice")) + '<output id="stayMaxPriceValue">' + escapeHtml(money(limit)) +
            '</output></label><input type="range" id="stayMaxPrice" min="' + floor + '" max="' + ceiling + '" step="100" value="' + limit + '"><fieldset><legend>' + escapeHtml(t("propertyType")) + '</legend>' + types.map(function (type, index) {
                return '<label><input type="checkbox" id="stayType' + index + '" data-stay-type="' + escapeHtml(type) + '"' + (hiddenTypes.has(type) ? "" : " checked") + '>' + escapeHtml(typeLabel(type)) + '</label>';
            }).join("") + '</fieldset>' : "";
        if (focused && /^stay(Type\d+|MaxPrice)$/.test(focused) && document.getElementById(focused)) document.getElementById(focused).focus();
        const when = stay.checkIn ? " for " + formatDate(stay.checkIn) + " – " + formatDate(stay.checkOut) : "";
        document.getElementById("staySummary").textContent = liveState === "loading" ? "Checking stays…" :
            visible.length + (visible.length === 1 ? " stay" : " stays") + (when ? " available" + when : " to book");
        const notice = liveState === "error" ? "Stays could not be loaded. Please refresh to try again." :
            liveState === "offline" ? "Start the FlexiLodging server to see stays." :
            liveState === "ready" && !liveStays.length ? (stay.checkIn ? "No stay in " + destination.name + " has a room" + when + ". Try other dates or fewer guests." :
                "No stays in " + destination.name + " yet. New listings appear here as soon as they are approved.") : "";
        document.getElementById("stayList").innerHTML = (notice ? '<p class="stay-notice">' + escapeHtml(notice) + '</p>' : "") +
            (visible.map(stayCard).join("") || (stays.length ? '<p class="stay-notice">No stays match these filters.</p>' : ""));
        document.querySelectorAll("#stayList img").forEach(bindImageFallback);
    }

    async function loadLiveStays() {
        if (liveState === "offline") return;
        const request = ++liveRequest;
        const params = new URLSearchParams({ destinationId: destination.id, limit: "100", guestCount: String(stay.guests) });
        if (stay.checkIn) {
            params.set("checkIn", stay.checkIn);
            params.set("checkOut", stay.checkOut);
        }
        liveState = "loading";
        renderStays();
        let next = [];
        let state = "ready";
        try {
            const response = await fetch("/api/public/properties?" + params, { credentials: "same-origin" });
            if (!response.ok) throw new Error("Listings unavailable");
            next = (await response.json()).data || [];
        } catch {
            state = "error";
        }
        if (request !== liveRequest) return;
        liveStays = next;
        liveState = state;
        renderStays();
    }

    let sectionObserver = null;
    function watchSections() {
        if (sectionObserver) sectionObserver.disconnect();
        const links = Array.from(main.querySelectorAll(".guide-tabs a"));
        sectionObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                const link = links.find(function (item) { return item.hash === "#" + entry.target.id; });
                if (entry.isIntersecting) link.setAttribute("aria-current", "true");
                else link.removeAttribute("aria-current");
            });
        }, { rootMargin: "-25% 0px -70% 0px" });
        links.forEach(function (link) { sectionObserver.observe(document.querySelector(link.hash)); });
    }

    function applyPreferences() {
        document.documentElement.dataset.theme = preferences.theme;
        document.documentElement.style.colorScheme = preferences.theme;
        document.documentElement.lang = preferences.language;
        document.documentElement.dir = ["ar", "ur"].includes(preferences.language) ? "rtl" : "ltr";
        document.getElementById("guideLanguage").value = preferences.language;
        document.getElementById("guideCurrency").value = preferences.currency;
        document.getElementById("guideTheme").setAttribute("aria-pressed", String(preferences.theme === "dark"));
        document.querySelectorAll("[data-i18n]").forEach(function (node) { node.textContent = t(node.dataset.i18n); });
    }

    function changePreference(name, value) {
        preferences[name] = value;
        writeJson(PREFERENCES_KEY, preferences);
        applyPreferences();
        if (!guide) renderMissing();
        else if (name === "language") renderGuide();
        else renderStays();
    }

    function renderMissing() {
        main.innerHTML = '<div class="guide-title"><div><h1>Choose a destination</h1><p>We could not find that destination. Pick one of these instead.</p></div></div><div class="guide-more">' + destinations.map(function (item) {
            return '<a href="destination.html?id=' + encodeURIComponent(item.id) + '"><img src="' + escapeHtml(item.image) + '" alt="" loading="lazy"><strong>' + escapeHtml(item.name) + '</strong><span>' + escapeHtml(item.category) + '</span></a>';
        }).join("") + '</div>';
    }

    document.getElementById("guideLanguage").innerHTML = languages.map(function (item) { return '<option value="' + item.code + '">' + escapeHtml(item.name) + '</option>'; }).join("");
    document.getElementById("guideCurrency").innerHTML = Object.keys(FX_RATES).map(function (code) { return '<option value="' + code + '" title="' + escapeHtml(currencyNames[code]) + '">' + code + '</option>'; }).join("");
    document.getElementById("guideLanguage").addEventListener("change", function (event) { changePreference("language", event.target.value); });
    document.getElementById("guideCurrency").addEventListener("change", function (event) { changePreference("currency", event.target.value); });
    document.getElementById("guideTheme").addEventListener("click", function () { changePreference("theme", preferences.theme === "dark" ? "light" : "dark"); });

    main.addEventListener("click", function (event) {
        const kind = event.target.closest("[data-kind-filter]");
        if (kind) {
            placeKind = kind.dataset.kindFilter;
            applyPlaceFilter();
        }
        const save = event.target.closest("[data-save-stay]");
        if (save) {
            const id = save.dataset.saveStay;
            const ids = savedIds();
            const saved = !ids.includes(id);
            writeJson(WISHLIST_KEY, saved ? ids.concat(id) : ids.filter(function (item) { return item !== id; }));
            save.textContent = saved ? "♥ Saved" : "♡ Save";
            save.setAttribute("aria-pressed", String(saved));
        }
    });

    main.addEventListener("input", function (event) {
        if (event.target.id !== "stayMaxPrice") return;
        document.getElementById("stayMaxPriceValue").textContent = money(event.target.value);
    });

    main.addEventListener("change", function (event) {
        const target = event.target;
        if (target.id === "stayMaxPrice") {
            maxPrice = Number(target.value) >= Number(target.max) ? null : Number(target.value);
            renderStays();
        } else if (target.id === "staySort") {
            sortOrder = target.value;
            renderStays();
        } else if (target.dataset.stayType) {
            if (target.checked) hiddenTypes.delete(target.dataset.stayType);
            else hiddenTypes.add(target.dataset.stayType);
            renderStays();
        } else if (target.name === "checkIn" && target.value) {
            const checkOut = target.form.elements.checkOut;
            checkOut.min = addDays(target.value, 1);
            if (!checkOut.value || checkOut.value <= target.value) checkOut.value = checkOut.min;
        }
    });

    main.addEventListener("submit", function (event) {
        event.preventDefault();
        const fields = event.target.elements;
        const checkIn = fields.checkIn.value;
        const checkOut = fields.checkOut.value;
        const error = Boolean(checkIn) !== Boolean(checkOut) ? "Choose both a check-in and a check-out date." :
            checkIn && checkIn < nepalToday() ? "Check-in cannot be in the past." :
            checkIn && checkOut <= checkIn ? "Check-out must be after check-in." : "";
        document.getElementById("stayError").textContent = error;
        if (error) return;
        stay.checkIn = checkIn;
        stay.checkOut = checkOut;
        stay.guests = Number(fields.guests.value);
        const params = new URLSearchParams({ id: destination.id, guests: String(stay.guests) });
        if (checkIn) {
            params.set("checkIn", checkIn);
            params.set("checkOut", checkOut);
        }
        window.history.replaceState(null, "", "?" + params + "#stays");
        loadLiveStays();
    });

    applyPreferences();
    if (!guide) {
        renderMissing();
        return;
    }
    renderGuide();
    loadLiveStays();
    if (window.location.hash && document.getElementById(window.location.hash.slice(1))) document.getElementById(window.location.hash.slice(1)).scrollIntoView();
})();
