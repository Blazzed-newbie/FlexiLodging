(function () {
    "use strict";

    const state = {
        user: null, isAdmin: false, properties: [], rooms: [], selectedProperty: "", editingProperty: null, editingRoom: null,
        propertyFiles: [], roomFiles: [], propertyPrimaryIndex: 0, roomPrimaryIndex: 0,
        bookingPage: 1, bookingTotal: 0, adminBookingPage: 1, adminBookingTotal: 0, availabilityMonth: nepalToday().slice(0, 7), availability: [],
        destinations: [], adminPropertyStatus: "pending_approval", requestSequence: 0
    };

    const $ = selector => document.querySelector(selector);
    const $$ = selector => Array.from(document.querySelectorAll(selector));
    const toast = $("#toast");
    const workspaceAlert = $("#workspaceAlert");
    const today = nepalToday();
    const REVIEW_FIELD_LABELS = {
        name: "Name", propertyType: "Property type", description: "Description", contactPhone: "Contact phone", contactEmail: "Contact email",
        destinationId: "Destination", province: "Province", district: "District", municipality: "Municipality", streetAddress: "Street address",
        latitude: "Latitude", longitude: "Longitude", maxGuestCapacity: "Guest capacity", houseRules: "House rules", amenities: "Amenities",
        roomType: "Room type", maxAdults: "Adults", maxChildren: "Children", nightlyPriceNpr: "Nightly price"
    };
    const MODERATION_ACTIONS = {
        approve: { title: "Approve this property?", label: "Approve", done: "Property approved.", description: "The listing becomes public when its owner is verified and it is active." },
        reject: { title: "Reject this property?", label: "Reject", done: "Property rejected.", reason: true, description: "The owner will see the reason and can edit and resubmit the listing." },
        suspend: { title: "Suspend this property?", label: "Suspend", done: "Property suspended.", reason: true, description: "The listing is hidden immediately and the owner cannot change or submit it until the suspension is lifted." },
        reinstate: { title: "Lift this suspension?", label: "Lift suspension", done: "Suspension lifted.", reason: true, description: "A previously approved listing returns to its approved state; otherwise it goes back to the review queue. The suspension stays in the moderation history." },
        approve_changes: { title: "Approve these changes?", label: "Approve changes", done: "Changes approved and published.", description: "All proposed details, rooms and photos replace the version travellers see now." },
        reject_changes: { title: "Reject these changes?", label: "Reject changes", done: "Changes rejected. The approved version stays public.", reason: true, description: "The approved version stays public. The owner will see the reason." }
    };

    function nepalToday() {
        return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    }

    // Blocks repeat submissions while a request is in flight.
    async function withFormLock(form, task) {
        if (form.dataset.busy === "true") return;
        form.dataset.busy = "true";
        const buttons = Array.from(form.querySelectorAll("button[type=submit]"));
        buttons.forEach(button => { button.disabled = true; });
        try { await task(); }
        finally {
            form.dataset.busy = "false";
            buttons.forEach(button => { button.disabled = false; });
        }
    }

    function badge(text, status) {
        return ' <span class="status-badge status-' + escapeHtml(status) + '">' + escapeHtml(text) + '</span>';
    }

    function escapeHtml(value) {
        return String(value == null ? "" : value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    }

    function money(value) {
        return "NPR " + new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Number(value) || 0);
    }

    function dateLabel(value) {
        if (!value) return "—";
        const date = new Date(value.length === 10 ? value + "T12:00:00" : value);
        return Number.isNaN(date.getTime()) ? escapeHtml(value) : new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(date);
    }

    function paymentLabel(status) {
        return { pending: "Pay at the property", not_applicable: "Pay at the property", simulated_unpaid: "Not paid yet", simulated_recorded: "Marked as paid",
            qr_awaiting_payment: "Not paid yet", qr_submitted: "Payment to check", qr_received: "Payment received", qr_not_received: "Payment not found" }[status] || "";
    }

    function titleCase(value) {
        return String(value || "").replace(/_/g, " ").replace(/\b\w/g, letter => letter.toUpperCase());
    }

    function hasRole(user, role) {
        return Boolean(user && (Array.isArray(user.roles) ? user.roles.includes(role) : user.role === role));
    }

    async function api(path, options) {
        const config = options || {};
        const headers = new Headers(config.headers || {});
        let body = config.body;
        if (body != null && !(body instanceof Blob) && typeof body !== "string") {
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
            error.details = result.details;
            throw error;
        }
        return result;
    }

    function showToast(message, isError, options) {
        const config = options || {};
        toast.replaceChildren();
        const content = document.createElement("span");
        content.textContent = message;
        const close = document.createElement("button");
        close.type = "button";
        close.className = "toast-close";
        close.setAttribute("aria-label", "Dismiss notification");
        close.textContent = "×";
        toast.append(content, close);
        toast.classList.toggle("error", Boolean(isError));
        toast.classList.add("show");
        window.clearTimeout(showToast.timer);
        close.addEventListener("click", () => {
            window.clearTimeout(showToast.timer);
            toast.classList.remove("show");
        }, { once: true });
        if (!config.persistent) {
            const duration = isError ? 10000 : 7000;
            showToast.timer = window.setTimeout(() => toast.classList.remove("show"), duration);
        }
    }

    function showAlert(message, type) {
        workspaceAlert.textContent = message;
        workspaceAlert.classList.remove("hidden", "error", "success");
        if (type) workspaceAlert.classList.add(type);
        window.clearTimeout(showAlert.timer);
        showAlert.timer = window.setTimeout(() => workspaceAlert.classList.add("hidden"), 6000);
    }

    function showAuthMessage(message, success) {
        const node = $("#authMessage");
        node.textContent = message || "";
        node.classList.toggle("success", Boolean(success));
    }

    function setAuthTab(tab) {
        const register = tab === "register";
        $$("[data-auth-tab]").forEach(button => {
            const active = button.dataset.authTab === tab;
            button.classList.toggle("active", active);
            button.setAttribute("aria-selected", String(active));
        });
        $("#loginForm").classList.toggle("hidden", register);
        $("#registerForm").classList.toggle("hidden", !register);
        showAuthMessage("");
    }

    function showWorkspace(user) {
        state.isAdmin = hasRole(user, "admin");
        if (!state.isAdmin && !hasRole(user, "owner")) {
            showAuth();
            showAuthMessage("This workspace is available to owner accounts. Return to Traveller View to become a host.");
            return false;
        }
        if (state.isAdmin && window.location.pathname !== "/admin.html") {
            window.location.replace("/admin.html");
            return false;
        }
        state.user = user;
        $("#authView").classList.add("hidden");
        $("#workspaceView").classList.remove("hidden");
        $("#accountChip").classList.remove("hidden");
        $("#accountName").textContent = user.fullName;
        $("#accountAvatar").textContent = (user.fullName || "F").trim().charAt(0).toUpperCase();
        $("#ownerNavigation").classList.toggle("hidden", state.isAdmin);
        $("#adminNavigation").classList.toggle("hidden", !state.isAdmin);
        $("#sidebarKicker").textContent = state.isAdmin ? "ADMINISTRATION" : "OWNER WORKSPACE";
        $("#verificationSidebar").textContent = state.isAdmin ? "Review owners and property listings" : "Owner verification: " + titleCase(user.verificationStatus || "pending");
        $(".back-link").textContent = state.isAdmin ? "Admin Dashboard" : "Switch to Traveller View";
        $(".back-link").href = state.isAdmin ? "/admin.html" : "/";
        document.title = state.isAdmin ? "Admin Dashboard — FlexiLodging" : "Owner workspace — FlexiLodging";
        if (state.isAdmin) {
            setScreen("admin-overview");
            loadAdminOverview();
            refreshPaymentCount();
        } else {
            $("#welcomeName").textContent = user.fullName.split(/\s+/)[0];
            updateVerification(user);
            setScreen("overview");
            loadDestinations();
            refreshOwnerData();
        }
        return true;
    }

    function updateVerification(user) {
        const status = user.verificationStatus || "pending";
        const message = status === "verified"
            ? "Your owner account is verified. Approved active listings are visible to travellers."
            : status === "rejected"
                ? "Your verification was not approved. Review the note below and contact the site administrator. " + (user.verificationNote || "")
                : "Your owner account is awaiting administrator verification. You can prepare listings while review is pending.";
        $("#verificationBanner").textContent = message;
        $("#verificationBanner").className = "verification-banner " + status;
        $("#profileVerification").innerHTML = '<span class="status-badge status-' + escapeHtml(status) + '">' + escapeHtml(titleCase(status)) + '</span>' +
            (user.verificationNote ? ' <small>' + escapeHtml(user.verificationNote) + '</small>' : "");
    }

    function setScreen(name) {
        $$("[data-screen-panel]").forEach(section => {
            const active = section.dataset.screenPanel === name;
            section.classList.toggle("active", active);
            section.hidden = !active;
        });
        $$(".side-link").forEach(button => button.classList.toggle("active", button.dataset.screen === name));
        $("#sidebar").classList.remove("open");
        $("#mobileMenu").setAttribute("aria-expanded", "false");
        if (state.isAdmin) {
            if (name === "admin-overview") loadAdminOverview();
            if (name === "admin-pending") loadAdminProperties("review_queue", "adminPendingList");
            if (name === "admin-approved") loadAdminProperties("published", "adminApprovedList");
            if (name === "admin-rejected") loadAdminProperties("rejected", "adminRejectedList");
            if (name === "admin-properties") loadAdminProperties();
            if (name === "admin-users") loadAdminUsers();
            if (name === "admin-owners") loadAdminOwners();
            if (name === "admin-bookings") loadAdminBookings(1);
            if (name === "admin-reports") loadAdminReports();
            if (name === "admin-profile") loadAdminProfile();
        } else {
            if (name === "properties") loadProperties();
            if (name === "rooms") loadRooms();
            if (name === "bookings") loadBookings(1);
            if (name === "availability") loadAvailability();
            if (name === "reviews") loadReviews();
            if (name === "earnings") loadEarnings();
            if (name === "profile") fillProfile();
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function loadDestinations() {
        try {
            const result = await api("/api/public/destinations");
            state.destinations = result.data;
            $("#propertyDestination").innerHTML = '<option value="">Choose a destination</option>' + result.data.map(destination =>
                '<option value="' + escapeHtml(destination.id) + '" data-province="' + escapeHtml(destination.province) + '" data-district="' + escapeHtml(destination.district) + '">' + escapeHtml(destination.name) + ' · ' + escapeHtml(destination.region) + '</option>'
            ).join("");
        } catch (error) {
            showAlert(error.message, "error");
        }
    }

    async function refreshOwnerData() {
        try {
            const [profile, properties, dashboard] = await Promise.all([
                api("/api/owner/profile"), api("/api/owner/properties?limit=100"), api("/api/owner/dashboard")
            ]);
            state.user = profile.user;
            state.properties = properties.data;
            updateVerification(state.user);
            renderDashboard(dashboard);
            populatePropertySelectors();
        } catch (error) {
            if (error.status === 401) return showAuth();
            showAlert(error.message, "error");
        }
    }

    function showAuth() {
        state.user = null;
        state.isAdmin = false;
        if (["/owner.html", "/admin.html"].includes(window.location.pathname)) {
            window.location.replace("/");
            return;
        }
        $("#authView").classList.remove("hidden");
        $("#workspaceView").classList.add("hidden");
        $("#accountChip").classList.add("hidden");
        setAuthTab("login");
    }

    function renderStats(node, cards) {
        node.innerHTML = cards.map(card => '<article class="stat-card"><div class="stat-label">' + escapeHtml(card.label) + '</div><div class="stat-value">' +
            escapeHtml(card.value) + '</div><div class="stat-foot">' + escapeHtml(card.foot || "") + '</div></article>').join("");
    }

    function renderDashboard(data) {
        const counts = data.counts;
        renderStats($("#ownerStats"), [
            { label: "Total properties", value: counts.properties }, { label: "Total rooms", value: counts.rooms },
            { label: "Total bookings", value: counts.bookings }, { label: "Pending requests", value: counts.pending, foot: "Needs your response" },
            { label: "Confirmed", value: counts.confirmed }, { label: "Completed", value: counts.completed },
            { label: "Rejected", value: counts.rejected }, { label: "Cancelled", value: counts.cancelled },
            { label: "Estimated value", value: money(counts.estimated_revenue_npr), foot: "Confirmed/completed only" },
            { label: "Owner status", value: titleCase(state.user.verificationStatus), foot: "Listing approval is separate" }
        ]);
        $("#recentBookings").innerHTML = renderBookingTable(data.recentBookings, true);
        const maxValue = Math.max(1, ...data.propertyPerformance.map(item => Number(item.estimatedValueNpr)));
        $("#propertyPerformance").innerHTML = data.propertyPerformance.length ? '<div class="property-performance-list">' + data.propertyPerformance.map(item =>
            '<div class="performance-row"><strong>' + escapeHtml(item.name) + '</strong><span>' + money(item.estimatedValueNpr) + '</span><div class="performance-meter"><i style="width:' +
            Math.max(2, Number(item.estimatedValueNpr) / maxValue * 100) + '%"></i></div></div>'
        ).join("") + '</div>' : '<div class="empty-state">Add your first property to see performance here.</div>';
    }

    function renderBookingTable(rows, compact) {
        if (!rows.length) return '<div class="empty-state">No bookings yet. Traveller requests will appear here.</div>';
        const body = rows.map(row => '<tr><td><strong>' + escapeHtml(row.reference) + '</strong><small>' + escapeHtml(dateLabel(row.bookedAt || row.createdAt)) + '</small></td>' +
            '<td>' + escapeHtml(row.guestName) + (compact ? "" : '<small>' + escapeHtml(row.guestEmail) + ' · ' + escapeHtml(row.guestPhone) + '</small>') + '</td>' +
            '<td>' + escapeHtml(row.propertyName) + '<small>' + escapeHtml(row.roomName || row.roomType || "") + '</small></td>' +
            '<td>' + escapeHtml(dateLabel(row.checkinDate || row.checkin)) + ' – ' + escapeHtml(dateLabel(row.checkoutDate || row.checkout)) + '</td>' +
            '<td>' + escapeHtml(money(row.totalPriceNpr || row.totalNpr)) + '<small>' + escapeHtml(paymentLabel(row.paymentStatus)) + '</small></td>' +
            '<td><span class="status-badge status-' + escapeHtml(row.status) + '">' + escapeHtml(titleCase(row.status)) + '</span></td>' +
            (compact ? '' : '<td><div class="inline-actions">' + (row.status === "pending" ?
                (["qr_awaiting_payment", "qr_submitted", "qr_not_received"].includes(row.paymentStatus) ? "" :
                '<button class="table-action" data-booking-action="confirmed" data-booking="' + escapeHtml(row.reference) + '" type="button">Confirm</button>') + '<button class="table-action danger" data-booking-action="rejected" data-booking="' + escapeHtml(row.reference) + '" type="button">Reject</button>' :
                row.status === "confirmed" ? '<button class="table-action" data-booking-action="completed" data-booking="' + escapeHtml(row.reference) + '" type="button">Mark completed</button><button class="table-action danger" data-booking-action="cancelled" data-booking="' + escapeHtml(row.reference) + '" type="button">Cancel</button>' : "") + '</div></td>') +
            '</tr>').join("");
        return '<table><thead><tr><th>Reference</th><th>Guest</th><th>Property / room</th><th>Stay</th><th>Total</th><th>Status</th>' + (compact ? "" : "<th>Actions</th>") + '</tr></thead><tbody>' + body + '</tbody></table>';
    }

    function clearPropertyForm() {
        state.propertyFiles.forEach(item => URL.revokeObjectURL(item.preview));
        state.editingProperty = null;
        state.propertyFiles = [];
        state.propertyPrimaryIndex = 0;
        $("#propertyForm").reset();
        $("#propertyForm").elements.id.value = "";
        $("#propertyFormTitle").textContent = "Add a property";
        $("#propertyStatusBadge").textContent = "Draft";
        $("#propertyStatusBadge").className = "status-badge status-draft";
        $("#propertyImagePreviews").innerHTML = "";
        $("#savedPropertyImages").innerHTML = "";
        renderPropertyFormState(null);
    }

    function renderPropertyFormState(property) {
        const published = Boolean(property && property.listingStatus === "published");
        const notice = $("#propertyReviewNotice");
        $("#propertyDraftBtn").classList.toggle("hidden", published);
        $("#propertySubmitBtn").textContent = published ? "Save changes" : "Save and submit for approval";
        notice.textContent = !published ? "" : property.changesNote ? "Your last changes were not approved: " + property.changesNote + " The form shows your draft; the approved version is still public."
            : property.hasPendingChanges ? "Changes are waiting for administrator review. Travellers still see the approved version."
                : "This listing is approved. Changes to its details or photos are reviewed before travellers see them; check-in and check-out times update immediately.";
        notice.classList.toggle("hidden", !published);
        if (!property) return;
        $("#propertyStatusBadge").textContent = titleCase(property.listingStatus) + (property.isActive ? "" : " · Inactive");
        $("#propertyStatusBadge").className = "status-badge status-" + property.listingStatus;
    }

    async function editProperty(id) {
        try {
            const result = await api("/api/owner/properties/" + encodeURIComponent(id));
            const saved = result.property;
            const property = { ...saved, ...(saved.pendingChanges || {}) };
            state.editingProperty = saved;
            state.propertyFiles = [];
            state.propertyPrimaryIndex = 0;
            const form = $("#propertyForm");
            form.reset();
            for (const [key, value] of Object.entries({
                id: property.id, name: property.name, propertyType: property.propertyType, description: property.description,
                contactPhone: property.contactPhone, contactEmail: property.contactEmail, destinationId: property.destinationId,
                province: property.province, district: property.district, municipality: property.municipality, streetAddress: property.streetAddress,
                latitude: property.latitude, longitude: property.longitude, checkinTime: property.checkinTime, checkoutTime: property.checkoutTime,
                maxGuestCapacity: property.maxGuestCapacity, amenities: property.amenities.join(", "), houseRules: property.houseRules
            })) form.elements[key].value = value == null ? "" : value;
            $("#propertyFormTitle").textContent = "Edit property";
            renderPropertyFormState(saved);
            renderSavedImages("property", saved.images);
            $("#propertyImagePreviews").innerHTML = "";
            setScreen("property-form");
        } catch (error) { handleWorkspaceError(error); }
    }

    function parseAmenities(value) {
        return [...new Set(String(value || "").split(",").map(item => item.trim()).filter(Boolean))].slice(0, 30);
    }

    function propertyPayload(form, submit) {
        const data = new FormData(form);
        return {
            name: data.get("name"), propertyType: data.get("propertyType"), description: data.get("description"),
            contactPhone: data.get("contactPhone"), contactEmail: data.get("contactEmail"), destinationId: data.get("destinationId"),
            province: data.get("province"), district: data.get("district"), municipality: data.get("municipality"), streetAddress: data.get("streetAddress"),
            latitude: data.get("latitude") || null, longitude: data.get("longitude") || null,
            checkinTime: data.get("checkinTime"), checkoutTime: data.get("checkoutTime"), maxGuestCapacity: Number(data.get("maxGuestCapacity")),
            houseRules: data.get("houseRules"), amenities: parseAmenities(data.get("amenities")), submit
        };
    }

    function fileToData(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve({ fileName: file.name, mimeType: file.type, data: reader.result });
            reader.onerror = () => reject(new Error("Could not read " + file.name));
            reader.readAsDataURL(file);
        });
    }

    function renderQueuedImages(kind) {
        const files = kind === "property" ? state.propertyFiles : state.roomFiles;
        const primaryIndex = kind === "property" ? state.propertyPrimaryIndex : state.roomPrimaryIndex;
        const node = kind === "property" ? $("#propertyImagePreviews") : $("#roomImagePreviews");
        node.innerHTML = files.map((item, index) => '<div class="image-preview"><img src="' + escapeHtml(item.preview) + '" alt="Image preview"/><button type="button" class="remove-image" data-remove-queued="' + kind + ':' + index + '" aria-label="Remove selected image">×</button><button type="button" class="' + (primaryIndex === index ? "is-primary" : "") + '" data-set-primary="' + kind + ':' + index + '">' + (primaryIndex === index ? "Cover image" : "Set as cover") + '</button></div>').join("");
    }

    function renderSavedImages(kind, images) {
        const node = kind === "property" ? $("#savedPropertyImages") : $("#savedRoomImages");
        node.innerHTML = images && images.length ? '<p class="saved-image-label">Saved photos · remove with care</p>' + images.map(image => '<div class="saved-image"><img src="' + escapeHtml(image.url) + '" alt="Saved listing photograph"/>' + (image.reviewStatus === "pending" ? badge("In review", "pending") : image.reviewStatus === "rejected" ? badge("Not approved", "rejected") : "") + '<button type="button" class="table-action ' + (image.reviewStatus !== "live" ? "hidden " : "") + (image.isPrimary ? "is-primary" : "") + '" data-image-primary="' + kind + ':' + escapeHtml((kind === "property" ? state.editingProperty.id : state.editingRoom.id)) + ':' + escapeHtml(image.id) + '">' + (image.isPrimary ? "Cover image" : "Make cover") + '</button><button type="button" class="table-action image-remove" data-image-delete="' + kind + ':' + escapeHtml((kind === "property" ? state.editingProperty.id : state.editingRoom.id)) + ':' + escapeHtml(image.id) + '">Remove</button></div>').join("") : "";
    }

    async function uploadQueuedImages(kind, parentId) {
        const files = kind === "property" ? state.propertyFiles : state.roomFiles;
        if (!files.length) return;
        const images = await Promise.all(files.map(async (item, index) => ({ ...(await fileToData(item.file)), primary: index === (kind === "property" ? state.propertyPrimaryIndex : state.roomPrimaryIndex) })));
        const route = kind === "property" ? "/api/owner/properties/" : "/api/owner/rooms/";
        await api(route + encodeURIComponent(parentId) + "/images", { method: "POST", body: { images } });
        files.forEach(item => URL.revokeObjectURL(item.preview));
        if (kind === "property") { state.propertyFiles = []; $("#propertyImages").value = ""; renderQueuedImages(kind); }
        else { state.roomFiles = []; $("#roomImages").value = ""; renderQueuedImages(kind); }
    }

    async function saveProperty(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const submit = Boolean(event.submitter && event.submitter.value === "submit");
        await withFormLock(form, () => persistProperty(form, submit));
    }

    async function persistProperty(form, submit) {
        let saved = false;
        try {
            const id = form.elements.id.value;
            const result = id
                ? await api("/api/owner/properties/" + encodeURIComponent(id), { method: "PUT", body: propertyPayload(form, submit) })
                : await api("/api/owner/properties", { method: "POST", body: propertyPayload(form, submit) });
            const property = result.property;
            form.elements.id.value = property.id;
            state.editingProperty = property;
            saved = true;
            await uploadQueuedImages("property", property.id);
            const refreshed = await api("/api/owner/properties/" + encodeURIComponent(property.id));
            state.editingProperty = refreshed.property;
            renderSavedImages("property", refreshed.property.images);
            renderPropertyFormState(refreshed.property);
            state.properties = (await api("/api/owner/properties?limit=100")).data;
            populatePropertySelectors();
            const status = refreshed.property.listingStatus;
            showAlert(status === "published" ? (refreshed.property.hasPendingChanges
                ? "Changes sent for review. Travellers keep seeing the approved version until an administrator accepts them." : "Changes saved.")
                : status === "pending_approval" ? "Property submitted for administrator approval."
                    : "Property draft saved. Add rooms and submit it when ready.", "success");
        } catch (error) {
            showAlert((saved ? "The property details were saved, but the last step failed: " : "") + error.message, "error");
        }
    }

    async function loadProperties() {
        const result = await api("/api/owner/properties?limit=100");
        state.properties = result.data;
        populatePropertySelectors();
        const rows = result.data.map(property => '<tr><td><strong>' + escapeHtml(property.name) + '</strong><small>' + escapeHtml(property.destinationName) + ' · ' + escapeHtml(property.propertyType) + '</small></td>' +
            '<td><span class="status-badge status-' + escapeHtml(property.listingStatus) + '">' + escapeHtml(titleCase(property.listingStatus)) + '</span>' + (!property.isActive ? ' <span class="status-badge status-draft">Inactive</span>' : "") +
            (property.listingStatus === "published" && property.hasPendingChanges ? badge("Changes in review", "pending") : "") + '</td>' +
            '<td>' + escapeHtml(property.roomCount) + '</td><td>' + escapeHtml(dateLabel(property.updatedAt)) + '</td><td><div class="inline-actions">' +
            (property.listingStatus === "suspended" ? '<small>Suspended by an administrator. Contact support to have it reviewed.</small>' :
            '<button class="table-action" data-property-edit="' + escapeHtml(property.id) + '" type="button">Edit</button>' +
            (property.listingStatus === "draft" || property.listingStatus === "rejected" ? '<button class="table-action" data-property-submit="' + escapeHtml(property.id) + '" type="button">Submit</button>' : "") +
            '<button class="table-action" data-property-toggle="' + escapeHtml(property.id) + '" data-active="' + String(property.isActive) + '" type="button">' + (property.isActive ? "Pause" : "Activate") + '</button>' +
            '<button class="table-action danger" data-property-archive="' + escapeHtml(property.id) + '" type="button">Archive</button>') + '</div>' +
            (property.approvalNote ? '<small class="approval-note">' + escapeHtml(property.approvalNote) + '</small>' : "") +
            (property.changesNote ? '<small class="approval-note">Changes not approved: ' + escapeHtml(property.changesNote) + '</small>' : "") + '</td></tr>').join("");
        $("#propertyList").innerHTML = rows ? '<div class="table-wrap"><table><thead><tr><th>Property</th><th>Status</th><th>Rooms</th><th>Updated</th><th>Actions</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<div class="empty-state">No properties yet. Add a property to get started.</div>';
    }

    function populatePropertySelectors() {
        const available = state.properties.filter(item => !item.archived);
        const currentRoom = $("#roomPropertySelect").value || state.selectedProperty;
        const currentCalendar = $("#calendarRoomSelect").value;
        const currentBlock = $("#blockRoomSelect").value;
        const propertyOptions = '<option value="">Select a property</option>' + available.map(item => '<option value="' + escapeHtml(item.id) + '">' + escapeHtml(item.name) + ' · ' + escapeHtml(item.destinationName) + '</option>').join("");
        $("#roomPropertySelect").innerHTML = propertyOptions;
        $("#roomPropertySelect").value = available.some(item => item.id === currentRoom) ? currentRoom : "";
        updateNewRoomButton();
    }

    function propertyIsSuspended(id) {
        const property = state.properties.find(item => item.id === id);
        return Boolean(property && property.listingStatus === "suspended");
    }

    function updateNewRoomButton() {
        const id = $("#roomPropertySelect").value;
        $("#newRoomBtn").disabled = !id || propertyIsSuspended(id);
    }

    async function submitRoom(event) {
        event.preventDefault();
        const form = event.currentTarget;
        await withFormLock(form, () => persistRoom(form));
    }

    async function persistRoom(form) {
        let saved = false;
        const data = new FormData(form);
        const payload = {
            propertyId: data.get("propertyId"), name: data.get("name"), description: data.get("description"), roomType: data.get("roomType"),
            maxAdults: Number(data.get("maxAdults")), maxChildren: Number(data.get("maxChildren")), unitCount: Number(data.get("unitCount")),
            nightlyPriceNpr: Number(data.get("nightlyPriceNpr")), enabled: data.get("enabled") === "on", amenities: parseAmenities(data.get("amenities"))
        };
        try {
            const id = form.elements.id.value;
            const result = id ? await api("/api/owner/rooms/" + encodeURIComponent(id), { method: "PUT", body: payload }) : await api("/api/owner/rooms", { method: "POST", body: payload });
            const room = result.room;
            form.elements.id.value = room.id;
            state.editingRoom = room;
            saved = true;
            await uploadQueuedImages("room", room.id);
            state.selectedProperty = payload.propertyId;
            $("#roomForm").classList.add("hidden");
            await loadRooms();
            const current = state.rooms.find(item => item.id === room.id) || room;
            const inReview = current.reviewStatus === "pending" || current.changesStatus === "pending" || current.images.some(image => image.reviewStatus === "pending");
            showToast(inReview ? "Room saved and sent for review. Travellers see it once an administrator approves." : "Room saved.");
        } catch (error) { showAlert((saved ? "The room was saved, but the last step failed: " : "") + error.message, "error"); }
    }

    function clearRoomForm() {
        state.roomFiles.forEach(item => URL.revokeObjectURL(item.preview));
        state.editingRoom = null;
        state.roomFiles = [];
        state.roomPrimaryIndex = 0;
        $("#roomForm").reset();
        $("#roomForm").elements.id.value = "";
        $("#roomForm").elements.propertyId.value = $("#roomPropertySelect").value;
        $("#roomFormTitle").textContent = "Add a room";
        $("#roomImagePreviews").innerHTML = "";
        $("#savedRoomImages").innerHTML = "";
    }

    async function editRoom(id) {
        try {
            const result = await api("/api/owner/rooms?propertyId=" + encodeURIComponent($("#roomPropertySelect").value));
            const savedRoom = result.data.find(item => item.id === id);
            if (!savedRoom) throw new Error("Room was not found.");
            const room = { ...savedRoom, ...(savedRoom.pendingChanges || {}) };
            state.editingRoom = savedRoom;
            const form = $("#roomForm");
            form.reset();
            for (const [key, value] of Object.entries({ id: room.id, propertyId: room.propertyId, name: room.name, description: room.description,
                roomType: room.roomType, maxAdults: room.maxAdults, maxChildren: room.maxChildren, unitCount: room.unitCount,
                nightlyPriceNpr: room.nightlyPriceNpr, amenities: room.amenities.join(", ") })) form.elements[key].value = value;
            form.elements.enabled.checked = room.enabled;
            $("#roomFormTitle").textContent = "Edit room";
            renderSavedImages("room", room.images);
            $("#roomImagePreviews").innerHTML = "";
            form.classList.remove("hidden");
            form.scrollIntoView({ behavior: "smooth", block: "start" });
        } catch (error) { handleWorkspaceError(error); }
    }

    async function loadRooms() {
        try {
            const propertyId = $("#roomPropertySelect").value;
            updateNewRoomButton();
            if (!propertyId) {
                state.rooms = [];
                $("#roomList").innerHTML = '<div class="empty-state">Choose one of your properties to manage its room types and physical units.</div>';
                populatePropertySelectors();
                return;
            }
            state.selectedProperty = propertyId;
            const result = await api("/api/owner/rooms?propertyId=" + encodeURIComponent(propertyId));
            state.rooms = result.data;
            const rooms = result.data.filter(room => !room.deleted);
            $("#roomList").innerHTML = rooms.length ? rooms.map(room => '<article class="room-row"><div><h3>' + escapeHtml(room.name) + ' <span class="status-badge ' + (room.enabled ? "status-published" : "status-draft") + '">' + (room.enabled ? "Enabled" : "Disabled") + '</span>' + roomReviewBadge(room) + '</h3><p>' + escapeHtml(room.description || room.roomType) + '</p><div class="room-facts"><span>' + escapeHtml(room.roomType) + '</span><span>' + escapeHtml(room.unitCount) + ' physical units</span><span>' + escapeHtml(room.maxAdults) + ' adults · ' + escapeHtml(room.maxChildren) + ' children</span><span>' + escapeHtml(money(room.nightlyPriceNpr)) + ' / night</span>' +
                (room.pendingChanges && room.pendingChanges.nightlyPriceNpr != null ? '<span>Proposed: ' + escapeHtml(money(room.pendingChanges.nightlyPriceNpr)) + ' / night</span>' : "") + '</div></div><div class="inline-actions">' +
                (propertyIsSuspended(propertyId) ? '<small>Locked while the property is suspended</small>' : '<button class="table-action" data-room-edit="' + escapeHtml(room.id) + '" type="button">Edit</button><button class="table-action danger" data-room-archive="' + escapeHtml(room.id) + '" type="button">Archive</button>') + '</div></article>').join("") : '<div class="empty-state">No room types yet. Add a room to start setting inventory and prices.</div>';
            populatePropertySelectors();
        } catch (error) { handleWorkspaceError(error); }
    }

    function roomReviewBadge(room) {
        if (room.reviewStatus === "pending") return badge("New · in review", "pending");
        if (room.reviewStatus === "rejected") return badge("Not approved", "rejected");
        if (room.changesStatus === "pending") return badge("Changes in review", "pending");
        if (room.changesStatus === "rejected") return badge("Changes not approved", "rejected");
        return room.images.some(image => image.reviewStatus === "pending") ? badge("Photos in review", "pending") : "";
    }

    async function loadBookings(page) {
        const params = new URLSearchParams({ page: String(page || 1), limit: "20" });
        const status = $("#bookingStatusFilter").value;
        const search = $("#bookingSearch").value.trim();
        const from = $("#bookingFrom").value;
        const to = $("#bookingTo").value;
        if (status) params.set("status", status);
        if (search) params.set("search", search);
        if (from) params.set("from", from);
        if (to) params.set("to", to);
        try {
            const result = await api("/api/owner/bookings?" + params);
            state.bookingPage = result.page;
            state.bookingTotal = result.total;
            $("#bookingList").innerHTML = '<div class="table-wrap">' + renderBookingTable(result.data, false) + '</div>';
            const pages = Math.max(1, Math.ceil(result.total / result.limit));
            $("#bookingPagination").innerHTML = '<button type="button" data-booking-page="' + Math.max(1, page - 1) + '" ' + (page <= 1 ? "disabled" : "") + '>← Previous</button><span>' + escapeHtml(page) + ' / ' + escapeHtml(pages) + ' · ' + escapeHtml(result.total) + ' bookings</span><button type="button" data-booking-page="' + Math.min(pages, page + 1) + '" ' + (page >= pages ? "disabled" : "") + '>Next →</button>';
        } catch (error) { handleWorkspaceError(error); }
    }

    function roomOptions(rooms, selected) {
        return '<option value="">All rooms</option>' + rooms.map(room => '<option value="' + escapeHtml(room.roomId || room.id) + '"' + ((room.roomId || room.id) === selected ? " selected" : "") + '>' + escapeHtml(room.roomName || room.name) + ' · ' + escapeHtml(room.propertyName || "") + '</option>').join("");
    }

    // Resolves to true only when the calendar on screen shows fresh data.
    async function loadAvailability() {
        const sequence = ++state.requestSequence;
        try {
            const [propertyResult, roomResult] = await Promise.all([
                api("/api/owner/properties?limit=100"), api("/api/owner/rooms")
            ]);
            if (sequence !== state.requestSequence) return false;
            state.properties = propertyResult.data;
            state.rooms = roomResult.data;
            const rooms = state.rooms.filter(room => !room.deleted);
            const selectedRoom = $("#calendarRoomSelect").value;
            const options = roomOptions(rooms.map(room => ({ ...room, propertyName: (state.properties.find(property => property.id === room.propertyId) || {}).name || "" })), selectedRoom);
            $("#calendarRoomSelect").innerHTML = options;
            const blockRoom = $("#blockRoomSelect").value;
            $("#blockRoomSelect").innerHTML = '<option value="">Select room</option>' + rooms.map(room => '<option value="' + escapeHtml(room.id) + '">' + escapeHtml(room.name) + ' · ' + escapeHtml((state.properties.find(property => property.id === room.propertyId) || {}).name || "") + '</option>').join("");
            if (rooms.length) $("#blockRoomSelect").value = rooms.some(room => room.id === blockRoom) ? blockRoom : rooms[0].id;
            const result = await api("/api/owner/availability?month=" + encodeURIComponent(state.availabilityMonth) + "&roomId=" + encodeURIComponent($("#calendarRoomSelect").value));
            if (sequence !== state.requestSequence) return false;
            state.availability = result.rooms;
            renderCalendar(result.month, result.rooms);
            return true;
        } catch (error) { handleWorkspaceError(error); return false; }
    }

    function renderCalendar(month, rooms) {
        const [year, monthNumber] = month.split("-").map(Number);
        const first = new Date(Date.UTC(year, monthNumber - 1, 1));
        const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
        $("#calendarMonth").textContent = new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" }).format(first);
        const offset = first.getUTCDay();
        const allDays = [];
        for (let index = 0; index < offset; index++) allDays.push({ outside: true });
        for (let day = 1; day <= daysInMonth; day++) {
            const date = month + "-" + String(day).padStart(2, "0");
            let reserved = 0, blocked = 0, available = 0, total = 0;
            for (const room of rooms) {
                const usage = room.days[date];
                if (usage) { reserved += usage.reserved; blocked += usage.blocked; available += usage.available; total += room.unitCount; }
            }
            allDays.push({ day, date, reserved, blocked, available, total });
        }
        while (allDays.length % 7) allDays.push({ outside: true });
        $("#availabilityCalendar").innerHTML = allDays.map(item => {
            if (item.outside) return '<div class="calendar-day outside"></div>';
            const type = item.reserved && item.blocked ? "mixed" : item.reserved ? "reserved" : item.blocked ? "blocked" : "";
            return '<div class="calendar-day ' + type + (item.date === today ? " today" : "") + '"><strong>' + item.day + '</strong><small>' +
                (item.reserved ? item.reserved + ' reserved<br/>' : "") + (item.blocked ? item.blocked + ' blocked<br/>' : "") +
                (item.total ? item.available + '/' + item.total + ' free' : "No rooms") + '</small></div>';
        }).join("");
        const blocks = rooms.flatMap(room => room.blocks.map(block => ({ ...block, roomName: room.roomName, propertyName: room.propertyName })));
        $("#availabilityBlocks").innerHTML = blocks.length ? '<h3 class="subsection-title">Manual blocks this month</h3>' + blocks.map(block => '<div class="block-row"><span><strong>' + escapeHtml(block.propertyName + ' · ' + block.roomName) + '</strong> — ' + escapeHtml(dateLabel(block.start)) + ' to ' + escapeHtml(dateLabel(block.end)) + ' · ' + escapeHtml(block.unitsBlocked) + ' units' + (block.reason ? ' · ' + escapeHtml(block.reason) : '') + '</span><button class="table-action danger" data-block-remove="' + escapeHtml(block.id) + '" type="button">Reopen</button></div>').join("") : '<div class="empty-state">No manual blocks in this calendar month.</div>';
    }

    async function loadReviews() {
        try {
            const result = await api("/api/owner/reviews?limit=100");
            $("#reviewSummary").textContent = result.summary.averageRating ? "★ " + result.summary.averageRating + " / 5 · " + result.summary.count + " reviews" : "No ratings yet";
            $("#reviewList").innerHTML = result.data.length ? result.data.map(review => '<article class="review-card"><div class="review-head"><span><strong>' + escapeHtml(review.guestName) + '</strong> · ' + escapeHtml(review.propertyName) + '<small> · booking ' + escapeHtml(review.bookingReference) + '</small></span><span class="review-stars">' + '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating) + '</span></div><p>' + escapeHtml(review.comment) + '</p>' +
                (review.response ? '<div class="review-reply"><strong>Your response</strong><p>' + escapeHtml(review.response) + '</p></div>' : "") +
                '<form data-review-reply="' + escapeHtml(review.id) + '"><textarea name="response" rows="2" maxlength="2000" required placeholder="Reply to this verified-stay review…">' + escapeHtml(review.response || "") + '</textarea><button class="secondary-button" type="submit">' + (review.response ? "Update reply" : "Reply") + '</button></form></article>').join("") : '<div class="empty-state">No reviews yet. Only completed stays can be reviewed.</div>';
        } catch (error) { handleWorkspaceError(error); }
    }

    async function loadEarnings() {
        try {
            const result = await api("/api/owner/earnings");
            renderStats($("#earningsStats"), [
                { label: "Bookings", value: result.totals.bookingCount },
                { label: "Estimated booking value", value: money(result.totals.estimatedValueNpr), foot: "Confirmed/completed stays" },
                { label: "Marked as paid", value: money(result.totals.simulatedRecordedNpr), foot: "Paid at the property" },
                { label: "Actual received", value: money(0), foot: "Payments go to the project owner" }
            ]);
            const maximum = Math.max(1, ...result.monthly.map(item => item.estimatedValueNpr));
            $("#monthlyEarnings").innerHTML = result.monthly.length ? result.monthly.map(item => '<div class="chart-column" title="' + escapeHtml(money(item.estimatedValueNpr)) + '"><i style="height:' + Math.max(3, item.estimatedValueNpr / maximum * 100) + '%"></i><strong>' + escapeHtml(money(item.estimatedValueNpr)) + '</strong><span>' + escapeHtml(item.month) + '</span></div>').join("") : '<div class="empty-state">No confirmed or completed bookings to chart yet.</div>';
            $("#earningsByProperty").innerHTML = result.byProperty.length ? result.byProperty.map(item => '<div class="performance-row"><strong>' + escapeHtml(item.name) + '</strong><span>' + escapeHtml(item.bookings) + ' bookings · ' + escapeHtml(money(item.estimatedValueNpr)) + '</span><div class="performance-meter"><i style="width:' + Math.max(2, item.estimatedValueNpr / maximum * 100) + '%"></i></div></div>').join("") : '<div class="empty-state">Add a property to see earnings by listing.</div>';
            $("#transactionsList").innerHTML = result.transactions.length ? '<table><thead><tr><th>Reference</th><th>Property</th><th>Estimated value</th><th>Payment status</th><th>Booking status</th><th>Booked</th></tr></thead><tbody>' + result.transactions.map(item => '<tr><td><strong>' + escapeHtml(item.reference) + '</strong></td><td>' + escapeHtml(item.propertyName) + '</td><td>' + escapeHtml(money(item.amountNpr)) + '</td><td><span class="status-badge status-' + escapeHtml(item.paymentStatus) + '">' + escapeHtml(paymentLabel(item.paymentStatus)) + '</span></td><td>' + escapeHtml(titleCase(item.bookingStatus)) + '</td><td>' + escapeHtml(dateLabel(item.createdAt)) + '</td></tr>').join("") + '</tbody></table>' : '<div class="empty-state">No booking records yet.</div>';
        } catch (error) { handleWorkspaceError(error); }
    }

    async function fillProfile() {
        try {
            const result = await api("/api/owner/profile");
            state.user = result.user;
            updateVerification(state.user);
            const form = $("#profileForm");
            for (const key of ["fullName", "businessName", "email", "phone"]) form.elements[key].value = state.user[key] || "";
        } catch (error) { handleWorkspaceError(error); }
    }

    async function loadAdminOverview() {
        try {
            const result = await api("/api/admin/overview");
            renderStats($("#adminStats"), [
                { label: "Registered users", value: result.stats.totalUsers },
                { label: "Travellers", value: result.stats.travellers },
                { label: "Property owners", value: result.stats.owners },
                { label: "Total properties", value: result.stats.totalProperties },
                { label: "Pending approvals", value: result.stats.pendingProperties, foot: "New listings awaiting review" },
                { label: "Pending changes", value: result.stats.pendingChanges, foot: "Edits to approved listings" },
                { label: "Approved properties", value: result.stats.approvedProperties },
                { label: "Rejected properties", value: result.stats.rejectedProperties },
                { label: "Suspended properties", value: result.stats.suspendedProperties },
                { label: "Total bookings", value: result.stats.totalBookings },
                { label: "Pending bookings", value: result.stats.pendingBookings },
                { label: "Payments to check", value: result.stats.paymentsToCheck, foot: "Open Booking management" },
                { label: "Owner verification queue", value: result.stats.pendingOwners }
            ]);
            $("#adminActivity").innerHTML = result.recentActivity.length ? '<div class="admin-activity-list">' + result.recentActivity.map(item =>
                '<div class="admin-activity-row"><strong>' + escapeHtml(item.summary) + '</strong><span>' + escapeHtml(item.actorName || "Platform") + '</span><time>' + escapeHtml(dateLabel(item.createdAt)) + '</time></div>'
            ).join("") + '</div>' : '<div class="empty-state">No recent platform activity.</div>';
        } catch (error) { handleWorkspaceError(error); }
    }

    async function loadAdminOwners() {
        try {
            const status = $("#adminOwnerStatus").value;
            const search = $("#adminOwnerSearch").value.trim();
            const params = new URLSearchParams({ limit: "100" });
            if (status) params.set("status", status);
            if (search) params.set("search", search);
            const result = await api("/api/admin/owners?" + params.toString());
            const rows = result.data.map(item => '<tr><td><strong>' + escapeHtml(item.fullName) + '</strong><small>' + escapeHtml(item.email) + ' · ' + escapeHtml(item.phone) + '</small></td><td>' + escapeHtml(item.businessName) + '</td><td>' + escapeHtml(item.propertyCount) + '</td><td>' + escapeHtml(dateLabel(item.createdAt)) + '</td><td><span class="status-badge status-' + escapeHtml(item.verificationStatus) + '">' + escapeHtml(titleCase(item.verificationStatus)) + '</span>' + (item.accountStatus === "suspended" ? badge("Account suspended", "suspended") : "") + (item.verificationNote ? '<small>' + escapeHtml(item.verificationNote) + '</small>' : '') + '</td><td><div class="inline-actions"><button class="table-action" data-owner-verification="verified" data-owner="' + escapeHtml(item.id) + '" type="button">Verify</button><button class="table-action danger" data-owner-verification="rejected" data-owner="' + escapeHtml(item.id) + '" type="button">Reject</button>' + accountStatusButton(item) + '</div></td></tr>').join("");
            $("#adminOwnerList").innerHTML = rows ? '<div class="table-wrap"><table><thead><tr><th>Owner</th><th>Business</th><th>Properties</th><th>Registered</th><th>Status</th><th>Actions</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<div class="empty-state">No owners are waiting for verification.</div>';
        } catch (error) { handleWorkspaceError(error); }
    }

    function accountStatusButton(item) {
        const active = item.accountStatus === "active";
        return '<button class="table-action ' + (active ? "danger" : "") + '" data-user-status="' + (active ? "suspended" : "active") + '" data-user="' + escapeHtml(item.id) + '" type="button">' + (active ? "Suspend account" : "Lift suspension") + '</button>';
    }

    function moderationButtons(item, decisions) {
        return decisions.map(decision => '<button class="table-action ' + (MODERATION_ACTIONS[decision].reason && decision !== "reinstate" ? "danger" : "") + '" data-property-decision="' + decision + '" data-property="' + escapeHtml(item.id) + '" data-updated-at="' + escapeHtml(item.updatedAt) + '" type="button">' + MODERATION_ACTIONS[decision].label + '</button>').join("");
    }

    function availableDecisions(item) {
        if (item.listingStatus === "pending_approval") return ["approve", "reject"];
        if (item.listingStatus === "published") return item.hasPendingChanges ? ["approve_changes", "reject_changes", "suspend"] : ["suspend"];
        return item.listingStatus === "suspended" ? ["reinstate", "reject"] : [];
    }

    function adminPropertyCard(item) {
        // Edits are approved from the detail view, where the current and proposed versions are compared.
        const actions = moderationButtons(item, availableDecisions(item).filter(decision => !decision.endsWith("_changes")));
        const note = item.rejectionReason || item.approvalNote || "";
        return '<article class="admin-property-card">' + (item.coverImage ? '<img src="' + escapeHtml(item.coverImage) + '" alt="Property cover"/>' : '<div class="admin-photo-placeholder" aria-hidden="true">⌂</div>') +
            '<div><h3>' + escapeHtml(item.name) + ' <span class="status-badge status-' + escapeHtml(item.listingStatus) + '">' + escapeHtml(titleCase(item.listingStatus)) + '</span>' + (item.hasPendingChanges ? badge("Changes to review", "pending") : "") + '</h3>' +
            '<p>' + escapeHtml(item.propertyType) + ' · ' + escapeHtml(item.destinationName) + ' · ' + escapeHtml(item.municipality) + '</p>' +
            '<p>Owner: ' + escapeHtml(item.ownerName) + ' · ' + escapeHtml(item.ownerEmail) + ' · account ' + escapeHtml(titleCase(item.ownerVerificationStatus)) + '</p>' +
            '<p>' + escapeHtml(item.enabledRoomCount) + ' enabled room types · submitted ' + escapeHtml(dateLabel(item.createdAt)) + '</p>' +
            (note ? '<small>' + escapeHtml(note) + '</small>' : '') + '</div><div class="inline-actions">' +
            '<button class="table-action" data-admin-property-detail="' + escapeHtml(item.id) + '" type="button">' + (item.hasPendingChanges ? "Review changes" : "Inspect") + '</button>' + actions + '</div></article>';
    }

    async function loadAdminProperties(statusOverride, targetId) {
        try {
            const status = statusOverride || $("#adminPropertyStatus").value;
            const search = $("#adminPropertySearch").value.trim();
            const params = new URLSearchParams({ limit: "100" });
            if (status) params.set("status", status);
            if (search && !statusOverride) params.set("search", search);
            const result = await api("/api/admin/properties?" + params.toString());
            const target = $("#" + (targetId || "adminPropertyList"));
            if (target) target.innerHTML = result.data.length ? result.data.map(adminPropertyCard).join("") : '<div class="empty-state">No properties in this moderation queue.</div>';
        } catch (error) { handleWorkspaceError(error); }
    }

    async function loadAdminUsers() {
        try {
            const params = new URLSearchParams({ limit: "100" });
            const search = $("#adminUserSearch").value.trim();
            const type = $("#adminUserType").value;
            const status = $("#adminUserStatus").value;
            if (search) params.set("search", search);
            if (type) params.set("type", type);
            if (status) params.set("status", status);
            const result = await api("/api/admin/users?" + params.toString());
            const rows = result.data.map(item => '<tr><td><strong>' + escapeHtml(item.fullName) + '</strong><small>' + escapeHtml(item.email) + ' · ' + escapeHtml(item.phone) + '</small></td><td>' + escapeHtml(item.roles.join(", ")) + '</td><td>' + escapeHtml(item.businessName || "—") + '</td><td>' + escapeHtml(item.propertyCount) + ' properties · ' + escapeHtml(item.bookingCount) + ' bookings</td><td><span class="status-badge status-' + escapeHtml(item.accountStatus) + '">' + escapeHtml(titleCase(item.accountStatus)) + '</span></td><td>' + (item.isSelf || item.roles.includes("admin") ? '<small>Protected administrator</small>' : '<button class="table-action ' + (item.accountStatus === "active" ? "danger" : "") + '" data-user-status="' + escapeHtml(item.accountStatus === "active" ? "suspended" : "active") + '" data-user="' + escapeHtml(item.id) + '" type="button">' + (item.accountStatus === "active" ? "Suspend" : "Reactivate") + '</button>') + '</td></tr>').join("");
            $("#adminUserList").innerHTML = rows ? '<div class="table-wrap"><table><thead><tr><th>User</th><th>Roles</th><th>Owner profile</th><th>History</th><th>Status</th><th>Action</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<div class="empty-state">No users match these filters.</div>';
        } catch (error) { handleWorkspaceError(error); }
    }

    function rupees(value) {
        return "₹" + Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 });
    }

    function adminPaymentCell(item) {
        const label = '<strong>' + escapeHtml(paymentLabel(item.paymentStatus)) + '</strong>';
        if (item.amountInr == null) return label;
        const data = ' data-booking="' + escapeHtml(item.reference) + '" data-payer-reference="' + escapeHtml(item.payerReference) + '" data-amount="' + escapeHtml(item.amountInr) + '" type="button">';
        const emailText = { sent: "Email sent", failed: "Email not sent: " + item.emailError, not_configured: "Email not sent: " + item.emailError }[item.emailStatus];
        return label + '<small>' + escapeHtml(item.paymentStatus === "qr_received" ? rupees(item.receivedInr) + " of " + rupees(item.amountInr) : rupees(item.amountInr) + " to pay") + '</small>' +
            (item.payerReference ? '<small>Reference ' + escapeHtml(item.payerReference) + '</small>' : "") + (emailText ? '<small>' + escapeHtml(emailText) + '</small>' : "") +
            (item.paymentStatus === "qr_submitted" && item.status === "pending" ? '<div class="inline-actions"><button class="table-action" data-payment-action="received"' + data + 'Received</button><button class="table-action danger" data-payment-action="not_received"' + data + 'Not found</button></div>' : "") +
            (item.paymentStatus === "qr_received" && item.emailStatus !== "sent" ? '<div class="inline-actions"><button class="table-action" data-payment-action="email"' + data + 'Send email again</button></div>' : "");
    }

    async function reviewPayment(button) {
        const { booking, payerReference, amount, paymentAction } = button.dataset;
        const path = "/api/admin/bookings/" + encodeURIComponent(booking) + "/payment";
        let result;
        if (paymentAction === "email") result = await api(path + "/email", { method: "POST", body: {} });
        else {
            const received = paymentAction === "received";
            const answer = await confirmAction(received ? {
                kicker: "CHECK YOUR PAYMENT APP", title: "Did this payment arrive?", amount, confirmLabel: "Payment received",
                description: "Look for reference " + payerReference + " in your payment app. This confirms the booking, notifies the customer and emails them."
            } : {
                kicker: "CHECK YOUR PAYMENT APP", title: "Payment not found?", confirmLabel: "Tell the customer", reason: true, reasonPlaceholder: "For example: no payment with this reference.",
                description: "The customer is asked to check reference " + payerReference + " and send it again."
            });
            if (!answer.confirmed) return;
            result = await api(path, { method: "POST", body: { decision: paymentAction, payerReference, receivedInr: answer.amount, note: answer.reason } });
        }
        showToast(!result.email ? "The customer was told the payment was not found." :
            result.email.status === "sent" ? "Payment received. Email sent to " + result.email.to + "." : "Payment saved and the customer was notified on the site. " + result.email.error, Boolean(result.email && result.email.status !== "sent"));
        await Promise.all([loadAdminBookings(state.adminBookingPage), refreshPaymentCount()]);
    }

    // Keeps the badge current, and the list too while nobody is using a dialog.
    let paymentCountTimer = 0;
    let lastPaymentCount = 0;
    async function refreshPaymentCount() {
        window.clearTimeout(paymentCountTimer);
        if (!state.isAdmin || !state.user) return;
        try {
            const { count } = await api("/api/admin/payments-to-check");
            $("#paymentCount").textContent = count;
            $("#paymentCount").classList.toggle("hidden", !count);
            if (count > lastPaymentCount && !$("#actionDialog").open && !$('[data-screen-panel="admin-bookings"]').hidden) loadAdminBookings(state.adminBookingPage);
            lastPaymentCount = count;
        } catch {}
        paymentCountTimer = window.setTimeout(refreshPaymentCount, 10000);
    }

    async function loadAdminBookings(page) {
        try {
            state.adminBookingPage = page || 1;
            const params = new URLSearchParams({ page: String(state.adminBookingPage), limit: "20" });
            const search = $("#adminBookingSearch").value.trim();
            const status = $("#adminBookingStatus").value;
            if (search) params.set("search", search);
            if (status) params.set("status", status);
            const result = await api("/api/admin/bookings?" + params.toString());
            state.adminBookingTotal = result.total;
            const rows = result.data.map(item => '<tr><td><strong>' + escapeHtml(item.reference) + '</strong><small>' + escapeHtml(dateLabel(item.createdAt)) + '</small></td><td>' + escapeHtml(item.guestName) + '<small>' + escapeHtml(item.guestEmail) + ' · ' + escapeHtml(item.guestPhone) + '</small></td><td>' + escapeHtml(item.propertyName) + '<small>' + escapeHtml(item.roomName) + '</small></td><td>' + escapeHtml(dateLabel(item.checkinDate)) + ' – ' + escapeHtml(dateLabel(item.checkoutDate)) + '</td><td>' + escapeHtml(money(item.totalPriceNpr)) + '</td><td>' + adminPaymentCell(item) + '</td><td><span class="status-badge status-' + escapeHtml(item.status) + '">' + escapeHtml(titleCase(item.status)) + '</span></td></tr>').join("");
            $("#adminBookingList").innerHTML = rows ? '<div class="table-wrap"><table><thead><tr><th>Reference</th><th>Guest</th><th>Property / room</th><th>Stay</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : '<div class="empty-state">No bookings match these filters.</div>';
            const pages = Math.ceil(result.total / result.limit);
            $("#adminBookingPagination").innerHTML = pages > 1 ? Array.from({ length: pages }, (_, index) => '<button class="table-action' + (index + 1 === state.adminBookingPage ? ' active' : '') + '" data-admin-booking-page="' + (index + 1) + '" type="button">' + (index + 1) + '</button>').join("") : "";
        } catch (error) { handleWorkspaceError(error); }
    }

    async function loadAdminReports() {
        try {
            const result = await api("/api/admin/reports");
            renderStats($("#adminReportStats"), [
                { label: "Booking records", value: result.totals.bookings },
                { label: "Estimated booking value", value: money(result.totals.estimatedBookingValueNpr) },
                { label: "Received by QR", value: rupees(result.totals.receivedInr), foot: "Payments you marked as received" }
            ]);
            $("#adminPropertyReport").innerHTML = result.propertyStatus.map(item => '<div class="admin-report-row"><span>' + escapeHtml(titleCase(item.status)) + '</span><strong>' + escapeHtml(item.count) + '</strong></div>').join("") || '<div class="empty-state">No property records.</div>';
            $("#adminBookingReport").innerHTML = result.bookingStatus.map(item => '<div class="admin-report-row"><span>' + escapeHtml(titleCase(item.status)) + '</span><strong>' + escapeHtml(item.count) + '</strong></div>').join("") || '<div class="empty-state">No booking records.</div>';
            const max = Math.max(1, ...result.monthlyBookings.map(item => Number(item.bookings)));
            $("#adminMonthlyReport").innerHTML = result.monthlyBookings.length ? result.monthlyBookings.map(item => '<div class="chart-column" title="' + escapeHtml(money(item.estimatedValueNpr)) + '"><i style="height:' + Math.max(3, Number(item.bookings) / max * 100) + '%"></i><strong>' + escapeHtml(item.bookings) + '</strong><span>' + escapeHtml(item.month) + '</span></div>').join("") : '<div class="empty-state">No bookings to chart yet.</div>';
            $("#adminDestinationReport").innerHTML = result.propertyDestinations.map(item => '<div class="admin-report-row"><span>' + escapeHtml(item.destination) + '</span><strong>' + escapeHtml(item.properties) + ' · ' + escapeHtml(item.publishedProperties) + ' public</strong></div>').join("") || '<div class="empty-state">No destination records.</div>';
            $("#adminReportNote").textContent = result.note;
        } catch (error) { handleWorkspaceError(error); }
    }

    async function loadAdminProfile() {
        try {
            const result = await api("/api/admin/profile");
            const form = $("#adminProfileForm");
            form.elements.fullName.value = result.user.fullName || "";
            form.elements.email.value = result.user.email || "";
            form.elements.phone.value = result.user.phone || "";
        } catch (error) { handleWorkspaceError(error); }
    }

    function reviewValue(key, value) {
        if (key === "destinationId") return (state.destinations.find(item => item.id === value) || {}).name || value;
        if (key === "nightlyPriceNpr") return money(value);
        if (Array.isArray(value)) return value.join(", ") || "None";
        return value == null || value === "" ? "—" : value;
    }

    function changeRows(current) {
        return Object.entries(current.pendingChanges || {}).map(([key, value]) => '<tr><th scope="row">' + escapeHtml(REVIEW_FIELD_LABELS[key] || key) + '</th><td>' +
            escapeHtml(reviewValue(key, current[key])) + '</td><td>' + escapeHtml(reviewValue(key, value)) + '</td></tr>').join("");
    }

    function renderProposedChanges(property) {
        const table = (title, rows) => rows ? '<h4>' + escapeHtml(title) + '</h4><div class="table-wrap"><table><thead><tr><th>Field</th><th>Approved now</th><th>Proposed</th></tr></thead><tbody>' + rows + '</tbody></table></div>' : "";
        const rooms = property.rooms || [];
        const newRooms = rooms.filter(room => room.reviewStatus === "pending");
        const photos = [...property.images, ...rooms.flatMap(room => room.images)].filter(image => image.reviewStatus === "pending");
        const content = (property.changesStatus === "pending" ? table("Property details", changeRows(property)) : "") +
            rooms.filter(room => room.changesStatus === "pending").map(room => table("Room: " + room.name, changeRows(room))).join("") +
            (newRooms.length ? '<h4>New rooms</h4>' + newRooms.map(room => '<p>' + escapeHtml(room.name + " · " + room.roomType + " · " + room.maxAdults + " adults, " + room.maxChildren + " children · " + room.unitCount + " units · " + money(room.nightlyPriceNpr)) + '</p>' + (room.description ? '<p>' + escapeHtml(room.description) + '</p>' : "")).join("") : "") +
            (photos.length ? '<h4>New photos</h4><div class="admin-detail-gallery">' + photos.map(image => '<img src="' + escapeHtml(image.url) + '" alt="Photo waiting for review"/>').join("") + '</div>' : "");
        return content ? '<section class="admin-detail-section admin-proposed"><h3>Proposed changes</h3>' + content + '</section>' : "";
    }

    async function openAdminPropertyDetail(id) {
        try {
            if (!state.destinations.length) state.destinations = (await api("/api/public/destinations")).data;
            const result = await api("/api/admin/properties/" + encodeURIComponent(id));
            const property = result.property;
            const history = (property.moderationHistory || []).map(item => '<div class="admin-report-row"><span>' + escapeHtml(item.summary) + '<br/><small>' + escapeHtml(item.actorName) + '</small></span><time>' + escapeHtml(dateLabel(item.createdAt)) + '</time></div>').join("");
            const rooms = (property.rooms || []).filter(room => !room.deleted).map(room => '<div class="admin-report-row"><span><strong>' + escapeHtml(room.name) + '</strong> · ' + escapeHtml(room.roomType) + ' · ' + escapeHtml(room.unitCount) + ' units' + roomReviewBadge(room) + '</span><strong>' + escapeHtml(money(room.nightlyPriceNpr)) + '</strong></div>').join("");
            const images = (property.images || []).filter(image => image.reviewStatus === "live").map(image => '<img src="' + escapeHtml(image.url) + '" alt="' + escapeHtml(property.name) + '"/>').join("");
            $("#adminPropertyDetails").innerHTML = '<div class="admin-detail-heading"><div><p class="eyebrow">PROPERTY INSPECTION</p><h2>' + escapeHtml(property.name) + '</h2><p>' + escapeHtml(titleCase(property.listingStatus)) + ' · submitted ' + escapeHtml(dateLabel(property.createdAt)) + '</p></div><span class="status-badge status-' + escapeHtml(property.listingStatus) + '">' + escapeHtml(titleCase(property.listingStatus)) + '</span></div>' +
                renderProposedChanges(property) +
                (images ? '<div class="admin-detail-gallery">' + images + '</div>' : '') + '<div class="admin-detail-grid"><section class="admin-detail-section"><h3>Owner</h3><p>' + escapeHtml(property.owner.fullName) + '</p><p>' + escapeHtml(property.owner.email) + ' · ' + escapeHtml(property.owner.phone) + '</p><p>' + escapeHtml(property.owner.businessName || "—") + ' · ' + escapeHtml(titleCase(property.owner.verificationStatus || "pending")) + '</p></section>' +
                '<section class="admin-detail-section"><h3>Location and contact</h3><p>' + escapeHtml(property.destinationName + ' · ' + property.municipality + ', ' + property.district + ', ' + property.province) + '</p><p>' + escapeHtml(property.streetAddress) + '</p><p>' + escapeHtml(property.contactEmail) + ' · ' + escapeHtml(property.contactPhone) + '</p></section>' +
                '<section class="admin-detail-section"><h3>Description and amenities</h3><p>' + escapeHtml(property.description) + '</p><p>' + escapeHtml((property.amenities || []).join(" · ") || "No amenities listed") + '</p></section>' +
                '<section class="admin-detail-section"><h3>Rooms and prices</h3>' + (rooms || '<p>No enabled rooms are listed.</p>') + '</section>' +
                '<section class="admin-detail-section"><h3>Moderation history</h3>' + (history || '<p>No moderation decisions recorded.</p>') + '</section></div>' +
                (property.listingStatus === "suspended" && property.approvalNote ? '<p class="review-notice">Suspension reason: ' + escapeHtml(property.approvalNote) + '</p>' : '') +
                (property.rejectionReason ? '<p class="review-notice">Rejection reason: ' + escapeHtml(property.rejectionReason) + '</p>' : '') + '<div class="admin-detail-actions">' +
                moderationButtons(property, availableDecisions(property)) + '</div>';
            $("#adminPropertyDialog").showModal();
        } catch (error) { handleWorkspaceError(error); }
    }

    function confirmAction(options) {
        const dialog = $("#actionDialog");
        $("#actionKicker").textContent = options.kicker || "CONFIRM ACTION";
        $("#actionTitle").textContent = options.title;
        $("#actionDescription").textContent = options.description || "";
        $("#actionConfirm").textContent = options.confirmLabel || "Confirm";
        $("#actionConfirm").disabled = false;
        const label = $("#actionReasonLabel");
        const reason = $("#actionReason");
        label.classList.toggle("hidden", !options.reason);
        reason.required = Boolean(options.reason);
        reason.value = "";
        $("#actionAmountLabel").classList.toggle("hidden", !options.amount);
        $("#actionAmount").required = Boolean(options.amount);
        $("#actionAmount").disabled = !options.amount;
        $("#actionAmount").value = options.amount || "";
        reason.placeholder = options.reasonPlaceholder || "";
        dialog.dataset.deferClose = options.deferClose ? "true" : "false";
        // Without this, pressing Escape would reuse the previous dialog's "confirm" answer.
        dialog.returnValue = "";
        dialog.showModal();
        return new Promise(resolve => {
            const onDeferredConfirm = event => resolve(event.detail);
            dialog.addEventListener("close", () => {
                dialog.dataset.deferClose = "false";
                dialog.removeEventListener("deferred-confirm", onDeferredConfirm);
                resolve({ confirmed: dialog.returnValue === "confirm", reason: reason.value.trim(), amount: $("#actionAmount").value });
            }, { once: true });
            if (options.deferClose) {
                dialog.addEventListener("deferred-confirm", onDeferredConfirm, { once: true });
            }
        });
    }

    function closeDeferredActionDialog() {
        const dialog = $("#actionDialog");
        if (!dialog.open) return;
        dialog.dataset.deferClose = "false";
        dialog.close("confirm");
    }

    async function transitionBooking(reference, status) {
        const needReason = ["rejected", "cancelled"].includes(status);
        const answer = await confirmAction({ title: titleCase(status) + " this booking?", description: "The guest will see this status in the booking reference response. Inventory is released when a booking is rejected or cancelled.", confirmLabel: titleCase(status), reason: needReason, reasonPlaceholder: "Brief reason for the guest" });
        if (!answer.confirmed) return;
        await api("/api/owner/bookings/" + encodeURIComponent(reference) + "/status", { method: "POST", body: { status, reason: answer.reason } });
        showToast("Booking " + titleCase(status).toLowerCase() + ".");
        await Promise.all([loadBookings(state.bookingPage), refreshDashboardQuick()]);
    }

    async function refreshDashboardQuick() {
        const result = await api("/api/owner/dashboard");
        renderDashboard(result);
    }

    async function handleWorkspaceError(error) {
        if (error.status === 401) { showAuth(); showAuthMessage("Your session expired. Please sign in again."); return; }
        if (state.isAdmin) { showToast(error.message || "The request could not be completed.", true, { persistent: true }); return; }
        showAlert(error.message || "The request could not be completed.", "error");
    }

    async function removeImage(kind, parentId, imageId) {
        const answer = await confirmAction({ title: "Remove this image?", description: "This removes the uploaded image file from the server.", confirmLabel: "Remove image" });
        if (!answer.confirmed) return;
        const prefix = kind === "property" ? "/api/owner/properties/" : "/api/owner/rooms/";
        await api(prefix + encodeURIComponent(parentId) + "/images/" + encodeURIComponent(imageId), { method: "DELETE" });
        if (kind === "property") {
            const result = await api("/api/owner/properties/" + encodeURIComponent(parentId));
            state.editingProperty = result.property;
            renderSavedImages(kind, result.property.images);
        } else {
            const result = await api("/api/owner/rooms?propertyId=" + encodeURIComponent(state.editingRoom.propertyId));
            state.editingRoom = result.data.find(item => item.id === parentId);
            renderSavedImages(kind, state.editingRoom.images);
        }
        showToast("Image removed.");
    }

    async function setCoverImage(kind, parentId, imageId) {
        const prefix = kind === "property" ? "/api/owner/properties/" : "/api/owner/rooms/";
        await api(prefix + encodeURIComponent(parentId) + "/images/" + encodeURIComponent(imageId) + "/primary", { method: "POST", body: {} });
        if (kind === "property") {
            const result = await api("/api/owner/properties/" + encodeURIComponent(parentId));
            state.editingProperty = result.property;
            renderSavedImages(kind, result.property.images);
        } else {
            const result = await api("/api/owner/rooms?propertyId=" + encodeURIComponent(state.editingRoom.propertyId));
            state.editingRoom = result.data.find(item => item.id === parentId);
            renderSavedImages(kind, state.editingRoom.images);
        }
        showToast("Cover image updated.");
    }

    async function handleClick(event) {
        const button = event.target.closest("button");
        if (!button) return;
        if (button.matches("[data-auth-tab]")) { setAuthTab(button.dataset.authTab); return; }
        if (button.matches("[data-screen]")) {
            if (button.dataset.screen === "property-form") clearPropertyForm();
            setScreen(button.dataset.screen);
            return;
        }
        if (button.matches("[data-goto]")) {
            if (button.dataset.goto === "property-form") clearPropertyForm();
            setScreen(button.dataset.goto);
            return;
        }
        if (button.id === "mobileMenu") {
            const open = $("#sidebar").classList.toggle("open");
            button.setAttribute("aria-expanded", String(open));
            return;
        }
        if (button.id === "adminPropertyClose") {
            $("#adminPropertyDialog").close();
            return;
        }
        if (button.hasAttribute("data-admin-property-detail")) {
            await openAdminPropertyDetail(button.dataset.adminPropertyDetail);
            return;
        }
        if (button.hasAttribute("data-payment-action")) { await reviewPayment(button); return; }
        if (button.hasAttribute("data-admin-booking-page")) {
            await loadAdminBookings(Number(button.dataset.adminBookingPage));
            return;
        }
        if (button.hasAttribute("data-user-status")) {
            const nextStatus = button.dataset.userStatus;
            const answer = await confirmAction({
                title: (nextStatus === "suspended" ? "Suspend" : "Reactivate") + " this account?",
                description: nextStatus === "suspended" ? "The account session will be revoked. Historical bookings and property records will be preserved." : "The account will be able to sign in again; historical records remain unchanged.",
                confirmLabel: nextStatus === "suspended" ? "Suspend account" : "Reactivate account"
            });
            if (!answer.confirmed) return;
            await api("/api/admin/users/" + encodeURIComponent(button.dataset.user) + "/status", { method: "POST", body: { status: nextStatus } });
            await Promise.all([loadAdminUsers(), loadAdminOwners(), loadAdminOverview()]);
            showToast(nextStatus === "suspended" ? "Account suspended." : "Account reactivated.");
            return;
        }
        if (button.id === "logoutBtn") {
            try { await api("/api/auth/logout", { method: "POST", body: {} }); } catch {}
            state.isAdmin = false;
            showAuth();
            return;
        }
        if (button.id === "newRoomBtn") {
            clearRoomForm();
            $("#roomForm").classList.remove("hidden");
            $("#roomForm").scrollIntoView({ behavior: "smooth", block: "start" });
            return;
        }
        if (button.hasAttribute("data-close-room")) { $("#roomForm").classList.add("hidden"); return; }
        if (button.hasAttribute("data-property-edit")) { await editProperty(button.dataset.propertyEdit); return; }
        if (button.hasAttribute("data-property-toggle")) {
            const active = button.dataset.active === "true";
            const answer = await confirmAction({ title: (active ? "Pause" : "Activate") + " this property?", description: active ? "A paused property is removed from public discovery. Existing bookings remain in history." : "An activated property can be viewed publicly only if it is published and its owner is verified.", confirmLabel: active ? "Pause property" : "Activate property" });
            if (!answer.confirmed) return;
            await api("/api/owner/properties/" + encodeURIComponent(button.dataset.propertyToggle) + "/activation", { method: "POST", body: { active: !active } });
            await loadProperties();
            showToast(active ? "Property paused." : "Property activated.");
            return;
        }
        if (button.hasAttribute("data-property-archive")) {
            const answer = await confirmAction({ title: "Archive this property?", description: "The listing will be hidden, but booking and reporting history will be preserved.", confirmLabel: "Archive property" });
            if (!answer.confirmed) return;
            await api("/api/owner/properties/" + encodeURIComponent(button.dataset.propertyArchive), { method: "DELETE" });
            await loadProperties();
            await refreshDashboardQuick();
            showToast("Property archived; historical bookings were preserved.");
            return;
        }
        if (button.hasAttribute("data-property-submit")) {
            const answer = await confirmAction({ title: "Submit this listing?", description: "An administrator will review the property. It will not appear publicly until both the listing and owner account are approved.", confirmLabel: "Submit for review" });
            if (!answer.confirmed) return;
            await api("/api/owner/properties/" + encodeURIComponent(button.dataset.propertySubmit) + "/submit", { method: "POST", body: {} });
            await loadProperties();
            showToast("Property submitted for approval.");
            return;
        }
        if (button.hasAttribute("data-room-edit")) { await editRoom(button.dataset.roomEdit); return; }
        if (button.hasAttribute("data-room-archive")) {
            const answer = await confirmAction({ title: "Disable and archive this room?", description: "The room will stop accepting new reservations and its history is kept. A room with pending or confirmed bookings cannot be archived until they are completed, cancelled or rejected.", confirmLabel: "Archive room" });
            if (!answer.confirmed) return;
            await api("/api/owner/rooms/" + encodeURIComponent(button.dataset.roomArchive), { method: "DELETE" });
            await loadRooms();
            showToast("Room archived.");
            return;
        }
        if (button.hasAttribute("data-booking-action")) { await transitionBooking(button.dataset.booking, button.dataset.bookingAction); return; }
        if (button.hasAttribute("data-booking-page")) { await loadBookings(Number(button.dataset.bookingPage)); return; }
        if (button.id === "bookingFilterBtn") { await loadBookings(1); return; }
        if (button.id === "previousMonth" || button.id === "nextMonth") {
            const [year, month] = state.availabilityMonth.split("-").map(Number);
            const delta = button.id === "previousMonth" ? -1 : 1;
            const date = new Date(Date.UTC(year, month - 1 + delta, 1));
            state.availabilityMonth = date.toISOString().slice(0, 7);
            await loadAvailability();
            return;
        }
        if (button.hasAttribute("data-block-remove")) {
            const answer = await confirmAction({ title: "Reopen these dates?", description: "This removes the manual availability block. Existing bookings are not changed.", confirmLabel: "Reopen dates" });
            if (!answer.confirmed) return;
            await api("/api/owner/availability-blocks/" + encodeURIComponent(button.dataset.blockRemove), { method: "DELETE" });
            await loadAvailability();
            showToast("Dates reopened.");
            return;
        }
        if (button.hasAttribute("data-owner-verification")) {
            const status = button.dataset.ownerVerification;
            const answer = await confirmAction({ title: (status === "verified" ? "Verify" : "Reject") + " this owner?", description: "Owner verification is separate from individual property approval.", confirmLabel: status === "verified" ? "Verify owner" : "Reject owner", reason: status === "rejected", reasonPlaceholder: "Reason for rejection" });
            if (!answer.confirmed) return;
            await api("/api/admin/owners/" + encodeURIComponent(button.dataset.owner) + "/verification", { method: "POST", body: { status, note: answer.reason } });
            await loadAdminOwners(); await loadAdminOverview();
            showToast("Owner status updated.");
            return;
        }
        if (button.hasAttribute("data-property-decision")) {
            const decision = button.dataset.propertyDecision;
            const action = MODERATION_ACTIONS[decision];
            if ($("#adminPropertyDialog").open) $("#adminPropertyDialog").close();
            const answer = await confirmAction({ title: action.title, description: action.description, confirmLabel: action.label, reason: Boolean(action.reason), reasonPlaceholder: "Reason for this moderation decision", deferClose: state.isAdmin });
            if (!answer.confirmed) return;
            try {
                await api("/api/admin/properties/" + encodeURIComponent(button.dataset.property) + "/decision", { method: "POST", body: { decision, note: answer.reason, expectedUpdatedAt: button.dataset.updatedAt } });
                showToast(action.done, false, { persistent: true });
            } finally {
                closeDeferredActionDialog();
                await Promise.all([loadAdminProperties(), loadAdminProperties("review_queue", "adminPendingList"), loadAdminProperties("published", "adminApprovedList"), loadAdminProperties("rejected", "adminRejectedList"), loadAdminOverview()]);
            }
            return;
        }
        if (button.hasAttribute("data-set-primary")) {
            const [kind, index] = button.dataset.setPrimary.split(":");
            if (kind === "property") state.propertyPrimaryIndex = Number(index); else state.roomPrimaryIndex = Number(index);
            renderQueuedImages(kind);
            return;
        }
        if (button.hasAttribute("data-remove-queued")) {
            const [kind, indexValue] = button.dataset.removeQueued.split(":");
            const files = kind === "property" ? state.propertyFiles : state.roomFiles;
            const index = Number(indexValue);
            URL.revokeObjectURL(files[index].preview);
            files.splice(index, 1);
            if (kind === "property") state.propertyPrimaryIndex = Math.min(state.propertyPrimaryIndex, Math.max(0, files.length - 1));
            else state.roomPrimaryIndex = Math.min(state.roomPrimaryIndex, Math.max(0, files.length - 1));
            renderQueuedImages(kind);
            return;
        }
        if (button.hasAttribute("data-image-delete")) {
            const [kind, parentId, imageId] = button.dataset.imageDelete.split(":");
            await removeImage(kind, parentId, imageId);
            return;
        }
        if (button.hasAttribute("data-image-primary")) {
            const [kind, parentId, imageId] = button.dataset.imagePrimary.split(":");
            await setCoverImage(kind, parentId, imageId);
        }
    }

    function handleFileChange(kind, input) {
        const files = Array.from(input.files || []);
        const maxCount = kind === "property" ? 8 : 5;
        const maxSize = 4 * 1024 * 1024;
        if (files.length > maxCount) { showAlert("Choose at most " + maxCount + " images at a time.", "error"); input.value = ""; return; }
        for (const file of files) {
            if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > maxSize) {
                showAlert("Use JPEG, PNG, or WebP files up to 4 MB each.", "error"); input.value = ""; return;
            }
        }
        const stored = files.map(file => ({ file, preview: URL.createObjectURL(file) }));
        if (kind === "property") { state.propertyFiles.push(...stored); if (state.propertyFiles.length === stored.length) state.propertyPrimaryIndex = 0; }
        else { state.roomFiles.push(...stored); if (state.roomFiles.length === stored.length) state.roomPrimaryIndex = 0; }
        renderQueuedImages(kind);
        input.value = "";
    }

    async function submitLogin(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        const button = form.querySelector("button[type=submit]");
        button.disabled = true;
        showAuthMessage("");
        try {
            const result = await api("/api/auth/login", { method: "POST", body: { email: data.get("email"), password: data.get("password") } });
            showWorkspace(result.user);
        } catch (error) { showAuthMessage(error.message); }
        finally { button.disabled = false; }
    }

    async function submitRegistration(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        if (data.get("password") !== data.get("confirmPassword")) { showAuthMessage("Passwords do not match."); return; }
        const button = form.querySelector("button[type=submit]");
        button.disabled = true;
        showAuthMessage("");
        try {
            const result = await api("/api/auth/register-owner", { method: "POST", body: {
                fullName: data.get("fullName"), businessName: data.get("businessName"), email: data.get("email"), phone: data.get("phone"), password: data.get("password")
            } });
            form.reset();
            showWorkspace(result.user);
            showAlert("Owner account created. Verification is pending; you can start a property draft now.", "success");
        } catch (error) { showAuthMessage(error.message); }
        finally { button.disabled = false; }
    }

    async function submitProfile(event) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        try {
            const result = await api("/api/owner/profile", { method: "POST", body: {
                fullName: data.get("fullName"), businessName: data.get("businessName"), email: data.get("email"), phone: data.get("phone")
            } });
            state.user = result.user;
            updateVerification(state.user);
            $("#accountName").textContent = state.user.fullName;
            $("#accountAvatar").textContent = state.user.fullName.charAt(0).toUpperCase();
            showToast("Profile updated.");
        } catch (error) { handleWorkspaceError(error); }
    }

    async function submitAdminProfile(event) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        try {
            const result = await api("/api/admin/profile", { method: "POST", body: {
                fullName: data.get("fullName"), email: data.get("email"), phone: data.get("phone")
            } });
            state.user = result.user;
            $("#accountName").textContent = state.user.fullName;
            $("#accountAvatar").textContent = (state.user.fullName || "A").charAt(0).toUpperCase();
            showToast("Administrator profile updated.");
        } catch (error) { handleWorkspaceError(error); }
    }

    async function submitAdminPassword(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        if (data.get("newPassword") !== data.get("confirmPassword")) { showAlert("New passwords do not match.", "error"); return; }
        try {
            await api("/api/admin/password", { method: "POST", body: { currentPassword: data.get("currentPassword"), newPassword: data.get("newPassword") } });
            form.reset();
            showToast("Administrator password changed. Other sessions were revoked.");
        } catch (error) { handleWorkspaceError(error); }
    }

    async function submitPassword(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        if (data.get("newPassword") !== data.get("confirmPassword")) { showAlert("New passwords do not match.", "error"); return; }
        try {
            await api("/api/owner/password", { method: "POST", body: { currentPassword: data.get("currentPassword"), newPassword: data.get("newPassword") } });
            form.reset();
            showToast("Password changed. Other signed-in sessions were revoked.");
        } catch (error) { handleWorkspaceError(error); }
    }

    async function submitBlock(event) {
        event.preventDefault();
        const form = event.currentTarget;
        await withFormLock(form, () => persistBlock(form));
    }

    async function persistBlock(form) {
        const data = new FormData(form);
        const roomId = data.get("roomId");
        const startDate = data.get("startDate");
        if (data.get("endDate") <= startDate) { showAlert("The end date must be after the start date.", "error"); return; }
        try {
            await api("/api/owner/availability-blocks", { method: "POST", body: {
                roomId, startDate, endDate: data.get("endDate"),
                unitsBlocked: Number(data.get("unitsBlocked")), reason: data.get("reason")
            } });
        } catch (error) {
            // The form is left untouched so the owner can correct it.
            showAlert("The dates were not blocked. " + error.message, "error");
            return;
        }
        form.reset();
        form.elements.roomId.value = roomId;
        // Show the month and room that were just blocked.
        state.availabilityMonth = startDate.slice(0, 7);
        if ($("#calendarRoomSelect").value) $("#calendarRoomSelect").value = roomId;
        if (await loadAvailability()) showToast("Dates blocked. The calendar is up to date.");
        else showToast("Dates blocked, but the calendar could not refresh. Reopen this page to see them.");
    }

    async function submitReviewReply(event) {
        const form = event.target.closest("form[data-review-reply]");
        if (!form) return false;
        event.preventDefault();
        const data = new FormData(form);
        try {
            await api("/api/owner/reviews/" + encodeURIComponent(form.dataset.reviewReply) + "/reply", { method: "POST", body: { response: data.get("response") } });
            await loadReviews();
            showToast("Review response saved.");
        } catch (error) { handleWorkspaceError(error); }
        return true;
    }

    async function submitPropertyDestination(event) {
        if (event.target.id !== "propertyDestination") return;
        const option = event.target.selectedOptions[0];
        if (!option || !option.value) return;
        const form = $("#propertyForm");
        form.elements.province.value = option.dataset.province || "";
        form.elements.district.value = option.dataset.district || "";
    }

    async function init() {
        document.addEventListener("click", event => handleClick(event).catch(handleWorkspaceError));
        $("#loginForm").addEventListener("submit", submitLogin);
        $("#registerForm").addEventListener("submit", submitRegistration);
        $("#propertyForm").addEventListener("submit", event => saveProperty(event).catch(handleWorkspaceError));
        $("#roomForm").addEventListener("submit", event => submitRoom(event).catch(handleWorkspaceError));
        $("#profileForm").addEventListener("submit", event => submitProfile(event).catch(handleWorkspaceError));
        $("#adminProfileForm").addEventListener("submit", event => submitAdminProfile(event).catch(handleWorkspaceError));
        $("#adminPasswordForm").addEventListener("submit", event => submitAdminPassword(event).catch(handleWorkspaceError));
        $("#passwordForm").addEventListener("submit", event => submitPassword(event).catch(handleWorkspaceError));
        $("#blockForm").addEventListener("submit", event => submitBlock(event).catch(handleWorkspaceError));
        $("#workspaceView").addEventListener("submit", event => submitReviewReply(event).catch(handleWorkspaceError));
        $("#propertyDestination").addEventListener("change", event => submitPropertyDestination(event));
        $("#propertyImages").addEventListener("change", event => handleFileChange("property", event.currentTarget));
        $("#roomImages").addEventListener("change", event => handleFileChange("room", event.currentTarget));
        $("#roomPropertySelect").addEventListener("change", () => { clearRoomForm(); loadRooms().catch(handleWorkspaceError); });
        $("#calendarRoomSelect").addEventListener("change", () => loadAvailability().catch(handleWorkspaceError));
        $("#adminPropertyStatus").addEventListener("change", () => loadAdminProperties().catch(handleWorkspaceError));
        $("#adminPropertyFilterBtn").addEventListener("click", () => loadAdminProperties().catch(handleWorkspaceError));
        $("#adminUserFilterBtn").addEventListener("click", () => loadAdminUsers().catch(handleWorkspaceError));
        $("#adminOwnerFilterBtn").addEventListener("click", () => loadAdminOwners().catch(handleWorkspaceError));
        $("#adminBookingFilterBtn").addEventListener("click", () => loadAdminBookings(1).catch(handleWorkspaceError));
        $("#actionForm").addEventListener("submit", event => {
            if (event.submitter && event.submitter.value === "confirm") {
                const reason = $("#actionReason");
                if (reason.required && reason.value.trim().length < 3) { event.preventDefault(); reason.focus(); }
                else if ($("#actionDialog").dataset.deferClose === "true") {
                    event.preventDefault();
                    event.submitter.disabled = true;
                    event.submitter.textContent = "Processing…";
                    $("#actionDialog").dispatchEvent(new CustomEvent("deferred-confirm", { detail: { confirmed: true, reason: reason.value.trim() } }));
                }
            }
        });
        $("#blockForm").elements.startDate.min = today;
        $("#blockForm").elements.endDate.min = today;

        try {
            const result = await api("/api/auth/me");
            if (result.user) showWorkspace(result.user);
            else showAuth();
        } catch (error) {
            showAuth();
            showAuthMessage("Start the FlexiLodging server to use this workspace. See the project README for setup.");
        }
    }

    init();
})();
