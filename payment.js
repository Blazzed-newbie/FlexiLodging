"use strict";

(function () {
    const INTENT_KEY = "flexilodging.checkoutIntent.v1";
    const LAST_BOOKING_KEY = "flexilodging.lastConfirmedBooking";
    const params = new URLSearchParams(window.location.search);
    const requestedReference = params.get("reference") || "";
    const elements = {
        progress: document.getElementById("checkoutProgress"),
        loading: document.getElementById("checkoutLoading"),
        error: document.getElementById("checkoutError"),
        errorText: document.getElementById("checkoutErrorText"),
        checkout: document.getElementById("checkoutView"),
        form: document.getElementById("confirmBookingForm"),
        confirm: document.getElementById("confirmBookingButton"),
        message: document.getElementById("paymentMessage"),
        changeStay: document.getElementById("changeStayLink"),
        bookingStatus: document.getElementById("bookingStatus"),
        propertyImage: document.getElementById("propertyImage"),
        propertyPlaceholder: document.getElementById("propertyPlaceholder"),
        propertyName: document.getElementById("propertyName"),
        propertyLocation: document.getElementById("propertyLocation"),
        dateRange: document.getElementById("dateRange"),
        nightCount: document.getElementById("nightCount"),
        roomName: document.getElementById("roomName"),
        guestCount: document.getElementById("guestCount"),
        rateLabel: document.getElementById("rateLabel"),
        subtotal: document.getElementById("subtotal"),
        total: document.getElementById("bookingTotal"),
        confirmation: document.getElementById("confirmationView"),
        confirmationReference: document.getElementById("confirmationReference"),
        confirmationBookingStatus: document.getElementById("confirmationBookingStatus"),
        confirmationPaymentStatus: document.getElementById("confirmationPaymentStatus"),
        confirmationImage: document.getElementById("confirmationImage"),
        confirmationPlaceholder: document.getElementById("confirmationPlaceholder"),
        confirmationPropertyName: document.getElementById("confirmationPropertyName"),
        confirmationLocation: document.getElementById("confirmationLocation"),
        confirmationCustomer: document.getElementById("confirmationCustomer"),
        confirmationCheckIn: document.getElementById("confirmationCheckIn"),
        confirmationCheckOut: document.getElementById("confirmationCheckOut"),
        confirmationGuests: document.getElementById("confirmationGuests"),
        confirmationRoom: document.getElementById("confirmationRoom"),
        confirmationTotal: document.getElementById("confirmationTotal"),
        confirmationNote: document.getElementById("confirmationNote"),
        qrPanel: document.getElementById("qrPanel"),
        qrImage: document.getElementById("qrImage"),
        qrPayee: document.getElementById("qrPayee"),
        qrTitle: document.getElementById("qrTitle"),
        qrRate: document.getElementById("qrRate"),
        qrForm: document.getElementById("qrForm"),
        qrReference: document.getElementById("qrReference"),
        qrSubmit: document.getElementById("qrSubmit"),
        qrMessage: document.getElementById("qrMessage"),
        qrNotice: document.getElementById("qrNotice"),
        paymentNotice: document.getElementById("paymentNotice"),
        bookingInrRow: document.getElementById("bookingInrRow"),
        bookingInr: document.getElementById("bookingInr"),
        confirmationCheck: document.getElementById("confirmationCheck"),
        confirmationEyebrow: document.getElementById("confirmationEyebrow"),
        confirmationTitle: document.getElementById("confirmationTitle"),
        confirmationLead: document.getElementById("confirmationLead"),
        paymentToast: document.getElementById("paymentToast"),
        viewTrips: document.getElementById("viewMyTripsButton"),
        viewProperty: document.getElementById("viewPropertyButton")
    };
    let intent = null;
    let quote = null;
    let currentBooking = null;
    let submitting = false;
    let paymentTimer = 0;
    let toastTimer = 0;

    function money(value) {
        const amount = Number(value);
        if (!Number.isFinite(amount)) return "—";
        return "NPR " + Math.round(amount).toLocaleString("en-IN");
    }

    function dateLabel(value) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ""))) return "—";
        return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
            .format(new Date(value + "T00:00:00.000Z"));
    }

    function api(path, options) {
        return fetch(path, { credentials: "same-origin", ...options }).catch(function () {
            throw new Error("We couldn’t reach FlexiLodging. Check your connection and try again.");
        }).then(async function (response) {
            let result = {};
            try { result = await response.json(); } catch {}
            if (!response.ok) {
                const error = new Error(result.error || "We couldn’t complete that request.");
                error.status = response.status;
                throw error;
            }
            return result;
        });
    }

    function jsonOptions(method, body) {
        return { method: method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
    }

    function showError(message) {
        elements.loading.classList.add("hidden");
        elements.checkout.classList.add("hidden");
        elements.confirmation.classList.add("hidden");
        elements.progress.classList.add("hidden");
        elements.error.classList.remove("hidden");
        elements.errorText.textContent = message;
    }

    function setImage(imageNode, placeholderNode, item) {
        const photo = window.FlexiLodgingSite.listingPhoto(item) || {};
        const url = photo.image;
        imageNode.hidden = true;
        imageNode.removeAttribute("src");
        placeholderNode.hidden = false;
        if (!url) return;
        imageNode.alt = photo.imageAlt || "";
        imageNode.onload = function () { imageNode.hidden = false; placeholderNode.hidden = true; };
        imageNode.onerror = function () { imageNode.hidden = true; placeholderNode.hidden = false; };
        imageNode.src = url;
    }

    function rupees(value) {
        return "₹" + Number(value).toLocaleString("en-IN", { maximumFractionDigits: 2 });
    }

    // Real hotels that have not joined the site are booked as part of the college project only.
    function projectNotice(item) {
        return "FlexiLodging is a college project. Your payment goes to " + ((item.payment && item.payment.payeeName) || "the project owner") + ", who made this site" +
            (item.projectListing ? ", not to the hotel, and no room is reserved with the hotel." : ".");
    }

    function applyWording(item) {
        document.querySelectorAll("[data-project-text], [data-qr-text]").forEach(function (node) {
            if (item.payment && node.dataset.qrText) node.textContent = node.dataset.qrText;
            else if (item.projectListing && node.dataset.projectText) node.textContent = node.dataset.projectText;
        });
        if (item.payment) elements.paymentNotice.textContent = projectNotice(item);
    }

    const PAYMENT_VIEWS = {
        awaiting_payment: { check: "₹", eyebrow: "BOOKING SAVED", title: "Scan the QR to pay.", lead: "Your booking is in My Trips. It is confirmed once your payment is received.", badge: "Waiting for payment" },
        submitted: { check: "…", eyebrow: "REFERENCE SENT", title: "We’re checking your payment.", lead: "You’ll get a notification here and an email when it is marked as received. You can close this page; your booking is in My Trips.", badge: "Checking payment" },
        not_received: { check: "!", eyebrow: "PAYMENT NOT FOUND", title: "We couldn’t find your payment.", lead: "", badge: "Payment not found" },
        received: { check: "✓", eyebrow: "PAYMENT RECEIVED", title: "Your payment is received.", lead: "Your booking is confirmed and saved in My Trips.", badge: "Payment received" }
    };

    function renderPayment(booking) {
        const payment = booking.payment;
        const view = PAYMENT_VIEWS[payment.status];
        const open = booking.bookingStatus === "pending" && payment.status !== "received";
        const closed = !open && payment.status !== "received";
        elements.confirmationCheck.textContent = closed ? "!" : view.check;
        elements.confirmationEyebrow.textContent = closed ? "BOOKING " + String(booking.bookingStatus).toUpperCase() : view.eyebrow;
        elements.confirmationTitle.textContent = closed ? "This booking is " + booking.bookingStatus + "." : view.title;
        elements.confirmationLead.textContent = closed ? "No payment is needed." + (payment.status === "submitted" ? " If you already paid, contact " + (payment.payeeName || "the project owner") + " about a refund." : "") :
            payment.status === "not_received" ? payment.note + " Check the reference in your payment app and send it again." : view.lead;
        elements.confirmationPaymentStatus.textContent = view.badge;
        elements.confirmationNote.textContent = (payment.status === "received" ? rupees(payment.receivedInr) + " received. Reference " + payment.payerReference + ". " +
            (payment.emailStatus === "sent" ? "An email was sent to " + booking.customerEmail + ". " : "") :
            payment.status === "submitted" ? "Reference sent: " + payment.payerReference + ". " : "") + projectNotice(booking);
        // The QR stays hidden if payments were switched off after this booking was made.
        const canPay = open && payment.qrImage && payment.status !== "submitted";
        elements.qrPanel.classList.toggle("hidden", !canPay);
        if (canPay) {
            elements.qrImage.src = payment.qrImage;
            elements.qrPayee.textContent = payment.payeeName + " · " + payment.upiId;
            elements.qrTitle.textContent = rupees(payment.amountInr);
            elements.qrRate.textContent = money(booking.totalAmount) + " at NPR " + payment.nprPerInr + " = ₹1. UPI pays in Indian rupees.";
            elements.qrNotice.textContent = projectNotice(booking);
            if (!elements.qrReference.value && payment.payerReference) elements.qrReference.value = payment.payerReference;
        }
        window.clearTimeout(paymentTimer);
        // After "received", one more look picks up whether the email went out.
        if (open || payment.status === "received" && !payment.emailStatus) paymentTimer = window.setTimeout(checkPayment, 5000);
    }

    // The customer may be typing a reference, so the page is redrawn only when something changed.
    async function checkPayment() {
        const before = currentBooking;
        try {
            const latest = (await api("/api/traveller/bookings/" + encodeURIComponent(before.bookingReference) + "/confirmation")).confirmation;
            if (currentBooking !== before) return;
            if (latest.updatedAt !== before.updatedAt || latest.paymentStatus !== before.paymentStatus || latest.payment.emailStatus !== before.payment.emailStatus) {
                renderConfirmation(latest);
                if (latest.paymentStatus === "qr_received" && before.paymentStatus !== "qr_received") showToast("Payment received. Your booking is confirmed.");
                if (latest.paymentStatus === "qr_not_received") showToast("Payment not found. Please check your reference.");
                return;
            }
        } catch {}
        if (currentBooking === before) paymentTimer = window.setTimeout(checkPayment, 5000);
    }

    function showToast(message) {
        elements.paymentToast.textContent = message;
        elements.paymentToast.classList.add("show");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(function () { elements.paymentToast.classList.remove("show"); }, 6000);
    }

    function renderQuote(data) {
        quote = data;
        applyWording(data);
        elements.loading.classList.add("hidden");
        elements.error.classList.add("hidden");
        elements.confirmation.classList.add("hidden");
        elements.checkout.classList.remove("hidden");
        elements.propertyName.textContent = data.propertyName || "Your stay";
        elements.propertyLocation.textContent = data.location || "Nepal";
        elements.propertyPlaceholder.textContent = String(data.propertyName || "F").trim().charAt(0).toUpperCase() || "F";
        setImage(elements.propertyImage, elements.propertyPlaceholder, data);
        elements.dateRange.textContent = dateLabel(data.checkIn) + " – " + dateLabel(data.checkOut);
        elements.nightCount.textContent = Number(data.nights) + (Number(data.nights) === 1 ? " night" : " nights");
        elements.roomName.textContent = [data.roomName, data.roomType].filter(Boolean).join(" · ") || "Selected room";
        elements.guestCount.textContent = Number(data.guests) + (Number(data.guests) === 1 ? " guest" : " guests") + " · " +
            Number(data.roomCount) + (Number(data.roomCount) === 1 ? " room" : " rooms");
        elements.rateLabel.textContent = money(data.nightlyPriceNpr) + " × " + Number(data.nights) +
            (Number(data.nights) === 1 ? " night" : " nights") + " × " + Number(data.roomCount) +
            (Number(data.roomCount) === 1 ? " room" : " rooms");
        elements.subtotal.textContent = money(data.subtotalNpr);
        elements.total.textContent = money(data.totalAmount);
        elements.bookingInrRow.classList.toggle("hidden", !data.payment);
        if (data.payment) elements.bookingInr.textContent = rupees(data.payment.amountInr);
        elements.bookingStatus.textContent = "Available";
        elements.bookingStatus.classList.add("is-confirmed");
        elements.confirm.disabled = false;
    }

    // Keeps the traveller's selection on screen when it cannot be booked, with a way to change it.
    function renderUnbookable(property, room, message) {
        const nights = nightsBetween(intent.checkinDate, intent.checkoutDate);
        const units = room ? roomsNeeded(room) : 1;
        const price = room ? Number(room.nightlyPriceNpr) : NaN;
        renderQuote({
            propertyName: property.name,
            location: [property.municipality, property.district, property.destinationName, property.province].filter(Boolean).join(", "),
            projectListing: property.projectListing, propertyId: property.id, destinationId: property.destinationId, coverImage: property.coverImage, checkIn: intent.checkinDate, checkOut: intent.checkoutDate, nights: nights,
            roomName: room ? room.name : "No room available", roomType: room ? room.roomType : "", guests: guestTotal(), roomCount: units,
            nightlyPriceNpr: price, subtotalNpr: price * nights * units, totalAmount: price * nights * units
        });
        quote = null;
        elements.confirm.disabled = true;
        elements.bookingStatus.textContent = "Unavailable";
        elements.bookingStatus.classList.remove("is-confirmed");
        elements.message.textContent = message;
        elements.message.classList.add("is-error");
        elements.changeStay.href = "/index.html?property=" + encodeURIComponent(property.id);
        elements.changeStay.classList.remove("hidden");
    }

    function nightsBetween(checkIn, checkOut) {
        const nights = (Date.parse(checkOut + "T00:00:00Z") - Date.parse(checkIn + "T00:00:00Z")) / 86400000;
        return Number.isInteger(nights) && nights > 0 ? nights : 0;
    }

    function guestTotal() {
        return Number(intent.adults) + Number(intent.children || 0);
    }

    function roomsNeeded(room) {
        return Math.max(1, Math.ceil(Number(intent.adults) / Math.max(1, Number(room.maxAdults))));
    }

    function renderConfirmation(booking) {
        currentBooking = booking;
        applyWording(booking);
        elements.loading.classList.add("hidden");
        elements.error.classList.add("hidden");
        elements.checkout.classList.add("hidden");
        elements.confirmation.classList.remove("hidden");
        elements.progress.querySelectorAll(".progress-step").forEach(function (step, index) {
            step.classList.toggle("is-active", index === 2);
            step.classList.toggle("is-complete", index < 2);
            if (index === 2) step.setAttribute("aria-current", "step");
            else step.removeAttribute("aria-current");
        });
        elements.confirmationReference.textContent = booking.bookingReference;
        elements.confirmationBookingStatus.textContent = titleCase(booking.bookingStatus || "confirmed");
        elements.confirmationPaymentStatus.textContent = booking.projectListing ? "No payment taken" : "Payment " + titleCase(booking.paymentStatus || "pending");
        elements.confirmationPropertyName.textContent = booking.propertyName || "Your stay";
        elements.confirmationLocation.textContent = booking.location || "Nepal";
        elements.confirmationCustomer.textContent = booking.customerName || "Customer";
        elements.confirmationCheckIn.textContent = dateLabel(booking.checkIn);
        elements.confirmationCheckOut.textContent = dateLabel(booking.checkOut);
        elements.confirmationGuests.textContent = Number(booking.guests) + (Number(booking.guests) === 1 ? " guest" : " guests");
        elements.confirmationRoom.textContent = [booking.roomName, booking.roomType].filter(Boolean).join(" · ") || "Selected room";
        elements.confirmationTotal.textContent = money(booking.totalAmount);
        elements.confirmationNote.textContent = booking.projectListing
            ? "The price is a project price, not the hotel’s own rate. To stay there for real, contact the hotel directly."
            : booking.paymentStatus === "pending"
            ? "Payment status is pending. Pay your host at the property; no online payment was collected."
            : "Pay your host at the property. No online payment was collected.";
        if (booking.payment) renderPayment(booking);
        elements.confirmationPlaceholder.textContent = String(booking.propertyName || "F").trim().charAt(0).toUpperCase() || "F";
        setImage(elements.confirmationImage, elements.confirmationPlaceholder, booking);
        elements.viewTrips.onclick = function () { window.location.assign("/index.html?view=trips"); };
        elements.viewProperty.onclick = function () {
            window.location.assign("/index.html?property=" + encodeURIComponent(booking.propertyId));
        };
    }

    function titleCase(value) {
        return String(value || "").replace(/_/g, " ").replace(/\b\w/g, function (letter) { return letter.toUpperCase(); });
    }

    async function loadQuote(checkoutIntent) {
        if (!checkoutIntent || !checkoutIntent.idempotencyKey || !(checkoutIntent.propertyId || checkoutIntent.roomId) ||
            !nightsBetween(checkoutIntent.checkinDate, checkoutIntent.checkoutDate) || !(Number(checkoutIntent.adults) > 0)) {
            throw new Error("Your checkout details are missing. Return to a property and choose Book Now again.");
        }
        const age = Date.now() - Number(checkoutIntent.createdAt || 0);
        if (!Number.isFinite(age) || age < 0 || age > 24 * 60 * 60 * 1000) {
            throw new Error("This checkout has expired. Return to the property and choose Book Now again.");
        }
        intent = checkoutIntent;
        if (intent.roomId && intent.roomCount) {
            try {
                renderQuote(await requestQuote());
                return;
            } catch (error) {
                if (!intent.propertyId || [401, 403].includes(error.status) || !error.status) throw error;
            }
        }

        const property = (await api("/api/public/properties/" + encodeURIComponent(intent.propertyId))).property;
        const rooms = property.rooms || [];
        const chosen = rooms.find(function (room) { return room.id === intent.roomId; });
        // A room picked by the traveller is never swapped; otherwise try the cheapest room that fits, then the next.
        const candidates = intent.roomId ? (chosen ? [chosen] : []) : rooms.slice().sort(function (first, second) {
            const fits = function (room) { return roomsNeeded(room) <= Number(room.unitCount) ? 0 : 1; };
            return fits(first) - fits(second) || first.nightlyPriceNpr - second.nightlyPriceNpr;
        });
        let problem = intent.roomId ? "The room you selected is no longer offered. Choose another room." : "This property has no rooms open for booking right now.";
        for (let index = 0; index < candidates.length; index++) {
            const selection = { roomId: candidates[index].id, roomCount: roomsNeeded(candidates[index]) };
            try {
                const result = await requestQuote(selection);
                Object.assign(intent, selection);
                try { sessionStorage.setItem(INTENT_KEY, JSON.stringify(intent)); } catch {}
                renderQuote(result);
                return;
            } catch (error) {
                if ([401, 403].includes(error.status) || !error.status) throw error;
                if (index === 0) problem = error.message;
            }
        }
        renderUnbookable(property, candidates[0], problem);
    }

    async function requestQuote(selection) {
        const room = selection || intent;
        const result = await api("/api/traveller/booking-quote", jsonOptions("POST", {
            roomId: room.roomId,
            checkinDate: intent.checkinDate,
            checkoutDate: intent.checkoutDate,
            roomCount: room.roomCount,
            adults: intent.adults,
            children: intent.children
        }));
        return result.quote;
    }

    // Selection passed by the page that was clicked. Anything unreadable counts as missing.
    function readSelection(key) {
        try {
            const stored = JSON.parse(sessionStorage.getItem(key) || "null");
            if (stored && typeof stored === "object") return stored;
        } catch {}
        try {
            const value = JSON.parse(new URLSearchParams(window.location.hash.slice(1)).get("checkout") || "null");
            return value && typeof value === "object" ? value : null;
        } catch {
            return null;
        }
    }

    async function loadConfirmation(reference) {
        if (!reference) return false;
        const result = await api("/api/traveller/bookings/" + encodeURIComponent(reference) + "/confirmation");
        renderConfirmation(result.confirmation);
        return true;
    }

    elements.form.addEventListener("submit", async function (event) {
        event.preventDefault();
        if (submitting || !intent || !quote) return;
        submitting = true;
        elements.confirm.disabled = true;
        elements.confirm.querySelector("span:first-child").textContent = quote.payment ? "Saving booking…" : "Confirming booking…";
        elements.message.textContent = "Rechecking availability and saving your booking…";
        elements.message.classList.remove("is-error");
        try {
            const result = await api("/api/traveller/bookings", jsonOptions("POST", {
                roomId: intent.roomId,
                checkinDate: intent.checkinDate,
                checkoutDate: intent.checkoutDate,
                roomCount: intent.roomCount,
                adults: intent.adults,
                children: intent.children,
                idempotencyKey: intent.idempotencyKey,
                paymentMethod: quote.payment ? quote.payment.method : "pay_at_property"
            }));
            try {
                sessionStorage.setItem(LAST_BOOKING_KEY, result.booking.bookingReference);
                sessionStorage.removeItem(INTENT_KEY);
            } catch {}
            renderConfirmation(result.booking);
        } catch (error) {
            elements.confirm.disabled = false;
            elements.confirm.querySelector("span:first-child").textContent = quote.payment ? "Save booking and pay" : "Confirm Booking";
            elements.message.textContent = error.message;
            elements.message.classList.add("is-error");
            elements.message.scrollIntoView({ behavior: "smooth", block: "nearest" });
        } finally {
            submitting = false;
        }
    });

    elements.qrForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        if (elements.qrSubmit.disabled) return;
        elements.qrSubmit.disabled = true;
        elements.qrMessage.textContent = "";
        elements.qrMessage.classList.remove("is-error");
        try {
            const result = await api("/api/traveller/bookings/" + encodeURIComponent(currentBooking.bookingReference) + "/payment-reference",
                jsonOptions("POST", { reference: elements.qrReference.value }));
            renderConfirmation(result.booking);
            window.scrollTo({ top: 0, behavior: "smooth" });
        } catch (error) {
            elements.qrMessage.textContent = error.message;
            elements.qrMessage.classList.add("is-error");
        } finally {
            elements.qrSubmit.disabled = false;
        }
    });

    (async function init() {
        try {
            if (requestedReference) {
                await loadConfirmation(requestedReference);
                return;
            }
            const checkoutIntent = readSelection(INTENT_KEY);
            let lastReference = "";
            try {
                lastReference = sessionStorage.getItem(LAST_BOOKING_KEY) || "";
            } catch {}
            if (lastReference) {
                await loadConfirmation(lastReference);
                return;
            }
            if (checkoutIntent) {
                await loadQuote(checkoutIntent);
                return;
            }
            throw new Error("No booking details were found. Return to a property and choose Book Now.");
        } catch (error) {
            showError(error.status === 403 ? "Bookings need a traveller account. Sign in as a traveller to book this stay." : error.message);
        }
    }());
}());
