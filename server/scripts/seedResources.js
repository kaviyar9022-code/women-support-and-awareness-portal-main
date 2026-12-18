import mongoose from "mongoose";
import dotenv from "dotenv";
import Resource from "../models/Resource.js";

dotenv.config();

const resources = [
  {
    title: "Protection of Women from Domestic Violence Act, 2005",
    category: "Rights",
    description: "Tamil Nadu's Social Welfare Department explains protections under the Act, including residence, economic relief, temporary child custody and compensation. Contact a Protection Officer or service provider for case-specific assistance.",
    websiteLink: "https://www.tnsocialwelfare.tn.gov.in/en/social-legislations/protection-of-womens-from-domestic-violence-act"
  },
  {
    title: "Sexual Harassment of Women at Workplace Act, 2013",
    category: "Rights",
    description: "Tamil Nadu's Social Welfare Department outlines the workplace harassment law and the roles of Internal Complaints Committees and district Local Complaints Committees.",
    websiteLink: "https://www.tnsocialwelfare.tn.gov.in/en/social-legislations/sexual-harassments-of-women-at-work-place-act"
  },
  {
    title: "Thozhi Working Women Hostels",
    category: "Scheme",
    description: "Government-backed, affordable accommodation for working women across Tamil Nadu. Check the official portal for hostel locations, availability and current application details.",
    contactNumber: "+91 94999 88009",
    websiteLink: "https://www.tnwwhcl.in/"
  },
  {
    title: "Swadhar Home (Swadhar Greh)",
    category: "Scheme",
    description: "Tamil Nadu's Social Welfare Department describes Swadhar Homes as short-stay support for women in difficult circumstances, including shelter, food, counselling, training, medical support and legal aid.",
    websiteLink: "https://www.tnsocialwelfare.tn.gov.in/en/state-resource-centre-for-women/swadhar-home"
  },
  {
    title: "Tamil Nadu Women Helpline",
    category: "Helpline",
    description: "Free, 24-hour helpline offering support and information to women affected by violence, with referrals to services such as police, One Stop Centres and hospitals.",
    contactNumber: "181",
    websiteLink: "https://whl.tnsw.in/index.html"
  },
  {
    title: "Emergency Response Support System (ERSS)",
    category: "Helpline",
    description: "India's official emergency response number for people needing immediate emergency assistance. Use the official portal to learn about the service.",
    contactNumber: "112",
    websiteLink: "https://112.gov.in/"
  },
  {
    title: "Tamil Nadu State Commission for Women",
    category: "Organization",
    description: "A statutory state commission that addresses women's rights violations and complaints, reviews protective measures and works to promote women's welfare and equality.",
    contactNumber: "044-28592750, 044-28551155",
    websiteLink: "https://www.tnsocialwelfare.tn.gov.in/en/specilisations/tamil-nadu-state-commission-for-women"
  },
  {
    title: "Sakhi One Stop Crisis Centre",
    category: "Organization",
    description: "One Stop Crisis Centres provide integrated support to women affected by violence, including access to medical assistance, legal aid, counselling, emergency response and shelter.",
    websiteLink: "https://www.tnsocialwelfare.tn.gov.in/en/state-resource-centre-for-women/one-stop-crisis-centre"
  }
];

async function seedResources() {
  if (!process.env.MONGO_URI) {
    throw new Error("Set MONGO_URI in server/.env before seeding resources");
  }

  await mongoose.connect(process.env.MONGO_URI);
  let inserted = 0;

  for (const resource of resources) {
    const result = await Resource.updateOne(
      { title: resource.title, category: resource.category },
      { $setOnInsert: resource },
      { upsert: true, runValidators: true }
    );
    inserted += result.upsertedCount;
  }

  console.log(`Resource seed complete: ${inserted} added, ${resources.length - inserted} already present.`);
}

seedResources()
  .catch((error) => {
    console.error("Resource seeding failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
