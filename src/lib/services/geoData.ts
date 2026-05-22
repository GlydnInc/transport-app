// src/lib/services/geoData.ts

// Nigerian cities pinned first — primary launch territory
export const NIGERIA_CITIES: string[] = [
  "Aba", "Abeokuta", "Abuja", "Ado-Ekiti", "Akure", "Asaba", "Awka",
  "Bauchi", "Benin City", "Calabar", "Damaturu", "Dutse", "Enugu",
  "Gombe", "Gusau", "Ibadan", "Ilorin", "Jalingo", "Jos", "Kaduna",
  "Kano", "Katsina", "Lafia", "Lagos", "Lokoja", "Makurdi", "Maiduguri",
  "Minna", "Ogoja", "Ondo", "Osogbo", "Onitsha", "Owerri", "Port Harcourt",
  "Sokoto", "Umuahia", "Uyo", "Warri", "Yenagoa", "Yola", "Zaria",
];

// Global dataset — searchable but non-default
export const WORLD_CITIES: string[] = [
  "Abidjan", "Abu Dhabi", "Accra", "Addis Ababa", "Adelaide", "Algiers",
  "Almaty", "Amsterdam", "Ankara", "Antananarivo", "Athens", "Atlanta",
  "Auckland", "Baghdad", "Baku", "Bamako", "Bangkok", "Barcelona",
  "Beijing", "Beirut", "Belgrade", "Berlin", "Bogotá", "Brussels",
  "Bucharest", "Budapest", "Buenos Aires", "Cairo", "Cape Town", "Casablanca",
  "Chennai", "Chicago", "Colombo", "Conakry", "Copenhagen", "Dakar",
  "Dallas", "Dar es Salaam", "Delhi", "Dhaka", "Doha", "Dubai",
  "Dublin", "Durban", "Frankfurt", "Freetown", "Geneva", "Georgetown",
  "Guatemala City", "Guangzhou", "Hamburg", "Hanoi", "Harare", "Helsinki",
  "Ho Chi Minh City", "Hong Kong", "Houston", "Hyderabad", "Istanbul",
  "Jakarta", "Johannesburg", "Kampala", "Karachi", "Kathmandu", "Khartoum",
  "Kiev", "Kinshasa", "Kolkata", "Kuala Lumpur", "Kuwait City", "Lagos",
  "Lahore", "Lima", "Lisbon", "London", "Los Angeles", "Luanda",
  "Lusaka", "Luxembourg", "Madrid", "Managua", "Manila", "Maputo",
  "Melbourne", "Mexico City", "Miami", "Milan", "Minsk", "Mogadishu",
  "Montreal", "Moscow", "Mumbai", "Muscat", "Nairobi", "New York",
  "Niamey", "Nouakchott", "Osaka", "Oslo", "Ottawa", "Ouagadougou",
  "Panama City", "Paris", "Perth", "Prague", "Pretoria", "Quito",
  "Rabat", "Riyadh", "Rome", "San Francisco", "Santiago", "São Paulo",
  "Seoul", "Shanghai", "Singapore", "Sofia", "Stockholm", "Sydney",
  "Taipei", "Tashkent", "Tehran", "Tokyo", "Toronto", "Tripoli",
  "Tunis", "Vienna", "Warsaw", "Washington D.C.", "Yangon", "Zagreb",
  "Zurich",
];

export const WORLD_LANGUAGES: string[] = [
  "Afrikaans", "Albanian", "Amharic", "Arabic", "Armenian", "Azerbaijani",
  "Basque", "Belarusian", "Bengali", "Bosnian", "Bulgarian", "Burmese",
  "Catalan", "Chinese (Cantonese)", "Chinese (Mandarin)", "Croatian", "Czech",
  "Danish", "Dutch", "English", "Estonian", "Farsi", "Filipino",
  "Finnish", "French", "Georgian", "German", "Greek", "Gujarati",
  "Hausa", "Hebrew", "Hindi", "Hungarian", "Icelandic", "Igbo",
  "Indonesian", "Irish", "Italian", "Japanese", "Javanese", "Kannada",
  "Kazakh", "Khmer", "Korean", "Kurdish", "Kyrgyz", "Lao",
  "Latvian", "Lithuanian", "Macedonian", "Malagasy", "Malay", "Malayalam",
  "Marathi", "Mongolian", "Nepali", "Norwegian", "Oromo", "Pashto",
  "Polish", "Portuguese", "Punjabi", "Romanian", "Russian", "Serbian",
  "Sinhalese", "Slovak", "Slovenian", "Somali", "Spanish", "Swahili",
  "Swedish", "Tajik", "Tamil", "Telugu", "Thai", "Tigrinya",
  "Turkish", "Turkmen", "Ukrainian", "Urdu", "Uzbek", "Vietnamese",
  "Welsh", "Wolof", "Xhosa", "Yoruba", "Zulu",
];

// Combined city list: Nigeria first, then global (deduplicated)
export const ALL_CITIES: string[] = [
  ...NIGERIA_CITIES,
  ...WORLD_CITIES.filter((c) => !NIGERIA_CITIES.includes(c)),
];

export const DEFAULT_CITY = "Lagos";
export const DEFAULT_LANGUAGE = "English";
