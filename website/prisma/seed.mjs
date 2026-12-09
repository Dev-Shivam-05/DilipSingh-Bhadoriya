import { realListings } from "./real-listings.mjs";
import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();

// Real listings only — the old sample listings were removed on 2026-12-09.
const listings = realListings;

const testimonials = [
  { name: "Rameshbhai Patel", locality: "Vijalpore", service: "property", message: "અમારો પ્લોટનો સોદો ૧૫ દિવસમાં, એક પણ રૂપિયાની છુપી વાત વગર. દિલીપસિંહ ભાઈ એટલે ભરોસો.", approved: true },
  { name: "Meenaben Desai", locality: "Ramnagar", service: "documents", message: "વિધવા સહાય માટે બે વર્ષથી ધક્કા ખાતી હતી. ભાઈએ ૪૦ દિવસમાં મંજૂર કરાવી આપી — એક રૂપિયો લીધા વગર.", approved: true },
  { name: "Suresh Rathod", locality: "Lunsikui", service: "lic", message: "પિતાજીના LIC ક્લેમ વખતે અમે ભાંગી પડ્યા હતા. દિલીપસિંહ ભાઈ દરેક ઓફિસે અમારી સાથે આવ્યા. ૩ અઠવાડિયામાં ક્લેમ પાસ.", approved: true },
  { name: "Farida Shaikh", locality: "Station Road", service: "documents", message: "आधार में नाम की गलती 3 साल से अटकी थी। भाई ने एक हफ्ते में ठीक करवा दी। भगवान उन्हें सलामत रखे।", approved: true },
  { name: "Kiranbhai Tandel", locality: "Jalalpore", service: "property", message: "જમીનના ૭/૧૨માં જૂનો બોજો હતો જે અમને દેખાયો નહોતો. ભાઈએ સોદા પહેલાં પકડી પાડ્યો અને અમને લાખોના નુકસાનથી બચાવ્યા.", approved: true },
  { name: "Jayshree Naik", locality: "Vijalpore", service: "civic", message: "અમારી ગલીની સ્ટ્રીટલાઇટ ૬ મહિનાથી બંધ હતી. વોર્ડ બોર્ડ પર ફરિયાદ કરી — ૯ દિવસમાં નવી લાઇટ ચાલુ.", approved: true },
];

const sevaRequests = [
  { token: "DSB-1001", name: "Demo Request", phone: "9000000001", docType: "income-certificate", details: "Scholarship માટે", status: "done" },
  { token: "DSB-1002", name: "Demo Request", phone: "9000000002", docType: "varsai", details: "ખેતીની જમીન વારસાઈ", status: "in_progress" },
];

const civicIssues = [
  { token: "WARD-2001", name: "Jayshree Naik", phone: "9000000003", category: "streetlight", area: "Jai Shaktinagar, Lane 3", details: "Street light band chhe 2 aathvadiya thi", status: "resolved", note: "New LED fitted on 28 June." },
  { token: "WARD-2002", name: "Resident", phone: "9000000004", category: "drainage", area: "Ramnagar main road", details: "ગટર ઉભરાય છે, ચોમાસા પહેલાં સફાઈ જરૂરી", status: "in_progress", note: "Cleaning crew scheduled this week." },
  { token: "WARD-2003", name: "Resident", phone: "9000000005", category: "road", area: "Shivaji Chowk approach", details: "Potholes after rain", status: "received" },
];

async function main() {
  for (const l of listings) {
    await db.listing.upsert({ where: { slug: l.slug }, update: l, create: l });
  }
  const testimonialCount = await db.testimonial.count();
  if (testimonialCount === 0) await db.testimonial.createMany({ data: testimonials });
  for (const s of sevaRequests) {
    await db.sevaRequest.upsert({ where: { token: s.token }, update: s, create: s });
  }
  for (const c of civicIssues) {
    await db.civicIssue.upsert({ where: { token: c.token }, update: c, create: c });
  }
  console.log("Seeded:", { listings: listings.length, testimonials: testimonials.length });
}

main().finally(() => db.$disconnect());
