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

    // Fictional listings and nightly rates only demonstrate the interface. Each
    // location photos, not pictures of the fictional properties.
    const properties = [
        { id: "ktm-courtyard", destinationId: "kathmandu", name: "Courtyard Guesthouse (Sample)", type: "Guesthouse", rate: 4200, capacity: 3, description: "A fictional guesthouse concept with a quiet shared courtyard and easy access to old-city walks.", amenities: ["Courtyard", "Breakfast concept", "Wi-Fi concept"] },
        { id: "ktm-boutique", destinationId: "kathmandu", name: "Valley View Boutique Stay (Sample)", type: "Boutique hotel", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Kathmandu_Durbar_Square%2C_Kathmandu%2C_Nepal.jpg?width=1000", imageAlt: "Kathmandu Durbar Square in Nepal", photoSource: "https://commons.wikimedia.org/wiki/File:Kathmandu_Durbar_Square,_Kathmandu,_Nepal.jpg", photoCredit: "Bikash Darai / Wikimedia Commons · CC BY-SA 4.0", rate: 6800, capacity: 2, description: "A sample boutique stay concept for travellers who want a calm base between heritage visits.", amenities: ["Lounge concept", "Breakfast concept", "City access"] },
        { id: "pokhara-budget", destinationId: "pokhara", name: "Lakeside Budget Rooms (Sample)", type: "Budget stay", rate: 2800, capacity: 2, description: "A sample budget base near the lake, designed for exploring Pokhara on foot.", amenities: ["Shared terrace", "Wi-Fi concept", "Lake walks"] },
        { id: "pokhara-resort", destinationId: "pokhara", name: "Phewa View Resort (Sample)", type: "Resort", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Phewa_Lake_in_Pokhara%2C_Nepal.jpg?width=1000", imageAlt: "Phewa Lake and Machhapuchhre reflected in Pokhara", photoSource: "https://commons.wikimedia.org/wiki/File:Phewa_Lake_in_Pokhara,_Nepal.jpg", photoCredit: "Abishkar Gautam / Wikimedia Commons · CC BY-SA 4.0", rate: 7800, capacity: 4, description: "An illustrative resort concept with a garden and views toward the lake and surrounding hills.", amenities: ["Garden concept", "Restaurant concept", "Family rooms"] },
        { id: "bhaktapur-homestay", destinationId: "bhaktapur", name: "Pottery Lane Homestay (Sample)", type: "Homestay", rate: 3400, capacity: 3, description: "A fictional homestay concept inspired by Bhaktapur’s craft lanes and traditional courtyard homes.", amenities: ["Courtyard concept", "Local breakfast", "Walking location"] },
        { id: "lalitpur-hotel", destinationId: "lalitpur", name: "Patan Courtyard Hotel (Sample)", type: "Hotel", rate: 5400, capacity: 3, description: "A sample small-hotel concept near Patan’s historic squares and workshops.", amenities: ["Courtyard concept", "Restaurant concept", "Wi-Fi concept"] },
        { id: "nagarkot-lodge", destinationId: "nagarkot", name: "Hillside Sunrise Lodge (Sample)", type: "Mountain lodge", rate: 4600, capacity: 3, description: "A fictional ridge lodge concept for early starts and clear-weather mountain views.", amenities: ["View terrace concept", "Tea service", "Hiking access"] },
        { id: "nagarkot-guesthouse", destinationId: "nagarkot", name: "Ridge Walk Guesthouse (Sample)", type: "Guesthouse", image: "https://commons.wikimedia.org/wiki/Special:FilePath/%40_Nagarkot.jpg?width=1000", imageAlt: "Mountain view from Club Himalaya in Nagarkot, Nepal", photoSource: "https://commons.wikimedia.org/wiki/File:@_Nagarkot.jpg", photoCredit: "Navina Dulal / Wikimedia Commons · CC BY-SA 3.0", rate: 3600, capacity: 4, description: "A sample guesthouse concept near short hillside walks and Nagarkot viewpoints.", amenities: ["Shared lounge", "Breakfast concept", "Trail access"] },
        { id: "chitwan-resort", destinationId: "chitwan", name: "Forest Edge Resort (Sample)", type: "Resort", rate: 6900, capacity: 4, description: "An illustrative base for arranging guided nature activities and learning about the local landscape.", amenities: ["Garden concept", "Dining concept", "Activity desk concept"] },
        { id: "chitwan-homestay", destinationId: "chitwan", name: "Terai Village Homestay (Sample)", type: "Homestay", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Sauraha_%2815%29.JPG?width=1000", imageAlt: "A view from Sauraha in Chitwan, Nepal", photoSource: "https://commons.wikimedia.org/wiki/File:Sauraha_(15).JPG", photoCredit: "Brabim Bhandari / Wikimedia Commons · CC BY-SA 3.0", rate: 3500, capacity: 3, description: "A fictional homestay concept centered on local food, village walks and cultural learning.", amenities: ["Home-cooked meal concept", "Garden", "Local guide concept"] },
        { id: "lumbini-guesthouse", destinationId: "lumbini", name: "Sacred Garden Guesthouse (Sample)", type: "Guesthouse", rate: 3100, capacity: 2, description: "A sample quiet guesthouse concept for visitors exploring the Sacred Garden and monasteries.", amenities: ["Quiet lounge", "Breakfast concept", "Cycle hire concept"] },
        { id: "mustang-lodge", destinationId: "mustang", name: "Kali Gandaki Trail Lodge (Sample)", type: "Mountain lodge", rate: 4700, capacity: 3, description: "A fictional trekking lodge concept with a warm dining room and a place to dry hiking gear.", amenities: ["Dining room concept", "Hot drinks", "Trek support concept"] },
        { id: "mustang-budget", destinationId: "mustang", name: "Lo Manthang Budget Rooms (Sample)", type: "Budget stay", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Lo_Manthang%2C_Upper_Mustang%2C_Nepal.jpg?width=1000", imageAlt: "Lo Manthang, the walled town in Upper Mustang, Nepal", photoSource: "https://commons.wikimedia.org/wiki/File:Lo_Manthang,_Upper_Mustang,_Nepal.jpg", photoCredit: "Safalphotos / Wikimedia Commons · CC BY-SA 4.0", rate: 2900, capacity: 2, description: "A sample budget-room concept for independent travellers exploring the highland settlements.", amenities: ["Shared dining", "Warm bedding concept", "Local walks"] },
        { id: "manang-lodge", destinationId: "manang", name: "Marsyangdi Mountain Lodge (Sample)", type: "Mountain lodge", rate: 3900, capacity: 3, description: "A fictional lodge concept with simple rooms for trekkers taking time to acclimatize.", amenities: ["Hearty meals concept", "Common room", "Trekking support concept"] },
        { id: "bandipur-boutique", destinationId: "bandipur", name: "Bazaar Lane Boutique Stay (Sample)", type: "Boutique hotel", rate: 5200, capacity: 2, description: "A sample heritage-inspired stay concept close to the old bazaar and hill viewpoints.", amenities: ["Balcony concept", "Courtyard", "Breakfast concept"] },
        { id: "ghandruk-homestay", destinationId: "ghandruk", name: "Gurung Village Homestay (Sample)", type: "Homestay", rate: 3200, capacity: 3, description: "A fictional village homestay concept with shared meals and views of the Annapurna foothills.", amenities: ["Home-cooked meal concept", "Village walks", "Mountain views"] },
        { id: "ghandruk-lodge", destinationId: "ghandruk", name: "Annapurna Footpath Lodge (Sample)", type: "Mountain lodge", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Ghandruk%2C_Nepal_-_49675142573.jpg?width=1000", imageAlt: "Ghandruk village in Nepal", photoSource: "https://commons.wikimedia.org/wiki/File:Ghandruk,_Nepal_-_49675142573.jpg", photoCredit: "cattan2011 / Wikimedia Commons · CC BY 2.0", rate: 4400, capacity: 4, description: "A sample lodge concept for walkers following local trails in the Annapurna region.", amenities: ["Common room", "Warm drinks", "Trail access"] },
        { id: "dhulikhel-resort", destinationId: "dhulikhel", name: "Panorama Hill Resort (Sample)", type: "Resort", rate: 7200, capacity: 4, description: "An illustrative resort concept with a hillside garden and a mountain-view terrace.", amenities: ["Garden concept", "View terrace", "Dining concept"] },
        { id: "ilam-homestay", destinationId: "ilam", name: "Tea Garden Homestay (Sample)", type: "Homestay", rate: 3600, capacity: 3, description: "A fictional homestay concept near tea-growing hills, with a relaxed garden setting.", amenities: ["Garden", "Tea tasting concept", "Local walks"] },
        { id: "janakpur-guesthouse", destinationId: "janakpur", name: "Mithila Guesthouse (Sample)", type: "Guesthouse", rate: 3000, capacity: 3, description: "A sample guesthouse concept for visitors exploring Janakpur’s temple and art circuits.", amenities: ["Shared lounge", "Breakfast concept", "City walks"] },
        { id: "rara-lodge", destinationId: "rara", name: "Rara Lakeside Lodge (Sample)", type: "Mountain lodge", rate: 4000, capacity: 3, description: "A fictional simple lodge concept for planning a self-sufficient visit to the remote lake.", amenities: ["Dining room concept", "Packed meal concept", "Walking access"] },
        { id: "rara-camp", destinationId: "rara", name: "Forest Trail Camp Rooms (Sample)", type: "Budget stay", image: "https://commons.wikimedia.org/wiki/Special:FilePath/RARA_LAKE.jpg?width=1000", imageAlt: "Rara Lake in Mugu District, Nepal", photoSource: "https://commons.wikimedia.org/wiki/File:RARA_LAKE.jpg", photoCredit: "Kismat55 / Wikimedia Commons · CC BY-SA 4.0", rate: 2800, capacity: 2, description: "A sample low-cost base concept for hikers exploring the Rara area.", amenities: ["Basic rooms concept", "Warm meals concept", "Trail access"] },
        { id: "everest-lodge", destinationId: "everest-region", name: "Khumbu Trail Teahouse (Sample)", type: "Mountain lodge", rate: 4300, capacity: 3, description: "A fictional teahouse concept with simple rooms and a shared dining room for trekkers.", amenities: ["Shared dining", "Hot drinks", "Trek support concept"] },
        { id: "everest-guesthouse", destinationId: "everest-region", name: "Namche Budget Guesthouse (Sample)", type: "Guesthouse", image: "https://commons.wikimedia.org/wiki/Special:FilePath/Namche_Bazaar_Nepal.jpg?width=1000", imageAlt: "Namche Bazaar in Nepal's Khumbu region", photoSource: "https://commons.wikimedia.org/wiki/File:Namche_Bazaar_Nepal.jpg", photoCredit: "stevehicks / Wikimedia Commons · CC BY 2.0", rate: 3400, capacity: 2, description: "A sample guesthouse concept for travellers pausing near the Everest-region trail hub.", amenities: ["Common room", "Warm bedding concept", "Wi-Fi concept"] }
    ];

    const typeOptions = ["Hotel", "Resort", "Homestay", "Guesthouse", "Boutique hotel", "Mountain lodge", "Budget stay"];
    const categoryIcons = ["✦", "⌂", "≈", "♡", "⌂", "♧", "₨", "✧"];
    const PAGE_SIZE = 8;
    const WISHLIST_KEY = "flexilodging.wishlist.v1";
    const TRIPS_KEY = "flexilodging.demoTrips.v1";
    const PREFERENCES_KEY = "flexilodging.preferences.v1";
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
            destinationIntro: "Find a city, lakeside escape, cultural stop or mountain trail.", browseStays: "Browse all sample stays", destinationEmpty: "No destinations match your search.",
            findStay: "FIND A PLACE TO STAY", staysAcross: "Stays across Nepal", sampleData: "Every property and rate shown here is sample demo data.",
            matching: "Matching stays", sortBy: "Sort by", recommended: "Recommended", priceLow: "Price: low to high", priceHigh: "Price: high to low", alphabetical: "Alphabetical",
            filterType: "Filter by accommodation type", allStays: "All stays", hotel: "Hotels", resort: "Resorts", homestay: "Homestays", guesthouse: "Guesthouses", boutique: "Boutique hotels", lodge: "Mountain lodges", budget: "Budget stays",
            destination: "Destination", allDestinations: "All destinations", minPrice: "Min price", maxPrice: "Max price", any: "Any", clearFilters: "Clear filters", filters: "Filters",
            demoData: "Demo data:", disclaimer: "Property names, descriptions, amenities, photos and nightly rates are illustrative. They do not represent real listings, quotes or availability.",
            noStays: "No stays found", loosenFilters: "Try another search or loosen your filters.", showAll: "Show all stays", moreStays: "Explore more stays",
            travelYourWay: "TRAVEL, YOUR WAY", lessScroll: "Less scrolling.", moreLiving: "More living.", escape: "Find your next escape", storyTitle: "Stays with a story", storyCopy: "Spaces with character, picked for curious travellers.",
            tripFitTitle: "Fits your kind of trip", tripFitCopy: "Filter by location, price, and the details that matter.", simpleTitle: "Simple by design", simpleCopy: "A clearer way to find a place that feels right.",
            footer: "Find your somewhere in Nepal. FlexiLodging · Phase‑1 prototype", footerNote: "Demo discovery and booking estimates · No real reservations or payments",
            currency: "Currency", language: "Language", theme: "Appearance", darkTheme: "Dark theme", lightTheme: "Light theme", preferences: "Your preferences", savePrefs: "Saved in this browser",
            fxNote: "Approximate display conversion · reference rates dated Nov 5, 2026 · not live rates.", english: "English", nepali: "नेपाली", night: "/ night · sample rate", currencyNight: "/ night", sampleStay: "sample stay", sampleStays: "sample stays",
            exploreDetails: "Explore details", exploreDestination: "Explore destination", from: "from", to: "to", filtersPrefix: "Filters:",
            profileTitle: "Your travel menu", profileLead: "This prototype stores wishlist and demo trip plans locally in your browser.", openWishlist: "Open my wishlist ({count})", openTrips: "View my demo trip plans ({count})", returnExplore: "Return to explore stays",
            propertyType: "Accommodation type", changeTheme: "Toggle dark theme", clearSearch: "Clear search", destinationMatches: "{count} destinations match", destinationMatch: "{count} destination matches",
            resultSample: "{count} sample stays · illustrative rates in {currency}, not live quotes.", noResults: "No sample stays match this search and these filters.",
            popularPlaces: "Popular places", knownExperiences: "Known experiences", demoAccommodation: "DEMO ACCOMMODATION IDEAS", sampleStaysIn: "Sample stays in", seeAllSampleStays: "See all sample stays",
            fictionalNotice: "Fictional listings, illustrative destination photos and sample rates. No real properties or availability are represented.", noDestinationStays: "No sample stays are listed for this destination yet.",
            sampleListing: "SAMPLE LISTING", destinationPhotoNote: "These are real Nepal destination photos, not photos of this fictional sample stay.", planDemoStay: "PLAN A DEMO STAY", estimateTrip: "Estimate your trip", maxGuests: "{count} guests max · sample", guestLabel: "Guests",
            estimatedTotal: "Estimated sample total", estimateOnly: "Estimate only. Fees and taxes are not included. This prototype does not check availability or make real reservations.",
            invalidBookingDates: "Choose a future check-in date and a later check-out date to estimate your sample total.", saveDemoPlan: "Save demo trip plan", savedPlanToast: "Demo trip plan saved on this browser. No reservation was made.",
            bookingDatesError: "Choose valid future travel dates for this demo estimate.", savedPlan: "Saved demo plan", myDemoPlans: "My demo trip plans", tripPlansLead: "Plans are saved only in this browser. They are not reservations and do not contact a property.",
            noPlans: "No demo plans saved", saveEstimateHint: "Explore a sample stay and save a date estimate to see it here.", exploreSampleStays: "Explore sample stays", viewSampleStay: "View sample stay", photoDisclaimer: "The photos show Nepal destinations, not these fictional sample stays.",
            nightUnit: "night", nightsUnit: "nights"
        },
        ne: {
            explore: "बसाइँ खोज्नुहोस्", destinations: "गन्तव्यहरू", wishlist: "इच्छासूची", trips: "मेरा यात्राहरू", host: "आवास सूचीबद्ध गर्नुहोस्",
            staysNepal: "नेपालभरका बसाइँहरू", heroFirst: "आफ्नो बसाइँ खोज्नुहोस्", heroSecond: "नेपालको मुटुमा।",
            heroCopy: "काठमाडौंका आँगनदेखि हिमालयका शान्त बासस्थानसम्म। नेपालमा आफूलाई सुहाउने बसाइँ खोज्नुहोस्।",
            where: "कहाँ जाने?", searchPlaceholder: "गन्तव्य, बसाइँ वा प्रकार", checkin: "आगमन", checkout: "प्रस्थान", guests: "पाहुनाहरू",
            guestOne: "१ पाहुना", guestsMany: "{count} पाहुना", searchStays: "बसाइँ खोज्नुहोस्", start: "सुरु गर्न राम्रो ठाउँ", exploreNepal: "नेपाल घुम्नुहोस्",
            destinationIntro: "सहर, तालकिनार, सांस्कृतिक स्थल वा हिमाली पदमार्ग खोज्नुहोस्।", browseStays: "नमुना बसाइँहरू हेर्नुहोस्", destinationEmpty: "तपाईंको खोजसँग मिल्ने गन्तव्य भेटिएन।",
            findStay: "बस्ने ठाउँ खोज्नुहोस्", staysAcross: "नेपालभरका बसाइँहरू", sampleData: "यहाँका सबै आवास र मूल्य नमुना प्रदर्शनका लागि हुन्।", matching: "मिल्दो बसाइँहरू",
            sortBy: "क्रमबद्ध", recommended: "सिफारिस", priceLow: "कम मूल्य पहिले", priceHigh: "बढी मूल्य पहिले", alphabetical: "वर्णानुक्रम",
            filterType: "आवासको प्रकारअनुसार छान्नुहोस्", allStays: "सबै बसाइँ", hotel: "होटल", resort: "रिसोर्ट", homestay: "होमस्टे", guesthouse: "गेस्टहाउस", boutique: "बुटिक होटल", lodge: "हिमाली लज", budget: "बजेट बसाइँ",
            destination: "गन्तव्य", allDestinations: "सबै गन्तव्य", minPrice: "न्यूनतम मूल्य", maxPrice: "अधिकतम मूल्य", any: "कुनै पनि", clearFilters: "फिल्टर हटाउनुहोस्", filters: "फिल्टरहरू",
            demoData: "नमुना डेटा:", disclaimer: "आवासका नाम, विवरण, सुविधा, तस्बिर र रातको मूल्य उदाहरणका लागि हुन्। यी वास्तविक सूची, प्रस्ताव वा उपलब्धता होइनन्।",
            noStays: "बसाइँ भेटिएन", loosenFilters: "अर्को खोज प्रयास गर्नुहोस् वा फिल्टर खुकुलो पार्नुहोस्।", showAll: "सबै बसाइँ देखाउनुहोस्", moreStays: "थप बसाइँ हेर्नुहोस्",
            travelYourWay: "आफ्नै तरिकाले यात्रा", lessScroll: "कम खोजी।", moreLiving: "धेरै अनुभव।", escape: "अर्को गन्तव्य खोज्नुहोस्", storyTitle: "विशेषता भएका बसाइँ", storyCopy: "जिज्ञासु यात्रुका लागि छानिएका रमाइला ठाउँहरू।",
            tripFitTitle: "तपाईंको यात्रालाई सुहाउँदो", tripFitCopy: "स्थान, मूल्य र आवश्यक विवरणअनुसार छान्नुहोस्।", simpleTitle: "सरल अनुभव", simpleCopy: "मन पर्ने ठाउँ भेट्ने सहज तरिका।",
            footer: "नेपालमा आफ्नो ठाउँ खोज्नुहोस्। FlexiLodging · पहिलो चरणको नमुना", footerNote: "नमुना खोजी र बुकिङ अनुमान · वास्तविक आरक्षण वा भुक्तानी हुँदैन",
            currency: "मुद्रा", language: "भाषा", theme: "रूप", darkTheme: "गाढा थिम", lightTheme: "उज्यालो थिम", preferences: "तपाईंका प्राथमिकताहरू", savePrefs: "यो ब्राउजरमा सुरक्षित हुन्छ",
            fxNote: "अनुमानित रूपान्तरण · ५ नोभेम्बर २०२६ का सन्दर्भ दर · प्रत्यक्ष दर होइन।", english: "English", nepali: "नेपाली", night: "/ रात · नमुना मूल्य", currencyNight: "/ रात", sampleStay: "नमुना बसाइँ", sampleStays: "नमुना बसाइँहरू",
            exploreDetails: "विवरण हेर्नुहोस्", exploreDestination: "गन्तव्य हेर्नुहोस्", from: "देखि", to: "सम्म", filtersPrefix: "फिल्टर:",
            profileTitle: "तपाईंको यात्रा मेनु", profileLead: "यो नमुनाले इच्छासूची र यात्रा योजना यही ब्राउजरमा सुरक्षित गर्छ।", openWishlist: "इच्छासूची खोल्नुहोस् ({count})", openTrips: "नमुना यात्रा योजना हेर्नुहोस् ({count})", returnExplore: "बसाइँ खोज्न फर्कनुहोस्",
            propertyType: "आवासको प्रकार", changeTheme: "गाढा थिम बदल्नुहोस्", clearSearch: "खोज हटाउनुहोस्", destinationMatches: "{count} गन्तव्यहरू मिले", destinationMatch: "{count} गन्तव्य मिल्यो",
            resultSample: "{count} नमुना बसाइँ · {currency} मा उदाहरण मूल्य, प्रत्यक्ष प्रस्ताव होइन।", noResults: "यो खोज र फिल्टरसँग मिल्ने नमुना बसाइँ भेटिएन।",
            popularPlaces: "लोकप्रिय स्थानहरू", knownExperiences: "प्रसिद्ध अनुभवहरू", demoAccommodation: "नमुना आवासका सुझाव", sampleStaysIn: "यहाँका नमुना बसाइँ:", seeAllSampleStays: "सबै नमुना बसाइँ हेर्नुहोस्",
            fictionalNotice: "यी काल्पनिक सूची, गन्तव्यका तस्बिर र नमुना मूल्य हुन्। वास्तविक आवास वा उपलब्धता जनाउँदैनन्।", noDestinationStays: "यस गन्तव्यका लागि अहिलेसम्म नमुना बसाइँ छैन।",
            sampleListing: "नमुना सूची", destinationPhotoNote: "यी नेपालका गन्तव्यका वास्तविक तस्बिर हुन्, काल्पनिक आवासका तस्बिर होइनन्।", planDemoStay: "नमुना बसाइँ योजना", estimateTrip: "यात्राको अनुमान",
            maxGuests: "अधिकतम {count} पाहुना · नमुना", guestLabel: "पाहुनाहरू", estimatedTotal: "अनुमानित नमुना जम्मा", estimateOnly: "यो अनुमान मात्र हो। शुल्क र कर समावेश छैनन्। उपलब्धता जाँच वा वास्तविक आरक्षण हुँदैन।",
            invalidBookingDates: "नमुना कुल अनुमानका लागि भविष्यको आगमन र त्यसपछिको प्रस्थान मिति छान्नुहोस्।", saveDemoPlan: "नमुना यात्रा योजना सुरक्षित गर्नुहोस्", savedPlanToast: "नमुना यात्रा योजना यही ब्राउजरमा सुरक्षित भयो। कुनै आरक्षण गरिएको छैन।",
            bookingDatesError: "यो अनुमानका लागि भविष्यका सही यात्रा मितिहरू छान्नुहोस्।", savedPlan: "सुरक्षित नमुना योजना", myDemoPlans: "मेरा नमुना यात्रा योजना", tripPlansLead: "योजना यही ब्राउजरमा मात्र सुरक्षित हुन्छन्। यी आरक्षण होइनन् र आवासलाई सम्पर्क गर्दैनन्।",
            noPlans: "नमुना योजना सुरक्षित छैन", saveEstimateHint: "नमुना बसाइँ खोलेर मिति अनुमान सुरक्षित गर्नुहोस्, त्यसपछि यहाँ देखिनेछ।", exploreSampleStays: "नमुना बसाइँ खोज्नुहोस्", viewSampleStay: "नमुना बसाइँ हेर्नुहोस्", photoDisclaimer: "तस्बिरहरू नेपालका गन्तव्यका हुन्, यी काल्पनिक बसाइँका होइनन्।",
            nightUnit: "रात", nightsUnit: "रात"
        }
    };
    Object.assign(translations, {
        hi: {
            explore: "ठहरने की जगहें", destinations: "गंतव्य", wishlist: "इच्छा सूची", trips: "मेरी यात्राएँ", host: "मेज़बान बनें",
            staysNepal: "नेपाल में ठहरने की जगहें", heroFirst: "अपनी जगह खोजें", heroSecond: "नेपाल के दिल में।", heroCopy: "काठमांडू के आँगनों से हिमालयी ठिकानों तक। नेपाल में अपने लिए सही ठहराव खोजें।",
            where: "कहाँ जाना है?", searchPlaceholder: "गंतव्य, ठहराव या प्रकार", checkin: "आगमन", checkout: "प्रस्थान", guests: "मेहमान", guestOne: "1 मेहमान", guestsMany: "{count} मेहमान", searchStays: "ठहराव खोजें",
            start: "शुरू करने के लिए अच्छी जगह", exploreNepal: "नेपाल देखें", destinationIntro: "शहर, झील किनारे, सांस्कृतिक स्थल या पहाड़ी रास्ता खोजें।", browseStays: "सभी नमूना ठहराव देखें", destinationEmpty: "आपकी खोज से मेल खाते गंतव्य नहीं मिले।",
            findStay: "ठहरने की जगह खोजें", staysAcross: "नेपाल में ठहराव", sampleData: "सभी आवास और दरें केवल डेमो नमूने हैं।", matching: "मिलते-जुलते ठहराव", sortBy: "क्रमबद्ध करें", recommended: "अनुशंसित", priceLow: "कम कीमत पहले", priceHigh: "ज़्यादा कीमत पहले", alphabetical: "वर्णानुक्रम",
            allStays: "सभी ठहराव", hotel: "होटल", resort: "रिसॉर्ट", homestay: "होमस्टे", guesthouse: "गेस्टहाउस", boutique: "बुटीक होटल", lodge: "पहाड़ी लॉज", budget: "बजट ठहराव", destination: "गंतव्य", allDestinations: "सभी गंतव्य", minPrice: "न्यूनतम कीमत", maxPrice: "अधिकतम कीमत", any: "कोई भी", clearFilters: "फ़िल्टर हटाएँ",
            demoData: "डेमो डेटा:", disclaimer: "आवास के नाम, विवरण, सुविधाएँ, तस्वीरें और रात की दरें उदाहरण हैं; ये वास्तविक सूची, प्रस्ताव या उपलब्धता नहीं हैं।", noStays: "कोई ठहराव नहीं मिला", loosenFilters: "दूसरी खोज करें या फ़िल्टर ढीले करें।", showAll: "सभी ठहराव दिखाएँ", moreStays: "और ठहराव देखें",
            travelYourWay: "अपनी पसंद से यात्रा", lessScroll: "कम खोज।", moreLiving: "ज़्यादा अनुभव।", escape: "अपना अगला ठिकाना खोजें", storyTitle: "खास अंदाज़ वाले ठहराव", storyCopy: "जिज्ञासु यात्रियों के लिए चुनी गई खास जगहें।", tripFitTitle: "आपकी यात्रा के अनुकूल", tripFitCopy: "जगह, कीमत और ज़रूरी बातों के अनुसार फ़िल्टर करें।", simpleTitle: "सादगी से बना", simpleCopy: "सही जगह ढूँढने का आसान तरीका।",
            footer: "नेपाल में अपनी जगह खोजें। FlexiLodging · चरण‑1 प्रोटोटाइप", footerNote: "डेमो खोज और बुकिंग अनुमान · कोई वास्तविक आरक्षण या भुगतान नहीं", currency: "मुद्रा", language: "भाषा", darkTheme: "डार्क थीम", lightTheme: "लाइट थीम", preferences: "आपकी प्राथमिकताएँ", savePrefs: "इस ब्राउज़र में सहेजा गया", fxNote: "अनुमानित रूपांतरण · 5 नवंबर 2026 की संदर्भ दरें · लाइव दरें नहीं।",
            night: "/ रात · नमूना दर", currencyNight: "/ रात", sampleStay: "नमूना ठहराव", exploreDetails: "विवरण देखें", exploreDestination: "गंतव्य देखें", from: "से", to: "तक", filtersPrefix: "फ़िल्टर:", profileTitle: "आपका यात्रा मेनू", profileLead: "यह प्रोटोटाइप इच्छा सूची और डेमो योजनाएँ इसी ब्राउज़र में सहेजता है।", openWishlist: "मेरी इच्छा सूची खोलें ({count})", openTrips: "मेरी डेमो योजनाएँ देखें ({count})", returnExplore: "ठहराव खोजने पर लौटें", propertyType: "आवास का प्रकार", clearSearch: "खोज मिटाएँ", destinationMatches: "{count} गंतव्य मेल खाते हैं", destinationMatch: "{count} गंतव्य मेल खाता है", resultSample: "{count} नमूना ठहराव · {currency} में अनुमानित दरें, लाइव प्रस्ताव नहीं।", noResults: "इस खोज और फ़िल्टर से मेल खाता नमूना ठहराव नहीं मिला।"
        },
        zh: {
            explore: "探索住宿", destinations: "目的地", wishlist: "愿望清单", trips: "我的行程", host: "成为房东",
            staysNepal: "尼泊尔各地住宿", heroFirst: "找到你的栖居之所", heroSecond: "就在尼泊尔腹地。", heroCopy: "从加德满都庭院到喜马拉雅山间小屋，寻找属于你的尼泊尔住处。",
            where: "去哪里？", searchPlaceholder: "目的地、住宿或类型", checkin: "入住", checkout: "退房", guests: "住客", guestOne: "1 位住客", guestsMany: "{count} 位住客", searchStays: "搜索住宿",
            start: "从这里开始", exploreNepal: "探索尼泊尔", destinationIntro: "寻找城市、湖畔、文化景点或山间步道。", browseStays: "浏览所有示例住宿", destinationEmpty: "没有符合搜索条件的目的地。",
            findStay: "寻找住宿", staysAcross: "尼泊尔各地住宿", sampleData: "这里的住宿和价格均为演示数据。", matching: "匹配的住宿", sortBy: "排序方式", recommended: "推荐", priceLow: "价格从低到高", priceHigh: "价格从高到低", alphabetical: "按名称排序",
            allStays: "所有住宿", hotel: "酒店", resort: "度假村", homestay: "民宿", guesthouse: "旅馆", boutique: "精品酒店", lodge: "山间旅舍", budget: "经济住宿", destination: "目的地", allDestinations: "所有目的地", minPrice: "最低价格", maxPrice: "最高价格", any: "不限", clearFilters: "清除筛选",
            demoData: "演示数据：", disclaimer: "住宿名称、描述、设施、照片和每晚价格仅供示例，不代表真实房源、报价或可订状态。", noStays: "未找到住宿", loosenFilters: "试试其他搜索词或放宽筛选条件。", showAll: "显示所有住宿", moreStays: "查看更多住宿",
            travelYourWay: "按自己的方式旅行", lessScroll: "少些搜索。", moreLiving: "多些体验。", escape: "寻找下一处旅程", storyTitle: "有故事的住宿", storyCopy: "为好奇的旅人挑选的特色空间。", tripFitTitle: "适合你的行程", tripFitCopy: "按地点、价格和重要细节筛选。", simpleTitle: "简约设计", simpleCopy: "更轻松地找到合适的住处。",
            footer: "在尼泊尔找到属于你的角落。FlexiLodging · 第一阶段原型", footerNote: "住宿发现与价格估算演示 · 不提供真实预订或付款", currency: "货币", language: "语言", darkTheme: "深色主题", lightTheme: "浅色主题", preferences: "偏好设置", savePrefs: "保存在此浏览器", fxNote: "汇率为估算值 · 参考日期：2026年11月5日 · 非实时汇率。",
            night: "/ 晚 · 示例价格", currencyNight: "/ 晚", sampleStay: "示例住宿", exploreDetails: "查看详情", exploreDestination: "探索目的地", from: "起", to: "至", filtersPrefix: "筛选：", profileTitle: "旅行菜单", profileLead: "此原型会将愿望清单和演示行程保存在当前浏览器。", openWishlist: "打开愿望清单（{count}）", openTrips: "查看演示行程（{count}）", returnExplore: "返回探索住宿", propertyType: "住宿类型", clearSearch: "清除搜索", destinationMatches: "匹配 {count} 个目的地", destinationMatch: "匹配 {count} 个目的地", resultSample: "{count} 个示例住宿 · {currency} 估算价格，非实时报价。", noResults: "没有住宿符合此搜索和筛选条件。"
        },
        es: {
            explore: "Explorar alojamientos", destinations: "Destinos", wishlist: "Favoritos", trips: "Mis viajes", host: "Hazte anfitrión",
            staysNepal: "ALOJAMIENTOS EN NEPAL", heroFirst: "Encuentra tu lugar", heroSecond: "en el corazón de Nepal.", heroCopy: "De los patios de Katmandú a los refugios del Himalaya. Encuentra un alojamiento que sientas tuyo.",
            where: "¿Adónde vas?", searchPlaceholder: "Destino, alojamiento o tipo", checkin: "Entrada", checkout: "Salida", guests: "Huéspedes", guestOne: "1 huésped", guestsMany: "{count} huéspedes", searchStays: "Buscar alojamientos",
            start: "UN BUEN LUGAR PARA EMPEZAR", exploreNepal: "Explora Nepal", destinationIntro: "Encuentra una ciudad, un lago, un lugar cultural o un sendero de montaña.", browseStays: "Ver alojamientos de muestra", destinationEmpty: "No hay destinos que coincidan con tu búsqueda.",
            findStay: "ENCUENTRA DÓNDE ALOJARTE", staysAcross: "Alojamientos en Nepal", sampleData: "Todos los alojamientos y precios son datos de demostración.", matching: "Alojamientos coincidentes", sortBy: "Ordenar por", recommended: "Recomendados", priceLow: "Precio: menor a mayor", priceHigh: "Precio: mayor a menor", alphabetical: "Orden alfabético",
            allStays: "Todos", hotel: "Hoteles", resort: "Resorts", homestay: "Casas de familia", guesthouse: "Hostales", boutique: "Hoteles boutique", lodge: "Refugios de montaña", budget: "Alojamientos económicos", destination: "Destino", allDestinations: "Todos los destinos", minPrice: "Precio mínimo", maxPrice: "Precio máximo", any: "Cualquiera", clearFilters: "Borrar filtros",
            demoData: "Datos de muestra:", disclaimer: "Los nombres, descripciones, servicios, fotos y precios por noche son ilustrativos; no representan anuncios, cotizaciones ni disponibilidad reales.", noStays: "No se encontraron alojamientos", loosenFilters: "Prueba otra búsqueda o relaja los filtros.", showAll: "Ver todos", moreStays: "Ver más alojamientos",
            travelYourWay: "VIAJA A TU MANERA", lessScroll: "Menos búsquedas.", moreLiving: "Más experiencias.", escape: "Busca tu próxima escapada", storyTitle: "Alojamientos con encanto", storyCopy: "Espacios con personalidad para viajeros curiosos.", tripFitTitle: "A tu estilo de viaje", tripFitCopy: "Filtra por lugar, precio y lo que te importa.", simpleTitle: "Diseño sencillo", simpleCopy: "Una forma más clara de encontrar tu lugar.",
            footer: "Encuentra tu rincón en Nepal. FlexiLodging · Prototipo fase 1", footerNote: "Búsqueda y estimaciones de demostración · Sin reservas ni pagos reales", currency: "Moneda", language: "Idioma", darkTheme: "Tema oscuro", lightTheme: "Tema claro", preferences: "Tus preferencias", savePrefs: "Guardado en este navegador", fxNote: "Conversión aproximada · tipos de referencia del 5 nov 2026 · no son en tiempo real.",
            night: "/ noche · precio de muestra", currencyNight: "/ noche", sampleStay: "alojamiento de muestra", exploreDetails: "Ver detalles", exploreDestination: "Explorar destino", from: "desde", to: "hasta", filtersPrefix: "Filtros:", profileTitle: "Tu menú de viaje", profileLead: "Este prototipo guarda favoritos y planes de viaje en este navegador.", openWishlist: "Ver favoritos ({count})", openTrips: "Ver mis planes de muestra ({count})", returnExplore: "Volver a explorar alojamientos", propertyType: "Tipo de alojamiento", clearSearch: "Borrar búsqueda", destinationMatches: "Coinciden {count} destinos", destinationMatch: "Coincide {count} destino", resultSample: "{count} alojamientos de muestra · precios aproximados en {currency}, no cotizaciones actuales.", noResults: "No hay alojamientos de muestra que coincidan con la búsqueda y los filtros."
        },
        fr: {
            explore: "Explorer les séjours", destinations: "Destinations", wishlist: "Favoris", trips: "Mes voyages", host: "Devenir hôte",
            staysNepal: "SÉJOURS AU NÉPAL", heroFirst: "Trouvez votre lieu", heroSecond: "au cœur du Népal.", heroCopy: "Des cours de Katmandou aux refuges de l’Himalaya, trouvez un séjour qui vous ressemble.",
            where: "Où allez-vous ?", searchPlaceholder: "Destination, séjour ou type", checkin: "Arrivée", checkout: "Départ", guests: "Voyageurs", guestOne: "1 voyageur", guestsMany: "{count} voyageurs", searchStays: "Rechercher",
            start: "UN BON POINT DE DÉPART", exploreNepal: "Explorer le Népal", destinationIntro: "Trouvez une ville, un lac, un site culturel ou un sentier de montagne.", browseStays: "Voir les séjours exemples", destinationEmpty: "Aucune destination ne correspond à votre recherche.",
            findStay: "TROUVER UN HÉBERGEMENT", staysAcross: "Séjours au Népal", sampleData: "Tous les hébergements et tarifs sont des exemples de démonstration.", matching: "Séjours correspondants", sortBy: "Trier par", recommended: "Recommandés", priceLow: "Prix croissant", priceHigh: "Prix décroissant", alphabetical: "Ordre alphabétique",
            allStays: "Tous les séjours", hotel: "Hôtels", resort: "Complexes", homestay: "Chez l’habitant", guesthouse: "Maisons d’hôtes", boutique: "Hôtels boutique", lodge: "Refuges de montagne", budget: "Hébergements économiques", destination: "Destination", allDestinations: "Toutes les destinations", minPrice: "Prix minimum", maxPrice: "Prix maximum", any: "Tout", clearFilters: "Effacer les filtres",
            demoData: "Données de démonstration :", disclaimer: "Les noms, descriptions, équipements, photos et tarifs sont illustratifs et ne représentent pas des hébergements, devis ou disponibilités réels.", noStays: "Aucun séjour trouvé", loosenFilters: "Essayez une autre recherche ou assouplissez les filtres.", showAll: "Tout afficher", moreStays: "Voir plus de séjours",
            travelYourWay: "VOYAGEZ À VOTRE FAÇON", lessScroll: "Moins de recherche.", moreLiving: "Plus de découvertes.", escape: "Trouvez votre prochaine escapade", storyTitle: "Des séjours de caractère", storyCopy: "Des lieux singuliers pour les voyageurs curieux.", tripFitTitle: "Selon vos envies", tripFitCopy: "Filtrez par lieu, prix et critères importants.", simpleTitle: "Tout simplement", simpleCopy: "Une façon claire de trouver le bon endroit.",
            footer: "Trouvez votre coin au Népal. FlexiLodging · Prototype phase 1", footerNote: "Découverte et estimations de démonstration · Aucune réservation ni paiement réel", currency: "Devise", language: "Langue", darkTheme: "Thème sombre", lightTheme: "Thème clair", preferences: "Vos préférences", savePrefs: "Enregistré dans ce navigateur", fxNote: "Conversion indicative · taux de référence du 5 nov. 2026 · non actualisés en direct.",
            night: "/ nuit · tarif exemple", currencyNight: "/ nuit", sampleStay: "séjour exemple", exploreDetails: "Voir les détails", exploreDestination: "Explorer la destination", from: "dès", to: "jusqu’à", filtersPrefix: "Filtres :", profileTitle: "Votre menu voyage", profileLead: "Ce prototype enregistre vos favoris et plans dans ce navigateur.", openWishlist: "Ouvrir mes favoris ({count})", openTrips: "Voir mes plans exemple ({count})", returnExplore: "Revenir aux séjours", propertyType: "Type d’hébergement", clearSearch: "Effacer la recherche", destinationMatches: "{count} destinations correspondent", destinationMatch: "{count} destination correspond", resultSample: "{count} séjours exemple · tarifs estimatifs en {currency}, sans valeur de devis.", noResults: "Aucun séjour exemple ne correspond à cette recherche et à ces filtres."
        },
        ar: {
            explore: "استكشف الإقامات", destinations: "الوجهات", wishlist: "المفضلة", trips: "رحلاتي", host: "كن مضيفًا",
            staysNepal: "إقامات في نيبال", heroFirst: "اعثر على مكانك", heroSecond: "في قلب نيبال.", heroCopy: "من باحات كاتماندو إلى مخابئ الهيمالايا، اعثر على إقامة تناسبك.",
            where: "إلى أين؟", searchPlaceholder: "الوجهة أو الإقامة أو النوع", checkin: "تسجيل الوصول", checkout: "تسجيل المغادرة", guests: "الضيوف", guestOne: "ضيف واحد", guestsMany: "{count} ضيوف", searchStays: "ابحث عن إقامة",
            start: "بداية جيدة", exploreNepal: "استكشف نيبال", destinationIntro: "اكتشف مدينة أو بحيرة أو موقعًا ثقافيًا أو مسارًا جبليًا.", browseStays: "تصفح الإقامات التجريبية", destinationEmpty: "لا توجد وجهات تطابق بحثك.",
            findStay: "اعثر على مكان للإقامة", staysAcross: "إقامات في نيبال", sampleData: "جميع الإقامات والأسعار هنا تجريبية.", matching: "إقامات مطابقة", sortBy: "ترتيب حسب", recommended: "موصى به", priceLow: "السعر: من الأقل إلى الأعلى", priceHigh: "السعر: من الأعلى إلى الأقل", alphabetical: "أبجديًا",
            allStays: "كل الإقامات", hotel: "فنادق", resort: "منتجعات", homestay: "إقامة منزلية", guesthouse: "بيوت ضيافة", boutique: "فنادق بوتيك", lodge: "نُزل جبلية", budget: "إقامات اقتصادية", destination: "الوجهة", allDestinations: "كل الوجهات", minPrice: "أقل سعر", maxPrice: "أعلى سعر", any: "أي سعر", clearFilters: "مسح عوامل التصفية",
            demoData: "بيانات تجريبية:", disclaimer: "الأسماء والأوصاف والمرافق والصور والأسعار أمثلة توضيحية، ولا تمثل قوائم أو عروضًا أو توافراً حقيقياً.", noStays: "لم يتم العثور على إقامة", loosenFilters: "جرّب بحثًا آخر أو خفّف عوامل التصفية.", showAll: "عرض الكل", moreStays: "استكشف المزيد",
            travelYourWay: "سافر بطريقتك", lessScroll: "بحث أقل.", moreLiving: "تجارب أكثر.", escape: "ابحث عن رحلتك القادمة", storyTitle: "إقامات لها طابعها", storyCopy: "أماكن مميزة للمسافرين الفضوليين.", tripFitTitle: "تناسب رحلتك", tripFitCopy: "صفِّ حسب الموقع والسعر والتفاصيل المهمة.", simpleTitle: "ببساطة", simpleCopy: "طريقة أوضح للعثور على المكان المناسب.",
            footer: "اعثر على مكانك في نيبال. FlexiLodging · نموذج المرحلة الأولى", footerNote: "استكشاف وتقديرات تجريبية · لا توجد حجوزات أو مدفوعات فعلية", currency: "العملة", language: "اللغة", darkTheme: "الوضع الداكن", lightTheme: "الوضع الفاتح", preferences: "تفضيلاتك", savePrefs: "محفوظ في هذا المتصفح", fxNote: "تحويل تقريبي · أسعار مرجعية بتاريخ 5 نوفمبر 2026 · ليست مباشرة.",
            night: "/ الليلة · سعر تجريبي", currencyNight: "/ ليلة", sampleStay: "إقامة تجريبية", exploreDetails: "عرض التفاصيل", exploreDestination: "استكشف الوجهة", from: "من", to: "إلى", filtersPrefix: "التصفية:", profileTitle: "قائمة السفر", profileLead: "يحفظ هذا النموذج المفضلة وخطط الرحلات في هذا المتصفح.", openWishlist: "افتح المفضلة ({count})", openTrips: "اعرض خططي التجريبية ({count})", returnExplore: "العودة لاستكشاف الإقامات", propertyType: "نوع الإقامة", clearSearch: "مسح البحث", destinationMatches: "تطابق {count} وجهات", destinationMatch: "تطابق وجهة واحدة", resultSample: "{count} إقامات تجريبية · أسعار تقديرية بعملة {currency} وليست عروضًا مباشرة.", noResults: "لا توجد إقامة تجريبية تطابق هذا البحث وعوامل التصفية."
        },
        bn: {
            explore: "থাকার জায়গা দেখুন", destinations: "গন্তব্য", wishlist: "পছন্দের তালিকা", trips: "আমার ভ্রমণ", host: "হোস্ট হন",
            staysNepal: "নেপালজুড়ে থাকার জায়গা", heroFirst: "আপনার জায়গা খুঁজুন", heroSecond: "নেপালের হৃদয়ে।", heroCopy: "কাঠমান্ডুর উঠোন থেকে হিমালয়ের নিরিবিলি আশ্রয়—আপনার পছন্দের থাকার জায়গা খুঁজুন।",
            where: "কোথায় যাবেন?", searchPlaceholder: "গন্তব্য, থাকার জায়গা বা ধরন", checkin: "প্রবেশ", checkout: "প্রস্থান", guests: "অতিথি", guestOne: "১ জন অতিথি", guestsMany: "{count} জন অতিথি", searchStays: "থাকার জায়গা খুঁজুন",
            start: "শুরু করার ভালো জায়গা", exploreNepal: "নেপাল ঘুরে দেখুন", destinationIntro: "শহর, হ্রদ, সাংস্কৃতিক স্থান বা পাহাড়ি পথ খুঁজুন।", browseStays: "নমুনা থাকার জায়গা দেখুন", destinationEmpty: "আপনার অনুসন্ধানের সঙ্গে মেলে এমন গন্তব্য নেই।",
            findStay: "থাকার জায়গা খুঁজুন", staysAcross: "নেপালজুড়ে থাকা", sampleData: "এখানকার সব থাকার জায়গা ও দাম নমুনা তথ্য।", matching: "মিলে যাওয়া থাকার জায়গা", sortBy: "সাজান", recommended: "প্রস্তাবিত", priceLow: "কম দাম আগে", priceHigh: "বেশি দাম আগে", alphabetical: "বর্ণানুক্রমে",
            allStays: "সব থাকার জায়গা", hotel: "হোটেল", resort: "রিসোর্ট", homestay: "হোমস্টে", guesthouse: "গেস্টহাউস", boutique: "বুটিক হোটেল", lodge: "পাহাড়ি লজ", budget: "সাশ্রয়ী থাকা", destination: "গন্তব্য", allDestinations: "সব গন্তব্য", minPrice: "সর্বনিম্ন দাম", maxPrice: "সর্বোচ্চ দাম", any: "যেকোনো", clearFilters: "ফিল্টার মুছুন",
            demoData: "নমুনা তথ্য:", disclaimer: "নাম, বিবরণ, সুবিধা, ছবি ও রাতের দাম উদাহরণ মাত্র; এগুলো বাস্তব তালিকা, দর বা প্রাপ্যতা নয়।", noStays: "কোনো থাকার জায়গা পাওয়া যায়নি", loosenFilters: "অন্য অনুসন্ধান করুন বা ফিল্টার শিথিল করুন।", showAll: "সব দেখান", moreStays: "আরও থাকার জায়গা দেখুন",
            travelYourWay: "নিজের মতো ভ্রমণ", lessScroll: "কম খোঁজা।", moreLiving: "বেশি অভিজ্ঞতা।", escape: "পরের গন্তব্য খুঁজুন", storyTitle: "চরিত্রময় থাকা", storyCopy: "কৌতূহলী ভ্রমণকারীর জন্য বেছে নেওয়া জায়গা।", tripFitTitle: "আপনার ভ্রমণের উপযোগী", tripFitCopy: "স্থান, দাম ও প্রয়োজনীয় তথ্য দিয়ে বাছুন।", simpleTitle: "সহজভাবে তৈরি", simpleCopy: "পছন্দের জায়গা খোঁজার সহজ উপায়।",
            footer: "নেপালে আপনার জায়গা খুঁজুন। FlexiLodging · প্রথম ধাপের প্রোটোটাইপ", footerNote: "নমুনা অনুসন্ধান ও বুকিং হিসাব · বাস্তব বুকিং বা পেমেন্ট নয়", currency: "মুদ্রা", language: "ভাষা", darkTheme: "ডার্ক থিম", lightTheme: "লাইট থিম", preferences: "আপনার পছন্দ", savePrefs: "এই ব্রাউজারে সংরক্ষিত", fxNote: "আনুমানিক রূপান্তর · ৫ নভেম্বর ২০২৬-এর রেফারেন্স দর · লাইভ নয়।",
            night: "/ রাত · নমুনা দর", currencyNight: "/ রাত", sampleStay: "নমুনা থাকার জায়গা", exploreDetails: "বিস্তারিত দেখুন", exploreDestination: "গন্তব্য দেখুন", from: "থেকে", to: "পর্যন্ত", filtersPrefix: "ফিল্টার:", profileTitle: "আপনার ভ্রমণ মেনু", profileLead: "এই প্রোটোটাইপ পছন্দের তালিকা ও নমুনা ভ্রমণ পরিকল্পনা এই ব্রাউজারে রাখে।", openWishlist: "পছন্দের তালিকা খুলুন ({count})", openTrips: "নমুনা পরিকল্পনা দেখুন ({count})", returnExplore: "থাকার জায়গা খুঁজতে ফিরুন", propertyType: "থাকার ধরন", clearSearch: "অনুসন্ধান মুছুন", destinationMatches: "{count}টি গন্তব্য মিলে গেছে", destinationMatch: "{count}টি গন্তব্য মিলে গেছে", resultSample: "{count}টি নমুনা থাকা · {currency}-এ আনুমানিক দাম, লাইভ দর নয়।", noResults: "এই অনুসন্ধান ও ফিল্টারের সঙ্গে মেলে এমন নমুনা থাকা নেই।"
        },
        ja: {
            explore: "宿泊先を探す", destinations: "旅行先", wishlist: "お気に入り", trips: "旅行プラン", host: "ホストになる",
            staysNepal: "ネパール各地の宿泊先", heroFirst: "自分らしい場所を見つけよう", heroSecond: "ネパールの中心で。", heroCopy: "カトマンズの中庭からヒマラヤの隠れ家まで。自分に合うネパールの宿を見つけましょう。",
            where: "行き先は？", searchPlaceholder: "目的地、宿泊先、種類", checkin: "チェックイン", checkout: "チェックアウト", guests: "人数", guestOne: "1名", guestsMany: "{count}名", searchStays: "宿を検索",
            start: "まずはこちらから", exploreNepal: "ネパールを探索", destinationIntro: "街、湖畔、文化遺産、山道を探しましょう。", browseStays: "サンプル宿をすべて見る", destinationEmpty: "検索に一致する目的地はありません。",
            findStay: "宿泊先を探す", staysAcross: "ネパール各地の宿", sampleData: "掲載されている宿と料金はすべてデモ用のサンプルです。", matching: "検索に一致した宿", sortBy: "並べ替え", recommended: "おすすめ", priceLow: "料金の安い順", priceHigh: "料金の高い順", alphabetical: "名前順",
            allStays: "すべて", hotel: "ホテル", resort: "リゾート", homestay: "ホームステイ", guesthouse: "ゲストハウス", boutique: "ブティックホテル", lodge: "山小屋", budget: "お手頃な宿", destination: "目的地", allDestinations: "すべての目的地", minPrice: "最低料金", maxPrice: "最高料金", any: "指定なし", clearFilters: "絞り込みを解除",
            demoData: "デモデータ：", disclaimer: "宿名、説明、設備、写真、1泊料金は例示です。実在の掲載、見積もり、空室状況ではありません。", noStays: "宿が見つかりません", loosenFilters: "別の検索語を試すか、条件を緩めてください。", showAll: "すべて表示", moreStays: "さらに宿を見る",
            travelYourWay: "自分らしい旅を", lessScroll: "探す時間を減らして。", moreLiving: "体験をもっと。", escape: "次の旅先を見つける", storyTitle: "個性のある宿", storyCopy: "好奇心旺盛な旅人のための空間。", tripFitTitle: "旅のスタイルに合わせて", tripFitCopy: "場所、料金、こだわりで絞り込めます。", simpleTitle: "シンプルに", simpleCopy: "自分に合う場所を見つける、わかりやすい方法。",
            footer: "ネパールで自分の居場所を見つけよう。FlexiLodging · フェーズ1プロトタイプ", footerNote: "デモ検索と料金見積もり · 実際の予約や支払いはありません", currency: "通貨", language: "言語", darkTheme: "ダークテーマ", lightTheme: "ライトテーマ", preferences: "設定", savePrefs: "このブラウザーに保存", fxNote: "概算換算 · 2026年11月5日の参考レート · リアルタイムではありません。",
            night: "/ 泊 · サンプル料金", currencyNight: "/ 泊", sampleStay: "サンプル宿", exploreDetails: "詳細を見る", exploreDestination: "目的地を見る", from: "から", to: "まで", filtersPrefix: "条件：", profileTitle: "旅行メニュー", profileLead: "お気に入りとデモ旅行プランはこのブラウザーに保存されます。", openWishlist: "お気に入りを開く（{count}）", openTrips: "デモ旅行プランを見る（{count}）", returnExplore: "宿の検索に戻る", propertyType: "宿泊施設の種類", clearSearch: "検索を消去", destinationMatches: "{count}件の目的地が一致", destinationMatch: "{count}件の目的地が一致", resultSample: "サンプル宿{count}件 · {currency}の概算料金、実際の見積もりではありません。", noResults: "検索と絞り込みに一致するサンプル宿はありません。"
        },
        pt: {
            explore: "Explorar estadias", destinations: "Destinos", wishlist: "Favoritos", trips: "Minhas viagens", host: "Seja anfitrião",
            staysNepal: "ESTADIAS PELO NEPAL", heroFirst: "Encontre seu lugar", heroSecond: "no coração do Nepal.", heroCopy: "Dos pátios de Catmandu aos refúgios do Himalaia. Encontre uma estadia com a sua cara.",
            where: "Para onde?", searchPlaceholder: "Destino, estadia ou tipo", checkin: "Entrada", checkout: "Saída", guests: "Hóspedes", guestOne: "1 hóspede", guestsMany: "{count} hóspedes", searchStays: "Buscar estadias",
            start: "UM BOM LUGAR PARA COMEÇAR", exploreNepal: "Explore o Nepal", destinationIntro: "Encontre uma cidade, um lago, um ponto cultural ou uma trilha de montanha.", browseStays: "Ver estadias de exemplo", destinationEmpty: "Nenhum destino corresponde à sua busca.",
            findStay: "ENCONTRE ONDE FICAR", staysAcross: "Estadias pelo Nepal", sampleData: "Todas as acomodações e tarifas são dados de demonstração.", matching: "Estadias correspondentes", sortBy: "Ordenar por", recommended: "Recomendados", priceLow: "Menor preço primeiro", priceHigh: "Maior preço primeiro", alphabetical: "Ordem alfabética",
            allStays: "Todas", hotel: "Hotéis", resort: "Resorts", homestay: "Casas de família", guesthouse: "Pousadas", boutique: "Hotéis boutique", lodge: "Pousadas de montanha", budget: "Estadias econômicas", destination: "Destino", allDestinations: "Todos os destinos", minPrice: "Preço mínimo", maxPrice: "Preço máximo", any: "Qualquer", clearFilters: "Limpar filtros",
            demoData: "Dados de demonstração:", disclaimer: "Nomes, descrições, comodidades, fotos e tarifas por noite são ilustrativos; não representam anúncios, orçamentos ou disponibilidade reais.", noStays: "Nenhuma estadia encontrada", loosenFilters: "Tente outra busca ou reduza os filtros.", showAll: "Mostrar todas", moreStays: "Explorar mais estadias",
            travelYourWay: "VIAJE DO SEU JEITO", lessScroll: "Menos busca.", moreLiving: "Mais vivências.", escape: "Encontre sua próxima viagem", storyTitle: "Estadias com personalidade", storyCopy: "Lugares especiais para viajantes curiosos.", tripFitTitle: "Combina com sua viagem", tripFitCopy: "Filtre por lugar, preço e o que é importante.", simpleTitle: "Simples por natureza", simpleCopy: "Uma forma mais clara de encontrar o lugar certo.",
            footer: "Encontre seu lugar no Nepal. FlexiLodging · Protótipo fase 1", footerNote: "Busca e estimativas de demonstração · Sem reservas ou pagamentos reais", currency: "Moeda", language: "Idioma", darkTheme: "Tema escuro", lightTheme: "Tema claro", preferences: "Suas preferências", savePrefs: "Salvo neste navegador", fxNote: "Conversão aproximada · referência de 5 nov. 2026 · não é em tempo real.",
            night: "/ noite · tarifa de exemplo", currencyNight: "/ noite", sampleStay: "estadia de exemplo", exploreDetails: "Ver detalhes", exploreDestination: "Explorar destino", from: "a partir de", to: "até", filtersPrefix: "Filtros:", profileTitle: "Seu menu de viagem", profileLead: "Este protótipo salva favoritos e planos neste navegador.", openWishlist: "Abrir favoritos ({count})", openTrips: "Ver planos de exemplo ({count})", returnExplore: "Voltar a explorar estadias", propertyType: "Tipo de acomodação", clearSearch: "Limpar busca", destinationMatches: "{count} destinos correspondem", destinationMatch: "{count} destino corresponde", resultSample: "{count} estadias de exemplo · valores estimados em {currency}, não são ofertas atuais.", noResults: "Nenhuma estadia de exemplo corresponde a esta busca e aos filtros."
        }
    });
    Object.assign(translations.hi, {
        popularPlaces: "लोकप्रिय स्थान", knownExperiences: "प्रसिद्ध अनुभव", demoAccommodation: "डेमो आवास सुझाव", sampleStaysIn: "यहाँ नमूना ठहराव:", seeAllSampleStays: "सभी नमूना ठहराव देखें", fictionalNotice: "काल्पनिक सूची, नेपाल के स्थानों की तस्वीरें और नमूना दरें। वास्तविक आवास या उपलब्धता नहीं दर्शाई गई है।", noDestinationStays: "इस गंतव्य के लिए अभी कोई नमूना ठहराव नहीं है।", sampleListing: "नमूना सूची", photoDisclaimer: "तस्वीरें नेपाल के गंतव्यों की हैं, इस काल्पनिक ठहराव की नहीं।", planDemoStay: "डेमो ठहराव की योजना", estimateTrip: "यात्रा का अनुमान", maxGuests: "अधिकतम {count} मेहमान · नमूना", guestLabel: "मेहमान", estimatedTotal: "अनुमानित कुल राशि", estimateOnly: "यह केवल अनुमान है। शुल्क और कर शामिल नहीं हैं। उपलब्धता या वास्तविक आरक्षण की जाँच नहीं होती।", invalidBookingDates: "अनुमान के लिए भविष्य की आगमन तारीख और उसके बाद की प्रस्थान तारीख चुनें।", saveDemoPlan: "डेमो यात्रा योजना सहेजें", savedPlanToast: "डेमो यात्रा योजना इस ब्राउज़र में सहेजी गई। कोई आरक्षण नहीं हुआ।", bookingDatesError: "डेमो अनुमान के लिए भविष्य की सही तारीखें चुनें।", savedPlan: "सहेजी गई डेमो योजना", myDemoPlans: "मेरी डेमो यात्रा योजनाएँ", tripPlansLead: "योजनाएँ इसी ब्राउज़र में सहेजी जाती हैं। ये आरक्षण नहीं हैं और किसी आवास से संपर्क नहीं करतीं।", noPlans: "कोई डेमो योजना सहेजी नहीं गई", saveEstimateHint: "नमूना ठहराव खोलकर तारीख का अनुमान सहेजें; वह यहाँ दिखेगा।", exploreSampleStays: "नमूना ठहराव खोजें", viewSampleStay: "नमूना ठहराव देखें", nightsUnit: "रातें"
    });
    Object.assign(translations.zh, {
        popularPlaces: "热门地点", knownExperiences: "特色体验", demoAccommodation: "住宿示例", sampleStaysIn: "示例住宿：", seeAllSampleStays: "查看所有示例住宿", fictionalNotice: "房源、尼泊尔地点照片和价格均为虚构示例，不代表真实住宿或空房情况。", noDestinationStays: "此目的地暂无示例住宿。", sampleListing: "示例房源", photoDisclaimer: "照片展示的是尼泊尔目的地，并非此虚构住宿。", planDemoStay: "规划演示住宿", estimateTrip: "估算行程费用", maxGuests: "最多 {count} 位住客 · 示例", guestLabel: "住客", estimatedTotal: "预计示例总价", estimateOnly: "仅为估算，不含费用和税费。本原型不查询空房，也不会创建真实预订。", invalidBookingDates: "请选择未来的入住日期和之后的退房日期以估算费用。", saveDemoPlan: "保存演示行程", savedPlanToast: "演示行程已保存在此浏览器中。未创建任何预订。", bookingDatesError: "请选择有效的未来日期以进行演示估算。", savedPlan: "已保存的演示计划", myDemoPlans: "我的演示行程", tripPlansLead: "计划仅保存在此浏览器中，不是预订，也不会联系住宿方。", noPlans: "尚未保存演示计划", saveEstimateHint: "打开示例住宿并保存日期估算后，会显示在这里。", exploreSampleStays: "探索示例住宿", viewSampleStay: "查看示例住宿", nightsUnit: "晚"
    });
    Object.assign(translations.es, {
        popularPlaces: "Lugares populares", knownExperiences: "Experiencias destacadas", demoAccommodation: "IDEAS DE ALOJAMIENTO DE MUESTRA", sampleStaysIn: "Alojamientos de muestra en", seeAllSampleStays: "Ver todos los alojamientos", fictionalNotice: "Anuncios ficticios, fotos de destinos de Nepal y precios de muestra. No representan alojamientos ni disponibilidad reales.", noDestinationStays: "Aún no hay alojamientos de muestra para este destino.", sampleListing: "ANUNCIO DE MUESTRA", photoDisclaimer: "Las fotos muestran destinos de Nepal, no este alojamiento ficticio.", planDemoStay: "PLANIFICA UNA ESTADÍA DE DEMOSTRACIÓN", estimateTrip: "Calcula tu viaje", maxGuests: "Máximo {count} huéspedes · muestra", guestLabel: "Huéspedes", estimatedTotal: "Total estimado de muestra", estimateOnly: "Solo es una estimación. No incluye tasas ni impuestos. Este prototipo no comprueba disponibilidad ni realiza reservas reales.", invalidBookingDates: "Elige una fecha futura de entrada y otra posterior de salida para calcular el total.", saveDemoPlan: "Guardar plan de viaje de muestra", savedPlanToast: "Plan de muestra guardado en este navegador. No se hizo ninguna reserva.", bookingDatesError: "Elige fechas futuras válidas para esta estimación.", savedPlan: "Plan de muestra guardado", myDemoPlans: "Mis planes de viaje de muestra", tripPlansLead: "Los planes se guardan solo en este navegador. No son reservas ni contactan al alojamiento.", noPlans: "No hay planes guardados", saveEstimateHint: "Abre un alojamiento de muestra y guarda una estimación de fechas para verla aquí.", exploreSampleStays: "Explorar alojamientos de muestra", viewSampleStay: "Ver alojamiento de muestra", nightsUnit: "noches"
    });
    Object.assign(translations.fr, {
        popularPlaces: "Lieux populaires", knownExperiences: "Expériences connues", demoAccommodation: "IDÉES D’HÉBERGEMENT EXEMPLES", sampleStaysIn: "Séjours exemples à", seeAllSampleStays: "Voir tous les séjours exemples", fictionalNotice: "Annonces fictives, photos de lieux au Népal et tarifs exemples. Aucun hébergement ni disponibilité réelle n’est représenté.", noDestinationStays: "Aucun séjour exemple n’est encore proposé pour cette destination.", sampleListing: "ANNONCE EXEMPLE", photoDisclaimer: "Les photos montrent des lieux au Népal, pas cet hébergement fictif.", planDemoStay: "PLANIFIER UN SÉJOUR DÉMO", estimateTrip: "Estimer votre voyage", maxGuests: "{count} voyageurs max · exemple", guestLabel: "Voyageurs", estimatedTotal: "Total estimatif exemple", estimateOnly: "Estimation uniquement. Frais et taxes exclus. Ce prototype ne vérifie pas les disponibilités et ne réserve rien.", invalidBookingDates: "Choisissez une arrivée future et un départ ultérieur pour estimer le total.", saveDemoPlan: "Enregistrer le plan démo", savedPlanToast: "Plan démo enregistré dans ce navigateur. Aucune réservation n’a été faite.", bookingDatesError: "Choisissez des dates futures valides pour cette estimation.", savedPlan: "Plan démo enregistré", myDemoPlans: "Mes plans de voyage démo", tripPlansLead: "Les plans restent dans ce navigateur. Ce ne sont pas des réservations et aucun hébergement n’est contacté.", noPlans: "Aucun plan démo enregistré", saveEstimateHint: "Ouvrez un séjour exemple et enregistrez une estimation de dates pour la voir ici.", exploreSampleStays: "Explorer les séjours exemples", viewSampleStay: "Voir le séjour exemple", nightsUnit: "nuits"
    });
    Object.assign(translations.ar, {
        popularPlaces: "أماكن شهيرة", knownExperiences: "تجارب مميزة", demoAccommodation: "أفكار إقامة تجريبية", sampleStaysIn: "إقامات تجريبية في", seeAllSampleStays: "عرض جميع الإقامات التجريبية", fictionalNotice: "قوائم وصور لوجهات نيبالية وأسعار تجريبية. لا تمثل أماكن إقامة أو توافراً حقيقياً.", noDestinationStays: "لا توجد إقامات تجريبية لهذه الوجهة بعد.", sampleListing: "قائمة تجريبية", photoDisclaimer: "تعرض الصور وجهات في نيبال وليست لهذا السكن الخيالي.", planDemoStay: "خطط لإقامة تجريبية", estimateTrip: "قدّر تكلفة رحلتك", maxGuests: "الحد الأقصى {count} ضيوف · تجريبي", guestLabel: "الضيوف", estimatedTotal: "الإجمالي التجريبي المقدّر", estimateOnly: "هذا تقدير فقط ولا يشمل الرسوم والضرائب. لا يتحقق النموذج من التوافر ولا ينشئ حجوزات فعلية.", invalidBookingDates: "اختر تاريخ وصول مستقبلياً وتاريخ مغادرة لاحقاً لحساب التقدير.", saveDemoPlan: "احفظ خطة الرحلة التجريبية", savedPlanToast: "حُفظت خطة الرحلة التجريبية في هذا المتصفح. لم يتم أي حجز.", bookingDatesError: "اختر تواريخ مستقبلية صالحة لهذا التقدير.", savedPlan: "خطة تجريبية محفوظة", myDemoPlans: "خطط رحلاتي التجريبية", tripPlansLead: "تُحفظ الخطط في هذا المتصفح فقط. ليست حجوزات ولا تتواصل مع أي مكان إقامة.", noPlans: "لا توجد خطط تجريبية محفوظة", saveEstimateHint: "افتح إقامة تجريبية واحفظ تقدير التواريخ لعرضه هنا.", exploreSampleStays: "استكشف الإقامات التجريبية", viewSampleStay: "عرض الإقامة التجريبية", nightsUnit: "ليالٍ"
    });
    Object.assign(translations.bn, {
        popularPlaces: "জনপ্রিয় স্থান", knownExperiences: "পরিচিত অভিজ্ঞতা", demoAccommodation: "নমুনা থাকার ধারণা", sampleStaysIn: "এখানে নমুনা থাকা:", seeAllSampleStays: "সব নমুনা থাকা দেখুন", fictionalNotice: "তালিকা, নেপালের স্থানের ছবি ও দাম নমুনা। এগুলো বাস্তব থাকার জায়গা বা প্রাপ্যতা নয়।", noDestinationStays: "এই গন্তব্যে এখনও কোনো নমুনা থাকা নেই।", sampleListing: "নমুনা তালিকা", photoDisclaimer: "ছবিগুলো নেপালের গন্তব্যের, এই কাল্পনিক থাকার জায়গার নয়।", planDemoStay: "নমুনা ভ্রমণ পরিকল্পনা", estimateTrip: "ভ্রমণের খরচ হিসাব করুন", maxGuests: "সর্বোচ্চ {count} জন অতিথি · নমুনা", guestLabel: "অতিথি", estimatedTotal: "আনুমানিক নমুনা মোট", estimateOnly: "শুধু হিসাব। ফি ও কর অন্তর্ভুক্ত নয়। এই প্রোটোটাইপ প্রাপ্যতা যাচাই বা বাস্তব বুকিং করে না।", invalidBookingDates: "হিসাবের জন্য ভবিষ্যতের প্রবেশ ও তার পরের প্রস্থানের তারিখ বেছে নিন।", saveDemoPlan: "নমুনা পরিকল্পনা সংরক্ষণ করুন", savedPlanToast: "নমুনা পরিকল্পনা এই ব্রাউজারে সংরক্ষিত হয়েছে। কোনো বুকিং হয়নি।", bookingDatesError: "এই হিসাবের জন্য সঠিক ভবিষ্যৎ তারিখ বেছে নিন।", savedPlan: "সংরক্ষিত নমুনা পরিকল্পনা", myDemoPlans: "আমার নমুনা ভ্রমণ পরিকল্পনা", tripPlansLead: "পরিকল্পনা শুধু এই ব্রাউজারে থাকে। এগুলো বুকিং নয় এবং কোনো আবাসনের সঙ্গে যোগাযোগ করে না।", noPlans: "কোনো নমুনা পরিকল্পনা নেই", saveEstimateHint: "একটি নমুনা থাকা খুলে তারিখের হিসাব সংরক্ষণ করলে এখানে দেখাবে।", exploreSampleStays: "নমুনা থাকা খুঁজুন", viewSampleStay: "নমুনা থাকা দেখুন", nightsUnit: "রাত"
    });
    Object.assign(translations.ja, {
        popularPlaces: "人気スポット", knownExperiences: "代表的な体験", demoAccommodation: "宿泊先のサンプル", sampleStaysIn: "のサンプル宿", seeAllSampleStays: "サンプル宿をすべて見る", fictionalNotice: "掲載情報、ネパールの場所の写真、料金はすべて例示です。実在の宿や空室状況を示すものではありません。", noDestinationStays: "この目的地のサンプル宿はまだありません。", sampleListing: "サンプル掲載", photoDisclaimer: "写真はネパールの目的地のもので、この架空の宿の写真ではありません。", planDemoStay: "デモ宿泊を計画", estimateTrip: "旅行費用を見積もる", maxGuests: "最大{count}名 · サンプル", guestLabel: "人数", estimatedTotal: "サンプル合計見積もり", estimateOnly: "概算です。手数料と税金は含まれません。空室確認や実際の予約は行いません。", invalidBookingDates: "概算には未来のチェックイン日と、その後のチェックアウト日を選んでください。", saveDemoPlan: "デモ旅行プランを保存", savedPlanToast: "デモ旅行プランをこのブラウザーに保存しました。予約は行われていません。", bookingDatesError: "デモ見積もりには有効な未来の日付を選んでください。", savedPlan: "保存済みデモプラン", myDemoPlans: "デモ旅行プラン", tripPlansLead: "プランはこのブラウザーにのみ保存されます。予約ではなく、宿泊施設への連絡も行いません。", noPlans: "保存されたデモプランはありません", saveEstimateHint: "サンプル宿を開いて日程の見積もりを保存すると、ここに表示されます。", exploreSampleStays: "サンプル宿を探す", viewSampleStay: "サンプル宿を見る", nightsUnit: "泊"
    });
    Object.assign(translations.pt, {
        popularPlaces: "Lugares populares", knownExperiences: "Experiências conhecidas", demoAccommodation: "IDEIAS DE HOSPEDAGEM DE EXEMPLO", sampleStaysIn: "Estadias de exemplo em", seeAllSampleStays: "Ver todas as estadias de exemplo", fictionalNotice: "Anúncios fictícios, fotos de destinos do Nepal e tarifas ilustrativas. Não representam hospedagens ou disponibilidade reais.", noDestinationStays: "Ainda não há estadias de exemplo neste destino.", sampleListing: "ANÚNCIO DE EXEMPLO", photoDisclaimer: "As fotos mostram destinos do Nepal, não esta hospedagem fictícia.", planDemoStay: "PLANEJE UMA ESTADIA DE DEMONSTRAÇÃO", estimateTrip: "Estime sua viagem", maxGuests: "Máximo de {count} hóspedes · exemplo", guestLabel: "Hóspedes", estimatedTotal: "Total estimado de exemplo", estimateOnly: "Apenas uma estimativa. Taxas e impostos não incluídos. Este protótipo não verifica disponibilidade nem faz reservas reais.", invalidBookingDates: "Escolha uma entrada futura e uma saída posterior para estimar o total.", saveDemoPlan: "Salvar plano de viagem de demonstração", savedPlanToast: "Plano de demonstração salvo neste navegador. Nenhuma reserva foi feita.", bookingDatesError: "Escolha datas futuras válidas para esta estimativa.", savedPlan: "Plano de demonstração salvo", myDemoPlans: "Meus planos de viagem de demonstração", tripPlansLead: "Os planos ficam apenas neste navegador. Não são reservas e não entram em contato com a hospedagem.", noPlans: "Nenhum plano de demonstração salvo", saveEstimateHint: "Abra uma estadia de exemplo e salve uma estimativa de datas para vê-la aqui.", exploreSampleStays: "Explorar estadias de exemplo", viewSampleStay: "Ver estadia de exemplo", nightsUnit: "noites"
    });
    Object.assign(translations, {
        mr: {
            explore: "निवास शोधा", destinations: "स्थळे", wishlist: "इच्छासूची", trips: "माझ्या सहली", host: "यजमान बना",
            staysNepal: "नेपाळमधील निवास", heroFirst: "तुमचे ठिकाण शोधा", heroSecond: "नेपाळच्या हृदयात.", heroCopy: "काठमांडूच्या अंगणांपासून हिमालयातील शांत ठिकाणांपर्यंत. तुमच्यासाठी योग्य निवास शोधा.",
            where: "कुठे जायचे?", searchPlaceholder: "स्थळ, निवास किंवा प्रकार", checkin: "चेक-इन", checkout: "चेक-आउट", guests: "पाहुणे", guestOne: "1 पाहुणा", guestsMany: "{count} पाहुणे", searchStays: "निवास शोधा",
            start: "सुरुवात करण्यासाठी चांगले ठिकाण", exploreNepal: "नेपाळ एक्सप्लोर करा", destinationIntro: "शहर, तलावकिनारा, सांस्कृतिक ठिकाण किंवा डोंगरवाट शोधा.", browseStays: "सर्व नमुना निवास पहा", destinationEmpty: "तुमच्या शोधाशी जुळणारी स्थळे नाहीत.",
            findStay: "राहण्यासाठी ठिकाण शोधा", staysAcross: "नेपाळमधील निवास", sampleData: "येथे दाखवलेली सर्व ठिकाणे आणि दर नमुना डेटावर आधारित आहेत.", matching: "जुळणारे निवास", sortBy: "क्रमवारी", recommended: "शिफारस केलेले", priceLow: "कमी किंमत प्रथम", priceHigh: "जास्त किंमत प्रथम", alphabetical: "वर्णानुक्रमे",
            filterType: "निवासाच्या प्रकारानुसार फिल्टर करा", allStays: "सर्व निवास", hotel: "हॉटेल्स", resort: "रिसॉर्ट्स", homestay: "होमस्टे", guesthouse: "गेस्टहाउस", boutique: "बुटीक हॉटेल्स", lodge: "माउंटन लॉज", budget: "कमी खर्चातील निवास",
            destination: "स्थळ", allDestinations: "सर्व स्थळे", minPrice: "किमान किंमत", maxPrice: "कमाल किंमत", any: "काहीही", clearFilters: "फिल्टर हटवा", filters: "फिल्टर", demoData: "नमुना डेटा:",
            disclaimer: "नावे, वर्णने, सुविधा, फोटो आणि रात्रीचे दर केवळ उदाहरणासाठी आहेत. ते वास्तविक सूची, कोट किंवा उपलब्धता दर्शवत नाहीत.", noStays: "निवास सापडला नाही", loosenFilters: "दुसरा शोध वापरा किंवा फिल्टर सैल करा.", showAll: "सर्व निवास दाखवा", moreStays: "आणखी निवास पहा",
            travelYourWay: "तुमच्या पद्धतीने प्रवास", lessScroll: "कमी शोध.", moreLiving: "जास्त अनुभव.", escape: "तुमचा पुढचा प्रवास शोधा", storyTitle: "कथेसह निवास", storyCopy: "जिज्ञासू प्रवाशांसाठी निवडलेली वैशिष्ट्यपूर्ण ठिकाणे.", tripFitTitle: "तुमच्या सहलीसाठी योग्य", tripFitCopy: "ठिकाण, किंमत आणि महत्त्वाच्या तपशीलांनुसार फिल्टर करा.", simpleTitle: "साधेपणाने डिझाइन केलेले", simpleCopy: "योग्य ठिकाण शोधण्याचा अधिक स्पष्ट मार्ग.",
            footer: "नेपाळमध्ये तुमचे ठिकाण शोधा. FlexiLodging · फेज‑1 प्रोटोटाइप", footerNote: "नमुना शोध आणि बुकिंग अंदाज · वास्तविक आरक्षण किंवा पेमेंट नाही", currency: "चलन", language: "भाषा", darkTheme: "गडद थीम", lightTheme: "उजळ थीम", preferences: "तुमच्या पसंती", savePrefs: "या ब्राउझरमध्ये जतन केले",
            night: "/ रात्र · नमुना दर", currencyNight: "/ रात्र", sampleStay: "नमुना निवास", sampleStays: "नमुना निवास", exploreDetails: "तपशील पहा", exploreDestination: "स्थळ एक्सप्लोर करा", from: "पासून", to: "पर्यंत", filtersPrefix: "फिल्टर:",
            profileTitle: "तुमचा प्रवास मेनू", propertyType: "निवासाचा प्रकार", changeTheme: "गडद थीम बदला", clearSearch: "शोध पुसा", destinationMatches: "{count} स्थळे जुळली", destinationMatch: "{count} स्थळ जुळले", resultSample: "{count} नमुना निवास · {currency} मधील अंदाजे दर, थेट कोट नाहीत.", noResults: "या शोधाशी आणि फिल्टरशी जुळणारा नमुना निवास नाही.", popularPlaces: "लोकप्रिय ठिकाणे", knownExperiences: "प्रसिद्ध अनुभव", demoAccommodation: "नमुना निवास कल्पना", sampleStaysIn: "येथील नमुना निवास", seeAllSampleStays: "सर्व नमुना निवास पहा", sampleListing: "नमुना सूची", planDemoStay: "नमुना निवासाची योजना करा", estimateTrip: "सहलीचा अंदाज घ्या", maxGuests: "कमाल {count} पाहुणे · नमुना", guestLabel: "पाहुणे", estimatedTotal: "अंदाजे नमुना एकूण", estimateOnly: "हा फक्त अंदाज आहे. शुल्क आणि कर समाविष्ट नाहीत. वास्तविक आरक्षण केले जात नाही.", invalidBookingDates: "अंदाजासाठी भविष्यातील चेक-इन आणि त्यानंतरची चेक-आउट तारीख निवडा.", saveDemoPlan: "नमुना सहल जतन करा", savedPlanToast: "नमुना सहल या ब्राउझरमध्ये जतन झाली. आरक्षण केलेले नाही.", bookingDatesError: "या अंदाजासाठी भविष्यातील वैध तारखा निवडा.", savedPlan: "जतन केलेली नमुना योजना", myDemoPlans: "माझ्या नमुना सहली", noPlans: "कोणत्याही नमुना योजना जतन केलेल्या नाहीत", saveEstimateHint: "नमुना निवास उघडा आणि तारीख अंदाज जतन करा.", exploreSampleStays: "नमुना निवास एक्सप्लोर करा", viewSampleStay: "नमुना निवास पहा", photoDisclaimer: "फोटो नेपाळमधील स्थळांचे आहेत, या काल्पनिक निवासाचे नाहीत.", nightUnit: "रात्र", nightsUnit: "रात्री"
        },
        gu: {
            explore: "રહેઠાણ શોધો", destinations: "ગંતવ્યો", wishlist: "ઇચ્છાસૂચિ", trips: "મારી સફરો", host: "મેજબાન બનો",
            staysNepal: "નેપાળમાં રહેઠાણ", heroFirst: "તમારું સ્થળ શોધો", heroSecond: "નેપાળના હૃદયમાં.", heroCopy: "કાઠમંડુના આંગણાથી હિમાલયના શાંત આશ્રય સુધી. તમારા માટે યોગ્ય રહેઠાણ શોધો.",
            where: "ક્યાં જવું છે?", searchPlaceholder: "ગંતવ્ય, રહેઠાણ અથવા પ્રકાર", checkin: "ચેક-ઇન", checkout: "ચેક-આઉટ", guests: "મહેમાનો", guestOne: "1 મહેમાન", guestsMany: "{count} મહેમાનો", searchStays: "રહેઠાણ શોધો",
            start: "શરૂ કરવા માટેનું સારું સ્થળ", exploreNepal: "નેપાળ શોધો", destinationIntro: "શહેર, તળાવકાંઠો, સાંસ્કૃતિક સ્થળ અથવા પર્વતીય માર્ગ શોધો.", browseStays: "બધાં નમૂના રહેઠાણ જુઓ", destinationEmpty: "તમારી શોધ સાથે મેળ ખાતા ગંતવ્યો મળ્યા નથી.",
            findStay: "રહેવા માટેનું સ્થળ શોધો", staysAcross: "નેપાળમાં રહેઠાણ", sampleData: "અહીં બતાવેલા તમામ સ્થળો અને દર નમૂના ડેટા છે.", matching: "મેળ ખાતાં રહેઠાણ", sortBy: "ક્રમબદ્ધ કરો", recommended: "ભલામણ કરેલ", priceLow: "ઓછી કિંમત પહેલા", priceHigh: "વધુ કિંમત પહેલા", alphabetical: "વર્ણમાળા મુજબ",
            filterType: "રહેઠાણના પ્રકાર મુજબ ફિલ્ટર કરો", allStays: "બધાં રહેઠાણ", hotel: "હોટેલ્સ", resort: "રિસોર્ટ્સ", homestay: "હોમસ્ટે", guesthouse: "ગેસ્ટહાઉસ", boutique: "બુટિક હોટેલ્સ", lodge: "માઉન્ટેન લૉજ", budget: "બજેટ રહેઠાણ",
            destination: "ગંતવ્ય", allDestinations: "બધાં ગંતવ્યો", minPrice: "લઘુત્તમ કિંમત", maxPrice: "મહત્તમ કિંમત", any: "કોઈપણ", clearFilters: "ફિલ્ટર સાફ કરો", filters: "ફિલ્ટર્સ", demoData: "નમૂના ડેટા:",
            disclaimer: "નામ, વર્ણન, સુવિધાઓ, ફોટા અને રાત્રિના દર માત્ર ઉદાહરણરૂપ છે. તે વાસ્તવિક સૂચિ, ક્વોટ અથવા ઉપલબ્ધતા દર્શાવતા નથી.", noStays: "કોઈ રહેઠાણ મળ્યું નથી", loosenFilters: "બીજી શોધ અજમાવો અથવા ફિલ્ટર ઓછા કરો.", showAll: "બધાં રહેઠાણ બતાવો", moreStays: "વધુ રહેઠાણ જુઓ",
            travelYourWay: "તમારી રીતે મુસાફરી", lessScroll: "ઓછું સ્ક્રોલિંગ.", moreLiving: "વધુ અનુભવ.", escape: "તમારી આગામી સફર શોધો", storyTitle: "વાર્તા ધરાવતાં રહેઠાણ", storyCopy: "જિજ્ઞાસુ પ્રવાસીઓ માટે પસંદ કરેલી ખાસ જગ્યાઓ.", tripFitTitle: "તમારી સફર માટે યોગ્ય", tripFitCopy: "સ્થળ, કિંમત અને જરૂરી વિગતો મુજબ ફિલ્ટર કરો.", simpleTitle: "સરળ ડિઝાઇન", simpleCopy: "યોગ્ય સ્થળ શોધવાની વધુ સ્પષ્ટ રીત.",
            footer: "નેપાળમાં તમારું સ્થળ શોધો. FlexiLodging · ફેઝ‑1 પ્રોટોટાઇપ", footerNote: "નમૂના શોધ અને બુકિંગ અંદાજ · વાસ્તવિક આરક્ષણ અથવા ચુકવણી નથી", currency: "ચલણ", language: "ભાષા", darkTheme: "ડાર્ક થીમ", lightTheme: "લાઇટ થીમ", preferences: "તમારી પસંદગીઓ", savePrefs: "આ બ્રાઉઝરમાં સાચવેલ",
            night: "/ રાત · નમૂના દર", currencyNight: "/ રાત", sampleStay: "નમૂના રહેઠાણ", sampleStays: "નમૂના રહેઠાણો", exploreDetails: "વિગતો જુઓ", exploreDestination: "ગંતવ્ય જુઓ", from: "થી", to: "સુધી", filtersPrefix: "ફિલ્ટર્સ:", profileTitle: "તમારું પ્રવાસ મેનૂ", propertyType: "રહેઠાણનો પ્રકાર", changeTheme: "ડાર્ક થીમ બદલો", clearSearch: "શોધ સાફ કરો", destinationMatches: "{count} ગંતવ્યો મળ્યાં", destinationMatch: "{count} ગંતવ્ય મળ્યું", resultSample: "{count} નમૂના રહેઠાણ · {currency}માં અંદાજિત દર, લાઇવ ક્વોટ નથી.", noResults: "આ શોધ અને ફિલ્ટર સાથે કોઈ નમૂના રહેઠાણ મળ્યું નથી.", popularPlaces: "લોકપ્રિય સ્થળો", knownExperiences: "જાણીતા અનુભવો", demoAccommodation: "નમૂના રહેઠાણ વિચારો", sampleStaysIn: "અહીંનાં નમૂના રહેઠાણ", seeAllSampleStays: "બધાં નમૂના રહેઠાણ જુઓ", sampleListing: "નમૂના સૂચિ", planDemoStay: "નમૂના રોકાણનું આયોજન કરો", estimateTrip: "સફરનો અંદાજ લો", maxGuests: "મહત્તમ {count} મહેમાનો · નમૂનો", guestLabel: "મહેમાનો", estimatedTotal: "અંદાજિત નમૂના કુલ", estimateOnly: "આ માત્ર અંદાજ છે. ફી અને કર સામેલ નથી. વાસ્તવિક બુકિંગ થતું નથી.", invalidBookingDates: "અંદાજ માટે ભવિષ્યની ચેક-ઇન અને ત્યારબાદની ચેક-આઉટ તારીખ પસંદ કરો.", saveDemoPlan: "નમૂના યોજના સાચવો", savedPlanToast: "નમૂના યોજના આ બ્રાઉઝરમાં સાચવાઈ. કોઈ આરક્ષણ થયું નથી.", bookingDatesError: "આ અંદાજ માટે માન્ય ભવિષ્યની તારીખો પસંદ કરો.", savedPlan: "સાચવેલી નમૂના યોજના", myDemoPlans: "મારી નમૂના યોજનાઓ", noPlans: "કોઈ નમૂના યોજના સાચવેલી નથી", saveEstimateHint: "નમૂના રહેઠાણ ખોલો અને તારીખનો અંદાજ સાચવો.", exploreSampleStays: "નમૂના રહેઠાણ શોધો", viewSampleStay: "નમૂના રહેઠાણ જુઓ", photoDisclaimer: "ફોટા નેપાળનાં ગંતવ્યોના છે, આ કાલ્પનિક રહેઠાણના નથી.", nightUnit: "રાત", nightsUnit: "રાતો"
        },
        kn: {
            explore: "ತಂಗುವ ಸ್ಥಳಗಳನ್ನು ಅನ್ವೇಷಿಸಿ", destinations: "ತಾಣಗಳು", wishlist: "ಇಚ್ಛಾಪಟ್ಟಿ", trips: "ನನ್ನ ಪ್ರವಾಸಗಳು", host: "ಆತಿಥೇಯರಾಗಿ",
            staysNepal: "ನೇಪಾಳದಾದ್ಯಂತ ತಂಗುವ ಸ್ಥಳಗಳು", heroFirst: "ನಿಮ್ಮ ಸ್ಥಳವನ್ನು ಹುಡುಕಿ", heroSecond: "ನೇಪಾಳದ ಹೃದಯದಲ್ಲಿ.", heroCopy: "ಕಾಠ್ಮಂಡುವಿನ ಅಂಗಳಗಳಿಂದ ಹಿಮಾಲಯದ ನೆಮ್ಮದಿಯ ತಾಣಗಳವರೆಗೆ. ನಿಮಗೆ ಸರಿಹೊಂದುವ ತಂಗುವ ಸ್ಥಳವನ್ನು ಹುಡುಕಿ.",
            where: "ಎಲ್ಲಿಗೆ ಹೋಗಬೇಕು?", searchPlaceholder: "ತಾಣ, ವಸತಿ ಅಥವಾ ಪ್ರಕಾರ", checkin: "ಚೆಕ್-ಇನ್", checkout: "ಚೆಕ್-ಔಟ್", guests: "ಅತಿಥಿಗಳು", guestOne: "1 ಅತಿಥಿ", guestsMany: "{count} ಅತಿಥಿಗಳು", searchStays: "ತಂಗುವ ಸ್ಥಳಗಳನ್ನು ಹುಡುಕಿ",
            start: "ಪ್ರಾರಂಭಿಸಲು ಉತ್ತಮ ಸ್ಥಳ", exploreNepal: "ನೇಪಾಳವನ್ನು ಅನ್ವೇಷಿಸಿ", destinationIntro: "ನಗರ, ಸರೋವರದ ತೀರ, ಸಾಂಸ್ಕೃತಿಕ ಸ್ಥಳ ಅಥವಾ ಪರ್ವತದ ದಾರಿಯನ್ನು ಹುಡುಕಿ.", browseStays: "ಎಲ್ಲಾ ಮಾದರಿ ವಸತಿಗಳನ್ನು ನೋಡಿ", destinationEmpty: "ನಿಮ್ಮ ಹುಡುಕಾಟಕ್ಕೆ ಹೊಂದುವ ತಾಣಗಳು ಇಲ್ಲ.",
            findStay: "ತಂಗಲು ಸ್ಥಳವನ್ನು ಹುಡುಕಿ", staysAcross: "ನೇಪಾಳದಾದ್ಯಂತ ವಸತಿಗಳು", sampleData: "ಇಲ್ಲಿ ತೋರಿಸಿರುವ ಎಲ್ಲಾ ವಸತಿಗಳು ಮತ್ತು ದರಗಳು ಮಾದರಿ ಡೇಟಾ.", matching: "ಹೊಂದುವ ವಸತಿಗಳು", sortBy: "ವಿಂಗಡಿಸಿ", recommended: "ಶಿಫಾರಸು", priceLow: "ಕಡಿಮೆ ಬೆಲೆ ಮೊದಲು", priceHigh: "ಹೆಚ್ಚಿನ ಬೆಲೆ ಮೊದಲು", alphabetical: "ಅಕ್ಷರ ಕ್ರಮ",
            filterType: "ವಸತಿ ಪ್ರಕಾರದಿಂದ ಫಿಲ್ಟರ್ ಮಾಡಿ", allStays: "ಎಲ್ಲಾ ವಸತಿಗಳು", hotel: "ಹೋಟೆಲ್‌ಗಳು", resort: "ರಿಸಾರ್ಟ್‌ಗಳು", homestay: "ಹೋಮ್‌ಸ್ಟೇಗಳು", guesthouse: "ಗೆಸ್ಟ್‌ಹೌಸ್‌ಗಳು", boutique: "ಬುಟಿಕ್ ಹೋಟೆಲ್‌ಗಳು", lodge: "ಪರ್ವತ ಲಾಡ್ಜ್‌ಗಳು", budget: "ಬಜೆಟ್ ವಸತಿಗಳು",
            destination: "ತಾಣ", allDestinations: "ಎಲ್ಲಾ ತಾಣಗಳು", minPrice: "ಕನಿಷ್ಠ ಬೆಲೆ", maxPrice: "ಗರಿಷ್ಠ ಬೆಲೆ", any: "ಯಾವುದಾದರೂ", clearFilters: "ಫಿಲ್ಟರ್ ತೆರವುಗೊಳಿಸಿ", filters: "ಫಿಲ್ಟರ್‌ಗಳು", demoData: "ಮಾದರಿ ಡೇಟಾ:",
            disclaimer: "ಹೆಸರುಗಳು, ವಿವರಣೆಗಳು, ಸೌಲಭ್ಯಗಳು, ಫೋಟೋಗಳು ಮತ್ತು ರಾತ್ರಿಯ ದರಗಳು ಉದಾಹರಣೆಗೆ ಮಾತ್ರ. ಇವು ನಿಜವಾದ ಪಟ್ಟಿಗಳು, ದರ ಸೂಚನೆಗಳು ಅಥವಾ ಲಭ್ಯತೆ ಅಲ್ಲ.", noStays: "ಯಾವುದೇ ವಸತಿ ಕಂಡುಬಂದಿಲ್ಲ", loosenFilters: "ಬೇರೆ ಹುಡುಕಾಟ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಫಿಲ್ಟರ್‌ಗಳನ್ನು ಸಡಿಲಿಸಿ.", showAll: "ಎಲ್ಲಾ ವಸತಿಗಳನ್ನು ತೋರಿಸಿ", moreStays: "ಇನ್ನಷ್ಟು ವಸತಿಗಳನ್ನು ನೋಡಿ",
            travelYourWay: "ನಿಮ್ಮ ರೀತಿಯಲ್ಲಿ ಪ್ರಯಾಣಿಸಿ", lessScroll: "ಕಡಿಮೆ ಹುಡುಕಾಟ.", moreLiving: "ಹೆಚ್ಚು ಅನುಭವ.", escape: "ನಿಮ್ಮ ಮುಂದಿನ ಪ್ರವಾಸವನ್ನು ಹುಡುಕಿ", storyTitle: "ಕಥೆ ಇರುವ ವಸತಿಗಳು", storyCopy: "ಕುತೂಹಲದ ಪ್ರವಾಸಿಗರಿಗಾಗಿ ಆಯ್ಕೆ ಮಾಡಿದ ವಿಶೇಷ ಸ್ಥಳಗಳು.", tripFitTitle: "ನಿಮ್ಮ ಪ್ರವಾಸಕ್ಕೆ ಸರಿಹೊಂದುತ್ತದೆ", tripFitCopy: "ಸ್ಥಳ, ಬೆಲೆ ಮತ್ತು ಮುಖ್ಯ ವಿವರಗಳ ಪ್ರಕಾರ ಫಿಲ್ಟರ್ ಮಾಡಿ.", simpleTitle: "ಸರಳ ವಿನ್ಯಾಸ", simpleCopy: "ಸರಿಯಾದ ಸ್ಥಳವನ್ನು ಹುಡುಕುವ ಸ್ಪಷ್ಟ ಮಾರ್ಗ.",
            footer: "ನೇಪಾಳದಲ್ಲಿ ನಿಮ್ಮ ಸ್ಥಳವನ್ನು ಹುಡುಕಿ. FlexiLodging · ಹಂತ‑1 ಮಾದರಿ", footerNote: "ಮಾದರಿ ಹುಡುಕಾಟ ಮತ್ತು ಬುಕಿಂಗ್ ಅಂದಾಜು · ನಿಜವಾದ ಕಾಯ್ದಿರಿಸುವಿಕೆ ಅಥವಾ ಪಾವತಿ ಇಲ್ಲ", currency: "ಕರೆನ್ಸಿ", language: "ಭಾಷೆ", darkTheme: "ಡಾರ್ಕ್ ಥೀಮ್", lightTheme: "ಲೈಟ್ ಥೀಮ್", preferences: "ನಿಮ್ಮ ಆದ್ಯತೆಗಳು", savePrefs: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ",
            night: "/ ರಾತ್ರಿ · ಮಾದರಿ ದರ", currencyNight: "/ ರಾತ್ರಿ", sampleStay: "ಮಾದರಿ ವಸತಿ", sampleStays: "ಮಾದರಿ ವಸತಿಗಳು", exploreDetails: "ವಿವರಗಳನ್ನು ನೋಡಿ", exploreDestination: "ತಾಣವನ್ನು ಅನ್ವೇಷಿಸಿ", from: "ಇಂದ", to: "ವರೆಗೆ", filtersPrefix: "ಫಿಲ್ಟರ್‌ಗಳು:", profileTitle: "ನಿಮ್ಮ ಪ್ರಯಾಣ ಮೆನು", propertyType: "ವಸತಿ ಪ್ರಕಾರ", changeTheme: "ಡಾರ್ಕ್ ಥೀಮ್ ಬದಲಿಸಿ", clearSearch: "ಹುಡುಕಾಟ ತೆರವುಗೊಳಿಸಿ", destinationMatches: "{count} ತಾಣಗಳು ಹೊಂದಿವೆ", destinationMatch: "{count} ತಾಣ ಹೊಂದಿದೆ", resultSample: "{count} ಮಾದರಿ ವಸತಿಗಳು · {currency}ನಲ್ಲಿ ಅಂದಾಜು ದರಗಳು, ನೇರ ಕೊಟೇಶನ್ ಅಲ್ಲ.", noResults: "ಈ ಹುಡುಕಾಟ ಮತ್ತು ಫಿಲ್ಟರ್‌ಗಳಿಗೆ ಹೊಂದುವ ಮಾದರಿ ವಸತಿ ಇಲ್ಲ.", popularPlaces: "ಜನಪ್ರಿಯ ಸ್ಥಳಗಳು", knownExperiences: "ಪ್ರಸಿದ್ಧ ಅನುಭವಗಳು", demoAccommodation: "ಮಾದರಿ ವಸತಿ ಕಲ್ಪನೆಗಳು", sampleStaysIn: "ಇಲ್ಲಿನ ಮಾದರಿ ವಸತಿಗಳು", seeAllSampleStays: "ಎಲ್ಲಾ ಮಾದರಿ ವಸತಿಗಳನ್ನು ನೋಡಿ", sampleListing: "ಮಾದರಿ ಪಟ್ಟಿ", planDemoStay: "ಮಾದರಿ ವಸತಿ ಯೋಜಿಸಿ", estimateTrip: "ಪ್ರವಾಸದ ಅಂದಾಜು ಮಾಡಿ", maxGuests: "ಗರಿಷ್ಠ {count} ಅತಿಥಿಗಳು · ಮಾದರಿ", guestLabel: "ಅತಿಥಿಗಳು", estimatedTotal: "ಅಂದಾಜು ಮಾದರಿ ಮೊತ್ತ", estimateOnly: "ಇದು ಅಂದಾಜು ಮಾತ್ರ. ಶುಲ್ಕ ಮತ್ತು ತೆರಿಗೆಗಳು ಸೇರಿಲ್ಲ. ನಿಜವಾದ ಬುಕಿಂಗ್ ಮಾಡುವುದಿಲ್ಲ.", invalidBookingDates: "ಅಂದಾಜಿಗಾಗಿ ಭವಿಷ್ಯದ ಚೆಕ್-ಇನ್ ಮತ್ತು ನಂತರದ ಚೆಕ್-ಔಟ್ ದಿನಾಂಕವನ್ನು ಆಯ್ಕೆಮಾಡಿ.", saveDemoPlan: "ಮಾದರಿ ಪ್ರವಾಸವನ್ನು ಉಳಿಸಿ", savedPlanToast: "ಮಾದರಿ ಪ್ರವಾಸವನ್ನು ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ. ಯಾವುದೇ ಕಾಯ್ದಿರಿಸುವಿಕೆ ಮಾಡಿಲ್ಲ.", bookingDatesError: "ಈ ಅಂದಾಜಿಗಾಗಿ ಮಾನ್ಯವಾದ ಭವಿಷ್ಯದ ದಿನಾಂಕಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ.", savedPlan: "ಉಳಿಸಿದ ಮಾದರಿ ಯೋಜನೆ", myDemoPlans: "ನನ್ನ ಮಾದರಿ ಪ್ರವಾಸ ಯೋಜನೆಗಳು", noPlans: "ಯಾವುದೇ ಮಾದರಿ ಯೋಜನೆಗಳನ್ನು ಉಳಿಸಿಲ್ಲ", saveEstimateHint: "ಮಾದರಿ ವಸತಿಯನ್ನು ತೆರೆಯಿರಿ ಮತ್ತು ದಿನಾಂಕದ ಅಂದಾಜನ್ನು ಉಳಿಸಿ.", exploreSampleStays: "ಮಾದರಿ ವಸತಿಗಳನ್ನು ಅನ್ವೇಷಿಸಿ", viewSampleStay: "ಮಾದರಿ ವಸತಿ ನೋಡಿ", photoDisclaimer: "ಫೋಟೋಗಳು ನೇಪಾಳದ ತಾಣಗಳವು, ಈ ಕಾಲ್ಪನಿಕ ವಸತಿಯವು ಅಲ್ಲ.", nightUnit: "ರಾತ್ರಿ", nightsUnit: "ರಾತ್ರಿಗಳು"
        },
        ta: {
            explore: "தங்குமிடங்களை ஆராயுங்கள்", destinations: "இடங்கள்", wishlist: "விருப்பப்பட்டியல்", trips: "என் பயணங்கள்", host: "விருந்தோம்புநராகுங்கள்",
            staysNepal: "நேபாளம் முழுவதும் தங்குமிடங்கள்", heroFirst: "உங்கள் இடத்தைக் கண்டுபிடியுங்கள்", heroSecond: "நேபாளத்தின் இதயத்தில்.", heroCopy: "காத்மாண்டுவின் முற்றங்களிலிருந்து இமயமலையின் அமைதியான தங்குமிடங்கள் வரை. உங்களுக்கு ஏற்ற இடத்தைக் கண்டுபிடியுங்கள்.",
            where: "எங்கே செல்ல வேண்டும்?", searchPlaceholder: "இடம், தங்குமிடம் அல்லது வகை", checkin: "செக்-இன்", checkout: "செக்-அவுட்", guests: "விருந்தினர்கள்", guestOne: "1 விருந்தினர்", guestsMany: "{count} விருந்தினர்கள்", searchStays: "தங்குமிடங்களைத் தேடுங்கள்",
            start: "தொடங்க நல்ல இடம்", exploreNepal: "நேபாளத்தை ஆராயுங்கள்", destinationIntro: "நகரம், ஏரிக்கரை, கலாச்சார இடம் அல்லது மலைப்பாதையைக் கண்டுபிடியுங்கள்.", browseStays: "அனைத்து மாதிரி தங்குமிடங்களையும் பாருங்கள்", destinationEmpty: "உங்கள் தேடலுடன் பொருந்தும் இடங்கள் இல்லை.",
            findStay: "தங்க இடத்தைக் கண்டுபிடியுங்கள்", staysAcross: "நேபாளம் முழுவதும் தங்குமிடங்கள்", sampleData: "இங்கே காட்டப்படும் அனைத்து இடங்களும் கட்டணங்களும் மாதிரி தரவுகள்.", matching: "பொருந்தும் தங்குமிடங்கள்", sortBy: "வரிசைப்படுத்து", recommended: "பரிந்துரைக்கப்பட்டது", priceLow: "குறைந்த விலை முதலில்", priceHigh: "அதிக விலை முதலில்", alphabetical: "அகரவரிசை",
            filterType: "தங்குமிட வகையின்படி வடிகட்டவும்", allStays: "அனைத்து தங்குமிடங்கள்", hotel: "ஹோட்டல்கள்", resort: "ரிசார்ட்டுகள்", homestay: "ஹோம் ஸ்டேக்கள்", guesthouse: "விருந்தினர் இல்லங்கள்", boutique: "பூட்டிக் ஹோட்டல்கள்", lodge: "மலை லாட்ஜ்கள்", budget: "பட்ஜெட் தங்குமிடங்கள்",
            destination: "இடம்", allDestinations: "அனைத்து இடங்கள்", minPrice: "குறைந்தபட்ச விலை", maxPrice: "அதிகபட்ச விலை", any: "எதுவும்", clearFilters: "வடிகட்டிகளை அழி", filters: "வடிகட்டிகள்", demoData: "மாதிரி தரவு:",
            disclaimer: "பெயர்கள், விளக்கங்கள், வசதிகள், படங்கள் மற்றும் இரவு கட்டணங்கள் எடுத்துக்காட்டுக்காக மட்டுமே. இவை உண்மையான பட்டியல்கள் அல்லது கிடைக்கும் நிலை அல்ல.", noStays: "தங்குமிடங்கள் எதுவும் இல்லை", loosenFilters: "வேறு தேடலை முயற்சிக்கவும் அல்லது வடிகட்டிகளைத் தளர்த்தவும்.", showAll: "அனைத்து தங்குமிடங்களையும் காட்டு", moreStays: "மேலும் தங்குமிடங்களைப் பாருங்கள்",
            travelYourWay: "உங்கள் வழியில் பயணம்", lessScroll: "குறைந்த தேடல்.", moreLiving: "அதிக அனுபவம்.", escape: "உங்கள் அடுத்த பயணத்தைக் கண்டுபிடியுங்கள்", storyTitle: "கதை கொண்ட தங்குமிடங்கள்", storyCopy: "ஆர்வமுள்ள பயணிகளுக்காகத் தேர்ந்தெடுக்கப்பட்ட தனித்துவமான இடங்கள்.", tripFitTitle: "உங்கள் பயணத்திற்கு ஏற்றது", tripFitCopy: "இடம், விலை மற்றும் முக்கிய விவரங்களின் அடிப்படையில் வடிகட்டவும்.", simpleTitle: "எளிமையான வடிவமைப்பு", simpleCopy: "சரியான இடத்தைக் கண்டுபிடிக்க ஒரு தெளிவான வழி.",
            footer: "நேபாளத்தில் உங்களுக்கான இடத்தைக் கண்டுபிடியுங்கள். FlexiLodging · கட்டம்‑1 முன்மாதிரி", footerNote: "மாதிரி தேடல் மற்றும் முன்பதிவு மதிப்பீடுகள் · உண்மையான முன்பதிவு அல்லது கட்டணம் இல்லை", currency: "நாணயம்", language: "மொழி", darkTheme: "இருண்ட தீம்", lightTheme: "ஒளி தீம்", preferences: "உங்கள் விருப்பங்கள்", savePrefs: "இந்த உலாவியில் சேமிக்கப்பட்டது",
            night: "/ இரவு · மாதிரி கட்டணம்", currencyNight: "/ இரவு", sampleStay: "மாதிரி தங்குமிடம்", sampleStays: "மாதிரி தங்குமிடங்கள்", exploreDetails: "விவரங்களைப் பாருங்கள்", exploreDestination: "இடத்தை ஆராயுங்கள்", from: "முதல்", to: "வரை", filtersPrefix: "வடிகட்டிகள்:", profileTitle: "உங்கள் பயண மெனு", propertyType: "தங்குமிட வகை", changeTheme: "இருண்ட தீமை மாற்று", clearSearch: "தேடலை அழி", destinationMatches: "{count} இடங்கள் பொருந்துகின்றன", destinationMatch: "{count} இடம் பொருந்துகிறது", resultSample: "{count} மாதிரி தங்குமிடங்கள் · {currency} மதிப்பிடப்பட்ட கட்டணங்கள், நேரடி மேற்கோள் அல்ல.", noResults: "இந்த தேடல் மற்றும் வடிகட்டிகளுடன் மாதிரி தங்குமிடங்கள் இல்லை.", popularPlaces: "பிரபலமான இடங்கள்", knownExperiences: "அறியப்பட்ட அனுபவங்கள்", demoAccommodation: "மாதிரி தங்குமிட யோசனைகள்", sampleStaysIn: "இங்குள்ள மாதிரி தங்குமிடங்கள்", seeAllSampleStays: "அனைத்து மாதிரி தங்குமிடங்களையும் பாருங்கள்", sampleListing: "மாதிரி பட்டியல்", planDemoStay: "மாதிரி தங்குமிடத்தைத் திட்டமிடுங்கள்", estimateTrip: "உங்கள் பயணத்தை மதிப்பிடுங்கள்", maxGuests: "அதிகபட்சம் {count} விருந்தினர்கள் · மாதிரி", guestLabel: "விருந்தினர்கள்", estimatedTotal: "மதிப்பிடப்பட்ட மாதிரி மொத்தம்", estimateOnly: "இது ஒரு மதிப்பீடு மட்டுமே. கட்டணங்கள் மற்றும் வரிகள் சேர்க்கப்படவில்லை. உண்மையான முன்பதிவு இல்லை.", invalidBookingDates: "மதிப்பீட்டிற்கு எதிர்கால செக்-இன் மற்றும் அதற்குப் பிந்தைய செக்-அவுட் தேதியைத் தேர்ந்தெடுக்கவும்.", saveDemoPlan: "மாதிரி பயணத் திட்டத்தைச் சேமி", savedPlanToast: "மாதிரி பயணத் திட்டம் இந்த உலாவியில் சேமிக்கப்பட்டது. முன்பதிவு செய்யப்படவில்லை.", bookingDatesError: "இந்த மதிப்பீட்டிற்கு செல்லுபடியாகும் எதிர்கால தேதிகளைத் தேர்ந்தெடுக்கவும்.", savedPlan: "சேமித்த மாதிரி திட்டம்", myDemoPlans: "என் மாதிரி பயணத் திட்டங்கள்", noPlans: "மாதிரி திட்டங்கள் எதுவும் சேமிக்கப்படவில்லை", saveEstimateHint: "மாதிரி தங்குமிடத்தைத் திறந்து தேதி மதிப்பீட்டைச் சேமிக்கவும்.", exploreSampleStays: "மாதிரி தங்குமிடங்களை ஆராயுங்கள்", viewSampleStay: "மாதிரி தங்குமிடத்தைப் பாருங்கள்", photoDisclaimer: "படங்கள் நேபாளத்தின் இடங்களைக் காட்டுகின்றன; இந்த கற்பனை தங்குமிடத்தை அல்ல.", nightUnit: "இரவு", nightsUnit: "இரவுகள்"
        },
        te: {
            explore: "బసలను అన్వేషించండి", destinations: "గమ్యస్థానాలు", wishlist: "కోరికల జాబితా", trips: "నా ప్రయాణాలు", host: "హోస్ట్‌గా మారండి",
            staysNepal: "నేపాల్ అంతటా బసలు", heroFirst: "మీ స్థలాన్ని కనుగొనండి", heroSecond: "నేపాల్ హృదయంలో.", heroCopy: "కాఠ్మాండు ఆవరణాల నుంచి హిమాలయాల ప్రశాంత ప్రదేశాల వరకు. మీకు సరిపోయే బసను కనుగొనండి.",
            where: "ఎక్కడికి వెళ్లాలి?", searchPlaceholder: "గమ్యం, బస లేదా రకం", checkin: "చెక్-ఇన్", checkout: "చెక్-అవుట్", guests: "అతిథులు", guestOne: "1 అతిథి", guestsMany: "{count} అతిథులు", searchStays: "బసలను వెతకండి",
            start: "ప్రారంభించడానికి మంచి ప్రదేశం", exploreNepal: "నేపాల్‌ను అన్వేషించండి", destinationIntro: "నగరం, సరస్సు ఒడ్డుని ప్రదేశం, సాంస్కృతిక స్థలం లేదా పర్వత మార్గాన్ని కనుగొనండి.", browseStays: "అన్ని నమూనా బసలను చూడండి", destinationEmpty: "మీ శోధనకు సరిపోయే గమ్యస్థానాలు లేవు.",
            findStay: "బస చేయడానికి స్థలాన్ని కనుగొనండి", staysAcross: "నేపాల్ అంతటా బసలు", sampleData: "ఇక్కడ చూపిన అన్ని వసతులు మరియు ధరలు నమూనా డేటా.", matching: "సరిపోయే బసలు", sortBy: "క్రమబద్ధీకరించు", recommended: "సిఫార్సు", priceLow: "తక్కువ ధర మొదట", priceHigh: "అధిక ధర మొదట", alphabetical: "అక్షరక్రమం",
            filterType: "వసతి రకం ద్వారా ఫిల్టర్ చేయండి", allStays: "అన్ని బసలు", hotel: "హోటళ్లు", resort: "రిసార్టులు", homestay: "హోమ్‌స్టేలు", guesthouse: "గెస్ట్‌హౌస్‌లు", boutique: "బుటిక్ హోటళ్లు", lodge: "పర్వత లాడ్జ్‌లు", budget: "బడ్జెట్ బసలు",
            destination: "గమ్యం", allDestinations: "అన్ని గమ్యస్థానాలు", minPrice: "కనిష్ఠ ధర", maxPrice: "గరిష్ఠ ధర", any: "ఏదైనా", clearFilters: "ఫిల్టర్‌లను తొలగించండి", filters: "ఫిల్టర్‌లు", demoData: "నమూనా డేటా:",
            disclaimer: "పేర్లు, వివరణలు, సౌకర్యాలు, ఫోటోలు మరియు రాత్రి ధరలు ఉదాహరణ కోసం మాత్రమే. ఇవి నిజమైన జాబితాలు, కోట్‌లు లేదా లభ్యతను సూచించవు.", noStays: "బసలు కనుగొనబడలేదు", loosenFilters: "మరో శోధనను ప్రయత్నించండి లేదా ఫిల్టర్‌లను సడలించండి.", showAll: "అన్ని బసలను చూపించండి", moreStays: "మరిన్ని బసలను చూడండి",
            travelYourWay: "మీ విధంగా ప్రయాణించండి", lessScroll: "తక్కువ వెతుకులాట.", moreLiving: "ఎక్కువ అనుభవం.", escape: "మీ తదుపరి విహారాన్ని కనుగొనండి", storyTitle: "కథ ఉన్న బసలు", storyCopy: "ఆసక్తి ఉన్న ప్రయాణికుల కోసం ఎంచుకున్న ప్రత్యేక ప్రదేశాలు.", tripFitTitle: "మీ ప్రయాణానికి సరిపోతుంది", tripFitCopy: "స్థలం, ధర మరియు ముఖ్యమైన వివరాల ద్వారా ఫిల్టర్ చేయండి.", simpleTitle: "సరళమైన రూపకల్పన", simpleCopy: "సరైన స్థలాన్ని కనుగొనడానికి స్పష్టమైన మార్గం.",
            footer: "నేపాల్‌లో మీ స్థలాన్ని కనుగొనండి. FlexiLodging · దశ‑1 నమూనా", footerNote: "నమూనా శోధన మరియు బుకింగ్ అంచనాలు · నిజమైన రిజర్వేషన్ లేదా చెల్లింపు లేదు", currency: "కరెన్సీ", language: "భాష", darkTheme: "డార్క్ థీమ్", lightTheme: "లైట్ థీమ్", preferences: "మీ ప్రాధాన్యతలు", savePrefs: "ఈ బ్రౌజర్‌లో సేవ్ చేయబడింది",
            night: "/ రాత్రి · నమూనా ధర", currencyNight: "/ రాత్రి", sampleStay: "నమూనా బస", sampleStays: "నమూనా బసలు", exploreDetails: "వివరాలను చూడండి", exploreDestination: "గమ్యాన్ని అన్వేషించండి", from: "నుంచి", to: "వరకు", filtersPrefix: "ఫిల్టర్‌లు:", profileTitle: "మీ ప్రయాణ మెనూ", propertyType: "వసతి రకం", changeTheme: "డార్క్ థీమ్ మార్చండి", clearSearch: "శోధనను తొలగించండి", destinationMatches: "{count} గమ్యస్థానాలు సరిపోలాయి", destinationMatch: "{count} గమ్యం సరిపోలింది", resultSample: "{count} నమూనా బసలు · {currency}లో అంచనా ధరలు, ప్రత్యక్ష కోట్‌లు కావు.", noResults: "ఈ శోధన మరియు ఫిల్టర్‌లకు సరిపోయే నమూనా బస లేదు.", popularPlaces: "ప్రసిద్ధ ప్రదేశాలు", knownExperiences: "తెలిసిన అనుభవాలు", demoAccommodation: "నమూనా వసతి ఆలోచనలు", sampleStaysIn: "ఇక్కడి నమూనా బసలు", seeAllSampleStays: "అన్ని నమూనా బసలను చూడండి", sampleListing: "నమూనా జాబితా", planDemoStay: "నమూనా బసను ప్లాన్ చేయండి", estimateTrip: "మీ ప్రయాణాన్ని అంచనా వేయండి", maxGuests: "గరిష్ఠంగా {count} అతిథులు · నమూనా", guestLabel: "అతిథులు", estimatedTotal: "అంచనా నమూనా మొత్తం", estimateOnly: "ఇది అంచనా మాత్రమే. ఫీజులు మరియు పన్నులు ఇందులో లేవు. నిజమైన బుకింగ్ చేయబడదు.", invalidBookingDates: "అంచనా కోసం భవిష్యత్తు చెక్-ఇన్ మరియు దాని తర్వాతి చెక్-అవుట్ తేదీని ఎంచుకోండి.", saveDemoPlan: "నమూనా ప్రయాణ ప్రణాళికను సేవ్ చేయండి", savedPlanToast: "నమూనా ప్రయాణ ప్రణాళిక ఈ బ్రౌజర్‌లో సేవ్ చేయబడింది. రిజర్వేషన్ చేయలేదు.", bookingDatesError: "ఈ అంచనా కోసం చెల్లుబాటు అయ్యే భవిష్యత్తు తేదీలను ఎంచుకోండి.", savedPlan: "సేవ్ చేసిన నమూనా ప్రణాళిక", myDemoPlans: "నా నమూనా ప్రయాణ ప్రణాళికలు", noPlans: "నమూనా ప్రణాళికలు ఏవీ సేవ్ కాలేదు", saveEstimateHint: "నమూనా బసను తెరిచి తేదీ అంచనాను సేవ్ చేయండి.", exploreSampleStays: "నమూనా బసలను అన్వేషించండి", viewSampleStay: "నమూనా బసను చూడండి", photoDisclaimer: "ఫోటోలు నేపాల్ గమ్యస్థానాలను చూపుతాయి, ఈ కల్పిత బసను కాదు.", nightUnit: "రాత్రి", nightsUnit: "రాత్రులు"
        },
        ml: {
            explore: "താമസങ്ങൾ കണ്ടെത്തുക", destinations: "ലക്ഷ്യസ്ഥാനങ്ങൾ", wishlist: "ആഗ്രഹപ്പട്ടിക", trips: "എന്റെ യാത്രകൾ", host: "ഹോസ്റ്റാകൂ",
            staysNepal: "നേപ്പാളിലുടനീളമുള്ള താമസങ്ങൾ", heroFirst: "നിങ്ങളുടെ ഇടം കണ്ടെത്തൂ", heroSecond: "നേപ്പാളിന്റെ ഹൃദയത്തിൽ.", heroCopy: "കാഠ്മണ്ഡുവിലെ മുറ്റങ്ങളിൽ നിന്ന് ഹിമാലയത്തിലെ ശാന്തമായ ഇടങ്ങൾ വരെ. നിങ്ങൾക്ക് അനുയോജ്യമായ താമസം കണ്ടെത്തൂ.",
            where: "എങ്ങോട്ട് പോകണം?", searchPlaceholder: "ലക്ഷ്യസ്ഥാനം, താമസം അല്ലെങ്കിൽ തരം", checkin: "ചെക്ക്-ഇൻ", checkout: "ചെക്ക്-ഔട്ട്", guests: "അതിഥികൾ", guestOne: "1 അതിഥി", guestsMany: "{count} അതിഥികൾ", searchStays: "താമസങ്ങൾ തിരയൂ",
            start: "തുടങ്ങാൻ നല്ലൊരു സ്ഥലം", exploreNepal: "നേപ്പാൾ കണ്ടെത്തൂ", destinationIntro: "നഗരം, തടാകക്കര, സാംസ്കാരിക ഇടം അല്ലെങ്കിൽ മലനടപ്പാത കണ്ടെത്തൂ.", browseStays: "എല്ലാ മാതൃകാ താമസങ്ങളും കാണൂ", destinationEmpty: "നിങ്ങളുടെ തിരച്ചിലുമായി പൊരുത്തപ്പെടുന്ന ലക്ഷ്യസ്ഥാനങ്ങളില്ല.",
            findStay: "താമസിക്കാനുള്ള ഇടം കണ്ടെത്തൂ", staysAcross: "നേപ്പാളിലുടനീളമുള്ള താമസങ്ങൾ", sampleData: "ഇവിടെ കാണിച്ചിരിക്കുന്ന എല്ലാ താമസങ്ങളും നിരക്കുകളും മാതൃകാ ഡാറ്റയാണ്.", matching: "പൊരുത്തപ്പെടുന്ന താമസങ്ങൾ", sortBy: "ക്രമീകരിക്കുക", recommended: "ശുപാർശ ചെയ്തത്", priceLow: "കുറഞ്ഞ വില ആദ്യം", priceHigh: "കൂടിയ വില ആദ്യം", alphabetical: "അക്ഷരമാലാക്രമം",
            filterType: "താമസത്തിന്റെ തരം അനുസരിച്ച് ഫിൽട്ടർ ചെയ്യൂ", allStays: "എല്ലാ താമസങ്ങളും", hotel: "ഹോട്ടലുകൾ", resort: "റിസോർട്ടുകൾ", homestay: "ഹോംസ്റ്റേകൾ", guesthouse: "ഗസ്റ്റ് ഹൗസുകൾ", boutique: "ബൂട്ടിക് ഹോട്ടലുകൾ", lodge: "മലനിര ലോഡ്ജുകൾ", budget: "ബജറ്റ് താമസങ്ങൾ",
            destination: "ലക്ഷ്യസ്ഥാനം", allDestinations: "എല്ലാ ലക്ഷ്യസ്ഥാനങ്ങളും", minPrice: "കുറഞ്ഞ വില", maxPrice: "കൂടിയ വില", any: "ഏതെങ്കിലും", clearFilters: "ഫിൽട്ടറുകൾ മായ്ക്കൂ", filters: "ഫിൽട്ടറുകൾ", demoData: "മാതൃകാ ഡാറ്റ:",
            disclaimer: "പേരുകൾ, വിവരണങ്ങൾ, സൗകര്യങ്ങൾ, ചിത്രങ്ങൾ, രാത്രിനിരക്കുകൾ എന്നിവ ഉദാഹരണങ്ങൾ മാത്രമാണ്. ഇവ യഥാർത്ഥ പട്ടികകളോ ലഭ്യതയോ അല്ല.", noStays: "താമസങ്ങളൊന്നും കണ്ടെത്തിയില്ല", loosenFilters: "മറ്റൊരു തിരച്ചിൽ ശ്രമിക്കൂ അല്ലെങ്കിൽ ഫിൽട്ടറുകൾ കുറയ്ക്കൂ.", showAll: "എല്ലാ താമസങ്ങളും കാണൂ", moreStays: "കൂടുതൽ താമസങ്ങൾ കാണൂ",
            travelYourWay: "നിങ്ങളുടെ രീതിയിൽ യാത്ര ചെയ്യൂ", lessScroll: "കുറച്ച് തിരച്ചിൽ.", moreLiving: "കൂടുതൽ അനുഭവം.", escape: "നിങ്ങളുടെ അടുത്ത യാത്ര കണ്ടെത്തൂ", storyTitle: "കഥയുള്ള താമസങ്ങൾ", storyCopy: "കൗതുകമുള്ള യാത്രികർക്കായി തിരഞ്ഞെടുത്ത പ്രത്യേക ഇടങ്ങൾ.", tripFitTitle: "നിങ്ങളുടെ യാത്രയ്ക്ക് അനുയോജ്യം", tripFitCopy: "സ്ഥലം, വില, പ്രധാന വിശദാംശങ്ങൾ എന്നിവ ഉപയോഗിച്ച് ഫിൽട്ടർ ചെയ്യൂ.", simpleTitle: "ലളിതമായ രൂപകൽപ്പന", simpleCopy: "ശരിയായ ഇടം കണ്ടെത്താനുള്ള വ്യക്തമായ മാർഗം.",
            footer: "നേപ്പാളിൽ നിങ്ങളുടെ ഇടം കണ്ടെത്തൂ. FlexiLodging · ഘട്ടം‑1 മാതൃക", footerNote: "മാതൃകാ തിരച്ചിലും ബുക്കിംഗ് കണക്കുകളും · യഥാർത്ഥ റിസർവേഷനോ പേയ്മെന്റോ ഇല്ല", currency: "കറൻസി", language: "ഭാഷ", darkTheme: "ഡാർക്ക് തീം", lightTheme: "ലൈറ്റ് തീം", preferences: "നിങ്ങളുടെ മുൻഗണനകൾ", savePrefs: "ഈ ബ്രൗസറിൽ സൂക്ഷിച്ചു",
            night: "/ രാത്രി · മാതൃകാ നിരക്ക്", currencyNight: "/ രാത്രി", sampleStay: "മാതൃകാ താമസം", sampleStays: "മാതൃകാ താമസങ്ങൾ", exploreDetails: "വിശദാംശങ്ങൾ കാണൂ", exploreDestination: "ലക്ഷ്യസ്ഥാനം കണ്ടെത്തൂ", from: "മുതൽ", to: "വരെ", filtersPrefix: "ഫിൽട്ടറുകൾ:", profileTitle: "നിങ്ങളുടെ യാത്രാ മെനു", propertyType: "താമസത്തിന്റെ തരം", changeTheme: "ഡാർക്ക് തീം മാറ്റൂ", clearSearch: "തിരച്ചിൽ മായ്ക്കൂ", destinationMatches: "{count} ലക്ഷ്യസ്ഥാനങ്ങൾ പൊരുത്തപ്പെട്ടു", destinationMatch: "{count} ലക്ഷ്യസ്ഥാനം പൊരുത്തപ്പെട്ടു", resultSample: "{count} മാതൃകാ താമസങ്ങൾ · {currency}യിലെ കണക്കുകൂട്ടിയ നിരക്കുകൾ, തത്സമയ ക്വോട്ട് അല്ല.", noResults: "ഈ തിരച്ചിലിനും ഫിൽട്ടറുകൾക്കും പൊരുത്തപ്പെടുന്ന മാതൃകാ താമസങ്ങളില്ല.", popularPlaces: "ജനപ്രിയ ഇടങ്ങൾ", knownExperiences: "പ്രശസ്ത അനുഭവങ്ങൾ", demoAccommodation: "മാതൃകാ താമസ ആശയങ്ങൾ", sampleStaysIn: "ഇവിടെയുള്ള മാതൃകാ താമസങ്ങൾ", seeAllSampleStays: "എല്ലാ മാതൃകാ താമസങ്ങളും കാണൂ", sampleListing: "മാതൃകാ പട്ടിക", planDemoStay: "മാതൃകാ താമസം ആസൂത്രണം ചെയ്യൂ", estimateTrip: "യാത്ര കണക്കാക്കൂ", maxGuests: "പരമാവധി {count} അതിഥികൾ · മാതൃക", guestLabel: "അതിഥികൾ", estimatedTotal: "കണക്കാക്കിയ മാതൃകാ മൊത്തം", estimateOnly: "ഇത് ഒരു കണക്കുകൂട്ടൽ മാത്രമാണ്. ഫീസുകളും നികുതികളും ഉൾപ്പെടുത്തിയിട്ടില്ല. യഥാർത്ഥ ബുക്കിംഗ് ഉണ്ടാകില്ല.", invalidBookingDates: "കണക്കിനായി ഭാവിയിലെ ചെക്ക്-ഇൻ തീയതിയും അതിന് ശേഷമുള്ള ചെക്ക്-ഔട്ട് തീയതിയും തിരഞ്ഞെടുക്കൂ.", saveDemoPlan: "മാതൃകാ യാത്രാ പദ്ധതി സൂക്ഷിക്കൂ", savedPlanToast: "മാതൃകാ യാത്രാ പദ്ധതി ഈ ബ്രൗസറിൽ സൂക്ഷിച്ചു. റിസർവേഷൻ നടത്തിയിട്ടില്ല.", bookingDatesError: "ഈ കണക്കിനായി സാധുവായ ഭാവി തീയതികൾ തിരഞ്ഞെടുക്കൂ.", savedPlan: "സൂക്ഷിച്ച മാതൃകാ പദ്ധതി", myDemoPlans: "എന്റെ മാതൃകാ യാത്രാ പദ്ധതികൾ", noPlans: "മാതൃകാ പദ്ധതികളൊന്നും സൂക്ഷിച്ചിട്ടില്ല", saveEstimateHint: "മാതൃകാ താമസം തുറന്ന് തീയതി കണക്ക് സൂക്ഷിക്കൂ.", exploreSampleStays: "മാതൃകാ താമസങ്ങൾ കണ്ടെത്തൂ", viewSampleStay: "മാതൃകാ താമസം കാണൂ", photoDisclaimer: "ചിത്രങ്ങൾ നേപ്പാളിലെ ലക്ഷ്യസ്ഥാനങ്ങളുടേതാണ്, ഈ സാങ്കൽപ്പിക താമസത്തിന്റേതല്ല.", nightUnit: "രാത്രി", nightsUnit: "രാത്രികൾ"
        },
        pa: {
            explore: "ਠਹਿਰਨ ਦੀਆਂ ਥਾਵਾਂ ਵੇਖੋ", destinations: "ਮੰਜ਼ਿਲਾਂ", wishlist: "ਇੱਛਾ-ਸੂਚੀ", trips: "ਮੇਰੀਆਂ ਯਾਤਰਾਵਾਂ", host: "ਮੇਜ਼ਬਾਨ ਬਣੋ",
            staysNepal: "ਨੇਪਾਲ ਭਰ ਵਿੱਚ ਠਹਿਰਨ ਦੀਆਂ ਥਾਵਾਂ", heroFirst: "ਆਪਣੀ ਥਾਂ ਲੱਭੋ", heroSecond: "ਨੇਪਾਲ ਦੇ ਦਿਲ ਵਿੱਚ।", heroCopy: "ਕਾਠਮੰਡੂ ਦੇ ਵਿਹੜਿਆਂ ਤੋਂ ਹਿਮਾਲਿਆਈ ਸ਼ਾਂਤ ਥਾਵਾਂ ਤੱਕ। ਆਪਣੇ ਲਈ ਢੁਕਵਾਂ ਠਹਿਰਾਅ ਲੱਭੋ।",
            where: "ਕਿੱਥੇ ਜਾਣਾ ਹੈ?", searchPlaceholder: "ਮੰਜ਼ਿਲ, ਠਹਿਰਾਅ ਜਾਂ ਕਿਸਮ", checkin: "ਚੈੱਕ-ਇਨ", checkout: "ਚੈੱਕ-ਆਊਟ", guests: "ਮਹਿਮਾਨ", guestOne: "1 ਮਹਿਮਾਨ", guestsMany: "{count} ਮਹਿਮਾਨ", searchStays: "ਠਹਿਰਾਅ ਲੱਭੋ",
            start: "ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਚੰਗੀ ਥਾਂ", exploreNepal: "ਨੇਪਾਲ ਵੇਖੋ", destinationIntro: "ਸ਼ਹਿਰ, ਝੀਲ ਕਿਨਾਰਾ, ਸੱਭਿਆਚਾਰਕ ਥਾਂ ਜਾਂ ਪਹਾੜੀ ਰਸਤਾ ਲੱਭੋ.", browseStays: "ਸਾਰੇ ਨਮੂਨਾ ਠਹਿਰਾਅ ਵੇਖੋ", destinationEmpty: "ਤੁਹਾਡੀ ਖੋਜ ਨਾਲ ਮਿਲਦੀਆਂ ਮੰਜ਼ਿਲਾਂ ਨਹੀਂ ਹਨ।",
            findStay: "ਰਹਿਣ ਲਈ ਥਾਂ ਲੱਭੋ", staysAcross: "ਨੇਪਾਲ ਭਰ ਵਿੱਚ ਠਹਿਰਾਅ", sampleData: "ਇੱਥੇ ਦਿਖਾਈਆਂ ਸਾਰੀਆਂ ਥਾਵਾਂ ਅਤੇ ਦਰ ਨਮੂਨਾ ਡਾਟਾ ਹਨ।", matching: "ਮਿਲਦੇ ਠਹਿਰਾਅ", sortBy: "ਕ੍ਰਮਬੱਧ ਕਰੋ", recommended: "ਸਿਫ਼ਾਰਸ਼ੀ", priceLow: "ਘੱਟ ਕੀਮਤ ਪਹਿਲਾਂ", priceHigh: "ਵੱਧ ਕੀਮਤ ਪਹਿਲਾਂ", alphabetical: "ਵਰਨਮਾਲਾ ਅਨੁਸਾਰ",
            filterType: "ਰਿਹਾਇਸ਼ ਦੀ ਕਿਸਮ ਅਨੁਸਾਰ ਫਿਲਟਰ ਕਰੋ", allStays: "ਸਾਰੇ ਠਹਿਰਾਅ", hotel: "ਹੋਟਲ", resort: "ਰਿਜ਼ੋਰਟ", homestay: "ਹੋਮਸਟੇ", guesthouse: "ਗੈਸਟਹਾਊਸ", boutique: "ਬੁਟੀਕ ਹੋਟਲ", lodge: "ਪਹਾੜੀ ਲੌਜ", budget: "ਬਜਟ ਠਹਿਰਾਅ",
            destination: "ਮੰਜ਼ਿਲ", allDestinations: "ਸਾਰੀਆਂ ਮੰਜ਼ਿਲਾਂ", minPrice: "ਘੱਟੋ-ਘੱਟ ਕੀਮਤ", maxPrice: "ਵੱਧ ਤੋਂ ਵੱਧ ਕੀਮਤ", any: "ਕੋਈ ਵੀ", clearFilters: "ਫਿਲਟਰ ਸਾਫ਼ ਕਰੋ", filters: "ਫਿਲਟਰ", demoData: "ਨਮੂਨਾ ਡਾਟਾ:",
            disclaimer: "ਨਾਂ, ਵੇਰਵੇ, ਸਹੂਲਤਾਂ, ਤਸਵੀਰਾਂ ਅਤੇ ਰਾਤ ਦੇ ਦਰ ਸਿਰਫ਼ ਉਦਾਹਰਨ ਲਈ ਹਨ। ਇਹ ਅਸਲੀ ਸੂਚੀਆਂ, ਕੋਟ ਜਾਂ ਉਪਲਬਧਤਾ ਨਹੀਂ ਦੱਸਦੇ।", noStays: "ਕੋਈ ਠਹਿਰਾਅ ਨਹੀਂ ਮਿਲਿਆ", loosenFilters: "ਹੋਰ ਖੋਜ ਅਜ਼ਮਾਓ ਜਾਂ ਫਿਲਟਰ ਢਿੱਲੇ ਕਰੋ।", showAll: "ਸਾਰੇ ਠਹਿਰਾਅ ਦਿਖਾਓ", moreStays: "ਹੋਰ ਠਹਿਰਾਅ ਵੇਖੋ",
            travelYourWay: "ਆਪਣੇ ਤਰੀਕੇ ਨਾਲ ਯਾਤਰਾ", lessScroll: "ਘੱਟ ਖੋਜ।", moreLiving: "ਵੱਧ ਤਜਰਬਾ।", escape: "ਆਪਣੀ ਅਗਲੀ ਯਾਤਰਾ ਲੱਭੋ", storyTitle: "ਕਹਾਣੀ ਵਾਲੇ ਠਹਿਰਾਅ", storyCopy: "ਜਿਗਿਆਸੂ ਯਾਤਰੀਆਂ ਲਈ ਚੁਣੀਆਂ ਹੋਈਆਂ ਖਾਸ ਥਾਵਾਂ।", tripFitTitle: "ਤੁਹਾਡੀ ਯਾਤਰਾ ਲਈ ਢੁਕਵਾਂ", tripFitCopy: "ਥਾਂ, ਕੀਮਤ ਅਤੇ ਜ਼ਰੂਰੀ ਵੇਰਵਿਆਂ ਅਨੁਸਾਰ ਫਿਲਟਰ ਕਰੋ।", simpleTitle: "ਸਧਾਰਨ ਡਿਜ਼ਾਈਨ", simpleCopy: "ਸਹੀ ਥਾਂ ਲੱਭਣ ਦਾ ਸਾਫ਼ ਤਰੀਕਾ।",
            footer: "ਨੇਪਾਲ ਵਿੱਚ ਆਪਣੀ ਥਾਂ ਲੱਭੋ। FlexiLodging · ਪੜਾਅ‑1 ਪ੍ਰੋਟੋਟਾਈਪ", footerNote: "ਨਮੂਨਾ ਖੋਜ ਅਤੇ ਬੁਕਿੰਗ ਅੰਦਾਜ਼ੇ · ਕੋਈ ਅਸਲੀ ਰਿਜ਼ਰਵੇਸ਼ਨ ਜਾਂ ਭੁਗਤਾਨ ਨਹੀਂ", currency: "ਮੁਦਰਾ", language: "ਭਾਸ਼ਾ", darkTheme: "ਡਾਰਕ ਥੀਮ", lightTheme: "ਲਾਈਟ ਥੀਮ", preferences: "ਤੁਹਾਡੀਆਂ ਪਸੰਦਾਂ", savePrefs: "ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਸੰਭਾਲਿਆ ਗਿਆ",
            night: "/ ਰਾਤ · ਨਮੂਨਾ ਦਰ", currencyNight: "/ ਰਾਤ", sampleStay: "ਨਮੂਨਾ ਠਹਿਰਾਅ", sampleStays: "ਨਮੂਨਾ ਠਹਿਰਾਅ", exploreDetails: "ਵੇਰਵੇ ਵੇਖੋ", exploreDestination: "ਮੰਜ਼ਿਲ ਵੇਖੋ", from: "ਤੋਂ", to: "ਤੱਕ", filtersPrefix: "ਫਿਲਟਰ:", profileTitle: "ਤੁਹਾਡਾ ਯਾਤਰਾ ਮੀਨੂ", propertyType: "ਰਿਹਾਇਸ਼ ਦੀ ਕਿਸਮ", changeTheme: "ਡਾਰਕ ਥੀਮ ਬਦਲੋ", clearSearch: "ਖੋਜ ਸਾਫ਼ ਕਰੋ", destinationMatches: "{count} ਮੰਜ਼ਿਲਾਂ ਮਿਲੀਆਂ", destinationMatch: "{count} ਮੰਜ਼ਿਲ ਮਿਲੀ", resultSample: "{count} ਨਮੂਨਾ ਠਹਿਰਾਅ · {currency} ਵਿੱਚ ਅੰਦਾਜ਼ੀ ਦਰਾਂ, ਲਾਈਵ ਕੋਟ ਨਹੀਂ.", noResults: "ਇਸ ਖੋਜ ਅਤੇ ਫਿਲਟਰਾਂ ਨਾਲ ਕੋਈ ਨਮੂਨਾ ਠਹਿਰਾਅ ਨਹੀਂ ਮਿਲਿਆ।", popularPlaces: "ਲੋਕਪ੍ਰਿਯ ਥਾਵਾਂ", knownExperiences: "ਮਸ਼ਹੂਰ ਤਜਰਬੇ", demoAccommodation: "ਨਮੂਨਾ ਰਿਹਾਇਸ਼ ਦੇ ਵਿਚਾਰ", sampleStaysIn: "ਇੱਥੇ ਨਮੂਨਾ ਠਹਿਰਾਅ", seeAllSampleStays: "ਸਾਰੇ ਨਮੂਨਾ ਠਹਿਰਾਅ ਵੇਖੋ", sampleListing: "ਨਮੂਨਾ ਸੂਚੀ", planDemoStay: "ਨਮੂਨਾ ਠਹਿਰਾਅ ਦੀ ਯੋਜਨਾ ਬਣਾਓ", estimateTrip: "ਯਾਤਰਾ ਦਾ ਅੰਦਾਜ਼ਾ ਲਗਾਓ", maxGuests: "ਵੱਧ ਤੋਂ ਵੱਧ {count} ਮਹਿਮਾਨ · ਨਮੂਨਾ", guestLabel: "ਮਹਿਮਾਨ", estimatedTotal: "ਅੰਦਾਜ਼ੀ ਨਮੂਨਾ ਕੁੱਲ", estimateOnly: "ਇਹ ਸਿਰਫ਼ ਅੰਦਾਜ਼ਾ ਹੈ। ਫੀਸਾਂ ਅਤੇ ਟੈਕਸ ਸ਼ਾਮਲ ਨਹੀਂ ਹਨ। ਅਸਲੀ ਬੁਕਿੰਗ ਨਹੀਂ ਕੀਤੀ ਜਾਂਦੀ।", invalidBookingDates: "ਅੰਦਾਜ਼ੇ ਲਈ ਭਵਿੱਖ ਦੀ ਚੈੱਕ-ਇਨ ਅਤੇ ਉਸ ਤੋਂ ਬਾਅਦ ਦੀ ਚੈੱਕ-ਆਊਟ ਤਾਰੀਖ ਚੁਣੋ।", saveDemoPlan: "ਨਮੂਨਾ ਯਾਤਰਾ ਯੋਜਨਾ ਸੰਭਾਲੋ", savedPlanToast: "ਨਮੂਨਾ ਯਾਤਰਾ ਯੋਜਨਾ ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਸੰਭਾਲੀ ਗਈ। ਕੋਈ ਰਿਜ਼ਰਵੇਸ਼ਨ ਨਹੀਂ ਹੋਇਆ।", bookingDatesError: "ਇਸ ਅੰਦਾਜ਼ੇ ਲਈ ਵੈਧ ਭਵਿੱਖ ਦੀਆਂ ਤਾਰੀਖਾਂ ਚੁਣੋ।", savedPlan: "ਸੰਭਾਲੀ ਨਮੂਨਾ ਯੋਜਨਾ", myDemoPlans: "ਮੇਰੀਆਂ ਨਮੂਨਾ ਯਾਤਰਾ ਯੋਜਨਾਵਾਂ", noPlans: "ਕੋਈ ਨਮੂਨਾ ਯੋਜਨਾ ਸੰਭਾਲੀ ਨਹੀਂ ਗਈ", saveEstimateHint: "ਨਮੂਨਾ ਠਹਿਰਾਅ ਖੋਲ੍ਹੋ ਅਤੇ ਤਾਰੀਖ ਦਾ ਅੰਦਾਜ਼ਾ ਸੰਭਾਲੋ।", exploreSampleStays: "ਨਮੂਨਾ ਠਹਿਰਾਅ ਵੇਖੋ", viewSampleStay: "ਨਮੂਨਾ ਠਹਿਰਾਅ ਵੇਖੋ", photoDisclaimer: "ਤਸਵੀਰਾਂ ਨੇਪਾਲ ਦੀਆਂ ਮੰਜ਼ਿਲਾਂ ਦੀਆਂ ਹਨ, ਇਸ ਕਾਲਪਨਿਕ ਠਹਿਰਾਅ ਦੀਆਂ ਨਹੀਂ।", nightUnit: "ਰਾਤ", nightsUnit: "ਰਾਤਾਂ"
        },
        ur: {
            explore: "قیام گاہیں دیکھیں", destinations: "مقامات", wishlist: "پسندیدہ فہرست", trips: "میرے سفر", host: "میزبان بنیں",
            staysNepal: "نیپال بھر میں قیام گاہیں", heroFirst: "اپنی جگہ تلاش کریں", heroSecond: "نیپال کے دل میں۔", heroCopy: "کھٹمنڈو کے صحنوں سے ہمالیہ کی پُرسکون پناہ گاہوں تک، اپنے لیے مناسب قیام تلاش کریں۔",
            where: "کہاں جانا ہے؟", searchPlaceholder: "مقام، قیام یا قسم", checkin: "چیک اِن", checkout: "چیک آؤٹ", guests: "مہمان", guestOne: "1 مہمان", guestsMany: "{count} مہمان", searchStays: "قیام گاہیں تلاش کریں",
            start: "شروع کرنے کے لیے اچھی جگہ", exploreNepal: "نیپال دریافت کریں", destinationIntro: "شہر، جھیل کنارے، ثقافتی مقام یا پہاڑی راستہ تلاش کریں۔", browseStays: "تمام نمونہ قیام گاہیں دیکھیں", destinationEmpty: "آپ کی تلاش سے مطابقت رکھنے والے مقامات نہیں ملے۔",
            findStay: "قیام کے لیے جگہ تلاش کریں", staysAcross: "نیپال بھر میں قیام گاہیں", sampleData: "یہاں دکھائی گئی تمام قیام گاہیں اور نرخ نمونہ ڈیٹا ہیں۔", matching: "مطابق قیام گاہیں", sortBy: "ترتیب دیں", recommended: "تجویز کردہ", priceLow: "کم قیمت پہلے", priceHigh: "زیادہ قیمت پہلے", alphabetical: "حروف تہجی کے مطابق",
            filterType: "قیام کی قسم کے مطابق فلٹر کریں", allStays: "تمام قیام گاہیں", hotel: "ہوٹل", resort: "ریزورٹ", homestay: "ہوم اسٹے", guesthouse: "گیسٹ ہاؤس", boutique: "بوتیک ہوٹل", lodge: "پہاڑی لاج", budget: "کم خرچ قیام",
            destination: "مقام", allDestinations: "تمام مقامات", minPrice: "کم از کم قیمت", maxPrice: "زیادہ سے زیادہ قیمت", any: "کوئی بھی", clearFilters: "فلٹر صاف کریں", filters: "فلٹرز", demoData: "نمونہ ڈیٹا:",
            disclaimer: "نام، تفصیلات، سہولیات، تصاویر اور رات کے نرخ صرف مثال کے لیے ہیں۔ یہ حقیقی فہرستیں، پیشکشیں یا دستیابی نہیں دکھاتے۔", noStays: "کوئی قیام نہیں ملا", loosenFilters: "کوئی اور تلاش آزمائیں یا فلٹرز نرم کریں۔", showAll: "تمام قیام گاہیں دکھائیں", moreStays: "مزید قیام گاہیں دیکھیں",
            travelYourWay: "اپنے انداز میں سفر کریں", lessScroll: "کم تلاش۔", moreLiving: "زیادہ تجربہ۔", escape: "اپنا اگلا سفر تلاش کریں", storyTitle: "کہانی رکھنے والی قیام گاہیں", storyCopy: "تجسس رکھنے والے مسافروں کے لیے منتخب خاص مقامات۔", tripFitTitle: "آپ کے سفر کے لیے موزوں", tripFitCopy: "مقام، قیمت اور اہم تفصیلات کے مطابق فلٹر کریں۔", simpleTitle: "سادہ ڈیزائن", simpleCopy: "صحیح جگہ تلاش کرنے کا واضح طریقہ۔",
            footer: "نیپال میں اپنی جگہ تلاش کریں۔ FlexiLodging · مرحلہ‑1 پروٹوٹائپ", footerNote: "نمونہ تلاش اور بکنگ کے اندازے · کوئی حقیقی ریزرویشن یا ادائیگی نہیں", currency: "کرنسی", language: "زبان", darkTheme: "ڈارک تھیم", lightTheme: "لائٹ تھیم", preferences: "آپ کی ترجیحات", savePrefs: "اس براؤزر میں محفوظ ہے",
            night: "/ رات · نمونہ نرخ", currencyNight: "/ رات", sampleStay: "نمونہ قیام", sampleStays: "نمونہ قیام گاہیں", exploreDetails: "تفصیلات دیکھیں", exploreDestination: "مقام دریافت کریں", from: "سے", to: "تک", filtersPrefix: "فلٹرز:", profileTitle: "آپ کا سفری مینو", propertyType: "قیام کی قسم", changeTheme: "ڈارک تھیم تبدیل کریں", clearSearch: "تلاش صاف کریں", destinationMatches: "{count} مقامات مطابقت رکھتے ہیں", destinationMatch: "{count} مقام مطابقت رکھتا ہے", resultSample: "{count} نمونہ قیام · {currency} میں اندازاً نرخ، براہِ راست پیشکش نہیں۔", noResults: "اس تلاش اور فلٹرز سے مطابقت رکھنے والا نمونہ قیام نہیں ملا۔", popularPlaces: "مقبول مقامات", knownExperiences: "مشہور تجربات", demoAccommodation: "نمونہ قیام کے خیالات", sampleStaysIn: "یہاں کے نمونہ قیام", seeAllSampleStays: "تمام نمونہ قیام دیکھیں", sampleListing: "نمونہ فہرست", planDemoStay: "نمونہ قیام کا منصوبہ بنائیں", estimateTrip: "سفر کا اندازہ لگائیں", maxGuests: "زیادہ سے زیادہ {count} مہمان · نمونہ", guestLabel: "مہمان", estimatedTotal: "اندازاً نمونہ کل", estimateOnly: "یہ صرف ایک اندازہ ہے۔ فیس اور ٹیکس شامل نہیں۔ حقیقی بکنگ نہیں کی جاتی۔", invalidBookingDates: "اندازے کے لیے مستقبل کی چیک اِن اور اس کے بعد کی چیک آؤٹ تاریخ منتخب کریں۔", saveDemoPlan: "نمونہ سفر محفوظ کریں", savedPlanToast: "نمونہ سفر اس براؤزر میں محفوظ ہو گیا۔ کوئی ریزرویشن نہیں کی گئی۔", bookingDatesError: "اس اندازے کے لیے درست مستقبل کی تاریخیں منتخب کریں۔", savedPlan: "محفوظ شدہ نمونہ منصوبہ", myDemoPlans: "میرے نمونہ سفری منصوبے", noPlans: "کوئی نمونہ منصوبہ محفوظ نہیں", saveEstimateHint: "نمونہ قیام کھولیں اور تاریخ کا اندازہ محفوظ کریں۔", exploreSampleStays: "نمونہ قیام دریافت کریں", viewSampleStay: "نمونہ قیام دیکھیں", photoDisclaimer: "تصاویر نیپال کے مقامات کی ہیں، اس فرضی قیام گاہ کی نہیں۔", nightUnit: "رات", nightsUnit: "راتیں"
        }
    });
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
        propertyGrid: document.getElementById("propertyGrid"),
        listingTitle: document.getElementById("listingTitle"),
        resultsSummary: document.getElementById("resultsSummary"),
        activeFilterText: document.getElementById("activeFilterText"),
        emptyState: document.getElementById("emptyState"),
        loadMoreBtn: document.getElementById("loadMoreBtn"),
        clearFiltersBtn: document.getElementById("clearFiltersBtn"),
        resetSearchBtn: document.getElementById("resetSearchBtn"),
        wishlistCount: document.getElementById("wishlistCount"),
        modalBackdrop: document.getElementById("modalBackdrop"),
        modalPanel: document.getElementById("modalPanel"),
        modalClose: document.getElementById("modalClose"),
        modalContent: document.getElementById("modalContent"),
        toast: document.getElementById("toast"),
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
    let visibleCount = PAGE_SIZE;
    let activeView = "explore";
    let savedIds = readArray(WISHLIST_KEY);
    let demoTrips = readArray(TRIPS_KEY);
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
    let selectedLiveAmenities = [];
    let liveOwnerAmenityOptions = new Set();
    let liveOwnerAiStayFilters = {};
    let authUser = null;
    let authLoaded = false;
    let hostActionBusy = false;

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

    function redirectToTravellerHomepage() {
        window.location.href = "/index.html";
    }

    function redirectForRole(user) {
        window.location.href = hasRole(user, "admin") ? "/admin.html" : "/index.html";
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

    function propertyById(id) {
        return properties.find(function (property) { return property.id === id; });
    }

    function localizedType(type) {
        const typeKeys = { Hotel: "hotel", Resort: "resort", Homestay: "homestay", Guesthouse: "guesthouse", "Boutique hotel": "boutique", "Mountain lodge": "lodge", "Budget stay": "budget" };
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

    function propertySearchText(property) {
        const destination = destinationById(property.destinationId);
        return [property.name, property.type, destination ? destination.name + " " + destination.region : ""].join(" ");
    }

    function matchesSearch(text) {
        return !searchTerm || normalize(text).includes(normalize(searchTerm));
    }

    function destinationMatches(destination) {
        if (!searchTerm) return true;
        const directMatch = [destination.name, destination.region].join(" ");
        if (matchesSearch(directMatch)) return true;
        return properties.some(function (property) {
            return property.destinationId === destination.id && matchesSearch(propertySearchText(property));
        });
    }

    function getFilteredProperties() {
        const min = elements.minPriceInput.value === "" ? null : toNpr(elements.minPriceInput.value);
        const max = elements.maxPriceInput.value === "" ? null : toNpr(elements.maxPriceInput.value);
        let list = properties.filter(function (property) {
            if (!destinationById(property.destinationId) || !matchesSearch(propertySearchText(property))) return false;
            if (activeView === "wishlist" && !savedIds.includes(property.id)) return false;
            if (elements.destinationFilter.value && property.destinationId !== elements.destinationFilter.value) return false;
            if (selectedType && property.type !== selectedType) return false;
            if (min !== null && property.rate < min) return false;
            if (max !== null && property.rate > max) return false;
            return true;
        });
        if (elements.sortSelect.value === "price-low") list.sort(function (a, b) { return a.rate - b.rate; });
        if (elements.sortSelect.value === "price-high") list.sort(function (a, b) { return b.rate - a.rate; });
        if (elements.sortSelect.value === "name") list.sort(function (a, b) { return a.name.localeCompare(b.name); });
        return list;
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

    function destinationCard(destination) {
        return '<button class="destination-card" type="button" data-open-destination="' + escapeHtml(destination.id) + '" aria-label="Explore ' + escapeHtml(destination.name) + '">' +
            '<span class="destination-photo-wrap">' + imageTag(destination.image, destination.imageAlt, "destination-image") +
            '<span class="destination-tag">' + escapeHtml(localizedDestinationCategory(destination.category)) + '</span></span>' +
            '<span class="destination-copy"><span class="destination-card-heading"><strong>' + escapeHtml(destination.name) + '</strong><span aria-hidden="true">↗</span></span>' +
            '<span class="destination-region">' + escapeHtml(destination.region) + '</span>' +
            '<span class="destination-description">' + escapeHtml(destination.description) + '</span>' +
            '<span class="destination-explore">' + t("exploreDestination") + ' <span aria-hidden="true">→</span></span></span></button>';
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
        const typeLabels = { Hotel: "hotel", Resort: "resort", Homestay: "homestay", Guesthouse: "guesthouse", "Boutique hotel": "boutique", "Mountain lodge": "lodge", "Budget stay": "budget" };
        typeOptions.forEach(function (type, index) {
            const label = t(typeLabels[type]);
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

    function propertyCard(property) {
        const destination = destinationById(property.destinationId);
        const isSaved = savedIds.includes(property.id);
        const amenities = property.amenities.slice(0, 3).map(function (item) {
            return '<span class="amenity-chip">' + escapeHtml(item) + '</span>';
        }).join("");
        return '<article class="property-card"><div class="property-image-wrap">' +
            imageTag(propertyImage(property), propertyImageAlt(property), "property-image") +
            '<span class="image-tag">Nepal location photo</span>' +
            '<span class="property-image-credit">' + propertyPhotoAttribution(property, destination) + '</span>' +
            '<button class="heart-button' + (isSaved ? " saved" : "") + '" type="button" data-favorite="' + escapeHtml(property.id) +
            '" aria-label="' + (isSaved ? "Remove " : "Save ") + escapeHtml(property.name) + (isSaved ? ' from wishlist' : ' to wishlist') +
            '" aria-pressed="' + String(isSaved) + '">' + (isSaved ? "♥" : "♡") + '</button></div>' +
            '<div class="property-info"><div class="property-title-row"><strong class="property-title">' + escapeHtml(property.name) +
            '</strong><span class="property-type-tag">' + escapeHtml(localizedType(property.type)) + '</span></div>' +
            '<p class="property-distance">' + escapeHtml(destination.name) + ' · ' + escapeHtml(destination.region.split(" · ")[0]) + '</p>' +
            '<p class="property-description">' + escapeHtml(property.description) + '</p>' +
            '<div class="property-amenities">' + amenities + '</div>' +
            '<p class="property-price">' + money(property.rate) + ' <span>' + t("night") + '</span></p>' +
            '<button class="property-details-button" type="button" data-open-property="' + escapeHtml(property.id) + '">' + t("exploreDetails") + ' <span aria-hidden="true">→</span></button></div></article>';
    }

    function updateFilterSummary() {
        const active = [];
        if (elements.destinationFilter.value) {
            const destination = destinationById(elements.destinationFilter.value);
            if (destination) active.push(destination.name);
        }
        if (selectedType) active.push(selectedType);
        if (elements.minPriceInput.value) active.push(t("from") + " " + money(toNpr(elements.minPriceInput.value)));
        if (elements.maxPriceInput.value) active.push(t("to") + " " + money(toNpr(elements.maxPriceInput.value)));
        elements.activeFilterText.textContent = active.length ? t("filtersPrefix") + " " + active.join(" · ") : "";
    }

    function renderProperties() {
        const list = getFilteredProperties();
        const visible = list.slice(0, visibleCount);
        elements.propertyGrid.innerHTML = visible.map(propertyCard).join("");
        elements.listingTitle.textContent = activeView === "wishlist" ? t("wishlist") : searchTerm ? t("matching") : t("staysAcross");
        elements.resultsSummary.textContent = list.length
            ? t("resultSample", { count: list.length, currency: preferences.currency })
            : t("noResults");
        elements.emptyState.classList.toggle("hidden", list.length > 0);
        elements.loadMoreBtn.parentElement.classList.toggle("hidden", list.length <= visible.length);
        elements.loadMoreBtn.textContent = t("moreStays") + " (" + (list.length - visible.length) + ") ↓";
        elements.destinationSection.classList.toggle("hidden", activeView === "wishlist");
        elements.wishlistCount.textContent = String(savedIds.length);
        updateFilterSummary();
        setActiveTypeButtons();
        bindImageFallbacks(elements.propertyGrid);
    }

    function renderAll() {
        renderDestinations();
        renderProperties();
        renderLiveOwnerProperties();
    }

    function liveOwnerPropertyMatches(property) {
        if (activeView === "wishlist") return false;
        const haystack = [property.name, property.destinationName, property.destinationRegion, property.municipality, property.district, property.propertyType].join(" ");
        if (searchTerm && !normalize(haystack).includes(normalize(searchTerm))) return false;
        if (elements.destinationFilter.value && property.destinationId !== elements.destinationFilter.value) return false;
        if (selectedType && property.propertyType !== selectedType && !(selectedType === "Mountain lodge" && property.propertyType === "Lodge")) return false;
        const min = elements.minPriceInput.value === "" ? null : toNpr(elements.minPriceInput.value);
        const max = elements.maxPriceInput.value === "" ? null : toNpr(elements.maxPriceInput.value);
        if (min !== null && property.priceFromNpr < min) return false;
        if (max !== null && property.priceFromNpr > max) return false;
        if (selectedLiveAmenities.some(function (amenity) {
            return !property.amenities.some(function (propertyAmenity) { return normalize(propertyAmenity) === normalize(amenity); });
        })) return false;
        return true;
    }

    function hasValidCoordinates(property) {
        return Boolean(property && property.hasCoordinates && Number.isFinite(Number(property.latitude)) && Number.isFinite(Number(property.longitude)) &&
            Number(property.latitude) >= -90 && Number(property.latitude) <= 90 && Number(property.longitude) >= -180 && Number(property.longitude) <= 180);
    }

    function backendPropertyType(selected) {
        if (selected === "Mountain lodge") return "Lodge";
        return ["Hotel", "Resort", "Homestay", "Guesthouse", "Hostel", "Villa", "Lodge"].includes(selected) ? selected : "";
    }

    function liveOwnerQueryParams() {
        const params = new URLSearchParams({ limit: "100" });
        if (elements.destinationFilter.value) params.set("destinationId", elements.destinationFilter.value);
        const propertyType = backendPropertyType(selectedType);
        if (propertyType) params.set("type", propertyType);
        if (searchTerm) params.set("q", searchTerm.slice(0, 80));
        if (elements.minPriceInput.value !== "") params.set("minPriceNpr", String(Math.max(0, Math.round(toNpr(elements.minPriceInput.value)))));
        if (elements.maxPriceInput.value !== "") params.set("maxPriceNpr", String(Math.max(0, Math.round(toNpr(elements.maxPriceInput.value)))));
        if (selectedLiveAmenities.length) params.set("amenities", selectedLiveAmenities.join(","));
        if (liveOwnerAiStayFilters.guests != null) params.set("guestCount", String(liveOwnerAiStayFilters.guests));
        if (liveOwnerAiStayFilters.checkIn) params.set("checkIn", liveOwnerAiStayFilters.checkIn);
        if (liveOwnerAiStayFilters.checkOut) params.set("checkOut", liveOwnerAiStayFilters.checkOut);
        if (liveOwnerMap) {
            if (!liveOwnerMapBounds && liveOwnerMapIsVisible()) captureLiveOwnerMapBounds();
            if (liveOwnerMapBounds) {
                params.set("minLat", String(liveOwnerMapBounds.minLat));
                params.set("maxLat", String(liveOwnerMapBounds.maxLat));
                params.set("minLng", String(liveOwnerMapBounds.minLng));
                params.set("maxLng", String(liveOwnerMapBounds.maxLng));
            }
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
        const image = property.coverImage || (property.images && property.images[0] && property.images[0].url) || FALLBACK_IMAGE;
        return '<div class="map-popup"><img class="map-popup-image" src="' + escapeHtml(image) + '" alt="' + escapeHtml(property.name + " map preview") + '" data-fallback="true">' +
            '<h3>' + escapeHtml(property.name) + '</h3><p>' + escapeHtml(property.destinationName + " · " + property.municipality) + '</p>' +
            '<p><strong>From ' + escapeHtml(money(property.priceFromNpr)) + ' / night</strong></p>' +
            '<button class="map-preview-button" type="button" data-open-live-property="' + escapeHtml(property.id) + '">View rooms & request a booking →</button></div>';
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
                : "No matching owner stays";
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
        liveOwnerMap = window.L.map(elements.liveOwnerMap, { zoomControl: true, scrollWheelZoom: true, preferCanvas: true }).setView([28.3949, 84.1240], 7);
        initializeLiveOwnerMapLayers();
        liveOwnerMap.on("moveend", scheduleLiveOwnerPropertiesRefresh);
        liveOwnerMap.on("zoomend", scheduleLiveOwnerPropertiesRefresh);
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

    function liveOwnerPropertyCard(property) {
        const image = property.coverImage || (property.images[0] && property.images[0].url) || FALLBACK_IMAGE;
        const amenities = property.amenities.slice(0, 3).map(function (item) {
            return '<span class="amenity-chip">' + escapeHtml(item) + '</span>';
        }).join("");
        return '<article class="property-card live-owner-card' + (hasValidCoordinates(property) ? "" : " is-unlocated") + '" data-live-property-card="' + escapeHtml(property.id) + '" tabindex="0" aria-selected="' + String(property.id === liveOwnerMapSelectedId) + '"><div class="property-image-wrap">' +
            imageTag(image, property.name + " · host listing", "property-image") +
            '<span class="image-tag">Verified owner listing</span></div><div class="property-info">' +
            '<div class="property-title-row"><strong class="property-title">' + escapeHtml(property.name) + '</strong>' +
            '<span class="property-type-tag">' + escapeHtml(property.propertyType) + '</span></div>' +
            '<p class="property-distance">' + escapeHtml(property.destinationName) + ' · ' + escapeHtml(property.municipality) + '</p>' +
            '<p class="property-description">' + escapeHtml(property.description) + '</p>' +
            '<div class="property-amenities">' + amenities + '</div>' +
            '<p class="property-price">From ' + money(property.priceFromNpr) + ' <span>' + t("currencyNight") + '</span></p>' +
            '<button class="property-details-button" type="button" data-open-live-property="' + escapeHtml(property.id) + '">View rooms & request a booking <span aria-hidden="true">→</span></button></div></article>';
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
        if (elements.sortSelect.value === "price-low") matches.sort(function (a, b) { return Number(a.priceFromNpr) - Number(b.priceFromNpr); });
        if (elements.sortSelect.value === "price-high") matches.sort(function (a, b) { return Number(b.priceFromNpr) - Number(a.priceFromNpr); });
        if (elements.sortSelect.value === "name") matches.sort(function (a, b) { return a.name.localeCompare(b.name); });
        if (liveOwnerMapSelectedId && !matches.some(function (property) { return property.id === liveOwnerMapSelectedId; })) liveOwnerMapSelectedId = null;
        if (matches.length) {
            grid.innerHTML = matches.map(liveOwnerPropertyCard).join("");
            bindImageFallbacks(grid);
            status.textContent = matches.length + (matches.length === 1 ? " approved stay" : " approved stays");
        } else {
            grid.innerHTML = '<p class="live-owner-grid-empty">' + (liveOwnerLoaded ?
                (liveOwnerProperties.length ? "No approved owner stays match these filters." : "No approved owner listings are available yet. Check back as local hosts join FlexiLodging.") :
                "Approved owner listings are loading…") + '</p>';
            status.textContent = liveOwnerLoaded ? "No matching stays" : "Loading approved stays…";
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
            if (!response.ok) throw new Error(result.error || "Owner listings are temporarily unavailable.");
            if (requestId !== liveOwnerRequest) return;
            liveOwnerProperties = result.data;
            liveOwnerLoaded = true;
            renderLiveOwnerProperties();
        } catch (error) {
            if (error.name === "AbortError") return;
            if (requestId !== liveOwnerRequest) return;
            liveOwnerLoaded = true;
            const status = document.getElementById("liveOwnerStatus");
            if (status) status.textContent = "Owner listings are temporarily unavailable";
            const grid = document.getElementById("liveOwnerGrid");
            if (grid) grid.innerHTML = '<p class="live-owner-grid-empty">' + escapeHtml(error.message) + '</p>';
        }
    }

    function scheduleLiveOwnerPropertiesRefresh() {
        if (liveOwnerMapView === "list" && !liveOwnerMapIsVisible()) return;
        captureLiveOwnerMapBounds();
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
        if (code === "AI_NOT_CONFIGURED") return "Flexi AI needs an OpenAI API key. Add OPENAI_API_KEY to the server's .env file and restart it.";
        if (code === "AI_MODEL_NOT_CONFIGURED") return "Flexi AI needs OPENAI_MODEL configured in the server's .env file before it can start.";
        if (code === "AI_CLIENT_INIT_FAILED") return "Flexi AI could not initialize its OpenAI client. Check the server configuration and restart it.";
        if (code === "AI_AUTH_FAILED") return "OpenAI rejected the server's API credentials. Check OPENAI_API_KEY in .env, then restart the server.";
        if (code === "AI_QUOTA_EXHAUSTED") return "The OpenAI project has no available API quota. Check its billing and usage limits.";
        if (code === "AI_MODEL_INVALID") return "OpenAI could not find the configured model. Check OPENAI_MODEL and model access.";
        if (code === "AI_CONFIGURATION_ERROR") return "OpenAI rejected Flexi AI's request configuration. Check the configured model and Responses API access.";
        if (code === "AI_RATE_LIMITED" || code === "RATE_LIMITED") return "Flexi AI is receiving too many requests. Please wait a moment and retry.";
        if (code === "AI_TIMEOUT") return "OpenAI did not respond before the timeout. Please retry in a moment.";
        if (code === "AI_PROVIDER_UNAVAILABLE") return "The FlexiLodging server is running, but it could not reach OpenAI. Check the server's network access and retry.";
        if (code === "AI_RESPONSE_INCOMPLETE") return error.message || "OpenAI returned an incomplete response. Please try a shorter message.";
        if (code === "AI_RESPONSE_FAILED") return error.message || "OpenAI could not complete that response. Please try again.";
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

    function renderFlexAiProperty(property) {
        const image = property.coverImage || (property.images && property.images[0] && property.images[0].url) || FALLBACK_IMAGE;
        const amenities = (property.amenities || []).slice(0, 4).join(" · ");
        const price = property.matchedPriceFromNpr || property.priceFromNpr;
        const availability = property.availableForDates
            ? '<span class="flex-ai-property-meta">Inventory currently available for selected dates; rechecked at booking.</span>'
            : "";
        return '<article class="flex-ai-property-card"><img src="' + escapeHtml(image) + '" alt="' + escapeHtml(property.name + " listing") + '" loading="lazy" data-fallback="true">' +
            '<div class="flex-ai-property-info"><strong>' + escapeHtml(property.name) + '</strong>' +
            '<span class="flex-ai-property-meta">' + escapeHtml([property.destinationName, property.municipality, property.district].filter(Boolean).join(" · ")) + '</span>' +
            '<span class="flex-ai-property-meta">' + escapeHtml(property.propertyType) + (amenities ? " · " + escapeHtml(amenities) : "") + '</span>' +
            '<span class="flex-ai-property-price">From ' + escapeHtml(money(price)) + ' / night</span>' + availability +
            '<div class="flex-ai-property-actions"><button type="button" data-open-live-property="' + escapeHtml(property.id) + '">View property</button></div></div></article>';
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
            const cards = props.map(renderFlexAiProperty).join("");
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
        const requestHistory = flexAiHistory.slice(-9);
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
        if (filters.propertyType) selectedType = filters.propertyType === "Lodge" ? "Mountain lodge" : filters.propertyType;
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
        if (filters.checkIn) elements.checkinInput.value = filters.checkIn;
        if (filters.checkOut) elements.checkoutInput.value = filters.checkOut;
        if (filters.checkIn || filters.checkOut || filters.guests != null) {
            liveOwnerAiStayFilters = { ...liveOwnerAiStayFilters };
            if (filters.checkIn) liveOwnerAiStayFilters.checkIn = filters.checkIn;
            if (filters.checkOut) liveOwnerAiStayFilters.checkOut = filters.checkOut;
            if (filters.guests != null) liveOwnerAiStayFilters.guests = Number(filters.guests);
        }
        if (filters.guests != null) {
            const guestOption = Array.from(elements.guestInput.options).find(function (option) { return Number(option.value) === Number(filters.guests); });
            if (guestOption) elements.guestInput.value = guestOption.value;
        }
        activeView = "explore";
        visibleCount = PAGE_SIZE;
        updateNav("explore");
        renderAll();
        scheduleLiveOwnerPropertiesRefresh();
        const section = document.getElementById("liveOwnerSection");
        if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
        setFlexAiOpen(false);
        if ((filters.guests || filters.checkIn || filters.checkOut) && elements.toast) {
            showToast("Destination and supported filters applied. Guest/date availability was checked by Flexi AI and will be rechecked when booking.");
        }
    }

    function liveBookingDates() {
        const defaults = defaultBookingDates();
        const checkin = elements.checkinInput.value && elements.checkinInput.value >= dateString(new Date()) ? elements.checkinInput.value : defaults.checkin;
        const checkout = elements.checkoutInput.value > checkin ? elements.checkoutInput.value : addDaysToDateString(checkin, 1);
        return { checkin: checkin, checkout: checkout };
    }

    async function openLiveProperty(id) {
        try {
            const response = await fetch("/api/public/properties/" + encodeURIComponent(id), { credentials: "same-origin" });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || "This property is no longer available.");
            const property = result.property;
            const dates = liveBookingDates();
            const gallery = property.images.length ? property.images.slice(0, 3) : [{ url: FALLBACK_IMAGE, fileKey: "fallback", isPrimary: true }];
            const photoMarkup = gallery.map(function (photo, index) {
                return '<figure><img src="' + escapeHtml(photo.url) + '" alt="' + escapeHtml(property.name + " photo " + (index + 1)) + '" loading="lazy" data-fallback="true"></figure>';
            }).join("");
            const roomMarkup = property.rooms.map(function (room) {
                return '<option value="' + escapeHtml(room.id) + '" data-price="' + room.nightlyPriceNpr + '" data-adults="' + room.maxAdults +
                    '" data-children="' + room.maxChildren + '" data-units="' + room.unitCount + '">' + escapeHtml(room.name + " · " + room.roomType + " · " + money(room.nightlyPriceNpr) + "/night · " + room.unitCount + " units") + '</option>';
            }).join("");
            const contact = '<div class="live-listing-contact">' + (property.contactPhone ? '<span>Phone: ' + escapeHtml(property.contactPhone) + '</span>' : "") +
                (property.contactEmail ? '<span>Email: ' + escapeHtml(property.contactEmail) + '</span>' : "") +
                '<span>Host: ' + escapeHtml(property.businessName || property.ownerName) + '</span></div>';
            elements.modalContent.innerHTML = '<div class="modal-body property-detail"><div class="detail-gallery destination-gallery">' + photoMarkup + '</div>' +
                '<p class="modal-kicker">VERIFIED OWNER LISTING · ' + escapeHtml(property.propertyType) + '</p>' +
                '<div class="detail-topline"><div><h2 id="modalTitle">' + escapeHtml(property.name) + '</h2><p class="detail-meta">' +
                escapeHtml(property.destinationName + ' · ' + property.municipality + ', ' + property.district + ', ' + property.province) + '</p></div><span class="status-badge status-verified">Approved listing</span></div>' +
                '<p class="detail-description">' + escapeHtml(property.description) + '</p>' +
                '<div class="amenities">' + property.amenities.map(item => '<span class="amenity">' + escapeHtml(item) + '</span>').join("") + '</div>' +
                (property.houseRules ? '<p class="detail-description"><strong>House rules:</strong> ' + escapeHtml(property.houseRules) + '</p>' : "") + contact +
                '<section class="detail-booking"><p class="modal-kicker">LIVE BOOKING REQUEST</p><h3>Choose a room and stay dates</h3>' +
                '<form id="liveBookingForm" data-live-property="' + escapeHtml(property.id) + '"><div class="booking-fields owner-booking-fields">' +
                '<label>Room type<select name="roomId" id="liveRoomSelect" required>' + roomMarkup + '</select></label>' +
                '<label>Check-in<input name="checkinDate" id="liveCheckin" type="date" value="' + dates.checkin + '" min="' + dateString(new Date()) + '" required></label>' +
                '<label>Check-out<input name="checkoutDate" id="liveCheckout" type="date" value="' + dates.checkout + '" min="' + addDaysToDateString(dates.checkin, 1) + '" required></label>' +
                '<label>Rooms<input name="roomCount" id="liveRoomCount" type="number" min="1" value="1" required></label>' +
                '<label>Adults<input name="adults" id="liveAdults" type="number" min="1" value="1" required></label>' +
                '<label>Children<input name="children" id="liveChildren" type="number" min="0" value="0" required></label>' +
                '<label>Your name<input name="guestName" autocomplete="name" required maxlength="100"></label>' +
                '<label>Email<input name="guestEmail" type="email" autocomplete="email" required maxlength="254"></label>' +
                '<label>Phone<input name="guestPhone" type="tel" autocomplete="tel" required maxlength="30"></label></div>' +
                '<p class="live-booking-total" id="liveBookingEstimate">Estimated total: —</p>' +
                '<p class="notice" id="liveBookingNote">The server recalculates price and inventory. This sends a request to the owner; no payment is processed.</p>' +
                '<button class="primary-button booking-confirm" type="submit">Request this stay</button><div id="liveBookingResult" role="status" aria-live="polite"></div></form></section></div>';
            bindImageFallbacks(elements.modalContent);
            openModal();
            bindLiveBooking(property);
        } catch (error) {
            showToast(error.message, true);
        }
    }

    function bindLiveBooking(property) {
        const form = document.getElementById("liveBookingForm");
        const room = document.getElementById("liveRoomSelect");
        const checkin = document.getElementById("liveCheckin");
        const checkout = document.getElementById("liveCheckout");
        const roomCount = document.getElementById("liveRoomCount");
        const adults = document.getElementById("liveAdults");
        const children = document.getElementById("liveChildren");
        const estimate = document.getElementById("liveBookingEstimate");
        const update = function () {
            const option = room.selectedOptions[0];
            const maxUnits = Number(option.dataset.units || 1);
            roomCount.max = String(maxUnits);
            if (Number(roomCount.value) > maxUnits) roomCount.value = String(maxUnits);
            adults.max = String(Number(option.dataset.adults || 1) * Number(roomCount.value || 1));
            children.max = String(Number(option.dataset.children || 0) * Number(roomCount.value || 1));
            if (Number(adults.value) > Number(adults.max)) adults.value = adults.max;
            if (Number(children.value) > Number(children.max)) children.value = children.max;
            if (checkin.value) checkout.min = addDaysToDateString(checkin.value, 1);
            const nights = nightsBetween(checkin.value, checkout.value);
            const total = nights > 0 ? nights * Number(option.dataset.price || 0) * Number(roomCount.value || 1) : 0;
            estimate.textContent = "Estimated total: " + (total ? money(total) + " for " + nights + " night" + (nights === 1 ? "" : "s") : "choose valid dates");
        };
        form.addEventListener("input", update);
        form.addEventListener("change", update);
        checkin.addEventListener("change", function () {
            if (checkout.value <= checkin.value) checkout.value = addDaysToDateString(checkin.value, 1);
            update();
        });
        room.addEventListener("change", update);
        form.addEventListener("submit", async function (event) {
            event.preventDefault();
            const submit = form.querySelector('[type="submit"]');
            submit.disabled = true;
            const data = new FormData(form);
            try {
                const result = await fetch("/api/public/bookings", {
                    method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        roomId: data.get("roomId"), checkinDate: data.get("checkinDate"), checkoutDate: data.get("checkoutDate"),
                        roomCount: Number(data.get("roomCount")), adults: Number(data.get("adults")), children: Number(data.get("children")),
                        guestName: data.get("guestName"), guestEmail: data.get("guestEmail"), guestPhone: data.get("guestPhone")
                    })
                });
                const payload = await result.json();
                if (!result.ok) throw new Error(payload.error || "Could not create the booking request.");
                document.getElementById("liveBookingResult").innerHTML = '<p class="notice booking-success"><strong>Request sent.</strong> Reference: <b>' + escapeHtml(payload.booking.reference) +
                    '</b>. The owner must confirm it. No payment was collected.</p>';
                submit.textContent = "Request sent";
                showToast("Booking request sent to " + property.name + ".");
                loadLiveOwnerProperties();
            } catch (error) {
                document.getElementById("liveBookingResult").innerHTML = '<p class="notice booking-error">' + escapeHtml(error.message) + '</p>';
            } finally {
                if (!document.getElementById("liveBookingResult").textContent.includes("Reference:")) submit.disabled = false;
            }
        });
        update();
    }

    function destinationGallery(destination) {
        let group = destinations.filter(function (item) { return item.visualGroup === destination.visualGroup; });
        if (group.length < 3) group = group.concat(destinations.filter(function (item) { return item.id !== destination.id && item.visualGroup !== destination.visualGroup; }));
        const unique = [];
        group.forEach(function (item) {
            if (unique.every(function (existing) { return existing.image !== item.image; })) unique.push(item);
        });
        return [destination].concat(unique.filter(function (item) { return item.id !== destination.id; })).slice(0, 3);
    }

    function propertyImageAlt(property) {
        const destination = destinationById(property.destinationId);
        if (property.imageAlt) return property.imageAlt;
        return "Photo of " + (destination ? destination.name : "Nepal") +
            ", illustrating this fictional sample stay; not a photo of the accommodation.";
    }

    function propertyImage(property) {
        const destination = destinationById(property.destinationId);
        return property.image || (destination && destination.image) || FALLBACK_IMAGE;
    }

    function propertyGallery(property) {
        const destination = destinationById(property.destinationId);
        const sameDestination = [property].concat(properties.filter(function (item) {
            return item.destinationId === property.destinationId && item.id !== property.id;
        }));
        const gallery = sameDestination.map(function (item) {
            const itemDestination = destinationById(item.destinationId);
            return {
                image: propertyImage(item), imageAlt: propertyImageAlt(item), name: item.name,
                photoSource: item.photoSource || itemDestination.photoSource,
                photoCredit: item.photoCredit || itemDestination.photoCredit
            };
        });
        destinationGallery(destination).forEach(function (item) {
            if (gallery.length < 3 && gallery.every(function (existing) { return existing.image !== item.image; })) {
                gallery.push({ image: item.image, imageAlt: "Illustrative destination scenery: " + item.name, name: item.name });
            }
        });
        return gallery.slice(0, 3);
    }

    function photoAttribution(destination) {
        return '<a class="photo-credit" href="' + escapeHtml(destination.photoSource) + '" target="_blank" rel="noopener noreferrer">' +
            escapeHtml(destination.photoCredit) + '</a>';
    }

    function propertyPhotoAttribution(property, destination) {
        const source = property.photoSource || destination.photoSource;
        const credit = property.photoCredit || destination.photoCredit;
        return '<a class="photo-credit" href="' + escapeHtml(source) + '" target="_blank" rel="noopener noreferrer">' +
            escapeHtml(credit) + '</a>';
    }

    function miniPropertyCard(property) {
        const destination = destinationById(property.destinationId);
        return '<article class="detail-stay-card">' + imageTag(propertyImage(property), propertyImageAlt(property), "detail-stay-image") +
            '<div><span class="property-type-tag">' + escapeHtml(localizedType(property.type)) + ' · ' + t("sampleStay") + '</span><h3>' + escapeHtml(property.name) + '</h3>' +
            '<p class="image-use-note">' + propertyPhotoAttribution(property, destination) + '</p>' +
            '<p>' + escapeHtml(property.description) + '</p><strong>' + money(property.rate) + ' <small>' + t("night") + '</small></strong>' +
            '<button class="property-details-button" type="button" data-open-property="' + escapeHtml(property.id) + '">' + t("exploreDetails") + ' <span aria-hidden="true">→</span></button></div></article>';
    }

    function openDestination(id) {
        const destination = destinationById(id);
        if (!destination) return;
        const stays = properties.filter(function (property) { return property.destinationId === destination.id; });
        const gallery = destinationGallery(destination);
        const photoMarkup = gallery.map(function (item) {
            return '<figure><img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml("Illustrative travel scenery: " + item.name) +
                '" loading="lazy" data-fallback="true"><figcaption>' + escapeHtml(item.name) + '<a class="gallery-credit" href="' +
                escapeHtml(item.photoSource) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(item.photoCredit) + '</a></figcaption></figure>';
        }).join("");
        elements.modalContent.innerHTML =
            '<div class="modal-body destination-detail"><div class="detail-gallery destination-gallery">' + photoMarkup + '</div>' +
            '<p class="modal-kicker">' + escapeHtml(localizedDestinationCategory(destination.category)) + '</p>' +
            '<div class="detail-topline"><div><h2 id="modalTitle">' + escapeHtml(destination.name) + '</h2><p class="detail-meta">' +
            escapeHtml(destination.region) + '</p></div><span class="destination-modal-mark" aria-hidden="true">🇳🇵</span></div>' +
            '<p class="detail-description">' + escapeHtml(destination.description) + '</p>' +
            '<div class="destination-facts-grid"><div><h3>' + t("popularPlaces") + '</h3><ul>' +
            destination.attractions.map(function (item) { return "<li>" + escapeHtml(item) + "</li>"; }).join("") +
            '</ul></div><div><h3>' + t("knownExperiences") + '</h3><ul>' +
            destination.experiences.map(function (item) { return "<li>" + escapeHtml(item) + "</li>"; }).join("") + '</ul></div></div>' +
            '<p class="destination-sources">Destination notes: <a href="' + escapeHtml(destination.source) +
            '" target="_blank" rel="noopener noreferrer">Nepal Tourism Board source</a>. ' + photoAttribution(destination) + '</p>' +
            '<div class="destination-stays-heading"><div><p class="modal-kicker">' + t("demoAccommodation") + '</p><h3>' + t("sampleStaysIn") + ' ' +
            escapeHtml(destination.name) + '</h3></div><button class="secondary-button" type="button" data-explore-destination="' +
            escapeHtml(destination.id) + '">' + t("seeAllSampleStays") + '</button></div>' +
            '<p class="sample-disclaimer">' + t("fictionalNotice") + '</p>' +
            '<div class="detail-stay-list">' + (stays.length ? stays.map(miniPropertyCard).join("") : '<p>' + t("noDestinationStays") + '</p>') + '</div></div>';
        bindImageFallbacks(elements.modalContent);
        openModal();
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
        const today = dateString(new Date());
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

    function openProperty(id) {
        const property = propertyById(id);
        if (!property) return;
        const destination = destinationById(property.destinationId);
        const dates = defaultBookingDates();
        const maxGuests = Math.max(1, Number(property.capacity) || 2);
        const selectedGuests = Math.min(maxGuests, Number(elements.guestInput.value) || 2);
        const galleryMarkup = propertyGallery(property).map(function (item) {
            return '<figure><img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.imageAlt) +
                '" loading="lazy" data-fallback="true"><figcaption>' + escapeHtml(item.name) + '<a class="gallery-credit" href="' +
                escapeHtml(item.photoSource) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(item.photoCredit) + '</a></figcaption></figure>';
        }).join("");
        const initialNights = nightsBetween(dates.checkin, dates.checkout);
        const initialTotal = property.rate * initialNights;
        elements.modalContent.innerHTML =
            '<div class="modal-body property-detail"><div class="detail-gallery destination-gallery">' + galleryMarkup + '</div>' +
            '<p class="modal-kicker">' + escapeHtml(localizedType(property.type)) + ' · ' + t("sampleListing") + '</p>' +
            '<div class="detail-topline"><div><h2 id="modalTitle">' + escapeHtml(property.name) + '</h2><p class="detail-meta">' +
            escapeHtml(destination.name + " · " + destination.region) + '</p></div><strong class="detail-price">' + money(property.rate) +
            '<small> ' + t("night") + '</small></strong></div><p class="detail-description">' + escapeHtml(property.description) + '</p>' +
            '<div class="amenities">' + property.amenities.map(function (amenity) { return '<span class="amenity">' + escapeHtml(amenity) + '</span>'; }).join("") + '</div>' +
            '<p class="image-use-note">' + t("photoDisclaimer") + ' ' +
            propertyPhotoAttribution(property, destination) + '</p>' +
            '<form class="detail-booking" id="demoBookingForm" data-booking-property="' + escapeHtml(property.id) + '">' +
            '<div class="detail-booking-head"><div><p class="modal-kicker">' + t("planDemoStay") + '</p><h3>' + t("estimateTrip") + '</h3></div>' +
            '<span class="property-type-tag">' + t("maxGuests", { count: new Intl.NumberFormat(localeForLanguage(), { useGrouping: false }).format(property.capacity) }) + '</span></div>' +
            '<div class="booking-fields"><label>' + t("checkin") + '<input id="bookingCheckin" type="date" value="' + dates.checkin +
            '" min="' + dateString(new Date()) + '" required/></label><label>' + t("checkout") + '<input id="bookingCheckout" type="date" value="' +
            dates.checkout + '" min="' + addDaysToDateString(dates.checkin, 1) + '" required/></label><label>' + t("guestLabel") + '<select id="bookingGuests">' +
            Array.from({ length: maxGuests }, function (_, index) {
                const guest = index + 1;
                return '<option value="' + guest + '"' + (guest === selectedGuests ? " selected" : "") + '>' + guestCountLabel(guest) + '</option>';
            }).join("") + '</select></label></div>' +
            '<div class="price-breakdown"><span>' + money(property.rate) + ' × <span id="bookingNights">' + initialNights +
            '</span> ' + t("nightsUnit") + '</span><strong id="bookingSubtotal">' + money(initialTotal) + '</strong></div>' +
            '<div class="price-breakdown total"><span>' + t("estimatedTotal") + '</span><strong id="bookingTotal">' + money(initialTotal) + '</strong></div>' +
            '<p class="notice" id="bookingNotice">' + t("estimateOnly") + '</p>' +
            '<button class="primary-button booking-confirm" id="saveDemoBookingBtn" type="submit">' + t("saveDemoPlan") + '</button></form></div>';
        bindImageFallbacks(elements.modalContent);
        openModal();
        bindBookingForm(property);
    }

    function updateBookingEstimate(property) {
        const checkin = document.getElementById("bookingCheckin");
        const checkout = document.getElementById("bookingCheckout");
        const nightsNode = document.getElementById("bookingNights");
        const subtotalNode = document.getElementById("bookingSubtotal");
        const totalNode = document.getElementById("bookingTotal");
        const notice = document.getElementById("bookingNotice");
        const submit = document.getElementById("saveDemoBookingBtn");
        if (!checkin || !checkout) return;
        if (checkin.value) checkout.min = addDaysToDateString(checkin.value, 1);
        const nights = nightsBetween(checkin.value, checkout.value);
        const total = nights * property.rate;
        nightsNode.textContent = String(nights);
        subtotalNode.textContent = money(total);
        totalNode.textContent = money(total);
        const valid = nights > 0 && checkin.value >= dateString(new Date());
        notice.textContent = valid
            ? t("estimateOnly")
            : t("invalidBookingDates");
        submit.disabled = !valid;
    }

    function bindBookingForm(property) {
        const form = document.getElementById("demoBookingForm");
        const checkin = document.getElementById("bookingCheckin");
        const checkout = document.getElementById("bookingCheckout");
        form.addEventListener("input", function () { updateBookingEstimate(property); });
        form.addEventListener("change", function () { updateBookingEstimate(property); });
        checkin.addEventListener("change", function () {
            checkout.min = addDaysToDateString(checkin.value, 1);
            if (!checkout.value || checkout.value <= checkin.value) checkout.value = checkout.min;
            updateBookingEstimate(property);
        });
        form.addEventListener("submit", function (event) {
            event.preventDefault();
            const nights = nightsBetween(checkin.value, checkout.value);
            if (!nights || checkin.value < dateString(new Date())) {
                updateBookingEstimate(property);
                showToast(t("bookingDatesError"));
                return;
            }
            demoTrips.unshift({
                id: String(Date.now()) + "-" + Math.random().toString(16).slice(2),
                propertyId: property.id, propertyName: property.name, destinationName: destinationById(property.destinationId).name,
                checkin: checkin.value, checkout: checkout.value, guests: Number(document.getElementById("bookingGuests").value),
                nights: nights, sampleRate: property.rate, sampleTotal: property.rate * nights, savedAt: new Date().toISOString()
            });
            if (writeArray(TRIPS_KEY, demoTrips)) {
                closeModal();
                showToast(t("savedPlanToast"));
            }
        });
        updateBookingEstimate(property);
    }

    function renderTripsModal() {
        const tripMarkup = demoTrips.map(function (trip) {
            const property = propertyById(trip.propertyId);
            const destination = property ? destinationById(property.destinationId) : null;
            return '<article class="trip-card">' + imageTag(property ? propertyImage(property) : destinations[0].image,
                property ? propertyImageAlt(property) : "Illustrative destination scenery for Nepal", "") +
                '<div><span class="property-type-tag">' + t("savedPlan") + '</span><h3>' + escapeHtml(trip.propertyName || t("sampleStay")) + '</h3>' +
                (property ? '<p class="image-use-note">' + propertyPhotoAttribution(property, destination) + '</p>' : '') +
                '<p>' + escapeHtml(trip.destinationName || "") + ' · ' + formatDate(trip.checkin) + ' – ' + formatDate(trip.checkout) + '</p>' +
                '<p>' + guestCountLabel(Number(trip.guests)) + ' · ' + escapeHtml(trip.nights) + ' ' + t("nightsUnit") + '</p>' +
                '<p class="trip-total">' + t("estimatedTotal") + ': ' + money(trip.sampleTotal || 0) + '</p>' +
                (property ? '<button class="property-details-button" type="button" data-open-property="' + escapeHtml(property.id) + '">' + t("viewSampleStay") + '</button>' : "") +
                '</div></article>';
        }).join("");
        elements.modalContent.innerHTML = '<div class="modal-body"><p class="modal-kicker">' + t("savePrefs") + '</p><h2 id="modalTitle">' + t("myDemoPlans") + '</h2>' +
            '<p class="modal-lead">' + t("tripPlansLead") + '</p>' +
            (demoTrips.length ? '<div>' + tripMarkup + '</div>' :
                '<div class="empty-modal"><div class="empty-illustration" aria-hidden="true">⌖</div><h3>' + t("noPlans") + '</h3>' +
                '<p>' + t("saveEstimateHint") + '</p>' +
                '<button class="primary-button" type="button" data-profile-action="explore">' + t("exploreSampleStays") + '</button></div>') + '</div>';
        bindImageFallbacks(elements.modalContent);
        openModal();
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
        elements.modalContent.innerHTML = '<div class="modal-body"><p class="modal-kicker">FLEXILODGING DEMO</p><h2 id="modalTitle">' + t("profileTitle") + '</h2>' +
            '<p class="modal-lead">' + t("profileLead") + '</p><div class="profile-menu">' +
            '<button type="button" data-profile-action="wishlist">' + t("openWishlist", { count: savedIds.length }) + '</button>' +
            '<button type="button" data-profile-action="trips">' + t("openTrips", { count: demoTrips.length }) + '</button>' +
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

    function showToast(message) {
        elements.toast.textContent = message;
        elements.toast.classList.add("show");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(function () { elements.toast.classList.remove("show"); }, 3000);
    }

    function updateNav(view) {
        document.querySelectorAll("[data-nav]").forEach(function (button) {
            button.classList.toggle("active", button.dataset.nav === view);
        });
    }

    function resetFilters(alsoSearch) {
        selectedType = "";
        liveOwnerAiStayFilters = {};
        elements.destinationFilter.value = "";
        elements.minPriceInput.value = "";
        elements.maxPriceInput.value = "";
        elements.sortSelect.value = "recommended";
        if (alsoSearch) {
            searchTerm = "";
            elements.locationInput.value = "";
        }
        visibleCount = PAGE_SIZE;
        activeView = "explore";
        updateNav("explore");
        renderAll();
        scheduleLiveOwnerPropertiesRefresh();
    }

    elements.searchForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const checkin = elements.checkinInput.value;
        const checkout = elements.checkoutInput.value;
        if (checkin && checkout && checkout <= checkin) {
            showToast("Check-out must be after check-in.");
            elements.checkoutInput.focus();
            return;
        }
        searchTerm = elements.locationInput.value.trim();
        activeView = "explore";
        visibleCount = PAGE_SIZE;
        updateNav("explore");
        renderAll();
        scheduleLiveOwnerPropertiesRefresh();
        document.getElementById("discover").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    elements.locationInput.addEventListener("input", function () {
        searchTerm = elements.locationInput.value.trim();
        activeView = "explore";
        visibleCount = PAGE_SIZE;
        updateNav("explore");
        renderAll();
        scheduleLiveOwnerPropertiesRefresh();
    });

    elements.clearSearchBtn.addEventListener("click", function () {
        elements.locationInput.value = "";
        searchTerm = "";
        activeView = "explore";
        visibleCount = PAGE_SIZE;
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
        visibleCount = PAGE_SIZE;
        renderAll();
        scheduleLiveOwnerPropertiesRefresh();
    });

    elements.destinationFilter.addEventListener("change", function () { activeView = "explore"; visibleCount = PAGE_SIZE; renderAll(); scheduleLiveOwnerPropertiesRefresh(); });
    elements.minPriceInput.addEventListener("input", function () { activeView = "explore"; visibleCount = PAGE_SIZE; renderAll(); scheduleLiveOwnerPropertiesRefresh(); });
    elements.maxPriceInput.addEventListener("input", function () { activeView = "explore"; visibleCount = PAGE_SIZE; renderAll(); scheduleLiveOwnerPropertiesRefresh(); });
    elements.sortSelect.addEventListener("change", renderAll);
    if (elements.liveOwnerAmenityFilter) elements.liveOwnerAmenityFilter.addEventListener("change", function () {
        selectedLiveAmenities = Array.from(elements.liveOwnerAmenityFilter.selectedOptions).map(function (option) { return option.value; }).filter(Boolean);
        renderLiveOwnerProperties();
        scheduleLiveOwnerPropertiesRefresh();
    });
    elements.clearFiltersBtn.addEventListener("click", function () { resetFilters(false); });
    elements.resetSearchBtn.addEventListener("click", function () { resetFilters(true); });
    elements.loadMoreBtn.addEventListener("click", function () { visibleCount += PAGE_SIZE; renderProperties(); });

    document.querySelectorAll("[data-nav]").forEach(function (button) {
        button.addEventListener("click", function () {
            const view = button.dataset.nav;
            if (view === "trips") {
                updateNav("trips");
                renderTripsModal();
            } else if (view === "wishlist") {
                activeView = "wishlist";
                searchTerm = "";
                elements.locationInput.value = "";
                selectedType = "";
                elements.destinationFilter.value = "";
                elements.minPriceInput.value = "";
                elements.maxPriceInput.value = "";
                visibleCount = PAGE_SIZE;
                updateNav("wishlist");
                renderAll();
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

    document.addEventListener("click", function (event) {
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

        const destinationButton = event.target.closest("[data-open-destination]");
        if (destinationButton) {
            openDestination(destinationButton.dataset.openDestination);
            return;
        }

        const exploreDestinationButton = event.target.closest("[data-explore-destination]");
        if (exploreDestinationButton) {
            const id = exploreDestinationButton.dataset.exploreDestination;
            closeModal();
            resetFilters(true);
            elements.destinationFilter.value = id;
            renderAll();
            updateNav("explore");
            document.getElementById("discover").scrollIntoView({ behavior: "smooth", block: "start" });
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

        const propertyButton = event.target.closest("[data-open-property]");
        if (propertyButton) {
            openProperty(propertyButton.dataset.openProperty);
            return;
        }

        const profileActionButton = event.target.closest("[data-profile-action]");
        if (profileActionButton) {
            const action = profileActionButton.dataset.profileAction;
            if (action === "wishlist") {
                closeModal();
                document.querySelector('[data-nav="wishlist"]').click();
            } else if (action === "trips") {
                renderTripsModal();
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
        openDestination(destination.id);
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
        if (event.target.id === "liveRoomSelect" || event.target.id === "liveRoomCount" || event.target.id === "liveAdults" || event.target.id === "liveChildren") {
            const form = document.getElementById("liveBookingForm");
            if (form) form.dispatchEvent(new Event("input", { bubbles: true }));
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

    function dateStringForInput(date) {
        return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
    }
    const today = dateStringForInput(new Date());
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
    loadAuthUser();

    window.FlexiLodgingData = Object.freeze({
        destinations: destinations,
        properties: properties,
        getVisiblePropertyIds: function () { return getFilteredProperties().map(function (property) { return property.id; }); }
    });
})(); 
