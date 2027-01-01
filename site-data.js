// Shared by index.html (app.js) and destination.html (destination.js): destinations, area photos, currencies and translations. Hotels come from the database.
(function () {
    "use strict";

    const destinations = [
        {
            id: "kathmandu", name: "Kathmandu", region: "Kathmandu District · Bagmati",
            category: "Culture & heritage", visualGroup: "heritage",
            description: "Nepal’s capital is a lively base for exploring historic squares, sacred courtyards and the wider Kathmandu Valley.",
            attractions: ["Kathmandu Durbar Square", "Swayambhu", "Boudhanath", "Pashupatinath"],
            experiences: ["Explore the valley’s monument zones", "Visit historic temples and stupas", "Wander the old city lanes"],
            image: "https://commons.wikimedia.org/wiki/Special:FilePath/Kathmandu_Durbar_Square%2C_Kathmandu%2C_Nepal.jpg?width=1400",
            imageAlt: "Pagoda temples and brick courtyards in Kathmandu Durbar Square",
            photoSource: "https://commons.wikimedia.org/wiki/File:Kathmandu_Durbar_Square,_Kathmandu,_Nepal.jpg", photoCredit: "Bikash Darai / Wikimedia Commons · CC BY-SA 4.0",
            source: "https://trade.ntb.gov.np/tourist-destination/around-kathmandu/"
        },
        {
            id: "pokhara", name: "Pokhara", region: "Kaski District · Gandaki",
            category: "Lakes & outdoors", visualGroup: "mountain-lake",
            description: "A lakeside city beneath the Annapurna range, Pokhara is a starting point for mountain trips and a destination for relaxed days by the water.",
            attractions: ["Phewa Lake", "World Peace Pagoda", "Seti River", "Davis Falls and Gupteshwor"],
            experiences: ["Boat on Phewa Lake", "Take in Annapurna views", "Try hiking, cycling or paragliding"],
            image: "https://commons.wikimedia.org/wiki/Special:FilePath/Pokhara%2C_Nepal.jpg?width=1400",
            imageAlt: "Phewa Lake and the surrounding hills in Pokhara",
            photoSource: "https://commons.wikimedia.org/wiki/File:Pokhara,_Nepal.jpg", photoCredit: "Shiwani59 / Wikimedia Commons · CC BY-SA 4.0",
            source: "https://ntb.gov.np/en/pokhara"
        },
        {
            id: "bhaktapur", name: "Bhaktapur", region: "Bhaktapur District · Bagmati",
            category: "Culture & heritage", visualGroup: "heritage",
            description: "A historic Newar city known for its brick-paved squares, carved architecture, pottery and traditional craft.",
            attractions: ["Bhaktapur Durbar Square", "Nyatapola Temple", "Golden Gate", "Pottery Square"],
            experiences: ["Explore the old city on foot", "See pottery and woodcarving traditions", "Taste local Newari food"],
            image: "https://v.greattibettour.com/photos/2023/12/bhaktapur-durbar-square-30-90847.webp",
            imageAlt: "Historic pagoda temples and brick courtyard in Bhaktapur",
            photoSource: "https://ntb.gov.np/en/bhaktapur", photoCredit: "Image: Nepal Tourism Board destination page",
            source: "https://ntb.gov.np/en/bhaktapur"
        },
        {
            id: "lalitpur", name: "Lalitpur (Patan)", region: "Lalitpur District · Bagmati",
            category: "Culture & heritage", visualGroup: "heritage",
            description: "Patan blends a historic urban center with a living tradition of metalwork, sculpture and Newar craftsmanship.",
            attractions: ["Patan Durbar Square", "Patan Museum", "Golden Temple", "Mahabouddha Temple"],
            experiences: ["Explore palace courtyards", "Visit traditional workshops", "See Buddhist and Hindu monuments"],
            image: "https://commons.wikimedia.org/wiki/Special:FilePath/Patan_Durbar_Square_Lalitpur.jpg?width=1400",
            imageAlt: "Patan Durbar Square in Lalitpur",
            photoSource: "https://commons.wikimedia.org/wiki/File:Patan_Durbar_Square_Lalitpur.jpg", photoCredit: "Canon55D / Wikimedia Commons · CC BY-SA 4.0",
            source: "https://trade.ntb.gov.np/tourist-destination/around-kathmandu/"
        },
        {
            id: "nagarkot", name: "Nagarkot", region: "Bhaktapur District · Bagmati",
            category: "Mountain views", visualGroup: "hill-country",
            description: "A hilltop escape east of Kathmandu, best known for sunrise and sunset views when the Himalayan weather is clear.",
            attractions: ["Nagarkot viewpoint", "Nagarkot ridge walks", "Nearby Changu Narayan"],
            experiences: ["Watch sunrise over the hills", "Take a short ridge hike", "Enjoy a quiet overnight stay"],
            image: "https://www.travelpinto.com/contributions/2020/02/nagarkotsunrise-travelpinto_Ktm.jpg",
            imageAlt: "Sunrise light above the Himalayan foothills near Nagarkot",
            photoSource: "https://www.travelpinto.com/popular-cities-to-visit-on-your-adventure-in-nepal/", photoCredit: "Image: Travel Pinto",
            source: "https://trade.ntb.gov.np/tourist-destination/hill-stations/"
        },
        {
            id: "chitwan", name: "Chitwan", region: "Chitwan District · Bagmati",
            category: "Wildlife & culture", visualGroup: "terai",
            description: "The lowland Chitwan area combines forest and river landscapes with wildlife experiences and Tharu cultural visits.",
            attractions: ["Chitwan National Park", "Sauraha", "Meghauli", "Beeshazar and associated lakes"],
            experiences: ["Take a guided wildlife safari", "Go birdwatching or canoeing", "Learn about Tharu culture"],
            image: "https://commons.wikimedia.org/wiki/Special:FilePath/Sauraha_%284%29.JPG?width=1400",
            imageAlt: "The Sauraha landscape in Chitwan, Nepal",
            photoSource: "https://commons.wikimedia.org/wiki/File:Sauraha_(4).JPG", photoCredit: "Brabim Bhandari / Wikimedia Commons · CC BY-SA 3.0",
            source: "https://ntb.gov.np/en/chitwan"
        },
        {
            id: "lumbini", name: "Lumbini", region: "Rupandehi District · Lumbini",
            category: "Spiritual & heritage", visualGroup: "terai",
            description: "A major Buddhist pilgrimage destination centered on the Sacred Garden and the birthplace site of Siddhartha Gautama.",
            attractions: ["Maya Devi Temple", "Ashoka Pillar", "Sacred Garden", "Monastic Zone"],
            experiences: ["Visit monasteries from different countries", "Walk or cycle through the garden", "Spend time in quiet reflection"],
            image: "https://commons.wikimedia.org/wiki/Special:FilePath/MayaDevi_Temple%2C_Lumbini.jpg?width=1400",
            imageAlt: "Maya Devi Temple at Lumbini, Nepal",
            photoSource: "https://commons.wikimedia.org/wiki/File:MayaDevi_Temple,_Lumbini.jpg", photoCredit: "Sashank.gaudel / Wikimedia Commons · CC BY-SA 4.0",
            source: "https://ntb.gov.np/en/lumbini-the-birthplace-of-buddhism"
        },
        {
            id: "mustang", name: "Mustang", region: "Mustang District · Gandaki",
            category: "Highland trekking", visualGroup: "high-himalaya",
            description: "A trans-Himalayan region of mountain trails and distinctive highland settlements, including the walled town of Lo Manthang.",
            attractions: ["Lo Manthang", "Muktinath", "Kagbeni", "Kali Gandaki valley"],
            experiences: ["Trek through high-altitude landscapes", "Visit monasteries and pilgrimage sites", "Explore traditional settlements"],
            image: "https://commons.wikimedia.org/wiki/Special:FilePath/Lo_Manthang%2C_The_Historic_Walled_City_of_Upper_Mustang.jpg?width=1400",
            imageAlt: "The historic walled town of Lo Manthang in Upper Mustang",
            photoSource: "https://commons.wikimedia.org/wiki/File:Lo_Manthang,_The_Historic_Walled_City_of_Upper_Mustang.jpg", photoCredit: "Pratikshyabhatta / Wikimedia Commons · CC BY-SA 4.0",
            source: "https://trade.ntb.gov.np/tourist-destination/annapurna-region/"
        },
        {
            id: "manang", name: "Manang", region: "Manang District · Gandaki",
            category: "Highland trekking", visualGroup: "high-himalaya",
            description: "A high-altitude section of the Annapurna Circuit with stark mountain terrain, villages and routes toward Tilicho Lake.",
            attractions: ["Manang village", "Tilicho Lake", "Marsyangdi valley", "Annapurna Circuit"],
            experiences: ["Trek the Annapurna Circuit", "Explore highland villages", "Take time to acclimatize"],
            image: "https://commons.wikimedia.org/wiki/Special:FilePath/Manang_village.jpg?width=1400",
            imageAlt: "Manang village in the Annapurna region of Nepal",
            photoSource: "https://commons.wikimedia.org/wiki/File:Manang_village.jpg", photoCredit: "Schutz / Wikimedia Commons · CC BY-SA 3.0",
            source: "https://trade.ntb.gov.np/tourist-destination/annapurna-region/"
        },
        {
            id: "bandipur", name: "Bandipur", region: "Tanahun District · Gandaki",
            category: "Heritage hill town", visualGroup: "hill-country",
            description: "A hilltop settlement with traditional architecture and views across the central hills toward the Himalayan range.",
            attractions: ["Bandipur Bazaar", "Siddha Cave", "Tundikhel viewpoint", "Nearby hill trails"],
            experiences: ["Walk the old bazaar", "Visit nearby caves", "Enjoy hill and mountain viewpoints"],
            image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/Bandipur_%E2%80%93_Balabazar_-_01.jpg/960px-Bandipur_%E2%80%93_Balabazar_-_01.jpg",
            imageAlt: "The hill settlement of Bandipur among green ridges",
            photoSource: "https://commons.wikimedia.org/wiki/File:Bandipur_%E2%80%93_Balabazar_-_01.jpg", photoCredit: "Maesi64 / Wikimedia Commons · CC0",
            source: "https://trade.ntb.gov.np/tourist-destination/hill-stations/"
        },
        {
            id: "ghandruk", name: "Ghandruk", region: "Kaski District · Gandaki",
            category: "Village trekking", visualGroup: "mountain-lake",
            description: "A traditional Gurung village in the Annapurna region, known for mountain views, local heritage and trekking routes.",
            attractions: ["Gurung Museum", "Annapurna South viewpoints", "Seuli Bazar", "Rhododendron trails"],
            experiences: ["Stay in a village setting", "Walk the Annapurna foothills", "Learn about Gurung culture"],
            image: "https://commons.wikimedia.org/wiki/Special:FilePath/Ghandruk%2C_Nepal.jpg?width=1400",
            imageAlt: "Traditional stone-roofed Ghandruk village beneath the Annapurna range",
            photoSource: "https://commons.wikimedia.org/wiki/File:Ghandruk,_Nepal.jpg", photoCredit: "cattan2011 / Wikimedia Commons · CC BY 2.0",
            source: "https://ntb.gov.np/en/ghandruk"
        },
        {
            id: "dhulikhel", name: "Dhulikhel", region: "Kavrepalanchok District · Bagmati",
            category: "Mountain views", visualGroup: "hill-country",
            description: "A hill town east of Kathmandu offering Himalayan viewpoints and short walks through the surrounding hills.",
            attractions: ["Dhulikhel old town", "Himalayan viewpoints", "Nearby ridge trails"],
            experiences: ["Watch the mountain light change at sunrise", "Take a hill walk", "Combine a stay with nearby heritage stops"],
            image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f1/View_of_Mountain_Range_from_Dhulikhel.jpg/960px-View_of_Mountain_Range_from_Dhulikhel.jpg",
            imageAlt: "Himalayan mountain range viewed from Dhulikhel",
            photoSource: "https://commons.wikimedia.org/wiki/File:View_of_Mountain_Range_from_Dhulikhel.jpg", photoCredit: "Prabesh.poudel123 / Wikimedia Commons · CC BY-SA 4.0",
            source: "https://trade.ntb.gov.np/tourist-destination/hill-stations/"
        },
        {
            id: "ilam", name: "Ilam", region: "Ilam District · Koshi",
            category: "Tea & nature", visualGroup: "hill-country",
            description: "An eastern hill district known for tea-growing slopes, forested landscapes and short hikes among the hills.",
            attractions: ["Kanyam Tea Estate", "Mai Pokhari", "Ilam viewpoint tower", "Tea gardens"],
            experiences: ["Walk through tea gardens", "Visit Mai Pokhari", "Try local tea and explore nearby woods"],
            image: "https://d2s3cbzybmajg3.cloudfront.net/public/media/main/Ilam2-1624456897.jpg",
            imageAlt: "Tea gardens and green hills in Ilam",
            photoSource: "https://ntb.gov.np/en/ilam", photoCredit: "Image: Nepal Tourism Board",
            source: "https://ntb.gov.np/en/ilam"
        },
        {
            id: "janakpur", name: "Janakpur", region: "Dhanusha District · Madhesh",
            category: "Culture & pilgrimage", visualGroup: "terai",
            description: "A cultural center of the Mithila region, known for temples, ponds, Mithila art and vibrant festivals.",
            attractions: ["Janaki Mandir", "Dhanushadham", "Ponds of Janakpur", "Mithila art sites"],
            experiences: ["Visit Janaki Mandir", "Explore temple and pond circuits", "Discover Mithila art and local food"],
            image: "https://commons.wikimedia.org/wiki/Special:FilePath/Janaki_Mandir_Janakpur_Nepal.jpg?width=1400",
            imageAlt: "Janaki Mandir and its courtyard in Janakpur",
            photoSource: "https://commons.wikimedia.org/wiki/File:Janaki_Mandir_Janakpur_Nepal.jpg", photoCredit: "Baap8969 / Wikimedia Commons · CC0",
            source: "https://ntb.gov.np/en/janakpur"
        },
        {
            id: "rara", name: "Rara Lake", region: "Mugu District · Karnali",
            category: "Remote nature", visualGroup: "high-himalaya",
            description: "A remote mountain lake within Rara National Park, surrounded by forested hills and reached by a multi-stage journey.",
            attractions: ["Rara Lake", "Rara National Park", "Chuchemara Hill", "Nearby forest trails"],
            experiences: ["Walk the lakeshore", "Hike to lake viewpoints", "Explore the park’s mountain landscape"],
            image: "https://commons.wikimedia.org/wiki/Special:FilePath/Rara_lake_nepal.jpg?width=1400",
            imageAlt: "Rara Lake in Mugu District, Nepal",
            photoSource: "https://commons.wikimedia.org/wiki/File:Rara_lake_nepal.jpg", photoCredit: "scvishnu7 and phuchche / Wikimedia Commons · CC0",
            source: "https://ntb.gov.np/rara"
        },
        {
            id: "everest-region", name: "Everest Region", region: "Solukhumbu District · Koshi",
            category: "High-altitude trekking", visualGroup: "high-himalaya",
            description: "The Khumbu is a trekking and mountaineering region shaped by high Himalayan trails and Sherpa settlements.",
            attractions: ["Everest Base Camp route", "Namche Bazaar", "Tengboche Monastery", "Gokyo Valley"],
            experiences: ["Trek between mountain villages", "Acclimatize around Namche Bazaar", "Experience Sherpa culture and high-altitude scenery"],
            image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/Mount_Everest%2C_Nepal%2C_Himalayas.jpg/960px-Mount_Everest%2C_Nepal%2C_Himalayas.jpg",
            imageAlt: "Snow-covered Mount Everest and surrounding ridges",
            photoSource: "https://commons.wikimedia.org/wiki/File:Mount_Everest,_Nepal,_Himalayas.jpg", photoCredit: "Vyacheslav Argenberg / Wikimedia Commons · CC BY 4.0",
            source: "https://trade.ntb.gov.np/tourist-destination/everest-region-2/"
        }
    ];

    // The listing's own photo, or null. Scenery is never shown in place of a hotel.
    function listingPhoto(item, name) {
        const own = item.coverImage || (item.images && item.images[0] && (item.images[0].url || item.images[0]));
        if (!own) return null;
        return { image: own, imageAlt: (item.name || item.propertyName || name || "Property") + " photo", photoCredit: item.photoCredit, photoSource: item.photoSource };
    }

    const FX_RATES = { NPR: 1, USD: 151.43, EUR: 170.50, GBP: 204.305, INR: 1.60075, CNY: 22.685, JPY: 0.956, AUD: 106.24, CAD: 108.575, CHF: 185.52 };
    const currencyNames = { NPR: "Nepalese rupee", USD: "US dollar", EUR: "Euro", GBP: "British pound", INR: "Indian rupee", CNY: "Chinese yuan", JPY: "Japanese yen", AUD: "Australian dollar", CAD: "Canadian dollar", CHF: "Swiss franc" };
    const languages = [
        { code: "en", name: "English", locale: "en-US" }, { code: "ne", name: "नेपाली", locale: "ne-NP" },
        { code: "hi", name: "हिन्दी", locale: "hi-IN" }, { code: "mr", name: "मराठी", locale: "mr-IN" },
        { code: "gu", name: "ગુજરાતી", locale: "gu-IN" }, { code: "kn", name: "ಕನ್ನಡ", locale: "kn-IN" },
        { code: "ta", name: "தமிழ்", locale: "ta-IN" }, { code: "te", name: "తెలుగు", locale: "te-IN" },
        { code: "ml", name: "മലയാളം", locale: "ml-IN" }, { code: "pa", name: "ਪੰਜਾਬੀ", locale: "pa-IN" },
        { code: "zh", name: "简体中文", locale: "zh-CN" },
        { code: "es", name: "Español", locale: "es-ES" }, { code: "ar", name: "العربية", locale: "ar" }, { code: "ur", name: "اردو", locale: "ur-PK" },
        { code: "fr", name: "Français", locale: "fr-FR" }, { code: "bn", name: "বাংলা", locale: "bn-BD" },
        { code: "ja", name: "日本語", locale: "ja-JP" }, { code: "pt", name: "Português", locale: "pt-BR" }
    ];
    const translations = {
        en: {
            explore: "Explore stays", destinations: "Destinations", wishlist: "Wishlist", trips: "My trips", host: "Become a host",
            staysNepal: "STAYS ACROSS NEPAL", heroFirst: "Find your place", heroSecond: "in the heart of Nepal.",
            heroCopy: "From Kathmandu courtyards to Himalayan hideaways. Find a stay that feels like your own corner of Nepal.",
            where: "Where to?", searchPlaceholder: "Destination, stay or type", checkin: "Check in", checkout: "Check out", guests: "Guests",
            guestOne: "1 guest", guestsMany: "{count} guests", searchStays: "Search stays", start: "A GOOD PLACE TO START", exploreNepal: "Explore Nepal",
            destinationIntro: "Find a city, lakeside escape, cultural stop or mountain trail.", destinationEmpty: "No destinations match your search.",
            findStay: "FIND A PLACE TO STAY", staysAcross: "Stays across Nepal",
            matching: "Matching stays", sortBy: "Sort by", recommended: "Recommended", priceLow: "Price: low to high", priceHigh: "Price: high to low", alphabetical: "Alphabetical",
            allStays: "All stays", hotel: "Hotels", resort: "Resorts", homestay: "Homestays", guesthouse: "Guesthouses", hostel: "Hostels", villa: "Villas", lodge: "Mountain lodges",
            destination: "Destination", allDestinations: "All destinations", minPrice: "Min price", maxPrice: "Max price", any: "Any", clearFilters: "Clear filters", filters: "Filters",
            showAll: "Show all stays",
            travelYourWay: "TRAVEL, YOUR WAY", lessScroll: "Less scrolling.", moreLiving: "More living.", escape: "Find your next escape", storyTitle: "Stays with a story", storyCopy: "Spaces with character, picked for curious travellers.",
            tripFitTitle: "Fits your kind of trip", tripFitCopy: "Filter by location, price, and the details that matter.", simpleTitle: "Simple by design", simpleCopy: "A clearer way to find a place that feels right.",
            footer: "Find your somewhere in Nepal. FlexiLodging", footerNote: "Hotels across Nepal · A college project",
            currency: "Currency", language: "Language", theme: "Appearance", darkTheme: "Dark theme", lightTheme: "Light theme", preferences: "Your preferences", savePrefs: "Saved in this browser",
            fxNote: "Approximate display conversion · reference rates dated Nov 5, 2026 · not live rates.", currencyNight: "/ night",
            exploreDestination: "Explore destination", from: "from", to: "to", filtersPrefix: "Filters:",
            profileTitle: "Your travel menu", openWishlist: "Open my wishlist ({count})", returnExplore: "Return to explore stays",
            propertyType: "Accommodation type", clearSearch: "Clear search", destinationMatches: "{count} destinations match", destinationMatch: "{count} destination matches",
            popularPlaces: "Popular places", knownExperiences: "Known experiences",
        },
        ne: {
            explore: "बसाइँ खोज्नुहोस्", destinations: "गन्तव्यहरू", wishlist: "इच्छासूची", trips: "मेरा यात्राहरू", host: "आवास सूचीबद्ध गर्नुहोस्",
            staysNepal: "नेपालभरका बसाइँहरू", heroFirst: "आफ्नो बसाइँ खोज्नुहोस्", heroSecond: "नेपालको मुटुमा।",
            heroCopy: "काठमाडौंका आँगनदेखि हिमालयका शान्त बासस्थानसम्म। नेपालमा आफूलाई सुहाउने बसाइँ खोज्नुहोस्।",
            where: "कहाँ जाने?", searchPlaceholder: "गन्तव्य, बसाइँ वा प्रकार", checkin: "आगमन", checkout: "प्रस्थान", guests: "पाहुनाहरू",
            guestOne: "१ पाहुना", guestsMany: "{count} पाहुना", searchStays: "बसाइँ खोज्नुहोस्", start: "सुरु गर्न राम्रो ठाउँ", exploreNepal: "नेपाल घुम्नुहोस्",
            destinationIntro: "सहर, तालकिनार, सांस्कृतिक स्थल वा हिमाली पदमार्ग खोज्नुहोस्।", destinationEmpty: "तपाईंको खोजसँग मिल्ने गन्तव्य भेटिएन।",
            findStay: "बस्ने ठाउँ खोज्नुहोस्", staysAcross: "नेपालभरका बसाइँहरू", matching: "मिल्दो बसाइँहरू",
            sortBy: "क्रमबद्ध", recommended: "सिफारिस", priceLow: "कम मूल्य पहिले", priceHigh: "बढी मूल्य पहिले", alphabetical: "वर्णानुक्रम",
            allStays: "सबै बसाइँ", hotel: "होटल", resort: "रिसोर्ट", homestay: "होमस्टे", guesthouse: "गेस्टहाउस", hostel: "होस्टल", villa: "भिल्ला", lodge: "हिमाली लज",
            destination: "गन्तव्य", allDestinations: "सबै गन्तव्य", minPrice: "न्यूनतम मूल्य", maxPrice: "अधिकतम मूल्य", any: "कुनै पनि", clearFilters: "फिल्टर हटाउनुहोस्", filters: "फिल्टरहरू",
            showAll: "सबै बसाइँ देखाउनुहोस्",
            travelYourWay: "आफ्नै तरिकाले यात्रा", lessScroll: "कम खोजी।", moreLiving: "धेरै अनुभव।", escape: "अर्को गन्तव्य खोज्नुहोस्", storyTitle: "विशेषता भएका बसाइँ", storyCopy: "जिज्ञासु यात्रुका लागि छानिएका रमाइला ठाउँहरू।",
            tripFitTitle: "तपाईंको यात्रालाई सुहाउँदो", tripFitCopy: "स्थान, मूल्य र आवश्यक विवरणअनुसार छान्नुहोस्।", simpleTitle: "सरल अनुभव", simpleCopy: "मन पर्ने ठाउँ भेट्ने सहज तरिका।",
            footer: "नेपालमा आफ्नो ठाउँ खोज्नुहोस्। FlexiLodging",
            currency: "मुद्रा", language: "भाषा", theme: "रूप", darkTheme: "गाढा थिम", lightTheme: "उज्यालो थिम", preferences: "तपाईंका प्राथमिकताहरू", savePrefs: "यो ब्राउजरमा सुरक्षित हुन्छ",
            fxNote: "अनुमानित रूपान्तरण · ५ नोभेम्बर २०२६ का सन्दर्भ दर · प्रत्यक्ष दर होइन।", currencyNight: "/ रात",
            exploreDestination: "गन्तव्य हेर्नुहोस्", from: "देखि", to: "सम्म", filtersPrefix: "फिल्टर:",
            profileTitle: "तपाईंको यात्रा मेनु", openWishlist: "इच्छासूची खोल्नुहोस् ({count})", returnExplore: "बसाइँ खोज्न फर्कनुहोस्",
            propertyType: "आवासको प्रकार", clearSearch: "खोज हटाउनुहोस्", destinationMatches: "{count} गन्तव्यहरू मिले", destinationMatch: "{count} गन्तव्य मिल्यो",
            popularPlaces: "लोकप्रिय स्थानहरू", knownExperiences: "प्रसिद्ध अनुभवहरू",
        }
    };
    Object.assign(translations, {
        hi: {
            explore: "ठहरने की जगहें", destinations: "गंतव्य", wishlist: "इच्छा सूची", trips: "मेरी यात्राएँ", host: "मेज़बान बनें",
            staysNepal: "नेपाल में ठहरने की जगहें", heroFirst: "अपनी जगह खोजें", heroSecond: "नेपाल के दिल में।", heroCopy: "काठमांडू के आँगनों से हिमालयी ठिकानों तक। नेपाल में अपने लिए सही ठहराव खोजें।",
            where: "कहाँ जाना है?", searchPlaceholder: "गंतव्य, ठहराव या प्रकार", checkin: "आगमन", checkout: "प्रस्थान", guests: "मेहमान", guestOne: "1 मेहमान", guestsMany: "{count} मेहमान", searchStays: "ठहराव खोजें",
            start: "शुरू करने के लिए अच्छी जगह", exploreNepal: "नेपाल देखें", destinationIntro: "शहर, झील किनारे, सांस्कृतिक स्थल या पहाड़ी रास्ता खोजें।", destinationEmpty: "आपकी खोज से मेल खाते गंतव्य नहीं मिले।",
            findStay: "ठहरने की जगह खोजें", staysAcross: "नेपाल में ठहराव", matching: "मिलते-जुलते ठहराव", sortBy: "क्रमबद्ध करें", recommended: "अनुशंसित", priceLow: "कम कीमत पहले", priceHigh: "ज़्यादा कीमत पहले", alphabetical: "वर्णानुक्रम",
            allStays: "सभी ठहराव", hotel: "होटल", resort: "रिसॉर्ट", homestay: "होमस्टे", guesthouse: "गेस्टहाउस", hostel: "हॉस्टल", villa: "विला", lodge: "पहाड़ी लॉज", destination: "गंतव्य", allDestinations: "सभी गंतव्य", minPrice: "न्यूनतम कीमत", maxPrice: "अधिकतम कीमत", any: "कोई भी", clearFilters: "फ़िल्टर हटाएँ",
            showAll: "सभी ठहराव दिखाएँ",
            travelYourWay: "अपनी पसंद से यात्रा", lessScroll: "कम खोज।", moreLiving: "ज़्यादा अनुभव।", escape: "अपना अगला ठिकाना खोजें", storyTitle: "खास अंदाज़ वाले ठहराव", storyCopy: "जिज्ञासु यात्रियों के लिए चुनी गई खास जगहें।", tripFitTitle: "आपकी यात्रा के अनुकूल", tripFitCopy: "जगह, कीमत और ज़रूरी बातों के अनुसार फ़िल्टर करें।", simpleTitle: "सादगी से बना", simpleCopy: "सही जगह ढूँढने का आसान तरीका।",
            footer: "नेपाल में अपनी जगह खोजें। FlexiLodging", currency: "मुद्रा", language: "भाषा", darkTheme: "डार्क थीम", lightTheme: "लाइट थीम", preferences: "आपकी प्राथमिकताएँ", savePrefs: "इस ब्राउज़र में सहेजा गया", fxNote: "अनुमानित रूपांतरण · 5 नवंबर 2026 की संदर्भ दरें · लाइव दरें नहीं।",
            currencyNight: "/ रात", exploreDestination: "गंतव्य देखें", from: "से", to: "तक", filtersPrefix: "फ़िल्टर:", profileTitle: "आपका यात्रा मेनू", openWishlist: "मेरी इच्छा सूची खोलें ({count})", returnExplore: "ठहराव खोजने पर लौटें", propertyType: "आवास का प्रकार", clearSearch: "खोज मिटाएँ", destinationMatches: "{count} गंतव्य मेल खाते हैं", destinationMatch: "{count} गंतव्य मेल खाता है",
        },
        zh: {
            explore: "探索住宿", destinations: "目的地", wishlist: "愿望清单", trips: "我的行程", host: "成为房东",
            staysNepal: "尼泊尔各地住宿", heroFirst: "找到你的栖居之所", heroSecond: "就在尼泊尔腹地。", heroCopy: "从加德满都庭院到喜马拉雅山间小屋，寻找属于你的尼泊尔住处。",
            where: "去哪里？", searchPlaceholder: "目的地、住宿或类型", checkin: "入住", checkout: "退房", guests: "住客", guestOne: "1 位住客", guestsMany: "{count} 位住客", searchStays: "搜索住宿",
            start: "从这里开始", exploreNepal: "探索尼泊尔", destinationIntro: "寻找城市、湖畔、文化景点或山间步道。", destinationEmpty: "没有符合搜索条件的目的地。",
            findStay: "寻找住宿", staysAcross: "尼泊尔各地住宿", matching: "匹配的住宿", sortBy: "排序方式", recommended: "推荐", priceLow: "价格从低到高", priceHigh: "价格从高到低", alphabetical: "按名称排序",
            allStays: "所有住宿", hotel: "酒店", resort: "度假村", homestay: "民宿", guesthouse: "旅馆", hostel: "青年旅舍", villa: "别墅", lodge: "山间旅舍", destination: "目的地", allDestinations: "所有目的地", minPrice: "最低价格", maxPrice: "最高价格", any: "不限", clearFilters: "清除筛选",
            showAll: "显示所有住宿",
            travelYourWay: "按自己的方式旅行", lessScroll: "少些搜索。", moreLiving: "多些体验。", escape: "寻找下一处旅程", storyTitle: "有故事的住宿", storyCopy: "为好奇的旅人挑选的特色空间。", tripFitTitle: "适合你的行程", tripFitCopy: "按地点、价格和重要细节筛选。", simpleTitle: "简约设计", simpleCopy: "更轻松地找到合适的住处。",
            footer: "在尼泊尔找到属于你的角落。FlexiLodging", currency: "货币", language: "语言", darkTheme: "深色主题", lightTheme: "浅色主题", preferences: "偏好设置", savePrefs: "保存在此浏览器", fxNote: "汇率为估算值 · 参考日期：2026年11月5日 · 非实时汇率。",
            currencyNight: "/ 晚", exploreDestination: "探索目的地", from: "起", to: "至", filtersPrefix: "筛选：", profileTitle: "旅行菜单", openWishlist: "打开愿望清单（{count}）", returnExplore: "返回探索住宿", propertyType: "住宿类型", clearSearch: "清除搜索", destinationMatches: "匹配 {count} 个目的地", destinationMatch: "匹配 {count} 个目的地",
        },
        es: {
            explore: "Explorar alojamientos", destinations: "Destinos", wishlist: "Favoritos", trips: "Mis viajes", host: "Hazte anfitrión",
            staysNepal: "ALOJAMIENTOS EN NEPAL", heroFirst: "Encuentra tu lugar", heroSecond: "en el corazón de Nepal.", heroCopy: "De los patios de Katmandú a los refugios del Himalaya. Encuentra un alojamiento que sientas tuyo.",
            where: "¿Adónde vas?", searchPlaceholder: "Destino, alojamiento o tipo", checkin: "Entrada", checkout: "Salida", guests: "Huéspedes", guestOne: "1 huésped", guestsMany: "{count} huéspedes", searchStays: "Buscar alojamientos",
            start: "UN BUEN LUGAR PARA EMPEZAR", exploreNepal: "Explora Nepal", destinationIntro: "Encuentra una ciudad, un lago, un lugar cultural o un sendero de montaña.", destinationEmpty: "No hay destinos que coincidan con tu búsqueda.",
            findStay: "ENCUENTRA DÓNDE ALOJARTE", staysAcross: "Alojamientos en Nepal", matching: "Alojamientos coincidentes", sortBy: "Ordenar por", recommended: "Recomendados", priceLow: "Precio: menor a mayor", priceHigh: "Precio: mayor a menor", alphabetical: "Orden alfabético",
            allStays: "Todos", hotel: "Hoteles", resort: "Resorts", homestay: "Casas de familia", guesthouse: "Hostales", hostel: "Hostales", villa: "Villas", lodge: "Refugios de montaña", destination: "Destino", allDestinations: "Todos los destinos", minPrice: "Precio mínimo", maxPrice: "Precio máximo", any: "Cualquiera", clearFilters: "Borrar filtros",
            showAll: "Ver todos",
            travelYourWay: "VIAJA A TU MANERA", lessScroll: "Menos búsquedas.", moreLiving: "Más experiencias.", escape: "Busca tu próxima escapada", storyTitle: "Alojamientos con encanto", storyCopy: "Espacios con personalidad para viajeros curiosos.", tripFitTitle: "A tu estilo de viaje", tripFitCopy: "Filtra por lugar, precio y lo que te importa.", simpleTitle: "Diseño sencillo", simpleCopy: "Una forma más clara de encontrar tu lugar.",
            footer: "Encuentra tu rincón en Nepal. FlexiLodging", currency: "Moneda", language: "Idioma", darkTheme: "Tema oscuro", lightTheme: "Tema claro", preferences: "Tus preferencias", savePrefs: "Guardado en este navegador", fxNote: "Conversión aproximada · tipos de referencia del 5 nov 2026 · no son en tiempo real.",
            currencyNight: "/ noche", exploreDestination: "Explorar destino", from: "desde", to: "hasta", filtersPrefix: "Filtros:", profileTitle: "Tu menú de viaje", openWishlist: "Ver favoritos ({count})", returnExplore: "Volver a explorar alojamientos", propertyType: "Tipo de alojamiento", clearSearch: "Borrar búsqueda", destinationMatches: "Coinciden {count} destinos", destinationMatch: "Coincide {count} destino",
        },
        fr: {
            explore: "Explorer les séjours", destinations: "Destinations", wishlist: "Favoris", trips: "Mes voyages", host: "Devenir hôte",
            staysNepal: "SÉJOURS AU NÉPAL", heroFirst: "Trouvez votre lieu", heroSecond: "au cœur du Népal.", heroCopy: "Des cours de Katmandou aux refuges de l’Himalaya, trouvez un séjour qui vous ressemble.",
            where: "Où allez-vous ?", searchPlaceholder: "Destination, séjour ou type", checkin: "Arrivée", checkout: "Départ", guests: "Voyageurs", guestOne: "1 voyageur", guestsMany: "{count} voyageurs", searchStays: "Rechercher",
            start: "UN BON POINT DE DÉPART", exploreNepal: "Explorer le Népal", destinationIntro: "Trouvez une ville, un lac, un site culturel ou un sentier de montagne.", destinationEmpty: "Aucune destination ne correspond à votre recherche.",
            findStay: "TROUVER UN HÉBERGEMENT", staysAcross: "Séjours au Népal", matching: "Séjours correspondants", sortBy: "Trier par", recommended: "Recommandés", priceLow: "Prix croissant", priceHigh: "Prix décroissant", alphabetical: "Ordre alphabétique",
            allStays: "Tous les séjours", hotel: "Hôtels", resort: "Complexes", homestay: "Chez l’habitant", guesthouse: "Maisons d’hôtes", hostel: "Auberges", villa: "Villas", lodge: "Refuges de montagne", destination: "Destination", allDestinations: "Toutes les destinations", minPrice: "Prix minimum", maxPrice: "Prix maximum", any: "Tout", clearFilters: "Effacer les filtres",
            showAll: "Tout afficher",
            travelYourWay: "VOYAGEZ À VOTRE FAÇON", lessScroll: "Moins de recherche.", moreLiving: "Plus de découvertes.", escape: "Trouvez votre prochaine escapade", storyTitle: "Des séjours de caractère", storyCopy: "Des lieux singuliers pour les voyageurs curieux.", tripFitTitle: "Selon vos envies", tripFitCopy: "Filtrez par lieu, prix et critères importants.", simpleTitle: "Tout simplement", simpleCopy: "Une façon claire de trouver le bon endroit.",
            footer: "Trouvez votre coin au Népal. FlexiLodging", currency: "Devise", language: "Langue", darkTheme: "Thème sombre", lightTheme: "Thème clair", preferences: "Vos préférences", savePrefs: "Enregistré dans ce navigateur", fxNote: "Conversion indicative · taux de référence du 5 nov. 2026 · non actualisés en direct.",
            currencyNight: "/ nuit", exploreDestination: "Explorer la destination", from: "dès", to: "jusqu’à", filtersPrefix: "Filtres :", profileTitle: "Votre menu voyage", openWishlist: "Ouvrir mes favoris ({count})", returnExplore: "Revenir aux séjours", propertyType: "Type d’hébergement", clearSearch: "Effacer la recherche", destinationMatches: "{count} destinations correspondent", destinationMatch: "{count} destination correspond",
        },
        ar: {
            explore: "استكشف الإقامات", destinations: "الوجهات", wishlist: "المفضلة", trips: "رحلاتي", host: "كن مضيفًا",
            staysNepal: "إقامات في نيبال", heroFirst: "اعثر على مكانك", heroSecond: "في قلب نيبال.", heroCopy: "من باحات كاتماندو إلى مخابئ الهيمالايا، اعثر على إقامة تناسبك.",
            where: "إلى أين؟", searchPlaceholder: "الوجهة أو الإقامة أو النوع", checkin: "تسجيل الوصول", checkout: "تسجيل المغادرة", guests: "الضيوف", guestOne: "ضيف واحد", guestsMany: "{count} ضيوف", searchStays: "ابحث عن إقامة",
            start: "بداية جيدة", exploreNepal: "استكشف نيبال", destinationIntro: "اكتشف مدينة أو بحيرة أو موقعًا ثقافيًا أو مسارًا جبليًا.", destinationEmpty: "لا توجد وجهات تطابق بحثك.",
            findStay: "اعثر على مكان للإقامة", staysAcross: "إقامات في نيبال", matching: "إقامات مطابقة", sortBy: "ترتيب حسب", recommended: "موصى به", priceLow: "السعر: من الأقل إلى الأعلى", priceHigh: "السعر: من الأعلى إلى الأقل", alphabetical: "أبجديًا",
            allStays: "كل الإقامات", hotel: "فنادق", resort: "منتجعات", homestay: "إقامة منزلية", guesthouse: "بيوت ضيافة", hostel: "بيوت شباب", villa: "فلل", lodge: "نُزل جبلية", destination: "الوجهة", allDestinations: "كل الوجهات", minPrice: "أقل سعر", maxPrice: "أعلى سعر", any: "أي سعر", clearFilters: "مسح عوامل التصفية",
            showAll: "عرض الكل",
            travelYourWay: "سافر بطريقتك", lessScroll: "بحث أقل.", moreLiving: "تجارب أكثر.", escape: "ابحث عن رحلتك القادمة", storyTitle: "إقامات لها طابعها", storyCopy: "أماكن مميزة للمسافرين الفضوليين.", tripFitTitle: "تناسب رحلتك", tripFitCopy: "صفِّ حسب الموقع والسعر والتفاصيل المهمة.", simpleTitle: "ببساطة", simpleCopy: "طريقة أوضح للعثور على المكان المناسب.",
            footer: "اعثر على مكانك في نيبال. FlexiLodging", currency: "العملة", language: "اللغة", darkTheme: "الوضع الداكن", lightTheme: "الوضع الفاتح", preferences: "تفضيلاتك", savePrefs: "محفوظ في هذا المتصفح", fxNote: "تحويل تقريبي · أسعار مرجعية بتاريخ 5 نوفمبر 2026 · ليست مباشرة.",
            currencyNight: "/ ليلة", exploreDestination: "استكشف الوجهة", from: "من", to: "إلى", filtersPrefix: "التصفية:", profileTitle: "قائمة السفر", openWishlist: "افتح المفضلة ({count})", returnExplore: "العودة لاستكشاف الإقامات", propertyType: "نوع الإقامة", clearSearch: "مسح البحث", destinationMatches: "تطابق {count} وجهات", destinationMatch: "تطابق وجهة واحدة",
        },
        bn: {
            explore: "থাকার জায়গা দেখুন", destinations: "গন্তব্য", wishlist: "পছন্দের তালিকা", trips: "আমার ভ্রমণ", host: "হোস্ট হন",
            staysNepal: "নেপালজুড়ে থাকার জায়গা", heroFirst: "আপনার জায়গা খুঁজুন", heroSecond: "নেপালের হৃদয়ে।", heroCopy: "কাঠমান্ডুর উঠোন থেকে হিমালয়ের নিরিবিলি আশ্রয়—আপনার পছন্দের থাকার জায়গা খুঁজুন।",
            where: "কোথায় যাবেন?", searchPlaceholder: "গন্তব্য, থাকার জায়গা বা ধরন", checkin: "প্রবেশ", checkout: "প্রস্থান", guests: "অতিথি", guestOne: "১ জন অতিথি", guestsMany: "{count} জন অতিথি", searchStays: "থাকার জায়গা খুঁজুন",
            start: "শুরু করার ভালো জায়গা", exploreNepal: "নেপাল ঘুরে দেখুন", destinationIntro: "শহর, হ্রদ, সাংস্কৃতিক স্থান বা পাহাড়ি পথ খুঁজুন।", destinationEmpty: "আপনার অনুসন্ধানের সঙ্গে মেলে এমন গন্তব্য নেই।",
            findStay: "থাকার জায়গা খুঁজুন", staysAcross: "নেপালজুড়ে থাকা", matching: "মিলে যাওয়া থাকার জায়গা", sortBy: "সাজান", recommended: "প্রস্তাবিত", priceLow: "কম দাম আগে", priceHigh: "বেশি দাম আগে", alphabetical: "বর্ণানুক্রমে",
            allStays: "সব থাকার জায়গা", hotel: "হোটেল", resort: "রিসোর্ট", homestay: "হোমস্টে", guesthouse: "গেস্টহাউস", hostel: "হোস্টেল", villa: "ভিলা", lodge: "পাহাড়ি লজ", destination: "গন্তব্য", allDestinations: "সব গন্তব্য", minPrice: "সর্বনিম্ন দাম", maxPrice: "সর্বোচ্চ দাম", any: "যেকোনো", clearFilters: "ফিল্টার মুছুন",
            showAll: "সব দেখান",
            travelYourWay: "নিজের মতো ভ্রমণ", lessScroll: "কম খোঁজা।", moreLiving: "বেশি অভিজ্ঞতা।", escape: "পরের গন্তব্য খুঁজুন", storyTitle: "চরিত্রময় থাকা", storyCopy: "কৌতূহলী ভ্রমণকারীর জন্য বেছে নেওয়া জায়গা।", tripFitTitle: "আপনার ভ্রমণের উপযোগী", tripFitCopy: "স্থান, দাম ও প্রয়োজনীয় তথ্য দিয়ে বাছুন।", simpleTitle: "সহজভাবে তৈরি", simpleCopy: "পছন্দের জায়গা খোঁজার সহজ উপায়।",
            footer: "নেপালে আপনার জায়গা খুঁজুন। FlexiLodging", currency: "মুদ্রা", language: "ভাষা", darkTheme: "ডার্ক থিম", lightTheme: "লাইট থিম", preferences: "আপনার পছন্দ", savePrefs: "এই ব্রাউজারে সংরক্ষিত", fxNote: "আনুমানিক রূপান্তর · ৫ নভেম্বর ২০২৬-এর রেফারেন্স দর · লাইভ নয়।",
            currencyNight: "/ রাত", exploreDestination: "গন্তব্য দেখুন", from: "থেকে", to: "পর্যন্ত", filtersPrefix: "ফিল্টার:", profileTitle: "আপনার ভ্রমণ মেনু", openWishlist: "পছন্দের তালিকা খুলুন ({count})", returnExplore: "থাকার জায়গা খুঁজতে ফিরুন", propertyType: "থাকার ধরন", clearSearch: "অনুসন্ধান মুছুন", destinationMatches: "{count}টি গন্তব্য মিলে গেছে", destinationMatch: "{count}টি গন্তব্য মিলে গেছে",
        },
        ja: {
            explore: "宿泊先を探す", destinations: "旅行先", wishlist: "お気に入り", trips: "旅行プラン", host: "ホストになる",
            staysNepal: "ネパール各地の宿泊先", heroFirst: "自分らしい場所を見つけよう", heroSecond: "ネパールの中心で。", heroCopy: "カトマンズの中庭からヒマラヤの隠れ家まで。自分に合うネパールの宿を見つけましょう。",
            where: "行き先は？", searchPlaceholder: "目的地、宿泊先、種類", checkin: "チェックイン", checkout: "チェックアウト", guests: "人数", guestOne: "1名", guestsMany: "{count}名", searchStays: "宿を検索",
            start: "まずはこちらから", exploreNepal: "ネパールを探索", destinationIntro: "街、湖畔、文化遺産、山道を探しましょう。", destinationEmpty: "検索に一致する目的地はありません。",
            findStay: "宿泊先を探す", staysAcross: "ネパール各地の宿", matching: "検索に一致した宿", sortBy: "並べ替え", recommended: "おすすめ", priceLow: "料金の安い順", priceHigh: "料金の高い順", alphabetical: "名前順",
            allStays: "すべて", hotel: "ホテル", resort: "リゾート", homestay: "ホームステイ", guesthouse: "ゲストハウス", hostel: "ホステル", villa: "ヴィラ", lodge: "山小屋", destination: "目的地", allDestinations: "すべての目的地", minPrice: "最低料金", maxPrice: "最高料金", any: "指定なし", clearFilters: "絞り込みを解除",
            showAll: "すべて表示",
            travelYourWay: "自分らしい旅を", lessScroll: "探す時間を減らして。", moreLiving: "体験をもっと。", escape: "次の旅先を見つける", storyTitle: "個性のある宿", storyCopy: "好奇心旺盛な旅人のための空間。", tripFitTitle: "旅のスタイルに合わせて", tripFitCopy: "場所、料金、こだわりで絞り込めます。", simpleTitle: "シンプルに", simpleCopy: "自分に合う場所を見つける、わかりやすい方法。",
            footer: "ネパールで自分の居場所を見つけよう。FlexiLodging", currency: "通貨", language: "言語", darkTheme: "ダークテーマ", lightTheme: "ライトテーマ", preferences: "設定", savePrefs: "このブラウザーに保存", fxNote: "概算換算 · 2026年11月5日の参考レート · リアルタイムではありません。",
            currencyNight: "/ 泊", exploreDestination: "目的地を見る", from: "から", to: "まで", filtersPrefix: "条件：", profileTitle: "旅行メニュー", openWishlist: "お気に入りを開く（{count}）", returnExplore: "宿の検索に戻る", propertyType: "宿泊施設の種類", clearSearch: "検索を消去", destinationMatches: "{count}件の目的地が一致", destinationMatch: "{count}件の目的地が一致",
        },
        pt: {
            explore: "Explorar estadias", destinations: "Destinos", wishlist: "Favoritos", trips: "Minhas viagens", host: "Seja anfitrião",
            staysNepal: "ESTADIAS PELO NEPAL", heroFirst: "Encontre seu lugar", heroSecond: "no coração do Nepal.", heroCopy: "Dos pátios de Catmandu aos refúgios do Himalaia. Encontre uma estadia com a sua cara.",
            where: "Para onde?", searchPlaceholder: "Destino, estadia ou tipo", checkin: "Entrada", checkout: "Saída", guests: "Hóspedes", guestOne: "1 hóspede", guestsMany: "{count} hóspedes", searchStays: "Buscar estadias",
            start: "UM BOM LUGAR PARA COMEÇAR", exploreNepal: "Explore o Nepal", destinationIntro: "Encontre uma cidade, um lago, um ponto cultural ou uma trilha de montanha.", destinationEmpty: "Nenhum destino corresponde à sua busca.",
            findStay: "ENCONTRE ONDE FICAR", staysAcross: "Estadias pelo Nepal", matching: "Estadias correspondentes", sortBy: "Ordenar por", recommended: "Recomendados", priceLow: "Menor preço primeiro", priceHigh: "Maior preço primeiro", alphabetical: "Ordem alfabética",
            allStays: "Todas", hotel: "Hotéis", resort: "Resorts", homestay: "Casas de família", guesthouse: "Pousadas", hostel: "Hostels", villa: "Vilas", lodge: "Pousadas de montanha", destination: "Destino", allDestinations: "Todos os destinos", minPrice: "Preço mínimo", maxPrice: "Preço máximo", any: "Qualquer", clearFilters: "Limpar filtros",
            showAll: "Mostrar todas",
            travelYourWay: "VIAJE DO SEU JEITO", lessScroll: "Menos busca.", moreLiving: "Mais vivências.", escape: "Encontre sua próxima viagem", storyTitle: "Estadias com personalidade", storyCopy: "Lugares especiais para viajantes curiosos.", tripFitTitle: "Combina com sua viagem", tripFitCopy: "Filtre por lugar, preço e o que é importante.", simpleTitle: "Simples por natureza", simpleCopy: "Uma forma mais clara de encontrar o lugar certo.",
            footer: "Encontre seu lugar no Nepal. FlexiLodging", currency: "Moeda", language: "Idioma", darkTheme: "Tema escuro", lightTheme: "Tema claro", preferences: "Suas preferências", savePrefs: "Salvo neste navegador", fxNote: "Conversão aproximada · referência de 5 nov. 2026 · não é em tempo real.",
            currencyNight: "/ noite", exploreDestination: "Explorar destino", from: "a partir de", to: "até", filtersPrefix: "Filtros:", profileTitle: "Seu menu de viagem", openWishlist: "Abrir favoritos ({count})", returnExplore: "Voltar a explorar estadias", propertyType: "Tipo de acomodação", clearSearch: "Limpar busca", destinationMatches: "{count} destinos correspondem", destinationMatch: "{count} destino corresponde",
        }
    });
    Object.assign(translations.hi, {
        popularPlaces: "लोकप्रिय स्थान", knownExperiences: "प्रसिद्ध अनुभव",
    });
    Object.assign(translations.zh, {
        popularPlaces: "热门地点", knownExperiences: "特色体验",
    });
    Object.assign(translations.es, {
        popularPlaces: "Lugares populares", knownExperiences: "Experiencias destacadas",
    });
    Object.assign(translations.fr, {
        popularPlaces: "Lieux populaires", knownExperiences: "Expériences connues",
    });
    Object.assign(translations.ar, {
        popularPlaces: "أماكن شهيرة", knownExperiences: "تجارب مميزة",
    });
    Object.assign(translations.bn, {
        popularPlaces: "জনপ্রিয় স্থান", knownExperiences: "পরিচিত অভিজ্ঞতা",
    });
    Object.assign(translations.ja, {
        popularPlaces: "人気スポット", knownExperiences: "代表的な体験",
    });
    Object.assign(translations.pt, {
        popularPlaces: "Lugares populares", knownExperiences: "Experiências conhecidas",
    });
    Object.assign(translations, {
        mr: {
            explore: "निवास शोधा", destinations: "स्थळे", wishlist: "इच्छासूची", trips: "माझ्या सहली", host: "यजमान बना",
            staysNepal: "नेपाळमधील निवास", heroFirst: "तुमचे ठिकाण शोधा", heroSecond: "नेपाळच्या हृदयात.", heroCopy: "काठमांडूच्या अंगणांपासून हिमालयातील शांत ठिकाणांपर्यंत. तुमच्यासाठी योग्य निवास शोधा.",
            where: "कुठे जायचे?", searchPlaceholder: "स्थळ, निवास किंवा प्रकार", checkin: "चेक-इन", checkout: "चेक-आउट", guests: "पाहुणे", guestOne: "1 पाहुणा", guestsMany: "{count} पाहुणे", searchStays: "निवास शोधा",
            start: "सुरुवात करण्यासाठी चांगले ठिकाण", exploreNepal: "नेपाळ एक्सप्लोर करा", destinationIntro: "शहर, तलावकिनारा, सांस्कृतिक ठिकाण किंवा डोंगरवाट शोधा.", destinationEmpty: "तुमच्या शोधाशी जुळणारी स्थळे नाहीत.",
            findStay: "राहण्यासाठी ठिकाण शोधा", staysAcross: "नेपाळमधील निवास", matching: "जुळणारे निवास", sortBy: "क्रमवारी", recommended: "शिफारस केलेले", priceLow: "कमी किंमत प्रथम", priceHigh: "जास्त किंमत प्रथम", alphabetical: "वर्णानुक्रमे",
            allStays: "सर्व निवास", hotel: "हॉटेल्स", resort: "रिसॉर्ट्स", homestay: "होमस्टे", guesthouse: "गेस्टहाउस", hostel: "हॉस्टेल", villa: "व्हिला", lodge: "माउंटन लॉज",
            destination: "स्थळ", allDestinations: "सर्व स्थळे", minPrice: "किमान किंमत", maxPrice: "कमाल किंमत", any: "काहीही", clearFilters: "फिल्टर हटवा", filters: "फिल्टर",
            showAll: "सर्व निवास दाखवा",
            travelYourWay: "तुमच्या पद्धतीने प्रवास", lessScroll: "कमी शोध.", moreLiving: "जास्त अनुभव.", escape: "तुमचा पुढचा प्रवास शोधा", storyTitle: "कथेसह निवास", storyCopy: "जिज्ञासू प्रवाशांसाठी निवडलेली वैशिष्ट्यपूर्ण ठिकाणे.", tripFitTitle: "तुमच्या सहलीसाठी योग्य", tripFitCopy: "ठिकाण, किंमत आणि महत्त्वाच्या तपशीलांनुसार फिल्टर करा.", simpleTitle: "साधेपणाने डिझाइन केलेले", simpleCopy: "योग्य ठिकाण शोधण्याचा अधिक स्पष्ट मार्ग.",
            footer: "नेपाळमध्ये तुमचे ठिकाण शोधा. FlexiLodging", currency: "चलन", language: "भाषा", darkTheme: "गडद थीम", lightTheme: "उजळ थीम", preferences: "तुमच्या पसंती", savePrefs: "या ब्राउझरमध्ये जतन केले",
            currencyNight: "/ रात्र", exploreDestination: "स्थळ एक्सप्लोर करा", from: "पासून", to: "पर्यंत", filtersPrefix: "फिल्टर:",
            profileTitle: "तुमचा प्रवास मेनू", propertyType: "निवासाचा प्रकार", clearSearch: "शोध पुसा", destinationMatches: "{count} स्थळे जुळली", destinationMatch: "{count} स्थळ जुळले", popularPlaces: "लोकप्रिय ठिकाणे", knownExperiences: "प्रसिद्ध अनुभव",
        },
        gu: {
            explore: "રહેઠાણ શોધો", destinations: "ગંતવ્યો", wishlist: "ઇચ્છાસૂચિ", trips: "મારી સફરો", host: "મેજબાન બનો",
            staysNepal: "નેપાળમાં રહેઠાણ", heroFirst: "તમારું સ્થળ શોધો", heroSecond: "નેપાળના હૃદયમાં.", heroCopy: "કાઠમંડુના આંગણાથી હિમાલયના શાંત આશ્રય સુધી. તમારા માટે યોગ્ય રહેઠાણ શોધો.",
            where: "ક્યાં જવું છે?", searchPlaceholder: "ગંતવ્ય, રહેઠાણ અથવા પ્રકાર", checkin: "ચેક-ઇન", checkout: "ચેક-આઉટ", guests: "મહેમાનો", guestOne: "1 મહેમાન", guestsMany: "{count} મહેમાનો", searchStays: "રહેઠાણ શોધો",
            start: "શરૂ કરવા માટેનું સારું સ્થળ", exploreNepal: "નેપાળ શોધો", destinationIntro: "શહેર, તળાવકાંઠો, સાંસ્કૃતિક સ્થળ અથવા પર્વતીય માર્ગ શોધો.", destinationEmpty: "તમારી શોધ સાથે મેળ ખાતા ગંતવ્યો મળ્યા નથી.",
            findStay: "રહેવા માટેનું સ્થળ શોધો", staysAcross: "નેપાળમાં રહેઠાણ", matching: "મેળ ખાતાં રહેઠાણ", sortBy: "ક્રમબદ્ધ કરો", recommended: "ભલામણ કરેલ", priceLow: "ઓછી કિંમત પહેલા", priceHigh: "વધુ કિંમત પહેલા", alphabetical: "વર્ણમાળા મુજબ",
            allStays: "બધાં રહેઠાણ", hotel: "હોટેલ્સ", resort: "રિસોર્ટ્સ", homestay: "હોમસ્ટે", guesthouse: "ગેસ્ટહાઉસ", hostel: "હોસ્ટેલ", villa: "વિલા", lodge: "માઉન્ટેન લૉજ",
            destination: "ગંતવ્ય", allDestinations: "બધાં ગંતવ્યો", minPrice: "લઘુત્તમ કિંમત", maxPrice: "મહત્તમ કિંમત", any: "કોઈપણ", clearFilters: "ફિલ્ટર સાફ કરો", filters: "ફિલ્ટર્સ",
            showAll: "બધાં રહેઠાણ બતાવો",
            travelYourWay: "તમારી રીતે મુસાફરી", lessScroll: "ઓછું સ્ક્રોલિંગ.", moreLiving: "વધુ અનુભવ.", escape: "તમારી આગામી સફર શોધો", storyTitle: "વાર્તા ધરાવતાં રહેઠાણ", storyCopy: "જિજ્ઞાસુ પ્રવાસીઓ માટે પસંદ કરેલી ખાસ જગ્યાઓ.", tripFitTitle: "તમારી સફર માટે યોગ્ય", tripFitCopy: "સ્થળ, કિંમત અને જરૂરી વિગતો મુજબ ફિલ્ટર કરો.", simpleTitle: "સરળ ડિઝાઇન", simpleCopy: "યોગ્ય સ્થળ શોધવાની વધુ સ્પષ્ટ રીત.",
            footer: "નેપાળમાં તમારું સ્થળ શોધો. FlexiLodging", currency: "ચલણ", language: "ભાષા", darkTheme: "ડાર્ક થીમ", lightTheme: "લાઇટ થીમ", preferences: "તમારી પસંદગીઓ", savePrefs: "આ બ્રાઉઝરમાં સાચવેલ",
            currencyNight: "/ રાત", exploreDestination: "ગંતવ્ય જુઓ", from: "થી", to: "સુધી", filtersPrefix: "ફિલ્ટર્સ:", profileTitle: "તમારું પ્રવાસ મેનૂ", propertyType: "રહેઠાણનો પ્રકાર", clearSearch: "શોધ સાફ કરો", destinationMatches: "{count} ગંતવ્યો મળ્યાં", destinationMatch: "{count} ગંતવ્ય મળ્યું", popularPlaces: "લોકપ્રિય સ્થળો", knownExperiences: "જાણીતા અનુભવો",
        },
        kn: {
            explore: "ತಂಗುವ ಸ್ಥಳಗಳನ್ನು ಅನ್ವೇಷಿಸಿ", destinations: "ತಾಣಗಳು", wishlist: "ಇಚ್ಛಾಪಟ್ಟಿ", trips: "ನನ್ನ ಪ್ರವಾಸಗಳು", host: "ಆತಿಥೇಯರಾಗಿ",
            staysNepal: "ನೇಪಾಳದಾದ್ಯಂತ ತಂಗುವ ಸ್ಥಳಗಳು", heroFirst: "ನಿಮ್ಮ ಸ್ಥಳವನ್ನು ಹುಡುಕಿ", heroSecond: "ನೇಪಾಳದ ಹೃದಯದಲ್ಲಿ.", heroCopy: "ಕಾಠ್ಮಂಡುವಿನ ಅಂಗಳಗಳಿಂದ ಹಿಮಾಲಯದ ನೆಮ್ಮದಿಯ ತಾಣಗಳವರೆಗೆ. ನಿಮಗೆ ಸರಿಹೊಂದುವ ತಂಗುವ ಸ್ಥಳವನ್ನು ಹುಡುಕಿ.",
            where: "ಎಲ್ಲಿಗೆ ಹೋಗಬೇಕು?", searchPlaceholder: "ತಾಣ, ವಸತಿ ಅಥವಾ ಪ್ರಕಾರ", checkin: "ಚೆಕ್-ಇನ್", checkout: "ಚೆಕ್-ಔಟ್", guests: "ಅತಿಥಿಗಳು", guestOne: "1 ಅತಿಥಿ", guestsMany: "{count} ಅತಿಥಿಗಳು", searchStays: "ತಂಗುವ ಸ್ಥಳಗಳನ್ನು ಹುಡುಕಿ",
            start: "ಪ್ರಾರಂಭಿಸಲು ಉತ್ತಮ ಸ್ಥಳ", exploreNepal: "ನೇಪಾಳವನ್ನು ಅನ್ವೇಷಿಸಿ", destinationIntro: "ನಗರ, ಸರೋವರದ ತೀರ, ಸಾಂಸ್ಕೃತಿಕ ಸ್ಥಳ ಅಥವಾ ಪರ್ವತದ ದಾರಿಯನ್ನು ಹುಡುಕಿ.", destinationEmpty: "ನಿಮ್ಮ ಹುಡುಕಾಟಕ್ಕೆ ಹೊಂದುವ ತಾಣಗಳು ಇಲ್ಲ.",
            findStay: "ತಂಗಲು ಸ್ಥಳವನ್ನು ಹುಡುಕಿ", staysAcross: "ನೇಪಾಳದಾದ್ಯಂತ ವಸತಿಗಳು", matching: "ಹೊಂದುವ ವಸತಿಗಳು", sortBy: "ವಿಂಗಡಿಸಿ", recommended: "ಶಿಫಾರಸು", priceLow: "ಕಡಿಮೆ ಬೆಲೆ ಮೊದಲು", priceHigh: "ಹೆಚ್ಚಿನ ಬೆಲೆ ಮೊದಲು", alphabetical: "ಅಕ್ಷರ ಕ್ರಮ",
            allStays: "ಎಲ್ಲಾ ವಸತಿಗಳು", hotel: "ಹೋಟೆಲ್‌ಗಳು", resort: "ರಿಸಾರ್ಟ್‌ಗಳು", homestay: "ಹೋಮ್‌ಸ್ಟೇಗಳು", guesthouse: "ಗೆಸ್ಟ್‌ಹೌಸ್‌ಗಳು", hostel: "ಹಾಸ್ಟೆಲ್", villa: "ವಿಲ್ಲಾ", lodge: "ಪರ್ವತ ಲಾಡ್ಜ್‌ಗಳು",
            destination: "ತಾಣ", allDestinations: "ಎಲ್ಲಾ ತಾಣಗಳು", minPrice: "ಕನಿಷ್ಠ ಬೆಲೆ", maxPrice: "ಗರಿಷ್ಠ ಬೆಲೆ", any: "ಯಾವುದಾದರೂ", clearFilters: "ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ", filters: "ಫಿಲ್ಟರ್‌ಗಳು",
            showAll: "ಎಲ್ಲಾ ವಸತಿಗಳನ್ನು ತೋರಿಸಿ",
            travelYourWay: "ನಿಮ್ಮ ರೀತಿಯಲ್ಲಿ ಪ್ರಯಾಣಿಸಿ", lessScroll: "ಕಡಿಮೆ ಹುಡುಕಾಟ.", moreLiving: "ಹೆಚ್ಚು ಅನುಭವ.", escape: "ನಿಮ್ಮ ಮುಂದಿನ ಪ್ರವಾಸವನ್ನು ಹುಡುಕಿ", storyTitle: "ಕಥೆ ಇರುವ ವಸತಿಗಳು", storyCopy: "ಕುತೂಹಲದ ಪ್ರವಾಸಿಗರಿಗಾಗಿ ಆಯ್ಕೆ ಮಾಡಿದ ವಿಶೇಷ ಸ್ಥಳಗಳು.", tripFitTitle: "ನಿಮ್ಮ ಪ್ರವಾಸಕ್ಕೆ ಸರಿಹೊಂದುತ್ತದೆ", tripFitCopy: "ಸ್ಥಳ, ಬೆಲೆ ಮತ್ತು ಮುಖ್ಯ ವಿವರಗಳ ಪ್ರಕಾರ ಫಿಲ್ಟರ್ ಮಾಡಿ.", simpleTitle: "ಸರಳ ವಿನ್ಯಾಸ", simpleCopy: "ಸರಿಯಾದ ಸ್ಥಳವನ್ನು ಹುಡುಕುವ ಸ್ಪಷ್ಟ ಮಾರ್ಗ.",
            footer: "ನೇಪಾಳದಲ್ಲಿ ನಿಮ್ಮ ಸ್ಥಳವನ್ನು ಹುಡುಕಿ. FlexiLodging", currency: "ಕರೆನ್ಸಿ", language: "ಭಾಷೆ", darkTheme: "ಡಾರ್ಕ್ ಥೀಮ್", lightTheme: "ಲೈಟ್ ಥೀಮ್", preferences: "ನಿಮ್ಮ ಆದ್ಯತೆಗಳು", savePrefs: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ",
            currencyNight: "/ ರಾತ್ರಿ", exploreDestination: "ತಾಣವನ್ನು ಅನ್ವೇಷಿಸಿ", from: "ಇಂದ", to: "ವರೆಗೆ", filtersPrefix: "ಫಿಲ್ಟರ್‌ಗಳು:", profileTitle: "ನಿಮ್ಮ ಪ್ರಯಾಣ ಮೆನು", propertyType: "ವಸತಿ ಪ್ರಕಾರ", clearSearch: "ಹುಡುಕಾಟ ತೆರವುಗೊಳಿಸಿ", destinationMatches: "{count} ತಾಣಗಳು ಹೊಂದಿವೆ", destinationMatch: "{count} ತಾಣ ಹೊಂದಿದೆ", popularPlaces: "ಜನಪ್ರಿಯ ಸ್ಥಳಗಳು", knownExperiences: "ಪ್ರಸಿದ್ಧ ಅನುಭವಗಳು",
        },
        ta: {
            explore: "தங்குமிடங்களை ஆராயுங்கள்", destinations: "இடங்கள்", wishlist: "விருப்பப்பட்டியல்", trips: "என் பயணங்கள்", host: "விருந்தோம்புநராகுங்கள்",
            staysNepal: "நேபாளம் முழுவதும் தங்குமிடங்கள்", heroFirst: "உங்கள் இடத்தைக் கண்டுபிடியுங்கள்", heroSecond: "நேபாளத்தின் இதயத்தில்.", heroCopy: "காத்மாண்டுவின் முற்றங்களிலிருந்து இமயமலையின் அமைதியான தங்குமிடங்கள் வரை. உங்களுக்கு ஏற்ற இடத்தைக் கண்டுபிடியுங்கள்.",
            where: "எங்கே செல்ல வேண்டும்?", searchPlaceholder: "இடம், தங்குமிடம் அல்லது வகை", checkin: "செக்-இன்", checkout: "செக்-அவுட்", guests: "விருந்தினர்கள்", guestOne: "1 விருந்தினர்", guestsMany: "{count} விருந்தினர்கள்", searchStays: "தங்குமிடங்களைத் தேடுங்கள்",
            start: "தொடங்க நல்ல இடம்", exploreNepal: "நேபாளத்தை ஆராயுங்கள்", destinationIntro: "நகரம், ஏரிக்கரை, கலாச்சார இடம் அல்லது மலைப்பாதையைக் கண்டுபிடியுங்கள்.", destinationEmpty: "உங்கள் தேடலுடன் பொருந்தும் இடங்கள் இல்லை.",
            findStay: "தங்க இடத்தைக் கண்டுபிடியுங்கள்", staysAcross: "நேபாளம் முழுவதும் தங்குமிடங்கள்", matching: "பொருந்தும் தங்குமிடங்கள்", sortBy: "வரிசைப்படுத்து", recommended: "பரிந்துரைக்கப்பட்டது", priceLow: "குறைந்த விலை முதலில்", priceHigh: "அதிக விலை முதலில்", alphabetical: "அகரவரிசை",
            allStays: "அனைத்து தங்குமிடங்கள்", hotel: "ஹோட்டல்கள்", resort: "ரிசார்ட்டுகள்", homestay: "ஹோம் ஸ்டேக்கள்", guesthouse: "விருந்தினர் இல்லங்கள்", hostel: "விடுதிகள்", villa: "வில்லாக்கள்", lodge: "மலை லாட்ஜ்கள்",
            destination: "இடம்", allDestinations: "அனைத்து இடங்கள்", minPrice: "குறைந்தபட்ச விலை", maxPrice: "அதிகபட்ச விலை", any: "எதுவும்", clearFilters: "வடிகட்டிகளை அழி", filters: "வடிகட்டிகள்",
            showAll: "அனைத்து தங்குமிடங்களையும் காட்டு",
            travelYourWay: "உங்கள் வழியில் பயணம்", lessScroll: "குறைந்த தேடல்.", moreLiving: "அதிக அனுபவம்.", escape: "உங்கள் அடுத்த பயணத்தைக் கண்டுபிடியுங்கள்", storyTitle: "கதை கொண்ட தங்குமிடங்கள்", storyCopy: "ஆர்வமுள்ள பயணிகளுக்காகத் தேர்ந்தெடுக்கப்பட்ட தனித்துவமான இடங்கள்.", tripFitTitle: "உங்கள் பயணத்திற்கு ஏற்றது", tripFitCopy: "இடம், விலை மற்றும் முக்கிய விவரங்களின் அடிப்படையில் வடிகட்டவும்.", simpleTitle: "எளிமையான வடிவமைப்பு", simpleCopy: "சரியான இடத்தைக் கண்டுபிடிக்க ஒரு தெளிவான வழி.",
            footer: "நேபாளத்தில் உங்களுக்கான இடத்தைக் கண்டுபிடியுங்கள். FlexiLodging", currency: "நாணயம்", language: "மொழி", darkTheme: "இருண்ட தீம்", lightTheme: "ஒளி தீம்", preferences: "உங்கள் விருப்பங்கள்", savePrefs: "இந்த உலாவியில் சேமிக்கப்பட்டது",
            currencyNight: "/ இரவு", exploreDestination: "இடத்தை ஆராயுங்கள்", from: "முதல்", to: "வரை", filtersPrefix: "வடிகட்டிகள்:", profileTitle: "உங்கள் பயண மெனு", propertyType: "தங்குமிட வகை", clearSearch: "தேடலை அழி", destinationMatches: "{count} இடங்கள் பொருந்துகின்றன", destinationMatch: "{count} இடம் பொருந்துகிறது", popularPlaces: "பிரபலமான இடங்கள்", knownExperiences: "அறியப்பட்ட அனுபவங்கள்",
        },
        te: {
            explore: "బసలను అన్వేషించండి", destinations: "గమ్యస్థానాలు", wishlist: "కోరికల జాబితా", trips: "నా ప్రయాణాలు", host: "హోస్ట్‌గా మారండి",
            staysNepal: "నేపాల్ అంతటా బసలు", heroFirst: "మీ స్థలాన్ని కనుగొనండి", heroSecond: "నేపాల్ హృదయంలో.", heroCopy: "కాఠ్మాండు ఆవరణాల నుంచి హిమాలయాల ప్రశాంత ప్రదేశాల వరకు. మీకు సరిపోయే బసను కనుగొనండి.",
            where: "ఎక్కడికి వెళ్లాలి?", searchPlaceholder: "గమ్యం, బస లేదా రకం", checkin: "చెక్-ఇన్", checkout: "చెక్-అవుట్", guests: "అతిథులు", guestOne: "1 అతిథి", guestsMany: "{count} అతిథులు", searchStays: "బసలను వెతకండి",
            start: "ప్రారంభించడానికి మంచి ప్రదేశం", exploreNepal: "నేపాల్‌ను అన్వేషించండి", destinationIntro: "నగరం, సరస్సు ఒడ్డుని ప్రదేశం, సాంస్కృతిక స్థలం లేదా పర్వత మార్గాన్ని కనుగొనండి.", destinationEmpty: "మీ శోధనకు సరిపోయే గమ్యస్థానాలు లేవు.",
            findStay: "బస చేయడానికి స్థలాన్ని కనుగొనండి", staysAcross: "నేపాల్ అంతటా బసలు", matching: "సరిపోయే బసలు", sortBy: "క్రమబద్ధీకరించు", recommended: "సిఫార్సు", priceLow: "తక్కువ ధర మొదట", priceHigh: "అధిక ధర మొదట", alphabetical: "అక్షరక్రమం",
            allStays: "అన్ని బసలు", hotel: "హోటళ్లు", resort: "రిసార్టులు", homestay: "హోమ్‌స్టేలు", guesthouse: "గెస్ట్‌హౌస్‌లు", hostel: "హాస్టళ్లు", villa: "విల్లాలు", lodge: "పర్వత లాడ్జ్‌లు",
            destination: "గమ్యం", allDestinations: "అన్ని గమ్యస్థానాలు", minPrice: "కనిష్ఠ ధర", maxPrice: "గరిష్ఠ ధర", any: "ఏదైనా", clearFilters: "ఫిల్టర్‌లను తొలగించండి", filters: "ఫిల్టర్‌లు",
            showAll: "అన్ని బసలను చూపించండి",
            travelYourWay: "మీ విధంగా ప్రయాణించండి", lessScroll: "తక్కువ వెతుకులాట.", moreLiving: "ఎక్కువ అనుభవం.", escape: "మీ తదుపరి విహారాన్ని కనుగొనండి", storyTitle: "కథ ఉన్న బసలు", storyCopy: "ఆసక్తి ఉన్న ప్రయాణికుల కోసం ఎంచుకున్న ప్రత్యేక ప్రదేశాలు.", tripFitTitle: "మీ ప్రయాణానికి సరిపోతుంది", tripFitCopy: "స్థలం, ధర మరియు ముఖ్యమైన వివరాల ద్వారా ఫిల్టర్ చేయండి.", simpleTitle: "సరళమైన రూపకల్పన", simpleCopy: "సరైన స్థలాన్ని కనుగొనడానికి స్పష్టమైన మార్గం.",
            footer: "నేపాల్‌లో మీ స్థలాన్ని కనుగొనండి. FlexiLodging", currency: "కరెన్సీ", language: "భాష", darkTheme: "డార్క్ థీమ్", lightTheme: "లైట్ థీమ్", preferences: "మీ ప్రాధాన్యతలు", savePrefs: "ఈ బ్రౌజర్‌లో సేవ్ చేయబడింది",
            currencyNight: "/ రాత్రి", exploreDestination: "గమ్యాన్ని అన్వేషించండి", from: "నుంచి", to: "వరకు", filtersPrefix: "ఫిల్టర్‌లు:", profileTitle: "మీ ప్రయాణ మెనూ", propertyType: "వసతి రకం", clearSearch: "శోధనను తొలగించండి", destinationMatches: "{count} గమ్యస్థానాలు సరిపోలాయి", destinationMatch: "{count} గమ్యం సరిపోలింది", popularPlaces: "ప్రసిద్ధ ప్రదేశాలు", knownExperiences: "తెలిసిన అనుభవాలు",
        },
        ml: {
            explore: "താമസങ്ങൾ കണ്ടെത്തുക", destinations: "ലക്ഷ്യസ്ഥാനങ്ങൾ", wishlist: "ആഗ്രഹപ്പട്ടിക", trips: "എന്റെ യാത്രകൾ", host: "ഹോസ്റ്റാകൂ",
            staysNepal: "നേപ്പാളിലുടനീളമുള്ള താമസങ്ങൾ", heroFirst: "നിങ്ങളുടെ ഇടം കണ്ടെത്തൂ", heroSecond: "നേപ്പാളിന്റെ ഹൃദയത്തിൽ.", heroCopy: "കാഠ്മണ്ഡുവിലെ മുറ്റങ്ങളിൽ നിന്ന് ഹിമാലയത്തിലെ ശാന്തമായ ഇടങ്ങൾ വരെ. നിങ്ങൾക്ക് അനുയോജ്യമായ താമസം കണ്ടെത്തൂ.",
            where: "എങ്ങോട്ട് പോകണം?", searchPlaceholder: "ലക്ഷ്യസ്ഥാനം, താമസം അല്ലെങ്കിൽ തരം", checkin: "ചെക്ക്-ഇൻ", checkout: "ചെക്ക്-ഔട്ട്", guests: "അതിഥികൾ", guestOne: "1 അതിഥി", guestsMany: "{count} അതിഥികൾ", searchStays: "താമസങ്ങൾ തിരയൂ",
            start: "തുടങ്ങാൻ നല്ലൊരു സ്ഥലം", exploreNepal: "നേപ്പാൾ കണ്ടെത്തൂ", destinationIntro: "നഗരം, തടാകക്കര, സാംസ്കാരിക ഇടം അല്ലെങ്കിൽ മലനടപ്പാത കണ്ടെത്തൂ.", destinationEmpty: "നിങ്ങളുടെ തിരച്ചിലുമായി പൊരുത്തപ്പെടുന്ന ലക്ഷ്യസ്ഥാനങ്ങളില്ല.",
            findStay: "താമസിക്കാനുള്ള ഇടം കണ്ടെത്തൂ", staysAcross: "നേപ്പാളിലുടനീളമുള്ള താമസങ്ങൾ", matching: "പൊരുത്തപ്പെടുന്ന താമസങ്ങൾ", sortBy: "ക്രമീകരിക്കുക", recommended: "ശുപാർശ ചെയ്തത്", priceLow: "കുറഞ്ഞ വില ആദ്യം", priceHigh: "കൂടിയ വില ആദ്യം", alphabetical: "അക്ഷരമാലാക്രമം",
            allStays: "എല്ലാ താമസങ്ങളും", hotel: "ഹോട്ടലുകൾ", resort: "റിസോർട്ടുകൾ", homestay: "ഹോംസ്റ്റേകൾ", guesthouse: "ഗസ്റ്റ് ഹൗസുകൾ", hostel: "ഹോസ്റ്റലുകൾ", villa: "വില്ലകൾ", lodge: "മലനിര ലോഡ്ജുകൾ",
            destination: "ലക്ഷ്യസ്ഥാനം", allDestinations: "എല്ലാ ലക്ഷ്യസ്ഥാനങ്ങളും", minPrice: "കുറഞ്ഞ വില", maxPrice: "കൂടിയ വില", any: "ഏതെങ്കിലും", clearFilters: "ഫിൽട്ടറുകൾ മായ്ക്കൂ", filters: "ഫിൽട്ടറുകൾ",
            showAll: "എല്ലാ താമസങ്ങളും കാണൂ",
            travelYourWay: "നിങ്ങളുടെ രീതിയിൽ യാത്ര ചെയ്യൂ", lessScroll: "കുറച്ച് തിരച്ചിൽ.", moreLiving: "കൂടുതൽ അനുഭവം.", escape: "നിങ്ങളുടെ അടുത്ത യാത്ര കണ്ടെത്തൂ", storyTitle: "കഥയുള്ള താമസങ്ങൾ", storyCopy: "കൗതുകമുള്ള യാത്രികർക്കായി തിരഞ്ഞെടുത്ത പ്രത്യേക ഇടങ്ങൾ.", tripFitTitle: "നിങ്ങളുടെ യാത്രയ്ക്ക് അനുയോജ്യം", tripFitCopy: "സ്ഥലം, വില, പ്രധാന വിശദാംശങ്ങൾ എന്നിവ ഉപയോഗിച്ച് ഫിൽട്ടർ ചെയ്യൂ.", simpleTitle: "ലളിതമായ രൂപകൽപ്പന", simpleCopy: "ശരിയായ ഇടം കണ്ടെത്താനുള്ള വ്യക്തമായ മാർഗം.",
            footer: "നേപ്പാളിൽ നിങ്ങളുടെ ഇടം കണ്ടെത്തൂ. FlexiLodging", currency: "കറൻസി", language: "ഭാഷ", darkTheme: "ഡാർക്ക് തീം", lightTheme: "ലൈറ്റ് തീം", preferences: "നിങ്ങളുടെ മുൻഗണനകൾ", savePrefs: "ഈ ബ്രൗസറിൽ സൂക്ഷിച്ചു",
            currencyNight: "/ രാത്രി", exploreDestination: "ലക്ഷ്യസ്ഥാനം കണ്ടെത്തൂ", from: "മുതൽ", to: "വരെ", filtersPrefix: "ഫിൽട്ടറുകൾ:", profileTitle: "നിങ്ങളുടെ യാത്രാ മെനു", propertyType: "താമസത്തിന്റെ തരം", clearSearch: "തിരച്ചിൽ മായ്ക്കൂ", destinationMatches: "{count} ലക്ഷ്യസ്ഥാനങ്ങൾ പൊരുത്തപ്പെട്ടു", destinationMatch: "{count} ലക്ഷ്യസ്ഥാനം പൊരുത്തപ്പെട്ടു", popularPlaces: "ജനപ്രിയ ഇടങ്ങൾ", knownExperiences: "പ്രശസ്ത അനുഭവങ്ങൾ",
        },
        pa: {
            explore: "ਠਹਿਰਨ ਦੀਆਂ ਥਾਵਾਂ ਵੇਖੋ", destinations: "ਮੰਜ਼ਿਲਾਂ", wishlist: "ਇੱਛਾ-ਸੂਚੀ", trips: "ਮੇਰੀਆਂ ਯਾਤਰਾਵਾਂ", host: "ਮੇਜ਼ਬਾਨ ਬਣੋ",
            staysNepal: "ਨੇਪਾਲ ਭਰ ਵਿੱਚ ਠਹਿਰਨ ਦੀਆਂ ਥਾਵਾਂ", heroFirst: "ਆਪਣੀ ਥਾਂ ਲੱਭੋ", heroSecond: "ਨੇਪਾਲ ਦੇ ਦਿਲ ਵਿੱਚ।", heroCopy: "ਕਾਠਮੰਡੂ ਦੇ ਵਿਹੜਿਆਂ ਤੋਂ ਹਿਮਾਲਿਆਈ ਸ਼ਾਂਤ ਥਾਵਾਂ ਤੱਕ। ਆਪਣੇ ਲਈ ਢੁਕਵਾਂ ਠਹਿਰਾਅ ਲੱਭੋ।",
            where: "ਕਿੱਥੇ ਜਾਣਾ ਹੈ?", searchPlaceholder: "ਮੰਜ਼ਿਲ, ਠਹਿਰਾਅ ਜਾਂ ਕਿਸਮ", checkin: "ਚੈੱਕ-ਇਨ", checkout: "ਚੈੱਕ-ਆਊਟ", guests: "ਮਹਿਮਾਨ", guestOne: "1 ਮਹਿਮਾਨ", guestsMany: "{count} ਮਹਿਮਾਨ", searchStays: "ਠਹਿਰਾਅ ਲੱਭੋ",
            start: "ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਚੰਗੀ ਥਾਂ", exploreNepal: "ਨੇਪਾਲ ਵੇਖੋ", destinationIntro: "ਸ਼ਹਿਰ, ਝੀਲ ਕਿਨਾਰਾ, ਸੱਭਿਆਚਾਰਕ ਥਾਂ ਜਾਂ ਪਹਾੜੀ ਰਸਤਾ ਲੱਭੋ.", destinationEmpty: "ਤੁਹਾਡੀ ਖੋਜ ਨਾਲ ਮਿਲਦੀਆਂ ਮੰਜ਼ਿਲਾਂ ਨਹੀਂ ਹਨ।",
            findStay: "ਰਹਿਣ ਲਈ ਥਾਂ ਲੱਭੋ", staysAcross: "ਨੇਪਾਲ ਭਰ ਵਿੱਚ ਠਹਿਰਾਅ", matching: "ਮਿਲਦੇ ਠਹਿਰਾਅ", sortBy: "ਕ੍ਰਮਬੱਧ ਕਰੋ", recommended: "ਸਿਫ਼ਾਰਸ਼ੀ", priceLow: "ਘੱਟ ਕੀਮਤ ਪਹਿਲਾਂ", priceHigh: "ਵੱਧ ਕੀਮਤ ਪਹਿਲਾਂ", alphabetical: "ਵਰਨਮਾਲਾ ਅਨੁਸਾਰ",
            allStays: "ਸਾਰੇ ਠਹਿਰਾਅ", hotel: "ਹੋਟਲ", resort: "ਰਿਜ਼ੋਰਟ", homestay: "ਹੋਮਸਟੇ", guesthouse: "ਗੈਸਟਹਾਊਸ", hostel: "ਹੋਸਟਲ", villa: "ਵਿਲਾ", lodge: "ਪਹਾੜੀ ਲੌਜ",
            destination: "ਮੰਜ਼ਿਲ", allDestinations: "ਸਾਰੀਆਂ ਮੰਜ਼ਿਲਾਂ", minPrice: "ਘੱਟੋ-ਘੱਟ ਕੀਮਤ", maxPrice: "ਵੱਧ ਤੋਂ ਵੱਧ ਕੀਮਤ", any: "ਕੋਈ ਵੀ", clearFilters: "ਫਿਲਟਰ ਸਾਫ਼ ਕਰੋ", filters: "ਫਿਲਟਰ",
            showAll: "ਸਾਰੇ ਠਹਿਰਾਅ ਦਿਖਾਓ",
            travelYourWay: "ਆਪਣੇ ਤਰੀਕੇ ਨਾਲ ਯਾਤਰਾ", lessScroll: "ਘੱਟ ਖੋਜ।", moreLiving: "ਵੱਧ ਤਜਰਬਾ।", escape: "ਆਪਣੀ ਅਗਲੀ ਯਾਤਰਾ ਲੱਭੋ", storyTitle: "ਕਹਾਣੀ ਵਾਲੇ ਠਹਿਰਾਅ", storyCopy: "ਜਿਗਿਆਸੂ ਯਾਤਰੀਆਂ ਲਈ ਚੁਣੀਆਂ ਹੋਈਆਂ ਖਾਸ ਥਾਵਾਂ।", tripFitTitle: "ਤੁਹਾਡੀ ਯਾਤਰਾ ਲਈ ਢੁਕਵਾਂ", tripFitCopy: "ਥਾਂ, ਕੀਮਤ ਅਤੇ ਜ਼ਰੂਰੀ ਵੇਰਵਿਆਂ ਅਨੁਸਾਰ ਫਿਲਟਰ ਕਰੋ।", simpleTitle: "ਸਧਾਰਨ ਡਿਜ਼ਾਈਨ", simpleCopy: "ਸਹੀ ਥਾਂ ਲੱਭਣ ਦਾ ਸਾਫ਼ ਤਰੀਕਾ।",
            footer: "ਨੇਪਾਲ ਵਿੱਚ ਆਪਣੀ ਥਾਂ ਲੱਭੋ। FlexiLodging", currency: "ਮੁਦਰਾ", language: "ਭਾਸ਼ਾ", darkTheme: "ਡਾਰਕ ਥੀਮ", lightTheme: "ਲਾਈਟ ਥੀਮ", preferences: "ਤੁਹਾਡੀਆਂ ਪਸੰਦਾਂ", savePrefs: "ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਸੰਭਾਲਿਆ ਗਿਆ",
            currencyNight: "/ ਰਾਤ", exploreDestination: "ਮੰਜ਼ਿਲ ਵੇਖੋ", from: "ਤੋਂ", to: "ਤੱਕ", filtersPrefix: "ਫਿਲਟਰ:", profileTitle: "ਤੁਹਾਡਾ ਯਾਤਰਾ ਮੀਨੂ", propertyType: "ਰਿਹਾਇਸ਼ ਦੀ ਕਿਸਮ", clearSearch: "ਖੋਜ ਸਾਫ਼ ਕਰੋ", destinationMatches: "{count} ਮੰਜ਼ਿਲਾਂ ਮਿਲੀਆਂ", destinationMatch: "{count} ਮੰਜ਼ਿਲ ਮਿਲੀ", popularPlaces: "ਲੋਕਪ੍ਰਿਯ ਥਾਵਾਂ", knownExperiences: "ਮਸ਼ਹੂਰ ਤਜਰਬੇ",
        },
        ur: {
            explore: "قیام گاہیں دیکھیں", destinations: "مقامات", wishlist: "پسندیدہ فہرست", trips: "میرے سفر", host: "میزبان بنیں",
            staysNepal: "نیپال بھر میں قیام گاہیں", heroFirst: "اپنی جگہ تلاش کریں", heroSecond: "نیپال کے دل میں۔", heroCopy: "کھٹمنڈو کے صحنوں سے ہمالیہ کی پُرسکون پناہ گاہوں تک، اپنے لیے مناسب قیام تلاش کریں۔",
            where: "کہاں جانا ہے؟", searchPlaceholder: "مقام، قیام یا قسم", checkin: "چیک اِن", checkout: "چیک آؤٹ", guests: "مہمان", guestOne: "1 مہمان", guestsMany: "{count} مہمان", searchStays: "قیام گاہیں تلاش کریں",
            start: "شروع کرنے کے لیے اچھی جگہ", exploreNepal: "نیپال دریافت کریں", destinationIntro: "شہر، جھیل کنارے، ثقافتی مقام یا پہاڑی راستہ تلاش کریں۔", destinationEmpty: "آپ کی تلاش سے مطابقت رکھنے والے مقامات نہیں ملے۔",
            findStay: "قیام کے لیے جگہ تلاش کریں", staysAcross: "نیپال بھر میں قیام گاہیں", matching: "مطابق قیام گاہیں", sortBy: "ترتیب دیں", recommended: "تجویز کردہ", priceLow: "کم قیمت پہلے", priceHigh: "زیادہ قیمت پہلے", alphabetical: "حروف تہجی کے مطابق",
            allStays: "تمام قیام گاہیں", hotel: "ہوٹل", resort: "ریزورٹ", homestay: "ہوم اسٹے", guesthouse: "گیسٹ ہاؤس", hostel: "ہاسٹل", villa: "ولا", lodge: "پہاڑی لاج",
            destination: "مقام", allDestinations: "تمام مقامات", minPrice: "کم از کم قیمت", maxPrice: "زیادہ سے زیادہ قیمت", any: "کوئی بھی", clearFilters: "فلٹر صاف کریں", filters: "فلٹرز",
            showAll: "تمام قیام گاہیں دکھائیں",
            travelYourWay: "اپنے انداز میں سفر کریں", lessScroll: "کم تلاش۔", moreLiving: "زیادہ تجربہ۔", escape: "اپنا اگلا سفر تلاش کریں", storyTitle: "کہانی رکھنے والی قیام گاہیں", storyCopy: "تجسس رکھنے والے مسافروں کے لیے منتخب خاص مقامات۔", tripFitTitle: "آپ کے سفر کے لیے موزوں", tripFitCopy: "مقام، قیمت اور اہم تفصیلات کے مطابق فلٹر کریں۔", simpleTitle: "سادہ ڈیزائن", simpleCopy: "صحیح جگہ تلاش کرنے کا واضح طریقہ۔",
            footer: "نیپال میں اپنی جگہ تلاش کریں۔ FlexiLodging", currency: "کرنسی", language: "زبان", darkTheme: "ڈارک تھیم", lightTheme: "لائٹ تھیم", preferences: "آپ کی ترجیحات", savePrefs: "اس براؤزر میں محفوظ ہے",
            currencyNight: "/ رات", exploreDestination: "مقام دریافت کریں", from: "سے", to: "تک", filtersPrefix: "فلٹرز:", profileTitle: "آپ کا سفری مینو", propertyType: "قیام کی قسم", clearSearch: "تلاش صاف کریں", destinationMatches: "{count} مقامات مطابقت رکھتے ہیں", destinationMatch: "{count} مقام مطابقت رکھتا ہے", popularPlaces: "مقبول مقامات", knownExperiences: "مشہور تجربات",
        }
    });

    window.FlexiLodgingSite = Object.freeze({ destinations, listingPhoto, FX_RATES, currencyNames, languages, translations });
})();
