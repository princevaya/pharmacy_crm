import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDatabase, disconnectDatabase } from "../src/config/database.js";
import { CategoryModel } from "../src/modules/categories/category.model.js";
import { InventoryTransactionModel } from "../src/modules/inventory/inventory-transaction.model.js";
import { ProductBatchModel } from "../src/modules/inventory/product-batch.model.js";
import { ProductModel } from "../src/modules/products/product.model.js";

dotenv.config();

interface CategorySeed {
  name: string;
  slug: string;
  description: string;
  iconName: string;
  displayOrder: number;
  imageUrl: string;
  dosageForms: string[];
  packSizes: string[];
  bases: Array<{
    name: string;
    generic: string;
    strengths: string[];
    rx: boolean;
    gst: number;
  }>;
}

const BRANDS = [
  "Cipla",
  "Sun Pharma",
  "Micro Labs",
  "Dr. Reddy's",
  "Abbott",
  "Mankind",
  "Alkem",
  "Lupin",
  "Zydus",
  "GSK",
  "Torrent",
  "Himalaya",
];

const CATEGORIES: CategorySeed[] = [
  {
    name: "Pain & Fever",
    slug: "pain-fever",
    description: "Analgesics, antipyretics, and anti-inflammatory medicines.",
    iconName: "Thermometer",
    displayOrder: 1,
    imageUrl: "/images/products/medicine-strip.svg",
    dosageForms: ["Tablet", "Syrup", "Gel", "Capsule"],
    packSizes: ["10 Tablets", "15 Tablets", "60 ml Bottle", "30 g Tube"],
    bases: [
      { name: "Dolo", generic: "Paracetamol", strengths: ["500mg", "650mg", "250mg"], rx: false, gst: 12 },
      { name: "Combiflam", generic: "Ibuprofen + Paracetamol", strengths: ["400mg+325mg", "200mg+325mg"], rx: false, gst: 12 },
      { name: "Crocin Advance", generic: "Paracetamol", strengths: ["500mg", "650mg"], rx: false, gst: 12 },
      { name: "Zerodol-P", generic: "Aceclofenac + Paracetamol", strengths: ["100mg+325mg"], rx: true, gst: 12 },
      { name: "Voveran SR", generic: "Diclofenac Sodium", strengths: ["50mg", "75mg", "100mg"], rx: true, gst: 12 },
    ],
  },
  {
    name: "Antibiotics & Infection",
    slug: "antibiotics-infection",
    description: "Prescription antibacterial and antimicrobial formulations.",
    iconName: "Pill",
    displayOrder: 2,
    imageUrl: "/images/products/rx-capsule-box.svg",
    dosageForms: ["Tablet", "Capsule", "Dry Syrup"],
    packSizes: ["10 Tablets", "6 Tablets", "10 Capsules", "30 ml Bottle"],
    bases: [
      { name: "Augmentin Duo", generic: "Amoxicillin + Clavulanic Acid", strengths: ["625mg", "375mg", "1000mg"], rx: true, gst: 12 },
      { name: "Azithral", generic: "Azithromycin", strengths: ["500mg", "250mg"], rx: true, gst: 12 },
      { name: "Taxim-O", generic: "Cefixime", strengths: ["200mg", "100mg", "400mg"], rx: true, gst: 12 },
      { name: "Ciplox", generic: "Ciprofloxacin", strengths: ["500mg", "250mg"], rx: true, gst: 12 },
      { name: "Moxikind-CV", generic: "Amoxicillin + Clavulanate", strengths: ["625mg", "375mg"], rx: true, gst: 12 },
    ],
  },
  {
    name: "Diabetes Care",
    slug: "diabetes-care",
    description: "Oral hypoglycemics, glucose monitoring, and diabetic support.",
    iconName: "Activity",
    displayOrder: 3,
    imageUrl: "/images/products/medicine-strip.svg",
    dosageForms: ["Tablet", "SR Tablet"],
    packSizes: ["10 Tablets", "15 Tablets", "30 Tablets"],
    bases: [
      { name: "Glycomet-GP", generic: "Glimepiride + Metformin", strengths: ["1mg+500mg", "2mg+500mg"], rx: true, gst: 5 },
      { name: "Janumet", generic: "Sitagliptin + Metformin", strengths: ["50mg+500mg", "50mg+1000mg"], rx: true, gst: 5 },
      { name: "Galvus Met", generic: "Vildagliptin + Metformin", strengths: ["50mg+500mg", "50mg+850mg"], rx: true, gst: 5 },
      { name: "Gluconorm SR", generic: "Metformin Hydrochloride", strengths: ["500mg", "850mg", "1000mg"], rx: true, gst: 5 },
      { name: "Forxiga", generic: "Dapagliflozin", strengths: ["10mg", "5mg"], rx: true, gst: 5 },
    ],
  },
  {
    name: "Cardiac & Blood Pressure",
    slug: "cardiac-bp",
    description: "Hypertension, cholesterol, and cardiovascular management.",
    iconName: "HeartPulse",
    displayOrder: 4,
    imageUrl: "/images/products/medicine-strip.svg",
    dosageForms: ["Tablet", "Capsule"],
    packSizes: ["10 Tablets", "15 Tablets", "30 Tablets"],
    bases: [
      { name: "Telma", generic: "Telmisartan", strengths: ["40mg", "20mg", "80mg"], rx: true, gst: 12 },
      { name: "Amlokind-AT", generic: "Amlodipine + Atenolol", strengths: ["5mg+50mg", "5mg+25mg"], rx: true, gst: 12 },
      { name: "Atorva", generic: "Atorvastatin", strengths: ["10mg", "20mg", "40mg"], rx: true, gst: 12 },
      { name: "Ecosprin", generic: "Aspirin", strengths: ["75mg", "150mg"], rx: true, gst: 12 },
      { name: "Concor", generic: "Bisoprolol", strengths: ["2.5mg", "5mg"], rx: true, gst: 12 },
    ],
  },
  {
    name: "Digestive & Gut Health",
    slug: "digestive-gut",
    description: "Antacids, PPIs, probiotics, and digestive enzymes.",
    iconName: "Sparkles",
    displayOrder: 5,
    imageUrl: "/images/products/syrup-bottle.svg",
    dosageForms: ["Capsule", "Tablet", "Syrup", "Suspension"],
    packSizes: ["15 Capsules", "10 Tablets", "170 ml Bottle", "200 ml Bottle"],
    bases: [
      { name: "Pan-D", generic: "Pantoprazole + Domperidone", strengths: ["40mg+30mg"], rx: false, gst: 12 },
      { name: "Omez", generic: "Omeprazole", strengths: ["20mg", "40mg"], rx: false, gst: 12 },
      { name: "Digene", generic: "Magnesium Hydroxide + Simethicone", strengths: ["200ml", "450ml"], rx: false, gst: 12 },
      { name: "Econorm", generic: "Saccharomyces boulardii", strengths: ["250mg"], rx: false, gst: 12 },
      { name: "Cremaffin", generic: "Milk of Magnesia + Liquid Paraffin", strengths: ["225ml", "450ml"], rx: false, gst: 12 },
    ],
  },
  {
    name: "Vitamins & Supplements",
    slug: "vitamins-supplements",
    description: "Daily multivitamins, calcium, iron, and immunity boosters.",
    iconName: "Sun",
    displayOrder: 6,
    imageUrl: "/images/products/vitamin-bottle.svg",
    dosageForms: ["Tablet", "Capsule", "Softgel", "Syrup"],
    packSizes: ["15 Tablets", "30 Capsules", "60 Tablets", "200 ml Bottle"],
    bases: [
      { name: "Becosules", generic: "B-Complex + Vitamin C", strengths: ["Standard", "Z"], rx: false, gst: 18 },
      { name: "Shelcal", generic: "Calcium + Vitamin D3", strengths: ["500mg", "250mg"], rx: false, gst: 12 },
      { name: "Neurobion Forte", generic: "Vitamin B1 + B6 + B12", strengths: ["Forte"], rx: false, gst: 12 },
      { name: "Limcee", generic: "Ascorbic Acid (Vitamin C)", strengths: ["500mg"], rx: false, gst: 12 },
      { name: "Supradyn Daily", generic: "Multivitamins + Minerals", strengths: ["Daily"], rx: false, gst: 18 },
    ],
  },
  {
    name: "Cold, Cough & Allergy",
    slug: "cold-cough-allergy",
    description: "Antihistamines, cough syrups, nasal sprays, and decongestants.",
    iconName: "Wind",
    displayOrder: 7,
    imageUrl: "/images/products/syrup-bottle.svg",
    dosageForms: ["Syrup", "Tablet", "Nasal Spray"],
    packSizes: ["100 ml Bottle", "10 Tablets", "15 ml Spray"],
    bases: [
      { name: "Montair LC", generic: "Montelukast + Levocetirizine", strengths: ["10mg+5mg"], rx: true, gst: 12 },
      { name: "Benadryl", generic: "Diphenhydramine + Ammonium Chloride", strengths: ["100ml", "150ml"], rx: false, gst: 12 },
      { name: "Allegra", generic: "Fexofenadine", strengths: ["120mg", "180mg"], rx: false, gst: 12 },
      { name: "Otrivin Oxy", generic: "Oxymetazoline", strengths: ["0.05%"], rx: false, gst: 12 },
      { name: "Grilinctus", generic: "Dextromethorphan + Chlorpheniramine", strengths: ["100ml"], rx: false, gst: 12 },
    ],
  },
  {
    name: "Skin & Dermatology",
    slug: "skin-dermatology",
    description: "Topical creams, antifungals, cleansers, and medicated lotions.",
    iconName: "Droplet",
    displayOrder: 8,
    imageUrl: "/images/products/cream-tube.svg",
    dosageForms: ["Cream", "Ointment", "Gel", "Lotion"],
    packSizes: ["15 g Tube", "30 g Tube", "50 g Tube", "100 ml Bottle"],
    bases: [
      { name: "Candid", generic: "Clotrimazole", strengths: ["1%"], rx: false, gst: 12 },
      { name: "Betnovate-N", generic: "Betamethasone + Neomycin", strengths: ["20g", "30g"], rx: true, gst: 12 },
      { name: "T-Bact", generic: "Mupirocin", strengths: ["2%"], rx: true, gst: 12 },
      { name: "Lulifin", generic: "Luliconazole", strengths: ["1%"], rx: true, gst: 12 },
      { name: "Venusia Max", generic: "Intensive Moisturizing Cream", strengths: ["150g"], rx: false, gst: 18 },
    ],
  },
  {
    name: "Eye & Ear Care",
    slug: "eye-ear-care",
    description: "Lubricating eye drops, ophthalmic solutions, and ear drops.",
    iconName: "Eye",
    displayOrder: 9,
    imageUrl: "/images/products/pump-dispenser.svg",
    dosageForms: ["Eye Drops", "Ear Drops"],
    packSizes: ["10 ml Dropper", "5 ml Dropper", "15 ml Dropper"],
    bases: [
      { name: "Refresh Tears", generic: "Carboxymethylcellulose", strengths: ["0.5%", "1%"], rx: false, gst: 12 },
      { name: "Moxicip", generic: "Moxifloxacin Ophthalmic", strengths: ["0.5%"], rx: true, gst: 12 },
      { name: "Ciplox Eye/Ear", generic: "Ciprofloxacin Drops", strengths: ["0.3%"], rx: true, gst: 12 },
      { name: "Clearwax", generic: "Paradichlorobenzene + Benzocaine", strengths: ["10ml"], rx: false, gst: 12 },
      { name: "Systane Ultra", generic: "Polyethylene Glycol + Propylene Glycol", strengths: ["10ml"], rx: false, gst: 12 },
    ],
  },
  {
    name: "First Aid & Surgical",
    slug: "first-aid-surgical",
    description: "Antiseptics, bandages, wound dressings, and medical devices.",
    iconName: "Cross",
    displayOrder: 10,
    imageUrl: "/images/products/first-aid-box.svg",
    dosageForms: ["Solution", "Ointment", "Dressing", "Device"],
    packSizes: ["100 ml Bottle", "15 g Tube", "Box of 100", "1 Unit"],
    bases: [
      { name: "Betadine", generic: "Povidone-Iodine", strengths: ["5%", "10%"], rx: false, gst: 12 },
      { name: "Savlon Antiseptic", generic: "Chlorhexidine + Cetrimide", strengths: ["100ml", "500ml"], rx: false, gst: 12 },
      { name: "Hansaplast Washproof", generic: "Adhesive Bandage", strengths: ["Pack of 20", "Pack of 100"], rx: false, gst: 12 },
      { name: "Soframycin", generic: "Framycetin Skin Cream", strengths: ["30g", "100g"], rx: false, gst: 12 },
      { name: "Dr. Morepen BP Monitor", generic: "Digital Sphygmomanometer", strengths: ["BP-02"], rx: false, gst: 18 },
    ],
  },
  {
    name: "Baby & Mother Care",
    slug: "baby-mother-care",
    description: "Pediatric drops, oral rehydration, baby skin care, and prenatal care.",
    iconName: "Baby",
    displayOrder: 11,
    imageUrl: "/images/products/supplement-jar.svg",
    dosageForms: ["Drops", "Powder", "Cream", "Lotion"],
    packSizes: ["15 ml Dropper", "21 g Sachet", "50 g Tube", "200 ml Bottle"],
    bases: [
      { name: "Colicaid", generic: "Simethicone + Dill Oil", strengths: ["15ml", "30ml"], rx: false, gst: 12 },
      { name: "Electral ORS", generic: "WHO Oral Rehydration Salts", strengths: ["21.8g", "4.4g"], rx: false, gst: 5 },
      { name: "Nasoclear Baby", generic: "Sodium Chloride Nasal Drops", strengths: ["0.65%"], rx: false, gst: 12 },
      { name: "Sebamed Baby Rash", generic: "Panthenol + Zinc Oxide", strengths: ["50ml", "100ml"], rx: false, gst: 18 },
      { name: "Folvite", generic: "Folic Acid", strengths: ["5mg"], rx: false, gst: 12 },
    ],
  },
  {
    name: "Ayurvedic & Herbal",
    slug: "ayurvedic-herbal",
    description: "Traditional herbal formulations, tonics, and wellness supplements.",
    iconName: "Leaf",
    displayOrder: 12,
    imageUrl: "/images/products/supplement-jar.svg",
    dosageForms: ["Tablet", "Syrup", "Churna", "Capsule"],
    packSizes: ["60 Tablets", "200 ml Bottle", "100 g Jar", "500 g Jar"],
    bases: [
      { name: "Liv.52", generic: "Caper Bush + Chicory Extract", strengths: ["DS", "100s"], rx: false, gst: 12 },
      { name: "Chyawanprash", generic: "Amla & Herbal Rasayana", strengths: ["500g", "1kg"], rx: false, gst: 12 },
      { name: "Ashwagandha", generic: "Withania somnifera", strengths: ["250mg", "500mg"], rx: false, gst: 12 },
      { name: "Triphala", generic: "Amalaki + Bibhitaki + Haritaki", strengths: ["60 Tabs", "100g"], rx: false, gst: 12 },
      { name: "Septilin", generic: "Guggulu + Guduchi Herbal", strengths: ["60 Tabs", "200ml"], rx: false, gst: 12 },
    ],
  },
];

