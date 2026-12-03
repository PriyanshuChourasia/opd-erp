import type { DiagnosticTest, TestCategory } from "@/types/catalog";

/**
 * SAMPLE catalogue data for the frontend prototype.
 * Test names are real diagnostic panels; prices and turnaround windows are
 * placeholders and are labelled as sample data in the UI.
 */
export const TEST_CATEGORIES: TestCategory[] = [
  { id: "general", name: "General" },
  { id: "diabetes", name: "Diabetes" },
  { id: "heart", name: "Heart" },
  { id: "thyroid", name: "Thyroid" },
  { id: "liver", name: "Liver" },
  { id: "kidney", name: "Kidney" },
  { id: "vitamins", name: "Vitamins" },
  { id: "women", name: "Women's health" },
];

export const SAMPLE_TESTS: DiagnosticTest[] = [
  {
    id: "cbc",
    slug: "cbc",
    name: "Complete Blood Count (CBC)",
    tagline: "Haemogram with differential count",
    description:
      "A complete blood count measures the cells that circulate in your blood — red cells, white cells and platelets — to give a broad picture of infection, anaemia and overall blood health.",
    parameters: 24,
    category: "general",
    conditionIds: ["anemia", "general-wellness", "allergy"],
    sampleType: "EDTA whole blood",
    reportHours: 6,
    price: 340,
    originalPrice: 620,
    homeCollection: true,
    labVisit: true,
    preparation: "No fasting required. You can book this test at any time of day.",
    markers: [
      "Haemoglobin",
      "Total leucocyte count",
      "Platelet count",
      "Red cell indices",
      "Differential count",
    ],
    faqs: [
      {
        question: "Is fasting needed for a CBC?",
        answer:
          "No. A complete blood count does not require fasting, so it can be collected at any convenient time.",
      },
      {
        question: "How is the sample collected?",
        answer:
          "A small venous blood sample is drawn into an EDTA tube, either at home or at a Sonoscan centre.",
      },
    ],
    popular: true,
  },
  {
    id: "hba1c",
    slug: "hba1c",
    name: "HbA1c — Glycated Haemoglobin",
    tagline: "Three-month average blood sugar",
    description:
      "HbA1c reflects how much glucose has attached to haemoglobin over roughly the last three months, which is why it is used to look at longer-term blood sugar trends.",
    parameters: 2,
    category: "diabetes",
    conditionIds: ["diabetes", "heart"],
    sampleType: "EDTA whole blood",
    reportHours: 6,
    price: 640,
    originalPrice: 900,
    homeCollection: true,
    labVisit: true,
    preparation:
      "No fasting required, and the test can be taken at any time of day. Continue any prescribed medication unless your clinician advises otherwise.",
    markers: ["HbA1c (%)", "Estimated average glucose"],
    faqs: [
      {
        question: "Does HbA1c replace a fasting sugar test?",
        answer:
          "They answer different questions. HbA1c looks at a three-month average, while fasting sugar captures a single point in time — clinicians often review both together.",
      },
      {
        question: "Can I take this test if I have recently been unwell?",
        answer:
          "Recent illness or a recent transfusion can affect results. Mention either to your clinician before booking.",
      },
    ],
    popular: true,
  },
  {
    id: "thyroid-profile",
    slug: "thyroid-profile",
    name: "Thyroid Profile (T3, T4, TSH)",
    tagline: "A first look at thyroid function",
    description:
      "This panel measures the two thyroid hormones together with the hormone that regulates them, giving a rounded view of how the thyroid is working.",
    parameters: 3,
    category: "thyroid",
    conditionIds: ["thyroid", "hormones", "womens-health"],
    sampleType: "Serum",
    reportHours: 8,
    price: 600,
    originalPrice: 1050,
    homeCollection: true,
    labVisit: true,
    preparation: "No fasting required. If you take thyroid medication, ask your clinician about timing.",
    markers: ["Total T3", "Total T4", "TSH"],
    faqs: [
      {
        question: "Should I take my thyroid medicine before the test?",
        answer:
          "Timing can change results, so follow your clinician's instruction. Many clinicians prefer the sample before the daily dose.",
      },
      {
        question: "Is a thyroid profile the same as TSH alone?",
        answer:
          "No. TSH alone is a screening marker, while the profile reports T3 and T4 alongside it.",
      },
    ],
    popular: true,
  },
  {
    id: "tsh",
    slug: "tsh-ultrasensitive",
    name: "TSH — Ultrasensitive",
    tagline: "Single-marker thyroid screening",
    description:
      "An ultrasensitive TSH measurement is often the first step when thyroid function is being reviewed, because it responds early to changes in thyroid hormone levels.",
    parameters: 1,
    category: "thyroid",
    conditionIds: ["thyroid", "hormones"],
    sampleType: "Serum",
    reportHours: 8,
    price: 420,
    originalPrice: 700,
    homeCollection: true,
    labVisit: true,
    preparation: "No fasting required.",
    markers: ["TSH (ultrasensitive)"],
    faqs: [
      {
        question: "When would a TSH alone be enough?",
        answer:
          "Often when thyroid function is already being monitored and only the regulating hormone needs review.",
      },
    ],
    popular: true,
  },
  {
    id: "lipid-profile",
    slug: "lipid-profile",
    name: "Lipid Profile",
    tagline: "Cholesterol and triglycerides",
    description:
      "A lipid profile reports total cholesterol, HDL, LDL, VLDL and triglycerides together, which is the set most often reviewed when heart health is being assessed.",
    parameters: 8,
    category: "heart",
    conditionIds: ["heart", "diabetes", "general-wellness"],
    sampleType: "Serum (fasting)",
    reportHours: 6,
    price: 800,
    originalPrice: 1400,
    homeCollection: true,
    labVisit: true,
    preparation: "A 9–12 hour overnight fast is usually requested. Water is fine.",
    markers: [
      "Total cholesterol",
      "HDL cholesterol",
      "LDL cholesterol",
      "VLDL cholesterol",
      "Triglycerides",
      "Cholesterol / HDL ratio",
    ],
    faqs: [
      {
        question: "Is fasting really needed?",
        answer:
          "Triglycerides are most comparable after a 9–12 hour fast, so most clinicians request one. Confirm with your clinician if you take medication.",
      },
      {
        question: "Can I drink water while fasting?",
        answer: "Yes. Plain water does not interfere with a lipid profile.",
      },
    ],
    popular: true,
  },
  {
    id: "vitamin-d",
    slug: "vitamin-d",
    name: "Vitamin D (25-OH)",
    tagline: "Vitamin D status",
    description:
      "This test measures the storage form of vitamin D, which is the marker usually reviewed when vitamin D status is being assessed.",
    parameters: 1,
    category: "vitamins",
    conditionIds: ["vitamins", "bone-joint"],
    sampleType: "Serum",
    reportHours: 24,
    price: 1400,
    originalPrice: 2200,
    homeCollection: true,
    labVisit: true,
    preparation: "No fasting required.",
    markers: ["25-hydroxy vitamin D"],
    faqs: [
      {
        question: "Do I need to stop supplements before this test?",
        answer:
          "Ask your clinician. Supplement timing can influence the result, and the right instruction depends on why the test was requested.",
      },
    ],
    popular: true,
  },
  {
    id: "vitamin-b12",
    slug: "vitamin-b12",
    name: "Vitamin B12",
    tagline: "B12 status",
    description:
      "Vitamin B12 supports nerve function and red blood cell production. This test measures the circulating level in serum.",
    parameters: 1,
    category: "vitamins",
    conditionIds: ["vitamins", "anemia"],
    sampleType: "Serum",
    reportHours: 24,
    price: 1150,
    originalPrice: 1800,
    homeCollection: true,
    labVisit: true,
    preparation: "No fasting required.",
    markers: ["Vitamin B12"],
    faqs: [
      {
        question: "Is B12 testing useful for vegetarians?",
        answer:
          "Dietary intake is one factor clinicians consider alongside symptoms, so whether testing is appropriate is a clinical decision.",
      },
    ],
    popular: true,
  },
  {
    id: "lft",
    slug: "liver-function-test",
    name: "Liver Function Test (LFT)",
    tagline: "Enzymes, proteins and bilirubin",
    description:
      "A liver function panel combines enzymes, proteins and bilirubin to describe how the liver is functioning at the time of collection.",
    parameters: 12,
    category: "liver",
    conditionIds: ["liver", "general-wellness"],
    sampleType: "Serum",
    reportHours: 8,
    price: 1050,
    originalPrice: 1750,
    homeCollection: true,
    labVisit: true,
    preparation: "A short fast may be requested. Follow the instruction shared with your booking.",
    markers: [
      "SGPT (ALT)",
      "SGOT (AST)",
      "Alkaline phosphatase",
      "Total bilirubin",
      "Direct bilirubin",
      "Total protein",
      "Albumin",
      "Globulin",
    ],
    faqs: [
      {
        question: "Can alcohol affect a liver panel?",
        answer:
          "Yes. Recent alcohol intake can raise liver enzymes, so clinicians often advise avoiding it for a short period beforehand.",
      },
    ],
    popular: true,
  },
  {
    id: "kft",
    slug: "kidney-function-test",
    name: "Kidney Function Test (KFT)",
    tagline: "Urea, creatinine and electrolytes",
    description:
      "A kidney function panel combines waste products and electrolytes to describe how the kidneys are filtering at the time of collection.",
    parameters: 10,
    category: "kidney",
    conditionIds: ["kidney", "general-wellness"],
    sampleType: "Serum",
    reportHours: 8,
    price: 980,
    originalPrice: 1600,
    homeCollection: true,
    labVisit: true,
    preparation: "No fasting required. Stay normally hydrated unless advised otherwise.",
    markers: ["Blood urea", "Serum creatinine", "Uric acid", "Sodium", "Potassium", "Chloride"],
    faqs: [
      {
        question: "Should I drink more water before this test?",
        answer:
          "Normal hydration is usually fine. Very low or very high fluid intake can affect some results, so follow your clinician's advice.",
      },
    ],
    popular: true,
  },
  {
    id: "creatinine",
    slug: "creatinine",
    name: "Serum Creatinine",
    tagline: "Single kidney marker",
    description:
      "Creatinine is a waste product cleared by the kidneys. A single measurement is often used when kidney function is being monitored.",
    parameters: 1,
    category: "kidney",
    conditionIds: ["kidney", "diabetes"],
    sampleType: "Serum",
    reportHours: 6,
    price: 320,
    originalPrice: 550,
    homeCollection: true,
    labVisit: true,
    preparation: "No fasting required.",
    markers: ["Serum creatinine"],
    faqs: [
      {
        question: "Does exercise affect creatinine?",
        answer:
          "Intense exercise can temporarily raise creatinine, so it is worth mentioning recent strenuous activity to your clinician.",
      },
    ],
    popular: false,
  },
  {
    id: "fbs",
    slug: "fasting-blood-sugar",
    name: "Fasting Blood Sugar",
    tagline: "Single-point glucose",
    description:
      "A fasting glucose measurement captures blood sugar at one point in time after an overnight fast.",
    parameters: 1,
    category: "diabetes",
    conditionIds: ["diabetes"],
    sampleType: "Fluoride plasma",
    reportHours: 6,
    price: 180,
    originalPrice: 320,
    homeCollection: true,
    labVisit: true,
    preparation: "An 8–10 hour overnight fast is usually requested. Water is fine.",
    markers: ["Fasting plasma glucose"],
    faqs: [
      {
        question: "Can I have tea or coffee while fasting?",
        answer:
          "Plain water is fine. Tea, coffee and juice break the fast and are usually avoided until the sample is collected.",
      },
    ],
    popular: true,
  },
  {
    id: "iron-studies",
    slug: "iron-studies",
    name: "Iron Studies",
    tagline: "Iron, ferritin and binding capacity",
    description:
      "An iron panel looks at circulating iron, storage iron and the proteins that transport it, which is why it is reviewed together with a blood count.",
    parameters: 4,
    category: "general",
    conditionIds: ["anemia", "womens-health"],
    sampleType: "Serum",
    reportHours: 24,
    price: 1250,
    originalPrice: 2100,
    homeCollection: true,
    labVisit: true,
    preparation: "A morning sample is often preferred. Ask your clinician about iron supplements.",
    markers: ["Serum iron", "Ferritin", "TIBC", "Transferrin saturation"],
    faqs: [
      {
        question: "Should I stop iron supplements before testing?",
        answer:
          "Supplement timing can affect results. Ask your clinician before changing anything you have been prescribed.",
      },
    ],
    popular: false,
  },
  {
    id: "crp",
    slug: "c-reactive-protein",
    name: "CRP — C-Reactive Protein",
    tagline: "Inflammation marker",
    description:
      "C-reactive protein is a marker that can rise with inflammation. It is usually interpreted alongside symptoms and other results.",
    parameters: 1,
    category: "general",
    conditionIds: ["heart", "allergy", "bone-joint"],
    sampleType: "Serum",
    reportHours: 6,
    price: 550,
    originalPrice: 900,
    homeCollection: true,
    labVisit: true,
    preparation: "No fasting required.",
    markers: ["C-reactive protein"],
    faqs: [
      {
        question: "Does a raised CRP mean I have an infection?",
        answer:
          "CRP can rise with many kinds of inflammation, not only infection, so it is interpreted with the full clinical picture.",
      },
    ],
    popular: false,
  },
  {
    id: "urine-routine",
    slug: "urine-routine-microscopy",
    name: "Urine Routine & Microscopy",
    tagline: "Physical, chemical and microscopic",
    description:
      "A routine urine examination combines a physical and chemical screen with microscopy, and is one of the most common general health tests.",
    parameters: 18,
    category: "general",
    conditionIds: ["kidney", "general-wellness", "diabetes"],
    sampleType: "Midstream urine",
    reportHours: 6,
    price: 350,
    originalPrice: 600,
    homeCollection: true,
    labVisit: true,
    preparation: "A first-morning midstream sample is usually preferred.",
    markers: ["Protein", "Glucose", "Pus cells", "Red cells", "Epithelial cells", "Specific gravity"],
    faqs: [
      {
        question: "How should the sample be collected?",
        answer:
          "A midstream sample in a clean container is standard. The booking confirmation explains the collection steps.",
      },
    ],
    popular: false,
  },
  {
    id: "amh",
    slug: "amh",
    name: "AMH — Anti-Müllerian Hormone",
    tagline: "Ovarian reserve marker",
    description:
      "AMH is a hormone measured when ovarian reserve is being reviewed. It is interpreted by a clinician alongside history and other findings.",
    parameters: 1,
    category: "women",
    conditionIds: ["womens-health", "hormones"],
    sampleType: "Serum",
    reportHours: 48,
    price: 2200,
    originalPrice: 3400,
    homeCollection: true,
    labVisit: true,
    preparation:
      "The sample can usually be taken on any day of the cycle. Follow your clinician's specific instruction.",
    markers: ["Anti-Müllerian hormone"],
    faqs: [
      {
        question: "Does the day of my cycle matter?",
        answer:
          "AMH is often interpreted as cycle-independent, but your clinician may still prefer a particular day.",
      },
    ],
    popular: false,
  },
];

export const POPULAR_TESTS = SAMPLE_TESTS.filter((test) => test.popular);
