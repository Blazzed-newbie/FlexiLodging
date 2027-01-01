"use strict";

// Real hotels shown on FlexiLodging. Names, addresses, phone numbers and map positions come from the sources in SOURCES.md.
// They have not joined FlexiLodging, so they are kept under one in-house account, are never shown as approved by their
// owner, and are booked at a project price that is not the hotel's own rate.

const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { transaction } = require("./database");

const OWNER_ID = "flexilodging-hotels";
const OWNER_EMAIL = "hotels@flexilodging.test";
const ROOMS_PER_HOTEL = 5;
const GUESTS_PER_ROOM = 2;
const PROJECT_PRICE_NPR = { Hotel: 5000, Resort: 8000, Guesthouse: 3000, Lodge: 4000 };

// Website is left out when it could not be opened and checked. Photo is the file in hotel-photos/, with the page it came from.
const HOTELS = [
    { id: "yak-and-yeti", destinationId: "kathmandu", name: "Hotel Yak & Yeti", type: "Hotel", latitude: 27.711536, longitude: 85.31987, town: "Kathmandu", address: "Durbar Marg", phone: "+977 1-4248999", website: "https://yakandyeti.com/", description: "Hotel on Durbar Marg in the centre of Kathmandu.", photo: {"file": "yak-and-yeti.jpg", "credit": "yakandyeti.com", "source": "https://yakandyeti.com/"} },
    { id: "kathmandu-guest-house", destinationId: "kathmandu", name: "Kathmandu Guest House", type: "Hotel", latitude: 27.715221, longitude: 85.309486, town: "Kathmandu", address: "Saatghumti-16, Thamel", phone: "+977 1-4700800", website: "https://ktmgh.com/", description: "Heritage hotel in Thamel, run by KGH Group.", photo: {"file": "kathmandu-guest-house.jpg", "credit": "ktmgh.com", "source": "https://ktmgh.com/"} },
    { id: "hotel-tibet", destinationId: "kathmandu", name: "Hotel Tibet", type: "Hotel", latitude: 27.719852, longitude: 85.320564, town: "Kathmandu", address: "Lazimpat", phone: "+977 1-4529085", website: "https://hotel-tibet.com/", description: "Hotel in Lazimpat, Kathmandu.", photo: {"file": "hotel-tibet.jpg", "credit": "hotel-tibet.com", "source": "https://hotel-tibet.com/"} },
    { id: "hotel-vajra", destinationId: "kathmandu", name: "Hotel Vajra", type: "Hotel", latitude: 27.712263, longitude: 85.299896, town: "Kathmandu", address: "Bijeswari, Swayambhu", phone: "+977 1-5371545", website: "https://hotelvajra.com/", description: "Brick hotel around a tree-lined courtyard in Bijeswari, near Swayambhu.", photo: {"file": "hotel-vajra.jpg", "credit": "hotelvajra.com", "source": "https://hotelvajra.com/"} },
    { id: "shangri-la-kathmandu", destinationId: "kathmandu", name: "Hotel Shangri-La, Kathmandu", type: "Hotel", latitude: 27.725328, longitude: 85.322289, town: "Kathmandu", address: "Lazimpat Road, Lazimpat", phone: "+977 1-4412999", description: "Hotel on Lazimpat Road in Kathmandu." },
    { id: "fish-tail-lodge", destinationId: "pokhara", name: "Fish Tail Lodge", type: "Hotel", latitude: 28.200966, longitude: 83.963898, town: "Pokhara", address: "Lakeside Road", phone: "+977 61-455071", website: "https://fishtail-lodge.com/", description: "Lodge beside Phewa Lake in Pokhara, with a swimming pool.", photo: {"file": "fish-tail-lodge.jpg", "credit": "fishtail-lodge.com", "source": "https://fishtail-lodge.com/"} },
    { id: "waterfront-resort", destinationId: "pokhara", name: "Waterfront Resort", type: "Resort", latitude: 28.221794, longitude: 83.951607, town: "Pokhara", address: "Lakeside Road", phone: "+977 980-1166303", website: "https://ktmgh.com/wfresort/waterfront/", description: "Resort by KGH Group on the northern shore of Phewa Lake, with a garden and pool.", photo: {"file": "waterfront-resort.jpg", "credit": "ktmgh.com", "source": "https://ktmgh.com/wfresort/waterfront/"} },
    { id: "temple-bell", destinationId: "pokhara", name: "Temple Bell Boutique Hotel & Spa", type: "Hotel", latitude: 28.211866, longitude: 83.960518, town: "Pokhara", address: "Street No. 17, Lakeside", phone: "+977 985-6068668", website: "https://www.templebellnepal.com/", description: "Boutique hotel in Lakeside built around a courtyard pool.", photo: {"file": "temple-bell.jpg", "credit": "templebellnepal.com", "source": "https://www.templebellnepal.com/"} },
    { id: "lake-view-resort", destinationId: "pokhara", name: "Lake View Resort", type: "Resort", latitude: 28.204771, longitude: 83.962257, town: "Pokhara", address: "126 Main Street, Lakeside", phone: "+977 61-451477", website: "https://www.lakeviewpokhara.com/", description: "Resort on the main street of Lakeside, Pokhara.", photo: {"file": "lake-view-resort.jpg", "credit": "lakeviewpokhara.com", "source": "https://www.lakeviewpokhara.com/"} },
    { id: "glacier-hotel", destinationId: "pokhara", name: "Glacier Hotel & Spa", type: "Hotel", latitude: 28.205908, longitude: 83.961296, town: "Pokhara", address: "Gaurighat, Lakeside", phone: "+977 61-453164", website: "https://glacierboutique.com/", description: "Hotel and spa at Gaurighat in Lakeside, Pokhara.", photo: {"file": "glacier-hotel.jpg", "credit": "glacierboutique.com", "source": "https://glacierboutique.com/"} },
    { id: "the-nanee", destinationId: "bhaktapur", name: "The Nanee", type: "Hotel", latitude: 27.67273, longitude: 85.4257, town: "Bhaktapur", address: "Itachhen 2", phone: "+977 1-5915110", website: "https://www.thenanee.com/", description: "Hotel at Itachhen in Bhaktapur’s old town.", photo: {"file": "the-nanee.jpg", "credit": "thenanee.com", "source": "https://www.thenanee.com/"} },
    { id: "hotel-bhadgaon", destinationId: "bhaktapur", name: "Hotel Bhadgaon", type: "Hotel", latitude: 27.66722, longitude: 85.42498, town: "Bhaktapur", address: "Barahisthan-4", phone: "+977 1-6620038", website: "https://www.hotelbhadgaon.com/", description: "Hotel at Barahisthan in Bhaktapur.", photo: {"file": "hotel-bhadgaon.jpg", "credit": "hotelbhadgaon.com", "source": "https://www.hotelbhadgaon.com/"} },
    { id: "hotel-heritage-bhaktapur", destinationId: "bhaktapur", name: "Hotel Heritage", type: "Hotel", latitude: 27.66745, longitude: 85.42487, town: "Bhaktapur", address: "Bhaktapur", phone: "+977 1-6611628", website: "https://hotelheritage.com.np/", description: "Hotel in Bhaktapur.", photo: {"file": "hotel-heritage-bhaktapur.jpg", "credit": "hotelheritage.com.np", "source": "https://hotelheritage.com.np/"} },
    { id: "swastik-guest-house", destinationId: "bhaktapur", name: "Swastik Guest House", type: "Guesthouse", latitude: 27.675564, longitude: 85.433716, town: "Bhaktapur", address: "Bekhal-10", phone: "+977 985-1000425", description: "Guest house at Bekhal in Bhaktapur." },
    { id: "hotel-himalaya", destinationId: "lalitpur", name: "Hotel Himalaya", type: "Hotel", latitude: 27.684113, longitude: 85.319191, town: "Lalitpur", address: "Sahid Shukra Marg", phone: "+977 1-5523900", website: "http://www.hotelhimalaya.com.np/", description: "Hotel about 2 km from Kathmandu city centre, with a pool and health club." },
    { id: "traditional-homes-swotha", destinationId: "lalitpur", name: "Traditional Homes – Swotha", type: "Guesthouse", latitude: 27.674395, longitude: 85.325722, town: "Lalitpur", address: "Swotha Square, Patan", phone: "+977 1-5451184", website: "https://www.traditionalhomes.com.np/", description: "Stay on Swotha Square, next to Patan Durbar Square.", photo: {"file": "traditional-homes-swotha.jpg", "credit": "traditionalhomes.com.np", "source": "https://www.traditionalhomes.com.np/"} },
    { id: "hotel-goodwill", destinationId: "lalitpur", name: "Hotel Goodwill", type: "Hotel", latitude: 27.667072, longitude: 85.326744, town: "Lalitpur", address: "Kanibahal", phone: "+977 1-5444520", website: "https://www.hotelgoodwill.com/", description: "Hotel at Kanibahal in Lalitpur, with a swimming pool.", photo: {"file": "hotel-goodwill.jpg", "credit": "hotelgoodwill.com", "source": "https://www.hotelgoodwill.com/"} },
    { id: "dev-guest-house", destinationId: "lalitpur", name: "Dev Guest House", type: "Guesthouse", latitude: 27.677835, longitude: 85.311195, town: "Lalitpur", address: "Jhamsikhel", phone: "+977 1-5528778", description: "Guest house in Jhamsikhel, Lalitpur." },
    { id: "club-himalaya", destinationId: "nagarkot", name: "Club Himalaya", type: "Resort", latitude: 27.71673, longitude: 85.52024, town: "Nagarkot", address: "Windy Hills", phone: "+977 1-6680080", website: "https://www.clubhimalaya.com/", description: "Resort by ACE Hotels at Windy Hills, with mountain-view balconies and an indoor pool.", photo: {"file": "club-himalaya.jpg", "credit": "clubhimalaya.com", "source": "https://www.clubhimalaya.com/"} },
    { id: "hotel-mystic-mountain", destinationId: "nagarkot", name: "Hotel Mystic Mountain", type: "Hotel", latitude: 27.69857, longitude: 85.52427, town: "Nagarkot", address: "Baluwapati", phone: "+977 1-5913205", website: "https://hotelmysticmountain.com/", district: "Kavrepalanchok", description: "Hotel at Baluwapati on the Nagarkot hills, with a swimming pool and jacuzzi.", photo: {"file": "hotel-mystic-mountain.jpg", "credit": "hotelmysticmountain.com", "source": "https://hotelmysticmountain.com/"} },
    { id: "peaceful-cottage", destinationId: "nagarkot", name: "Peaceful Cottage", type: "Hotel", latitude: 27.724092, longitude: 85.524605, town: "Nagarkot", address: "Nagarkot", phone: "+977 1-6680077", description: "Hotel with the Café du Mont restaurant in Nagarkot." },
    { id: "hotel-sunrise-view", destinationId: "nagarkot", name: "Hotel Sunrise View", type: "Hotel", latitude: 27.722086, longitude: 85.523529, town: "Nagarkot", address: "Nagarkot", description: "Hotel on the Nagarkot ridge." },
    { id: "green-mansions", destinationId: "chitwan", name: "Green Mansions Jungle Resort", type: "Resort", latitude: 27.58429, longitude: 84.47112, town: "Chitwan", address: "Badreni", phone: "+977 986-1520208", website: "https://www.greenmansionsresort.com/", description: "Jungle resort at Badreni offering jungle walks, jeep safaris and canoeing.", photo: {"file": "green-mansions.jpg", "credit": "greenmansionsresort.com", "source": "https://www.greenmansionsresort.com/"} },
    { id: "chautari-garden", destinationId: "chitwan", name: "Chautari Garden Resort", type: "Resort", latitude: 27.582569, longitude: 84.489853, town: "Sauraha", address: "Sauraha", phone: "+977 56-580198", website: "https://www.chautarigarden.com/", description: "Resort in Sauraha, beside Chitwan National Park.", photo: {"file": "chautari-garden.jpg", "credit": "chautarigarden.com", "source": "https://www.chautarigarden.com/"} },
    { id: "green-park-chitwan", destinationId: "chitwan", name: "Green Park Chitwan", type: "Resort", latitude: 27.591192, longitude: 84.485634, town: "Sauraha", address: "Tiger Point, Baghmara", phone: "+977 56-580510", description: "Resort at Baghmara, near Chitwan National Park." },
    { id: "hokke-lumbini", destinationId: "lumbini", name: "Hokke Hotel Lumbini", type: "Hotel", latitude: 27.49305, longitude: 83.27893, town: "Lumbini", address: "Sacred Garden area", phone: "+977 985-7023847", website: "https://hokkelumbini.com/", description: "Hotel with an ofuro bath and garden, within walking distance of the Mayadevi Temple.", photo: {"file": "hokke-lumbini.jpg", "credit": "hokkelumbini.com", "source": "https://hokkelumbini.com/"} },
    { id: "buddha-maya-gardens", destinationId: "lumbini", name: "Buddha Maya Gardens", type: "Resort", latitude: 27.462, longitude: 83.28249, town: "Lumbini", address: "Lumbini", phone: "+977 71-580220", website: "https://buddhamaya.com/", description: "Garden resort in Lumbini.", photo: {"file": "buddha-maya-gardens.jpg", "credit": "buddhamaya.com", "source": "https://buddhamaya.com/"} },
    { id: "hotel-peaceland", destinationId: "lumbini", name: "Hotel Peaceland", type: "Hotel", latitude: 27.47216, longitude: 83.28392, town: "Lumbini", address: "Lumbini Sanskritik Municipality-10", phone: "+977 985-7055584", website: "https://www.hotelpeaceland.com/", description: "Hotel near the Maya Devi Temple in Lumbini.", photo: {"file": "hotel-peaceland.jpg", "credit": "hotelpeaceland.com", "source": "https://www.hotelpeaceland.com/"} },
    { id: "shinta-mani-mustang", destinationId: "mustang", name: "Shinta Mani Mustang", type: "Resort", latitude: 28.781242, longitude: 83.717125, town: "Jomsom", address: "Gharapjhong-3", phone: "+977 980-1192031", website: "https://shintamanimustang.com/", description: "Resort at Jomsom in the Mustang valley.", photo: {"file": "shinta-mani-mustang.jpg", "credit": "shintamanimustang.com", "source": "https://shintamanimustang.com/"} },
    { id: "grand-shambala", destinationId: "mustang", name: "Hotel Grand Shambala", type: "Hotel", latitude: 28.815681, longitude: 83.86367, town: "Muktinath", address: "Ranipauwa, Muktinath-1", phone: "+977 985-1187371", website: "https://hotelgrandshambala.com/", description: "Hotel at Ranipauwa, the village below Muktinath temple.", photo: {"file": "grand-shambala.jpg", "credit": "hotelgrandshambala.com", "source": "https://hotelgrandshambala.com/"} },
    { id: "hotel-caravan", destinationId: "mustang", name: "Hotel Caravan", type: "Hotel", latitude: 28.815554, longitude: 83.862556, town: "Muktinath", address: "Ranipauwa", phone: "+977 984-1180075", description: "Hotel at Ranipauwa in Muktinath." },
    { id: "royal-mustang-resort", destinationId: "mustang", name: "Royal Mustang Resort", type: "Resort", latitude: 29.182116, longitude: 83.9534, town: "Lo Manthang", address: "Lo Manthang", phone: "+977 985-6033555", description: "Resort at Lo Manthang in Upper Mustang." },
    { id: "hotel-tanpopo", destinationId: "mustang", name: "Hotel Tanpopo", type: "Hotel", latitude: 28.752771, longitude: 83.686607, town: "Marpha", address: "Marpha-4", phone: "+977 69-400065", description: "Hotel in the village of Marpha." },
    { id: "hotel-yeti-manang", destinationId: "manang", name: "Hotel Yeti", type: "Hotel", latitude: 28.664463, longitude: 84.025085, town: "Manang", address: "Manang village", phone: "+977 985-1151971", description: "Hotel in Manang village on the Annapurna Circuit." },
    { id: "tilicho-hotel", destinationId: "manang", name: "Tilicho Hotel", type: "Hotel", latitude: 28.664431, longitude: 84.024597, town: "Manang", address: "Manang village", phone: "+977 984-6229768", description: "Hotel and restaurant in Manang village." },
    { id: "hotel-new-yak", destinationId: "manang", name: "Hotel New Yak", type: "Hotel", latitude: 28.656782, longitude: 84.040245, town: "Braga", address: "Braga", phone: "+977 986-3037943", description: "Hotel at Braga, just before Manang village." },
    { id: "the-old-inn", destinationId: "bandipur", name: "The Old Inn", type: "Hotel", latitude: 27.937794, longitude: 84.406593, town: "Bandipur", address: "Main Bazaar", phone: "+977 980-8882270", website: "https://rural-heritage.com/the-old-inn", description: "Historic inn on Bandipur’s main bazaar street, run by Rural Heritage.", photo: {"file": "the-old-inn.jpg", "credit": "rural-heritage.com", "source": "https://rural-heritage.com/the-old-inn"} },
    { id: "heritage-guest-house", destinationId: "bandipur", name: "Heritage Guest House", type: "Guesthouse", latitude: 27.937147, longitude: 84.405586, town: "Bandipur", address: "Bandipur Bazaar", phone: "+977 984-6055709", description: "Guest house and restaurant in Bandipur." },
    { id: "hotel-rock-and-mud", destinationId: "ghandruk", name: "Hotel Rock & Mud", type: "Hotel", latitude: 28.378571, longitude: 83.808571, town: "Ghandruk", address: "Annapurna-11", phone: "+977 985-6058006", website: "https://hotelrockandmud.com/", description: "Hotel with an inner courtyard in Ghandruk village.", photo: {"file": "hotel-rock-and-mud.jpg", "credit": "hotelrockandmud.com", "source": "https://hotelrockandmud.com/"} },
    { id: "ghandruk-eco-lodge", destinationId: "ghandruk", name: "Ghandruk Village Eco Lodge", type: "Lodge", latitude: 28.376192, longitude: 83.807159, town: "Ghandruk", address: "Ghandruk village", phone: "+977 985-6029692", description: "Lodge in Ghandruk village." },
    { id: "hotel-milan-ghandruk", destinationId: "ghandruk", name: "Hotel Milan", type: "Hotel", latitude: 28.375626, longitude: 83.80822, town: "Ghandruk", address: "Ghandruk village", phone: "+977 984-6754188", description: "Hotel in Ghandruk village." },
    { id: "annapurna-guesthouse", destinationId: "ghandruk", name: "Annapurna Guesthouse", type: "Guesthouse", latitude: 28.377134, longitude: 83.807526, town: "Ghandruk", address: "Ghandruk village", phone: "+977 984-6355873", description: "Guesthouse and restaurant in Ghandruk village." },
    { id: "dwarikas-resort", destinationId: "dhulikhel", name: "The Dwarika’s Resort", type: "Resort", latitude: 27.615259, longitude: 85.570961, town: "Dhulikhel", address: "Resort Marg", phone: "+977 11-490612", website: "http://dwarikas-dhulikhel.com/", description: "Resort in the hills of Dhulikhel." },
    { id: "mirabel-resort", destinationId: "dhulikhel", name: "Mirabel Resort Hotel", type: "Resort", latitude: 27.623388, longitude: 85.552696, town: "Dhulikhel", address: "Araniko Highway", phone: "+977 11-490972", description: "Resort hotel on the Araniko Highway in Dhulikhel." },
    { id: "mount-princess", destinationId: "dhulikhel", name: "Mount Princess Hotel", type: "Hotel", latitude: 27.617941, longitude: 85.555946, town: "Dhulikhel", address: "Araniko Highway, Dhulikhel Bus Park", phone: "+977 985-1214627", website: "https://www.mountprincess.com/", description: "Hotel by the bus park on the Araniko Highway in Dhulikhel.", photo: {"file": "mount-princess.jpg", "credit": "mountprincess.com", "source": "https://www.mountprincess.com/"} },
    { id: "summit-hotel-ilam", destinationId: "ilam", name: "Summit Hotel Ilam", type: "Hotel", latitude: 26.911585, longitude: 87.929993, town: "Ilam", address: "Ilam-7, Narayansthan", website: "https://www.summithotelillam.com/", description: "Hotel at Narayansthan in Ilam.", photo: {"file": "summit-hotel-ilam.jpg", "credit": "summithotelillam.com", "source": "https://www.summithotelillam.com/"} },
    { id: "hotel-ilam-height", destinationId: "ilam", name: "Hotel Ilam Height", type: "Hotel", latitude: 26.908068, longitude: 87.920311, town: "Ilam", address: "Campus Road, near Tundikhel", phone: "+977 27-524742", website: "http://www.hotelilamheight.com.np/", description: "Hotel on Campus Road in Ilam, near Tundikhel." },
    { id: "mithila-yatri-niwas", destinationId: "janakpur", name: "Mithila Yatri Niwas", type: "Hotel", latitude: 26.732378, longitude: 85.922073, town: "Janakpurdham", address: "Dasrath Talau", phone: "+977 982-0113410", website: "https://www.mithilayatriniwas.com/", description: "Hotel near Dasrath Talau in Janakpur." },
    { id: "hotel-sitasharan", destinationId: "janakpur", name: "Hotel Sitasharan", type: "Hotel", latitude: 26.720955, longitude: 85.911858, town: "Janakpurdham", address: "Zero Mile, Janakpur-23", phone: "+977 985-4027611", website: "https://hotelsitasharan.com/", description: "Hotel at Zero Mile in Janakpur.", photo: {"file": "hotel-sitasharan.jpg", "credit": "hotelsitasharan.com", "source": "https://hotelsitasharan.com/"} },
    { id: "hotel-supa", destinationId: "janakpur", name: "Hotel Supa", type: "Hotel", latitude: 26.74099, longitude: 85.924034, town: "Janakpurdham", address: "Brahmapuri", phone: "+977 985-4020002", website: "https://hotelsupa.com.np/", description: "Hotel at Brahmapuri in Janakpur.", photo: {"file": "hotel-supa.jpg", "credit": "hotelsupa.com.np", "source": "https://hotelsupa.com.np/"} },
    { id: "danphe-hotel", destinationId: "rara", name: "Danphe Hotel and Lodge", type: "Lodge", latitude: 29.537788, longitude: 82.076057, town: "Rara", address: "Hutu, Mugu", description: "Lodge beside Rara Lake in Mugu." },
    { id: "hotel-everest-view", destinationId: "everest-region", name: "Hotel Everest View", type: "Hotel", latitude: 27.816603, longitude: 86.723648, town: "Syangboche", address: "Above Namche Bazaar", phone: "+977 38-540118", website: "http://www.hoteleverestview.com/", description: "Hotel above Namche Bazaar with views of Mount Everest from its rooms.", photo: {"file": "hotel-everest-view.jpg", "credit": "hoteleverestview.com", "source": "http://www.hoteleverestview.com/"} },
    { id: "panorama-lodge", destinationId: "everest-region", name: "Panorama Lodge", type: "Lodge", latitude: 27.803991, longitude: 86.712097, town: "Namche Bazaar", address: "Namche Bazaar-5", phone: "+977 985-2850021", website: "https://panoramalodge.com.np/", description: "Lodge and restaurant in Namche Bazaar.", photo: {"file": "panorama-lodge.jpg", "credit": "panoramalodge.com.np", "source": "https://panoramalodge.com.np/"} },
    { id: "hill-top-lodge", destinationId: "everest-region", name: "Hill Top Lodge", type: "Lodge", latitude: 27.804657, longitude: 86.713371, town: "Namche Bazaar", address: "Namche Bazaar", phone: "+977 38-540301", description: "Lodge and restaurant in Namche Bazaar." },
    { id: "hotel-camp-de-base", destinationId: "everest-region", name: "Hotel Camp de Base", type: "Hotel", latitude: 27.805029, longitude: 86.711098, town: "Namche Bazaar", address: "Namche Bazaar", phone: "+977 985-1345990", description: "Hotel in Namche Bazaar." }
];

