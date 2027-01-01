// Travel guide content for destination.html. Facts are summarised from the Nepal Tourism Board and Wikipedia
// pages listed in SOURCES.md. Photos: [Wikimedia Commons file name, photographer, licence].
(function () {
    "use strict";

    const SA4 = "CC BY-SA 4.0", SA3 = "CC BY-SA 3.0", SA2 = "CC BY-SA 2.0", BY4 = "CC BY 4.0", BY3 = "CC BY 3.0", BY2 = "CC BY 2.0";
    const ARGENBERG = "Vyacheslav Argenberg", CHAURASIA = "Bijay Chaurasia", EICHMANN = "Gerd Eichmann", KOMAROV = "Alexey Komarov", HARI = "Hari gurung77";

    const NEWARI_FOOD = ["Newari Khaja Set 1.jpg", "Gaurav Dhwaj Khadka", SA4];
    const CHANGU = ["Changu Narayan (5244433170).jpg", "Greg Willis", SA2];

    // place / experience: [name, kind, text, photo]; plan step: [when, title, text]; fact: [label, value]
    const guides = {
        "kathmandu": {
            facts: [["Best time", "Autumn and spring, for dry days and clearer skies"], ["Getting there", "Nepal’s main international airport, Tribhuvan, is in the city"], ["Good for", "Temples, markets, food and a first taste of Nepal"]],
            places: [
                ["Kathmandu Durbar Square", "Heritage", "One of three royal palace squares in the valley, all UNESCO World Heritage Sites, packed with palace courtyards and tiered temples.", ["Basantapurpalace.JPG", "Artha", SA3]],
                ["Swayambhunath", "Spiritual", "An ancient hilltop stupa west of the city, with prayer flags, shrines and a wide view over the valley.", ["Swayambhunath 2018.jpg", "Nabin K. Sapkota", SA4]],
                ["Boudhanath Stupa", "Spiritual", "One of the great Buddhist stupas, in the northeast of the city. Join the people walking clockwise around it.", ["Boudhanath Stupa – A Sacred Buddhist Monument of Kathmandu, Nepal.jpg", "Sunuwargr", SA4]],
                ["Pashupatinath Temple", "Spiritual", "A major Hindu temple to Shiva on the banks of the sacred Bagmati River. Only Hindus may enter the main temple, but the riverside is open to visitors.", ["Pashupatinath Temple-2020.jpg", CHAURASIA, SA4]],
                ["Garden of Dreams", "Garden", "A quiet walled garden with lawns and pavilions, right beside the busy streets of Thamel.", ["Kathmandu-Garden of Dreams-04-Amphitheater-2013-gje.jpg", EICHMANN, SA4]],
                ["Asan Bazaar", "Market", "An old market junction where locals still shop for spices, vegetables and everyday goods.", ["Asan Spice Market,Kathmandu,Nepal.jpg", "Dr. Nishant Bhatt", SA4]]
            ],
            experiences: [
                ["Walk the old city lanes", "Culture", "Follow the market streets from Thamel through Asan to Durbar Square, passing small shrines and courtyards.", ["Fruit Market, Old Kathmandu.jpg", "Sundar1", SA3]],
                ["Spin the prayer wheels", "Spiritual", "Visit a stupa early or late in the day, when people come to pray and walk their rounds.", ["Swoyambhu 2017 07.jpg", "Nabin K. Sapkota", SA4]],
                ["Taste Newari food", "Food", "Try a khaja set: beaten rice served with small portions of spiced sides, a classic of the valley.", NEWARI_FOOD],
                ["Browse Thamel", "Shopping", "The traveller quarter for trekking gear, crafts, cafés and evening music.", ["Kathmandu, Nepal, Thamel streets.jpg", ARGENBERG, BY4]]
            ],
            plan: [["Morning", "Swayambhunath, then the old city", "Start at the hilltop stupa, then walk through Asan Bazaar to Kathmandu Durbar Square."], ["Afternoon", "Pashupatinath and a garden break", "See the riverside temple complex, or slow down in the Garden of Dreams."], ["Evening", "Boudhanath at dusk", "Join the evening walk around the stupa, then have dinner with a view of it."]]
        },
        "pokhara": {
            facts: [["Best time", "Autumn and spring for mountain views; winters are mild"], ["Getting there", "Direct flights from Kathmandu, or by road"], ["Good for", "Lake days, mountain views and adventure sports"]],
            places: [
                ["Phewa Lake", "Lake", "Nepal’s most visited lake. On a still day it reflects Machhapuchhre, the “Fishtail” peak.", ["Phewa lake, Pokhara.jpg", "Jmhullot", SA3]],
                ["World Peace Pagoda", "Spiritual", "A white hilltop stupa above the lake, with views over the city to the Annapurna range.", ["World Peace Pagoda ,. Pokhara.jpg", "Nabin845", SA4]],
                ["Sarangkot", "Viewpoint", "The hill above Pokhara where people gather for sunrise over the Annapurnas.", ["Sunrise from Sarangkot 1.jpg", "Gaurav Dhwaj Khadka", SA4]],
                ["Davis Falls", "Nature", "A waterfall that drops straight into an underground tunnel about 150 m long.", ["Davis Fall-Sfxr.jpg", "Satyamfxr", SA4]],
                ["Gupteshwor Mahadev Cave", "Nature", "A cave shrine across the road from Davis Falls. The water from the falls passes through it.", ["In Gupteshwor Cave.jpg", "Q-lieb-in", SA4]],
                ["Tal Barahi Temple", "Spiritual", "A small, much-loved temple on an island in Phewa Lake, reached by boat.", ["Barahi Temple (9191444126) (cropped).jpg", "দেবর্ষি রায়", SA2]],
                ["International Mountain Museum", "Museum", "A museum about the mountains, their people and the climbers who came for them.", ["International mountain museum pokhara hall.jpg", "Sadmadd", SA4]],
                ["Begnas Lake", "Lake", "A quieter lake southeast of the city, good for an unhurried half day.", ["Begnas Lake Pokhara.jpg", "Mithunkunwar9", SA4]]
            ],
            experiences: [
                ["Boat on Phewa Lake", "On the water", "Hire a wooden rowing boat and drift out to the island temple.", ["Rowing in Phewa Lake 32.jpg", "Sushan116", SA4]],
                ["Paraglide from Sarangkot", "Adventure", "Tandem flights glide down from the hill towards the lake.", ["Paragliding with mani dai.jpg", "Nishsth", SA4]],
                ["Watch the Annapurnas light up", "Viewpoint", "Get up before dawn and see first light reach the snow peaks.", ["Annapurna Range with Fishtail Mountain.JPG", "Mahendra Raj Adhikari", SA3]],
                ["Start a trek", "Trekking", "Pokhara is the gateway to the Annapurna region, from day walks to multi-week routes.", ["Ghandruk an Annapurna South.jpg", "Kondephy", SA4]]
            ],
            plan: [["Morning", "Sunrise at Sarangkot", "Watch the sun come up over the Annapurnas, then come down for breakfast by the lake."], ["Afternoon", "Davis Falls, the cave and the Peace Pagoda", "See the falls and Gupteshwor Cave together, then go up to the pagoda."], ["Evening", "Phewa Lake", "Take a boat out in the softer light, then walk along Lakeside for dinner."]]
        },
        "bhaktapur": {
            facts: [["Altitude", "1,401 m"], ["Getting there", "12 km east of Kathmandu by road"], ["Good for", "Medieval squares, pottery and woodcarving"]],
            places: [
                ["Bhaktapur Durbar Square", "Heritage", "A UNESCO-listed palace square ringed by 13th to 18th-century buildings, including the Palace of 55 Carved Windows.", ["View of Bhaktapur Durbar Square.jpg", "Bikram Pratap Singh", SA3]],
                ["Nyatapola Temple", "Heritage", "Nepal’s tallest temple: five tiers, finished in 1702, with stone guardians lining the steps.", ["Kathmandu und Bhaktapur 2013-05-11 16-03-39.jpg", "Thomas Fuhrmann", SA3]],
                ["Golden Gate", "Heritage", "The richly worked gilded entrance to the palace’s inner courtyards.", ["Golden Gate Bhaktapur.jpg", "Till Niermann", SA3]],
                ["Pottery Square", "Craft", "An open square where clay pots are shaped, lined up and dried in the sun.", ["La place des potiers (Bhaktapur, Népal) (8561125976).jpg", "Jean-Pierre Dalbéra", BY2]],
                ["Dattatreya Temple", "Heritage", "Said to be built from the timber of a single tree, on one of the city’s oldest squares.", ["Dattatreya temple Bhaktapur Nepal.jpg", "Ms Sarah Welch", SA4]],
                ["Changu Narayan", "Heritage", "A hilltop Vishnu temple, among the oldest in Nepal and a World Heritage monument.", ["Nepal - Changu Narayan (3566057331).jpg", "Dhilung Kirat", BY2]]
            ],
            experiences: [
                ["See potters at work", "Craft", "Watch clay thrown on the wheel by families who have kept the craft going.", ["Potier au travail (Bhaktapur) (8560018739).jpg", "Jean-Pierre Dalbéra", BY2]],
                ["Find the Peacock Window", "Craft", "Look for the city’s best-known woodcarving in the lanes behind Dattatreya Square.", ["Peacock Window Dattatraya Temple Bhaktapur Nepal Rajesh Dhungana (6).jpg", "Rajesh Dhungana", SA4]],
                ["Taste juju dhau", "Food", "The “king of curds”: thick, sweet yoghurt set in clay pots.", ["Making of Juju dhau, the king of curds.jpg", "Sanjib Chaudhary", SA4]],
                ["Share a Newari meal", "Food", "Sit down to beaten rice and spiced sides in an old-city kitchen.", NEWARI_FOOD]
            ],
            plan: [["Morning", "Durbar Square and the Golden Gate", "Arrive early, before the day visitors, and explore the palace square."], ["Afternoon", "Nyatapola, pottery and peacocks", "Climb the temple steps, visit Pottery Square, then find the Peacock Window."], ["Evening", "Stay after the crowds", "Have juju dhau and dinner, and enjoy the squares once they go quiet."]]
        },
        "lalitpur": {
            facts: [["Best time", "Autumn and spring, for dry days on foot"], ["Getting there", "Just south of Kathmandu, a short taxi ride away"], ["Good for", "Museums, metalwork and temple courtyards"]],
            places: [
                ["Patan Durbar Square", "Heritage", "The former palace square of the Malla kings of Lalitpur, one of the valley’s three UNESCO-listed durbar squares.", ["Patan Durbar Square Lalitpur.jpg", "Canon55D", SA4]],
                ["Patan Museum", "Museum", "Sacred art inside the restored palace, opened in 1997. The courtyards are worth the visit alone.", ["Interior courtyard of Patan Museum (12679516375).jpg", "Francisco Anzola", BY2]],
                ["Golden Temple", "Spiritual", "Hiranya Varna Mahavihar, a historic Buddhist monastery with a gilded courtyard shrine.", ["2015-03-30 04-15 Nepal 926 Patan, Lalitpur, Golden Temple (16769604853).jpg", "Allie_Caulfield", BY2]],
                ["Krishna Mandir", "Heritage", "A 17th-century stone temple on the square, restored in 2018 after the 2015 earthquake.", ["Patan-Krishna Mandir-08-2013-gje.jpg", EICHMANN, SA4]],
                ["Mahabouddha Temple", "Spiritual", "A Buddhist tower temple dating to 1585, loosely modelled on Bodh Gaya in India.", ["Mahaboudha (9651389724).jpg", "Ritesh Man Tamrakar", SA2]],
                ["Kumbheshwar Temple", "Spiritual", "A tall tiered Shiva temple north of the square, busy with local worshippers.", ["Kumbheshwar Temple (16800).jpg", "Janak Bhatta", BY4]]
            ],
            experiences: [
                ["Look closely at Newar carving", "Craft", "Carved windows, struts and doorways turn the palace buildings into an open-air gallery.", ["Wooden Window inside Patan Museum-IMG 3651.jpg", CHAURASIA, SA4]],
                ["Explore hidden courtyards", "Culture", "Step off the street into the bahals, the old monastery courtyards where families still live.", ["Interior courtyard of Patan Museum (12679516375).jpg", "Francisco Anzola", BY2]],
                ["Eat like a local", "Food", "Order a Newari khaja set in one of the small eateries around the square.", NEWARI_FOOD]
            ],
            plan: [["Morning", "Durbar Square and Patan Museum", "See the temples first, then take your time in the museum."], ["Afternoon", "Golden Temple and workshops", "Walk north to the Golden Temple, then south to Mahabouddha past the metalworkers’ shops."], ["Evening", "Courtyard dinner", "Settle in near the square as the temples light up."]]
        },
        "nagarkot": {
            facts: [["Altitude", "2,175 m"], ["Getting there", "About 30 km east of Kathmandu by road"], ["Best time", "Clear mornings; snow is possible in winter"]],
            places: [
                ["Nagarkot View Tower", "Viewpoint", "A small lookout tower at the top of the ridge, the classic spot for a full sweep of the hills.", ["View Tower Nagarkot 1.jpg", "Lokeshbhat", SA4]],
                ["Panoramic hiking trail", "Trail", "A gentle walk through villages and terraces with the valley spread out below.", ["A view from Nagarkot panoramic hiking trail, 7 May 2019 7.jpg", KOMAROV, SA4]],
                ["Nagarkot forest", "Nature", "Green slopes around the village, good for short walks and birdwatching.", ["Nagarkot,Bhaktapur (72).JPG", "Brabim Bhandari", SA3]],
                ["Changu Narayan", "Heritage", "One of Nepal’s oldest temples. You can reach it on foot along the ridge.", CHANGU]
            ],
            experiences: [
                ["Wake up for sunrise", "Viewpoint", "On a clear day you can pick out five of the world’s ten highest peaks, Everest included.", ["Sunrise at Nagarkot, Nepal 4.jpg", "NSaad (WMF)", SA4]],
                ["Walk the ridge to Changu Narayan", "Hiking", "A downhill walk with views over Sankhu and Bhaktapur, ending at a World Heritage temple.", ["A view from Nagarkot panoramic hiking trail, 7 May 2019 7.jpg", KOMAROV, SA4]],
                ["Slow down for a night", "Relax", "Stay over, watch the sunset and leave the city noise behind.", ["A view from Nagarkot view tower 11 May 2019 2.jpg", KOMAROV, SA4]]
            ],
            plan: [["Morning", "Sunrise, then breakfast", "Head to a viewpoint before dawn and give the clouds time to lift."], ["Afternoon", "A walk on the ridge", "Take the panoramic trail, or hike down to Changu Narayan."], ["Evening", "Sunset from your terrace", "Most places to stay face the view. Bring a warm layer."]]
        },
        "chitwan": {
            facts: [["Getting there", "About 145 km by road from Kathmandu, or a 20-minute flight to Bharatpur"], ["Climate", "Hot, humid summers and mild winters"], ["Good for", "Wildlife, rivers and Tharu culture"]],
            places: [
                ["Chitwan National Park", "Wildlife", "Nepal’s first national park and a World Heritage Site, home to one-horned rhinos, tigers and crocodiles.", ["Greater one-horned rhinoceros at Chitwan.jpg", "Aditya Pal", SA4]],
                ["Sauraha", "Village", "The riverside village beside the park, where most guides, lodges and safaris are based.", ["2009-03 Sauraha 07.jpg", "Ralf Lotys", BY3]],
                ["Bishazari Tal", "Lake", "The “20,000 lakes”: an oxbow wetland in the park’s buffer zone and a favourite with birdwatchers.", ["Beeshazari Lake of Chitwan, Nepal.jpg", "Sabina Bajracharya", SA4]],
                ["Tharu museum", "Museum", "A local introduction to the life, tools and traditions of the Tharu people.", ["Tharu museum - panoramio.jpg", "Nirmal Raj Joshi", SA3]]
            ],
            experiences: [
                ["Take a jeep safari", "Wildlife", "Head into the grassland and forest with a licensed guide to look for rhinos and deer.", ["Jeep Safari Chitwan 2.jpg", "Pratap Baniya", SA4]],
                ["Canoe on the river", "On the water", "Glide quietly past riverbanks where crocodiles and birds rest.", ["Canoeing on river of gold.jpg", "Joshianuj", SA4]],
                ["Watch a Tharu stick dance", "Culture", "An evening of traditional dance and folk songs in Sauraha.", ["Tharu Dance Sauraha Chitwan 2018.jpg", "Pratap Baniya", SA4]],
                ["Go birdwatching", "Wildlife", "Walk the forest and wetland edges with binoculars and a guide.", ["Stork-billed kingfisher at Chitwan National Park (1).jpg", "Nirmal Dulal", SA4]]
            ],
            plan: [["Morning", "Canoe and guided walk", "Go out early, when it is cooler and the animals are more active."], ["Afternoon", "Jeep safari", "Spend the afternoon in the park with a guide."], ["Evening", "Sunset and a Tharu dance", "Watch the sun go down by the river, then catch a cultural show."]]
        },
        "lumbini": {
            facts: [["Best time", "Winter is pleasant; summers are hot and the monsoon is very wet"], ["Location", "Southwest Nepal, in Rupandehi District"], ["Good for", "Pilgrimage, quiet walks and architecture"]],
            places: [
                ["Maya Devi Temple", "Spiritual", "The main temple at Lumbini, marking the traditional birthplace of the Buddha, beside a sacred pool.", ["BRP Lumbini Mayadevi temple.jpg", "Bibek Raj Pandeya", SA4]],
                ["Ashoka Pillar", "Heritage", "A stone pillar set up by Emperor Ashoka, with an inscription in ancient Brahmi script.", ["Lumbini Ashoka pillar misc inscriptions.jpg", "David Lowry", BY2]],
                ["Monastic Zone", "Spiritual", "Monasteries built by Buddhist communities from many countries, each in its own style.", ["Cambodian Monastery in Lumbini, 2019-04-09.jpg", KOMAROV, SA4]],
                ["World Peace Pagoda", "Spiritual", "A white stupa built by Japanese Buddhists at the far end of Lumbini’s central axis.", ["Peace Pagoda of Lumbini.JPG", "Samman Humagain", SA3]],
                ["Eternal Peace Flame", "Landmark", "A flame burning on the central walkway between the temple and the monasteries.", ["The Eternal Peace Flame in Lumbini, Nepal-IMG 7304.jpg", CHAURASIA, SA4]],
                ["Tilaurakot", "Heritage", "Quiet ruins west of Lumbini, linked with ancient Kapilvastu, the Buddha’s childhood home.", ["Tilaurakot, Kapilvastu Ancient Shakya Capital 05.jpg", "Sabina Bajracharya", SA4]]
            ],
            experiences: [
                ["Sit quietly in the Sacred Garden", "Spiritual", "Find a place near the temple to meditate or simply watch pilgrims come and go.", ["Lumbini, Maya Devi.jpg", "Ricky Partel", SA4]],
                ["Tour the monasteries", "Culture", "The site is large, so go by bicycle or electric tuk-tuk and stop often.", ["Tuk Tuk Station in Lumbini-IMG 7257.jpg", CHAURASIA, SA4]],
                ["Look for sarus cranes", "Wildlife", "Lumbini has a sanctuary for these tall, red-headed birds.", ["Sarus crane (Grus antigone antigone) feeding juvenile Lumbini.jpg", "Charles J. Sharp", SA4]]
            ],
            plan: [["Morning", "Maya Devi Temple and the pillar", "Visit early while it is cool and quiet."], ["Afternoon", "The Monastic Zone", "Work your way along the canal through the monasteries."], ["Evening", "World Peace Pagoda", "End at the pagoda in the late light."]]
        },
        "mustang": {
            facts: [["Best time", "March to May and September to November; Upper Mustang also works in the monsoon"], ["Getting there", "Fly to Jomsom, or travel by road from Pokhara via Beni"], ["Permits", "Upper Mustang needs a special restricted-area permit"]],
            places: [
                ["Lo Manthang", "Heritage", "The old walled capital of Upper Mustang, with monasteries and whitewashed houses on a high plain.", ["The Walled City of Lo Manthang.jpg", "Megaurab09", SA4]],
                ["Muktinath", "Spiritual", "A pilgrimage temple at about 3,750 m, sacred to both Hindus and Buddhists.", ["The Muktinath Temple.jpg", "Ironicfreak", SA4]],
                ["Kagbeni", "Village", "A village in the Kali Gandaki valley, where the trails to Muktinath and Lo Manthang part ways.", ["Kagbeni, Mustang, Nepal.jpg", ARGENBERG, BY4]],
                ["Kali Gandaki valley", "Nature", "A vast, windy river valley between the Annapurna and Dhaulagiri massifs.", ["Kali Gandaki Valley, Mustang, Nepal, Himalaya.jpg", ARGENBERG, BY4]],
                ["Marpha", "Village", "A neat stone village known for its apple orchards.", ["Marpha village.jpg", "Bishan. subedi", SA4]],
                ["Jomsom", "Town", "The district’s hub at about 2,700 m, with the airport and views of Nilgiri.", ["Jomsom from View Tower (cropped).jpg", "Saddam19", SA4]]
            ],
            experiences: [
                ["Trek the high desert", "Trekking", "Walk between villages through dry, wind-carved landscapes unlike the rest of Nepal.", ["Jharkot Village-Upper Mustang Trek-1281.jpg", CHAURASIA, SA4]],
                ["See Muktinath’s water spouts", "Spiritual", "Pilgrims pass under a row of 108 spouts behind the temple.", ["Taps in Muktinath-Temple - Mustang - Nepal.JPG", "Polyflux", SA4]],
                ["Visit old monasteries", "Culture", "Step inside Lo Manthang’s centuries-old prayer halls.", ["Mustang-Lo Manthang-41-Jampa Lhakhang-2015-gje.jpg", EICHMANN, SA4]],
                ["Try Mustang apples", "Food", "Fresh, dried, in pies or as brandy, they are on every menu in Marpha.", ["Mustang Apple at Marpha.jpg", "Pratap Baniya", SA4]]
            ],
            plan: [["Day 1", "Jomsom to Kagbeni", "Arrive in Jomsom, visit Marpha, then continue to Kagbeni for the night."], ["Day 2", "Muktinath", "Go up to the temple and come back down through the villages."], ["Day 3 onwards", "Upper Mustang", "With a permit and a guide, carry on north towards Lo Manthang."]]
        },
        "manang": {
            facts: [["Best time", "March to May and September to November"], ["Permits", "You need an Annapurna conservation area permit"], ["Take care", "This is high altitude, so climb slowly and plan rest days"]],
            places: [
                ["Manang village", "Village", "The main stop on the upper Annapurna Circuit, where trekkers pause to get used to the altitude.", ["Manang Nepal.jpg", "Smiley.toerist", SA3]],
                ["Tilicho Lake", "Lake", "A glacial lake at 4,919 m, an intensely blue sheet of water beneath the peaks.", ["Peak Tilicho and Lake Tilicho.jpg", "Solundir", SA4]],
                ["Gangapurna Lake", "Lake", "A turquoise lake below a glacier, a short walk from Manang village.", ["Gangapurna glacier and lake.jpg", "Roman Yahodka", SA4]],
                ["Bhraka (Braga) Monastery", "Spiritual", "A monastery and stacked stone houses built into a cliff face.", ["Bhraka Monastery in Manang, Nepal.jpg", "Megaurab09", SA4]],
                ["Thorong La", "Mountain pass", "The 5,416 m pass that links Manang with Muktinath, the high point of the circuit.", ["Muktinath Valley, View of Thorong La Pass, Mountains, Nepal.jpg", ARGENBERG, BY4]]
            ],
            experiences: [
                ["Walk the Annapurna Circuit", "Trekking", "Follow the Marsyangdi valley upstream as forest gives way to bare, high country.", ["Trekkers having rest during their Annapurna circuit trek.jpg", "Glorioushimalaya", SA4]],
                ["Hike to Ice Lake", "Hiking", "A tough day walk used for acclimatising, with the Annapurnas lined up across the valley.", ["Ice lake and Annapurna on background.jpg", "Duluwa", SA4]],
                ["Visit cliffside villages", "Culture", "See prayer walls, flat-roofed houses and a way of life close to Tibet’s.", ["Bhraka Monastery in Manang, Nepal.jpg", "Megaurab09", SA4]]
            ],
            plan: [["Day 1", "Settle in", "Take it easy in the village and drink plenty of water."], ["Day 2", "Gangapurna Lake and Bhraka", "Short walks that help you adjust to the height."], ["Day 3 onwards", "Tilicho or Thorong La", "Carry on only when you feel well, ideally with a guide."]]
        },
        "bandipur": {
            facts: [["Altitude", "About 1,000 m"], ["Getting there", "143 km from Kathmandu and 73 km from Pokhara, via Dumre"], ["Wettest months", "June and July"]],
            places: [
                ["Bandipur Bazaar", "Heritage", "A preserved Newar trading street lined with old houses, cafés and small inns.", ["Bandipur – Balabazar - 01.jpg", "Maesi64", "CC0"]],
                ["Thani Mai Temple", "Viewpoint", "A small hilltop shrine above the town, and its favourite sunrise spot.", ["Bandipur – Thani Mai Temple - 01.jpg", "Maesi64", "CC0"]],
                ["Bindhyabasini Temple", "Spiritual", "A tiered temple on the main square that hosts Bisket Jatra in mid-April.", ["Bindyabasini Temple Bandipur Tanahu Nepal Rajesh Dhungana (5).jpg", "Rajesh Dhungana", SA4]],
                ["Siddha Cave", "Nature", "A huge cave above Bimalnagar, 437 m deep and about 50 m high.", ["Siddha Gufa-Cave Bimal Nagar, Nepal-WLV-2076.jpg", CHAURASIA, SA4]]
            ],
            experiences: [
                ["Watch the Himalaya from the hill", "Viewpoint", "Clear days bring a long line of snow peaks across the horizon.", ["Mountain view from Bandipur, Nepal.jpg", "Rajivkilanashrestha", SA4]],
                ["Walk to a Magar village", "Hiking", "Follow hill paths to Ramkot, a traditional village west of town.", ["Countryside Viewed from Back Porch of Newa Guest House - Bandipur - Nepal (13581450624).jpg", "Adam Jones", SA2]],
                ["Explore the cave with a guide", "Adventure", "Take a torch and sturdy shoes to see the formations inside Siddha Cave.", ["Siddha Gufa-Cave Bimal Nagar, Nepal-WLV-2076.jpg", CHAURASIA, SA4]]
            ],
            plan: [["Morning", "Sunrise at Thani Mai", "It is a short, steep climb from the bazaar."], ["Afternoon", "Siddha Cave or Ramkot", "Choose the cave for adventure or the village walk for quiet."], ["Evening", "The old bazaar", "Wander the main street once it is lit up and have dinner outside."]]
        },
        "ghandruk": {
            facts: [["Altitude", "2,012 m"], ["Getting there", "By road from Pokhara, then a short walk"], ["Good for", "Gurung culture and first-time trekkers"]],
            places: [
                ["Ghandruk village", "Village", "Stone houses and terraces below Annapurna South, in the heart of a Gurung community.", ["Ghandruk HDR6.jpg", "Bijaya2043", SA3]],
                ["Gurung Museum", "Museum", "A small collection of household objects, tools and dress from Gurung life.", ["Ghandruk-218-Gurung-Museum-2013-gje.jpg", EICHMANN, SA4]],
                ["Annapurna South viewpoint", "Viewpoint", "Look up at Annapurna South, Hiunchuli and Machhapuchhre from the edge of the village.", ["Ghandruk an Annapurna South.jpg", "Kondephy", SA4]],
                ["Poon Hill", "Viewpoint", "The famous sunrise lookout over Annapurna and Dhaulagiri, on the trail via Ghorepani.", ["Poon hill sunrise.jpg", "Thapaliyashreeram", SA4]],
                ["Annapurna Sanctuary", "Nature", "A high glacial basin ringed by peaks. Ghandruk is a stop on the way in.", ["Machapuchre-wow.jpg", "Nancy Collins", SA3]]
            ],
            experiences: [
                ["Walk through rhododendrons", "Hiking", "In spring the forest trails towards Ghorepani turn red and pink.", ["Ghorepani-36-Rhododendron-2013-gje.jpg", EICHMANN, SA4]],
                ["Take an easy foothill trek", "Trekking", "Stone-paved trails link Ghandruk with neighbouring villages and teahouses.", ["Ghandruk Trek Route IMG 2995.jpg", "Bharatadhikarimb", SA4]],
                ["Learn about Gurung life", "Culture", "Visit the museum, then share a home-cooked meal with a local family.", ["Ghandruk-218-Gurung-Museum-2013-gje.jpg", EICHMANN, SA4]]
            ],
            plan: [["Day 1", "Arrive and explore the village", "Come up from Pokhara, see the Gurung Museum and catch sunset on Annapurna South."], ["Day 2", "Forest trails", "Walk towards Tadapani through the rhododendron forest."], ["Day 3 onwards", "Go further", "Continue to Ghorepani and Poon Hill, or head back to Pokhara."]]
        },
        "dhulikhel": {
            facts: [["Getting there", "About an hour’s drive east of Kathmandu"], ["Best time", "Autumn and spring, for clear mountain views"], ["Good for", "An easy weekend of views and short hikes"]],
            places: [
                ["Himalayan viewpoints", "Viewpoint", "A long panorama of snow peaks, seen from the ridges around town.", ["Panoramic view of the Great Himalayan Range from Dhulikhel, Nepal in 2025.jpg", "Saddam19", SA4]],
                ["Golden Buddha statue", "Spiritual", "A large seated Buddha on the forested steps leading up to Kali Temple.", ["New Buddha of Dhulikhel after Earthquake.jpg", "Lusifor, Manoj Shrestha", SA4]],
                ["Kali Temple", "Spiritual", "A hilltop shrine with views over the town on one side and the mountains on the other.", ["Kali Temple (Dhulikhel).jpg", "Prabesh.poudel123", SA4]],
                ["Namobuddha", "Spiritual", "An important Buddhist pilgrimage site with a stupa and a large hilltop monastery.", ["Gumba at Namobuddha 2.JPG", "Nirmal Dulal", SA3]],
                ["Panauti", "Heritage", "A medieval town with a fine temple complex where two rivers meet.", ["Panauti Temple Premises 1021 14.jpg", "Nabin K. Sapkota", SA4]]
            ],
            experiences: [
                ["Hike to Namobuddha", "Hiking", "A popular day walk on ridge paths through villages. Allow about eight hours for the round trip.", ["Namobuddha Temple.jpg", "Shiva Kumar Khanal", SA3]],
                ["Climb to Kali Temple", "Viewpoint", "Go up through the trees early, for the town and peaks in morning light.", ["Dhulikhel as seen from Kali temple.jpg", "Prabesh.poudel123", SA4]],
                ["Wander old Panauti", "Culture", "Brick lanes, riverside shrines and far fewer visitors than the big squares.", ["Panauti Core Settlement.jpg", "WrackAce", SA4]]
            ],
            plan: [["Morning", "Sunrise at Kali Temple", "Climb the steps past the golden Buddha for the mountain view."], ["Afternoon", "Namobuddha or Panauti", "Hike or drive to the monastery, or spend the afternoon in Panauti."], ["Evening", "Old town stroll", "Look for carved windows in Dhulikhel’s older streets before dinner."]]
        },
        "ilam": {
            facts: [["Best time", "October to December and February to April"], ["Getting there", "Fly to Bhadrapur, then continue by road"], ["Good for", "Tea, green hills and a slower pace"]],
            places: [
                ["Kanyam Tea Garden", "Tea garden", "Rolling tea slopes popular for walks, picnics and horse riding.", ["Kanyam tea garden Nepal.jpg", "Kankai Desk", BY4]],
                ["Mai Pokhari", "Lake", "A forest-ringed wetland lake at 2,121 m, protected under the Ramsar Convention and sacred to Hindus and Buddhists.", ["Mai pokhari ilam 10.jpg", HARI, SA4]],
                ["Shree Antu", "Viewpoint", "A 2,328 m hill known for some of Nepal’s earliest sunrises.", ["Dawn's Palette at Shree Antu Hill, Ilam, Nepal.jpg", "Gaurav Bhandari", SA4]],
                ["Antu Pond", "Lake", "A small, calm lake surrounded by trees, close to the homestays at Shree Antu.", ["Antu pokhari pond.jpg", HARI, SA4]],
                ["Ilam tea gardens", "Tea garden", "Tea bushes reach right up to the edge of Ilam Bazaar.", ["Ilam green.jpg", HARI, SA4]],
                ["Sandakpur", "Viewpoint", "At 3,636 m, the district’s highest point, on the border with India.", ["When Sandakpur Smiles.jpg", "Dreamplexx", SA4]]
            ],
            experiences: [
                ["Walk through the tea", "Nature", "Follow the paths between the bushes and watch the leaves being picked in season.", ["Tea pluging.jpg", HARI, SA4]],
                ["Sunrise at Shree Antu", "Viewpoint", "The climb takes about 30 to 45 minutes, so start in the dark.", ["Dawn's Palette at Shree Antu Hill, Ilam, Nepal.jpg", "Gaurav Bhandari", SA4]],
                ["Picnic at Kanyam", "Relax", "Bring snacks, try a cup of local tea and enjoy the green hills.", ["Kanyam tea garden ilam.jpg", "Imrtl.subash", SA4]]
            ],
            plan: [["Day 1", "Kanyam and Shree Antu", "Stop among the tea at Kanyam, then stay near Antu Pond."], ["Day 2", "Sunrise, then Ilam Bazaar", "Catch the sunrise and drive on to Ilam to walk its tea gardens."], ["Day 3", "Mai Pokhari", "Take a day trip to the sacred lake, 13 km north of town."]]
        },
        "janakpur": {
            facts: [["Getting there", "About 40 minutes by air from Kathmandu, or roughly 10 hours by road"], ["Climate", "Very hot summers, mild winters, rain from June to September"], ["Good for", "Pilgrimage, festivals and Mithila art"]],
            places: [
                ["Janaki Mandir", "Spiritual", "The city’s great white temple, dedicated to the goddess Sita.", ["Janki Mandir alt version.jpg", "Abhishek Dutta", BY3]],
                ["Vivah Mandap", "Spiritual", "A pavilion beside Janaki Mandir that honours the wedding of Ram and Sita.", ["Vivah Mandap, Janakpur.jpg", "Ashutoshkarna18", SA4]],
                ["Ram Mandir", "Spiritual", "A calm temple complex dedicated to Ram, a short walk from Janaki Mandir.", ["Ram Mandir, Janakpur-September 22, 2016-IMG 7611.jpg", CHAURASIA, SA4]],
                ["Ganga Sagar", "Lake", "The best known of Janakpur’s many sacred ponds, especially lovely at dusk.", ["Sunset at Ganga Sagar, Janakpurdham 11.jpg", CHAURASIA, SA4]],
                ["Dhanushadham", "Spiritual", "A pilgrimage site outside the city linked with the breaking of Shiva’s bow in the Ramayana.", ["Dhanush Mandir, Dhanushadham Janakpur.jpg", "Aditya Pal", SA4]]
            ],
            experiences: [
                ["Discover Mithila painting", "Craft", "See the bold, story-filled folk art that Mithila women have passed down for generations.", ["Mithila Painting artist - Flickr - askmeaks.jpg", "Abhishek Singh", SA2]],
                ["Join a festival", "Culture", "During Chhath, families gather at the ponds with lamps and offerings to the sun.", ["Chhath festival at Gangasagar, Janakpur 20221031.jpg", "Tulsi Bhagat", SA4]],
                ["See Nepal’s railway", "Landmark", "Janakpur has one of the few working passenger railway stations in the country.", ["Janakpur Railway Station, Nepal Railway 20200918.jpg", "Tulsi Bhagat", SA4]]
            ],
            plan: [["Morning", "Janaki Mandir and Vivah Mandap", "Visit before the heat and see morning worship."], ["Afternoon", "Mithila art or Dhanushadham", "Meet local artists, or take a trip out to the pilgrimage site."], ["Evening", "Ganga Sagar", "Be by the water at sunset, then see the temple lit up."]]
        },
        "rara": {
            facts: [["Altitude", "2,990 m"], ["Best time", "Spring, summer and autumn"], ["Getting there", "Fly from Nepalgunj to Jumla and trek for 2 to 3 days, or fly to Talcha"]],
            places: [
                ["Rara Lake", "Lake", "Nepal’s largest lake, up to 167 m deep, ringed by forest and distant snow.", ["Rara lake, Mugu.jpg", "Aadesh Baniya", SA4]],
                ["Rara National Park", "Wildlife", "The country’s smallest national park, with red pandas, musk deer and over 200 bird species.", ["RARA National Park.jpg", "Sudeep KC", SA4]],
                ["Murma Top", "Viewpoint", "A hilltop that takes in almost the whole lake at once.", ["Rara lake from Murma top.jpg", "Prajina Khatiwada", SA4]],
                ["Lakeside meadows", "Nature", "Open grassland where horses graze beside the water.", ["Beautiful Rara Lake and the grazing horses.jpg", "Sugar.xli", SA4]]
            ],
            experiences: [
                ["Go out on the lake", "On the water", "Take a boat across the still, clear water.", ["Rara is Boating place.jpg", "Nabinabajra", SA4]],
                ["Walk the shore", "Hiking", "A quiet path circles the lake through pine and juniper.", ["Rara lake and reflection.jpg", "Shedeur", SA4]],
                ["Hike to Murma Top", "Hiking", "Climb for the best-known view of Rara.", ["Rara lake from Murma top.jpg", "Prajina Khatiwada", SA4]]
            ],
            plan: [["Day 1", "Arrive at the lake", "Settle in and take a short evening walk on the shore."], ["Day 2", "Murma Top", "Climb in the morning, then go boating in the afternoon."], ["Day 3", "Around the lake", "Walk the shoreline. Carry food and water, as services are few."]]
        },
        "everest-region": {
            facts: [["Best time", "October to November and March to May"], ["Getting there", "Fly to Lukla at about 2,850 m, then walk"], ["Permits", "You need a Sagarmatha National Park entry permit"]],
            places: [
                ["Everest Base Camp", "Trekking", "The south base camp, at 5,364 m beside the Khumbu Glacier, is many trekkers’ final goal.", ["Lit Tents of Seven Summit Treks seen at Everest Basecamp, background Pumori mountain.jpg", "Iamthanes", SA4]],
                ["Namche Bazaar", "Town", "The Sherpa trading town at 3,440 m where almost everyone stops to acclimatise.", ["Namche Bazar, Nepal.jpg", "PulkitPithvaWiki", SA4]],
                ["Tengboche Monastery", "Spiritual", "The largest monastery in the Khumbu, at 3,867 m, facing Ama Dablam.", ["Tengboche Buddhist Monastery, Nepal.jpg", ARGENBERG, BY4]],
                ["Gokyo Lakes", "Lake", "A chain of high turquoise lakes between 4,700 and 5,000 m.", ["Gokyo Ri, Gokyo Lake, Nepal, Himalayas.jpg", ARGENBERG, BY4]],
                ["Kala Patthar", "Viewpoint", "The walk-up viewpoint with the best close look at Everest.", ["Kala Patthar Mountain, Nepal, Asia.jpg", ARGENBERG, BY4]],
                ["Khumjung", "Village", "The largest village in the Khumbu, home to the school Edmund Hillary helped set up.", ["Khumjung monastery.jpg", "Meetkakadiya8", SA4]]
            ],
            experiences: [
                ["Cross the high bridges", "Trekking", "Long suspension bridges carry the trail over the Dudh Koshi river.", ["Dudh Koshi Valley, Suspension footbridge, Nepal.jpg", ARGENBERG, BY4]],
                ["See sunset on Everest", "Viewpoint", "The summit glows last, after the valleys are already dark.", ["Sunset view of Everest.jpg", "Nir B. Gurung", SA4]],
                ["Meet Sherpa culture", "Culture", "Visit monasteries and spend time in the villages between walking days.", ["Khumjung monastery.jpg", "Meetkakadiya8", SA4]]
            ],
            plan: [["Days 1 to 3", "Lukla to Namche Bazaar", "Walk in and take a full rest day in Namche."], ["Days 4 to 7", "Tengboche and higher", "Gain height slowly, with another acclimatisation day on the way."], ["Day 8 onwards", "Base Camp and Kala Patthar", "Visit both from Gorakshep, then head back down. Timings vary, so plan with a guide."]]
        }
    };

    window.FlexiLodgingGuides = Object.freeze(guides);
})();
