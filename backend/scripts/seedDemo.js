/**
 * GramSetu Demo Data Seeder
 * Seeds demo schemes and announcements for demonstration purposes.
 * Run: npm run seed-demo
 *
 * NOTE: All seeded data is marked [DEMO DATA] – for academic showcase only.
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const Scheme = require('../models/Scheme');
const Announcement = require('../models/Announcement');
const User = require('../models/User');

const DEMO_SCHEMES = [
  {
    title: '[DEMO] Pradhan Mantri Awas Yojana (Gramin)',
    category: 'Housing',
    description: 'DEMO DATA — The Pradhan Mantri Awas Yojana – Gramin (PMAY-G) aims to provide pucca houses with basic amenities to all rural households. Financial assistance is provided for construction of permanent homes with toilets, clean cooking fuel, and drinking water connections.',
    eligibility: ['Rural households that are houseless or living in kutcha/dilapidated houses (SECC data)', 'BPL families given priority', 'Families without any pucca house'],
    benefits: ['₹1.20 lakh assistance in plain areas', '₹1.30 lakh in hilly/difficult areas', 'Additional ₹12,000 for toilet (Swachh Bharat Mission)', 'MNREGA support for construction labour'],
    requiredDocuments: ['Aadhaar Card', 'Bank Passbook', 'BPL Certificate', 'Land Ownership Proof', 'Income Certificate'],
    applicationProcess: 'Apply through your Gram Panchayat office. Verification by Gram Sabha. Funds transferred directly to bank account in installments.',
    lastDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    status: 'published',
    department: 'Ministry of Rural Development',
  },
  {
    title: '[DEMO] PM Kisan Samman Nidhi Yojana',
    category: 'Agriculture',
    description: 'DEMO DATA — PM-KISAN provides income support of ₹6,000 per year to small and marginal farmer families. The amount is transferred directly to bank accounts in three equal instalments of ₹2,000 every four months.',
    eligibility: ['Small and marginal farmers with cultivable land up to 2 hectares', 'Must have valid Aadhaar card', 'Excludes government employees and income taxpayers'],
    benefits: ['₹6,000 per year in three instalments', 'Direct bank transfer (DBT)', 'No intermediary required'],
    requiredDocuments: ['Aadhaar Card', 'Land Records (Khatauni/Khasra)', 'Bank Account Details linked to Aadhaar', 'Mobile Number'],
    applicationProcess: 'Register at PM-KISAN portal (pmkisan.gov.in), nearest CSC, or Gram Panchayat office. Complete eKYC to receive instalments.',
    status: 'published',
    department: 'Ministry of Agriculture & Farmers Welfare',
  },
  {
    title: '[DEMO] Mahatma Gandhi NREGS',
    category: 'Other',
    description: 'DEMO DATA — MGNREGS guarantees 100 days of wage employment per financial year to rural households whose adult members are willing to do unskilled manual work. Unemployment allowance is paid if work is not provided within 15 days.',
    eligibility: ['Any adult member of a rural household', 'Willing to do unskilled manual work', 'Must possess a Job Card issued by Gram Panchayat'],
    benefits: ['100 days guaranteed employment per household per year', 'Unemployment allowance if work not provided in 15 days', 'Wages paid directly to bank/post office accounts', 'Work provided within 5 km of residence'],
    requiredDocuments: ['Aadhaar Card', 'Bank Account Details', 'Job Card (issued by Gram Panchayat)', 'Photograph'],
    applicationProcess: 'Apply at local Gram Panchayat with verbal or written demand for work. Job Card is issued within 15 days. Work allocated within 5 km.',
    status: 'published',
    department: 'Ministry of Rural Development',
  },
  {
    title: '[DEMO] Jal Jeevan Mission – Har Ghar Jal',
    category: 'Other',
    description: 'DEMO DATA — Jal Jeevan Mission aims to provide safe and adequate drinking water through individual household tap connections (FHTC) to every rural household. Minimum 55 litres per capita per day supply is targeted.',
    eligibility: ['All rural households without a functional piped water connection', 'Priority to SC/ST households', 'Aspirational Districts and drought-prone areas given preference'],
    benefits: ['Individual household tap connection', 'Minimum 55 litres per capita per day of safe water', 'Free connection for economically weaker sections'],
    requiredDocuments: ['Aadhaar Card', 'Residential Proof', 'Village Survey Form'],
    applicationProcess: 'Apply through the Gram Panchayat. Village Water & Sanitation Committees (VWSCs) plan and monitor. Submit as a "Water Supply Request" in GramSetu.',
    status: 'published',
    department: 'Ministry of Jal Shakti',
  },
  {
    title: '[DEMO] PM Ujjwala Yojana – Free LPG Connection',
    category: 'Women Empowerment',
    description: 'DEMO DATA — PMUY provides free LPG connections to women from BPL households to protect health and prevent deaths due to smoke from traditional cooking fuels (chulha).',
    eligibility: ['Women aged 18+ from BPL households', 'Should not already have LPG connection in household', 'SECC-2011 data or state/central BPL list eligibility'],
    benefits: ['Free LPG connection', 'One free cylinder refill', 'Financial assistance up to ₹1,600 for hot plate and cylinder'],
    requiredDocuments: ['Aadhaar Card', 'BPL Ration Card', 'Bank Account Details', 'Passport-size Photographs', 'Self-declaration of no existing LPG connection'],
    applicationProcess: 'Apply at nearest LPG distributor or Gram Panchayat. Fill Form KYC-5 and submit required documents.',
    lastDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
    status: 'published',
    department: 'Ministry of Petroleum & Natural Gas',
  },
  {
    title: '[DEMO] Ayushman Bharat – PM Jan Arogya Yojana',
    category: 'Health',
    description: 'DEMO DATA — Ayushman Bharat – PM-JAY provides health cover of ₹5 lakh per family per year for secondary and tertiary hospitalization to families identified in SECC-2011.',
    eligibility: ['Families listed in SECC-2011 database', 'Deprived rural families', 'No cap on family size or age', 'No premium to be paid by beneficiary'],
    benefits: ['₹5 lakh per family per year for hospitalization', 'Cashless treatment at empanelled hospitals', 'Pre and post-hospitalization coverage', 'Covers 1,949+ medical packages'],
    requiredDocuments: ['Aadhaar Card', 'Ration Card', 'Mobile Number', 'SECC Data Verification'],
    applicationProcess: 'Check eligibility at Jan Arogya portal or Common Service Centre. Enrol at Gram Panchayat or Ayushman Bharat kiosk.',
    status: 'published',
    department: 'Ministry of Health & Family Welfare',
  },
];

const DEMO_ANNOUNCEMENTS = [
  {
    title: '[DEMO] Gram Sabha Meeting – Monthly Review',
    category: 'Events',
    priority: 'important',
    content: 'DEMO ANNOUNCEMENT — The monthly Gram Sabha meeting is scheduled for the 15th of this month at 10:00 AM at the Panchayat Bhavan.\n\nAgenda:\n• Review of MGNREGS work progress\n• Water supply project update\n• New scheme applications review\n• Village development plan discussion\n\nAll registered voters of the village are requested to attend. Venue: Panchayat Bhavan, Main Road. Time: 10:00 AM – 1:00 PM.',
    status: 'published',
    publishedAt: new Date(),
  },
  {
    title: '[DEMO] PM Kisan – eKYC Mandatory for Next Instalment',
    category: 'Agriculture',
    priority: 'urgent',
    content: 'DEMO ANNOUNCEMENT — Farmers registered under PM Kisan Samman Nidhi Yojana must complete their eKYC to receive the upcoming instalment.\n\nHow to complete eKYC:\n1. Visit pmkisan.gov.in\n2. Click "Farmer Corner" → "eKYC"\n3. Enter Aadhaar number and OTP\n4. Alternatively, visit the Gram Panchayat office\n\nDeadline: 30 days from today. Failure to complete eKYC will result in instalment being withheld.',
    status: 'published',
    publishedAt: new Date(),
  },
  {
    title: '[DEMO] Road Repair Work – Traffic Notice',
    category: 'Infrastructure',
    priority: 'normal',
    content: 'DEMO ANNOUNCEMENT — Road re-surfacing work will be carried out on the Main Village Road from next week. During this period:\n\n• Heavy vehicles must use the alternate route via Nehru Nagar Road\n• Work hours: 8:00 AM to 6:00 PM daily\n• Expected completion: 10 days\n\nFor emergency access, contact the Panchayat office. We apologize for the inconvenience.',
    status: 'published',
    publishedAt: new Date(),
  },
  {
    title: '[DEMO] Free Health Camp – This Saturday',
    category: 'Health',
    priority: 'important',
    content: 'DEMO ANNOUNCEMENT — A free health checkup camp is being organized by the Gram Panchayat in collaboration with the District Health Department.\n\nServices available:\n• General health checkup\n• Blood pressure and blood sugar testing\n• Eye checkup\n• Ayushman Bharat card distribution\n• Child immunization\n\nDate: This Saturday | Time: 9:00 AM – 3:00 PM | Venue: Community Centre\n\nBring your Aadhaar card. No registration required.',
    status: 'published',
    publishedAt: new Date(),
  },
  {
    title: '[DEMO] Water Supply Disruption Notice',
    category: 'Emergency',
    priority: 'urgent',
    content: 'DEMO ANNOUNCEMENT — Due to pipeline maintenance work, water supply in Wards 2, 3, and 5 will be temporarily disrupted tomorrow from 8:00 AM to 4:00 PM.\n\nWater tankers will be arranged at:\n• Near Primary School\n• Hanuman Temple Chowk\n• Ward 5 Community Hall\n\nFor emergency water supply, call: Panchayat Office\nNormal supply will resume by 4:30 PM. We apologize for the inconvenience.',
    status: 'published',
    publishedAt: new Date(),
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const admin = await User.findOne({ role: 'admin' });
    if (!admin) {
      console.error('❌ No admin user found. Run: npm run create-admin first.');
      process.exit(1);
    }
    console.log(`📋 Using admin: ${admin.email}`);

    // Seed Schemes
    let schemeCount = 0;
    for (const schemeData of DEMO_SCHEMES) {
      const existing = await Scheme.findOne({ title: schemeData.title });
      if (!existing) {
        await Scheme.create({ ...schemeData, createdBy: admin._id });
        schemeCount++;
        console.log(`  ✅ Scheme: ${schemeData.title}`);
      } else {
        console.log(`  ⏭️  Already exists: ${schemeData.title}`);
      }
    }

    // Seed Announcements
    let announcementCount = 0;
    for (const annoData of DEMO_ANNOUNCEMENTS) {
      const existing = await Announcement.findOne({ title: annoData.title });
      if (!existing) {
        await Announcement.create({ ...annoData, createdBy: admin._id });
        announcementCount++;
        console.log(`  ✅ Announcement: ${annoData.title}`);
      } else {
        console.log(`  ⏭️  Already exists: ${annoData.title}`);
      }
    }

    console.log(`\n🎉 Demo seeding complete!`);
    console.log(`   Schemes added: ${schemeCount} | Announcements added: ${announcementCount}`);
    console.log(`   All demo data is marked with [DEMO] – for academic demonstration only.\n`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error.message);
    process.exit(1);
  }
}

seed();