// The photos belong to the hotels, so the public site never shows them. hotel-photos/ is also kept out of Git.
for (const hotel of HOTELS) {
    if (hotel.photo && (process.env.NODE_ENV === "production" || !fs.existsSync(path.join(__dirname, "hotel-photos", hotel.photo.file)))) delete hotel.photo;
}

const byId = new Map(HOTELS.map(hotel => [hotel.id, hotel]));

// Extra details for a listing or booking of one of these hotels, or null for a listing that an owner added.
function directoryDetails(propertyId) {
    const hotel = byId.get(propertyId);
    if (!hotel) return null;
    return {
        projectListing: true,
        website: hotel.website || null,
        coverImage: hotel.photo ? "/hotel-photos/" + hotel.photo.file : null,
        photoCredit: hotel.photo ? "Photo: " + hotel.photo.credit : null,
        photoSource: hotel.photo ? hotel.photo.source : null
    };
}

function addHotels(db, env) {
    // A hosted site leaves them out unless asked; render.yaml asks for them.
    if ((env.FLEXILODGING_HOTELS || (env.NODE_ENV === "production" ? "off" : "on")) !== "on") return;
    // The account marks that this already ran, so a hotel an administrator suspends is never put back.
    if (db.prepare("SELECT 1 FROM users WHERE id = ?").get(OWNER_ID)) {
        // Hotels added before this label was dropped still carry it in the administrator's list.
        db.prepare("UPDATE properties SET approval_note = ? WHERE owner_user_id = ? AND approval_note LIKE 'Real hotel added%'")
            .run("Added by FlexiLodging. The hotel has not joined the site.", OWNER_ID);
        return;
    }
    transaction(db, () => insertHotels(db));
}