const PRODUCTS_PER_CATEGORY = 200; // 12 * 200 = 2,400 mock medicines

async function run() {
  await connectDatabase();

  const categoryIdBySlug = new Map<string, mongoose.Types.ObjectId>();
  for (const cat of CATEGORIES) {
    const doc = await CategoryModel.findOneAndUpdate(
      { slug: cat.slug },
      {
        $setOnInsert: {
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          iconName: cat.iconName,
          imageUrl: cat.imageUrl,
          displayOrder: cat.displayOrder,
          isActive: true,
        },
      },
      { upsert: true, new: true }
    );
    categoryIdBySlug.set(cat.slug, doc._id);
  }

  const now = new Date();
  const dayMs = 86400 * 1000;
  let globalIdx = 0;

  const productDocs: Array<Record<string, unknown>> = [];
  const batchDocs: Array<Record<string, unknown>> = [];
  const txDocs: Array<Record<string, unknown>> = [];

  for (const cat of CATEGORIES) {
    const categoryId = categoryIdBySlug.get(cat.slug)!;

    for (let i = 0; i < PRODUCTS_PER_CATEGORY; i += 1) {
      globalIdx += 1;
      const base = cat.bases[i % cat.bases.length]!;
      const strength = base.strengths[i % base.strengths.length]!;
      const brand = BRANDS[(i + globalIdx) % BRANDS.length]!;
      const dosageForm = cat.dosageForms[i % cat.dosageForms.length]!;
      const packSize = cat.packSizes[i % cat.packSizes.length]!;
      const variantNum = Math.floor(i / cat.bases.length) + 1;

      const sku = `KM-MOCK-${String(globalIdx).padStart(4, "0")}`;
      const productName = `${base.name} ${strength} ${dosageForm} (${brand} #${variantNum})`;
      const slug = `${cat.slug}-${base.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${globalIdx}`;

      const mrp = 30 + ((globalIdx * 17) % 620);
      const discountPercent = 5 + ((globalIdx * 3) % 16);
      const price = Number((mrp * (1 - discountPercent / 100)).toFixed(2));
      const purchasePrice = Number((price * 0.68).toFixed(2));

      // ~5% out of stock (0), ~5% low stock (3..8), ~90% healthy stock (20..120)
      let stock = 20 + ((globalIdx * 13) % 101);
      if (globalIdx % 20 === 0) stock = 0;
      else if (globalIdx % 20 === 1) stock = 3 + (globalIdx % 6);

      // Mix expiry horizons for realistic dashboard alerts
      let expiryDays = 180 + ((globalIdx * 29) % 540);
      if (globalIdx % 50 === 2) expiryDays = 15; // Expiring <= 30d
      else if (globalIdx % 50 === 3) expiryDays = 45; // Expiring 31-60d

      const productId = new mongoose.Types.ObjectId();

      productDocs.push({
        _id: productId,
        sku,
        name: productName,
        genericName: base.generic,
        slug,
        brand,
        manufacturer: `${brand} Pharmaceuticals Ltd.`,
        categoryId,
        description: `${productName} containing ${base.generic} (${strength}) in ${packSize} pack for ${cat.name.toLowerCase()}.`,
        composition: `${base.generic} ${strength}`,
        strength,
        dosageForm,
        packSize,
        usageInfo: "Use as directed by a registered medical practitioner.",
        purchasePrice,
        mrp,
        price,
        discountPercent,
        gstPercent: base.gst,
        stock,
        minStockAlert: 10,
        requiresPrescription: base.rx,
        isPopular: globalIdx % 7 === 0,
        isBestseller: globalIdx % 11 === 0,
        isFeatured: globalIdx % 13 === 0,
        showOnHomepage: globalIdx <= 24,
        isActive: true,
        imageUrl: cat.imageUrl,
        galleryUrls: [cat.imageUrl],
      });

      if (stock > 0) {
        const batchId = new mongoose.Types.ObjectId();
        batchDocs.push({
          _id: batchId,
          productId,
          batchNumber: `MOCK-B-${String(globalIdx).padStart(4, "0")}`,
          expiryDate: new Date(now.getTime() + expiryDays * dayMs),
          purchasePrice,
          quantityReceived: stock,
          quantityAvailable: stock,
          isActive: true,
          receivedAt: now,
          notes: "Initial mock seed batch",
        });

        txDocs.push({
          productId,
          batchId,
          transactionType: "STOCK_IN",
          previousQuantity: 0,
          quantityDelta: stock,
          newQuantity: stock,
          reason: `Initial mock seed for ${sku}`,
          referenceId: batchId.toString(),
          adminUserId: null,
          adminUserName: "Catalog Mock Seeder",
        });
      }
    }
  }

  // Skip already-seeded SKUs so re-running is safe
  const existingSkus = new Set(
    (
      await ProductModel.find({
        sku: { $regex: /^KM-MOCK-/ },
      })
        .select("sku")
        .lean()
    ).map((p) => p.sku)
  );

  const newProducts = productDocs.filter(
    (p) => !existingSkus.has(String(p.sku))
  );
  const newProductIds = new Set(newProducts.map((p) => String(p._id)));
  const newBatches = batchDocs.filter((b) => newProductIds.has(String(b.productId)));
  const newTxs = txDocs.filter((t) => newProductIds.has(String(t.productId)));

  if (newProducts.length > 0) {
    await ProductModel.insertMany(newProducts, { ordered: false });
  }
  if (newBatches.length > 0) {
    await ProductBatchModel.insertMany(newBatches, { ordered: false });
  }
  if (newTxs.length > 0) {
    await InventoryTransactionModel.insertMany(newTxs, { ordered: false });
  }

  const [totalCategories, totalProducts, totalBatches] = await Promise.all([
    CategoryModel.countDocuments({}),
    ProductModel.countDocuments({}),
    ProductBatchModel.countDocuments({}),
  ]);

  console.log(
    JSON.stringify(
      {
        SEED_COMPLETE: true,
        insertedProducts: newProducts.length,
        insertedBatches: newBatches.length,
        totalCategories,
        totalProducts,
        totalBatches,
      },
      null,
      2
    )
  );
}

run()
  .catch((err) => {
    console.error("Mock catalog seed failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
