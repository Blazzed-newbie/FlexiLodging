# FlexiLodging content and image sources

## Destination information

Destination descriptions, region labels, attractions and experience summaries in app.js were checked against Nepal Tourism Board (NTB) destination information. These are short summaries, not travel or access advice.

- [NTB: Places to go](https://ntb.gov.np/ger/places-to-go)
- [NTB: Kathmandu Valley](https://trade.ntb.gov.np/tourist-destination/around-kathmandu/) — Kathmandu, Lalitpur/Patan and the wider valley
- [UNESCO: Kathmandu Valley](https://whc.unesco.org/en/list/121) — heritage monument zones
- [NTB: Pokhara](https://ntb.gov.np/en/pokhara)
- [NTB: Bhaktapur](https://ntb.gov.np/en/bhaktapur)
- [NTB: Hill Stations](https://trade.ntb.gov.np/tourist-destination/hill-stations/) — Nagarkot, Bandipur, Dhulikhel and hill destinations
- [NTB: Chitwan](https://ntb.gov.np/en/chitwan)
- [NTB: Lumbini](https://ntb.gov.np/en/lumbini-the-birthplace-of-buddhism)
- [NTB: Annapurna Region](https://trade.ntb.gov.np/tourist-destination/annapurna-region/) — Mustang, Manang and the Annapurna region
- [NTB: Ghandruk](https://ntb.gov.np/en/ghandruk)
- [NTB: Ilam](https://ntb.gov.np/en/ilam)
- [NTB: Janakpur](https://ntb.gov.np/en/janakpur)
- [NTB: Rara](https://ntb.gov.np/rara)
- [NTB: Everest Region](https://trade.ntb.gov.np/tourist-destination/everest-region-2/)

Destination district/province labels are geographic context for discovery. Confirm local names, access routes, permits and current conditions with official authorities before travel; this prototype does not provide live travel updates.

## Photographs

Images load directly from remote addresses in app.js and styles.css; this project does not contain downloaded image files. The destination and accommodation cards use photographs of Nepal locations from Nepal Tourism Board, DC Nepal, Travel Pinto, Great Tibet Tour and Wikimedia Commons. The property cards never use AI-generated imagery or generic hotel-room stock photos. Each photo is identified as a Nepal location image because it does not depict the fictional sample accommodation.

Accommodation records in the same destination use different images. The additional location images are Wikimedia Commons photographs with their source and license linked in the property detail view: [Kathmandu Durbar Square](https://commons.wikimedia.org/wiki/File:Kathmandu_Durbar_Square,_Kathmandu,_Nepal.jpg) by Bikash Darai (CC BY-SA 4.0), [Phewa Lake](https://commons.wikimedia.org/wiki/File:Phewa_Lake_in_Pokhara,_Nepal.jpg) by Abishkar Gautam (CC BY-SA 4.0), [Nagarkot](https://commons.wikimedia.org/wiki/File:@_Nagarkot.jpg) by Navina Dulal (CC BY-SA 3.0), [Sauraha](https://commons.wikimedia.org/wiki/File:Sauraha_(15).JPG) by Brabim Bhandari (CC BY-SA 3.0), [Lo Manthang](https://commons.wikimedia.org/wiki/File:Lo_Manthang,_Upper_Mustang,_Nepal.jpg) by Safalphotos (CC BY-SA 4.0), [Ghandruk](https://commons.wikimedia.org/wiki/File:Ghandruk,_Nepal_-_49675142573.jpg) by cattan2011 (CC BY 2.0), [Rara Lake](https://commons.wikimedia.org/wiki/File:RARA_LAKE.jpg) by Kismat55 (CC BY-SA 4.0), and [Namche Bazaar](https://commons.wikimedia.org/wiki/File:Namche_Bazaar_Nepal.jpg) by stevehicks (CC BY 2.0). Additional Commons destination photographs are linked beside their credits in app.js.

Remote image addresses and third-party hotlink availability can change. The interface swaps a missing image for a built-in SVG fallback. Photos are Nepal destination illustrations, never verified photos of the fictional demo properties.

## Currency display reference

The homepage currency selector converts illustrative NPR sample prices for display in 10 options: NPR, USD, EUR, GBP, INR, CNY, JPY, AUD, CAD and CHF. Fixed approximate factors in app.js are midpoints of Nepal Rastra Bank (NRB) buy/sell reference rates published November 5, 2026: USD NPR 151.43, EUR 170.50, GBP 204.305, INR 1.60075, CNY 22.685, JPY 0.956, AUD 106.24, CAD 108.575 and CHF 185.52 per unit (INR is quoted per 100 and JPY per 10 by NRB). The [NRB exchange-rate API](https://www.nrb.org.np/api-docs-v1/) is the source; these values are a static demo reference, not a live feed, and can become outdated. Sample prices remain stored in NPR.

The homepage language selector offers English, Nepali, Hindi, Marathi, Gujarati, Kannada, Tamil, Telugu, Malayalam, Punjabi, Urdu, Chinese (Simplified), Spanish, Arabic, French, Bengali, Japanese and Portuguese. Interface labels are localized; proper destination/property names and authored destination/property descriptions remain in their original language.

## Accommodation data limitations

All 24 accommodation names, descriptions, amenities, capacity values and nightly amounts in app.js remain fictional sample data for discovery, filters, wishlist and the explicitly-labelled demo estimate flow. They are not real establishments, verified property details, quotes, ratings, reviews, availability, or booking offers.

The "Stays by verified local owners" section is populated from the local owner API. Those listings are submitted by owner accounts, require administrator owner verification and property approval, and are kept separate from the fictional sample stays above. Guest requests against these listings use database-backed room inventory, server-side NPR calculations, and pending/confirmed reservations. Payment state is simulated; the application does not collect or transfer money.