function insertHotels(db) {
    const now = Date.now();
    const timestamp = new Date(now).toISOString();
    // "disabled" is not a valid password hash, so nobody can sign in to this account.
    db.prepare("INSERT INTO users (id, full_name, email, phone, password_hash, role, created_at, updated_at) VALUES (?, 'FlexiLodging', ?, '', 'disabled', 'owner', ?, ?)")
        .run(OWNER_ID, OWNER_EMAIL, timestamp, timestamp);
    db.prepare("INSERT INTO user_roles (user_id, role, created_at) VALUES (?, 'owner', ?)").run(OWNER_ID, timestamp);
    db.prepare("INSERT INTO owner_profiles (user_id, business_name, verification_status, updated_at) VALUES (?, 'FlexiLodging', 'verified', ?)").run(OWNER_ID, timestamp);
    HOTELS.forEach((hotel, index) => {
        const place = db.prepare("SELECT province, district FROM destinations WHERE id = ?").get(hotel.destinationId);
        // Listings are shown newest first; stepping back a millisecond keeps the order above.
        const at = new Date(now - index).toISOString();
        db.prepare(`INSERT INTO properties (id, owner_user_id, name, property_type, description, contact_phone, contact_email, destination_id,
            province, district, municipality, street_address, latitude, longitude, max_guest_capacity, listing_status, approval_note, approved_at, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, '', ?, ?, ?, ?, ?, ?, ?, ?, 'published', 'Added by FlexiLodging. The hotel has not joined the site.', ?, ?, ?)`)
            .run(hotel.id, OWNER_ID, hotel.name, hotel.type, hotel.description, hotel.phone || "", hotel.destinationId, place.province, hotel.district || place.district,
                hotel.town, hotel.address || hotel.town, hotel.latitude, hotel.longitude, GUESTS_PER_ROOM * ROOMS_PER_HOTEL, at, at, at);
        db.prepare(`INSERT INTO rooms (id, property_id, name, description, room_type, max_adults, unit_count, nightly_price_npr, created_at, updated_at)
            VALUES (?, ?, 'Double room', 'Room and price set by this project, not by the hotel.', 'Double', ?, ?, ?, ?, ?)`)
            .run(crypto.randomUUID(), hotel.id, GUESTS_PER_ROOM, ROOMS_PER_HOTEL, PROJECT_PRICE_NPR[hotel.type], at, at);
    });
}

module.exports = { addHotels, directoryDetails, HOTELS };
