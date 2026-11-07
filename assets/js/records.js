/* =====================================================================
   SafeDeed — DEMO RECORD STORE
   Stands in for what Bhoomi (RTC + mutation register), Kaveri (deeds + EC),
   the survey department and eCourts would return for a plot. The check
   engine (checks.js) reads ONLY these structured fields — no verdicts or
   findings are written here; they are computed.

   All names, survey numbers, deeds and cases are FABRICATED for the demo.
   Instruments: ancestral · grant · inam · sale · gift · partition · release
                inheritance · layout_release · panchayat_entry · unregistered
   ===================================================================== */
(function (global) {

  const PLOTS = [
    /* ---------------- Bengaluru North ---------------- */
    {
      id: "SD-BLR-3204", slug: "clean", survey_number: "32/4", district: "Bengaluru North", taluk: "Devanahalli",
      village: "Sadahalli", size_acres: 1.2, land_use: "Converted — residential", seller: "Manjunath H. R.", intent: "residential",
      rtc: { holders: ["Manjunath H. R."], class: "converted", extent_acres: 1.2, khata: "A" },
      conversion: { year: 2019, status: "valid" },
      chain: [
        { owner: "Byrappa", from: 1962, to: 2001, instrument: "ancestral", mutated: true },
        { owner: "Manjunath H. R.", from: 2001, to: null, instrument: "sale", registered: true, mutated: true, doc: "DVN-1-04412-2001" }
      ],
      ec: [],
      survey: { record_extent: 1.2, sketch_extent: 1.2, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-BLR-0022", slug: "clean-layout-site", survey_number: "22 (Site 14)", district: "Bengaluru North", taluk: "Nelamangala",
      village: "Sompura", size_acres: 0.06, land_use: "Residential site", seller: "S. Anitha", intent: "residential",
      rtc: { holders: ["S. Anitha"], class: "site", extent_acres: 0.06, khata: "A" },
      conversion: { year: 2011, status: "valid" },
      layout: { approved: true, authority: "BMRDA" },
      chain: [
        { owner: "Sompura Layout developer", from: 2011, to: 2016, instrument: "layout_release", registered: true, mutated: true, doc: "NML-1-02210-2011" },
        { owner: "S. Anitha", from: 2016, to: null, instrument: "sale", registered: true, mutated: true, doc: "NML-1-05931-2016" }
      ],
      ec: [],
      survey: { record_extent: 0.06, sketch_extent: 0.06, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-BLR-5801", slug: "clean-recent-purchase", survey_number: "58/1", district: "Bengaluru North", taluk: "Doddaballapura",
      village: "Rajanukunte", size_acres: 1.5, land_use: "Converted — residential", seller: "Farhan Q.", intent: "residential",
      rtc: { holders: ["Farhan Q."], class: "converted", extent_acres: 1.5, khata: "A" },
      conversion: { year: 2012, status: "valid" },
      chain: [
        { owner: "Krishnamurthy", from: 1998, to: 2016, instrument: "sale", registered: true, mutated: true, doc: "DBP-1-00714-1998" },
        { owner: "Farhan Q.", from: 2016, to: null, instrument: "sale", registered: true, mutated: true, doc: "DBP-1-03390-2016" }
      ],
      ec: [],
      survey: { record_extent: 1.5, sketch_extent: 1.5, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-BLR-0033", slug: "name-mismatch", survey_number: "33", district: "Bengaluru North", taluk: "Nelamangala",
      village: "Nelamangala", size_acres: 1.0, land_use: "Agricultural", seller: "Muniraju", intent: "agricultural",
      rtc: { holders: ["Muniraju"], class: "agricultural", extent_acres: 1.0 },
      chain: [
        { owner: "Lakshmi Narayana", from: 1988, to: 2007, instrument: "sale", registered: true, mutated: true, doc: "NML-1-00388-1988" },
        { owner: "Muniraj", from: 2007, to: null, instrument: "sale", registered: true, mutated: true, doc: "NML-1-02847-2007" }
      ],
      ec: [],
      survey: { record_extent: 1.0, sketch_extent: 1.0, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-BLR-9003", slug: "no-11e", survey_number: "90/3 (part)", district: "Bengaluru North", taluk: "Nelamangala",
      village: "Sompura", size_acres: 0.5, land_use: "Agricultural", seller: "Byrareddy", intent: "agricultural",
      rtc: { holders: ["Byrareddy"], class: "agricultural", extent_acres: 2.0 },
      chain: [
        { owner: "Byrareddy", from: 1993, to: null, instrument: "sale", registered: true, mutated: true, doc: "NML-1-01152-1993" }
      ],
      ec: [],
      survey: { record_extent: 2.0, sketch_extent: 2.0, has_11e: false, part_sale: true, sale_extent: 0.5, encroach_acres: 0 }
    },
    {
      id: "SD-BLR-7104", slug: "khata-not-transferred", survey_number: "71/4", district: "Bengaluru North", taluk: "Hoskote",
      village: "Hoskote", size_acres: 1.6, land_use: "Agricultural", seller: "Ashwathamma", intent: "agricultural",
      rtc: { holders: ["Narayanaswamy"], class: "agricultural", extent_acres: 1.6 },
      chain: [
        { owner: "Narayanaswamy", from: 1996, to: 2013, instrument: "sale", registered: true, mutated: true, doc: "HSK-1-00961-1996" },
        { owner: "Ashwathamma", from: 2013, to: null, instrument: "sale", registered: true, mutated: false, doc: "HSK-1-04120-2013" }
      ],
      ec: [],
      survey: { record_extent: 1.6, sketch_extent: 1.6, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-BLR-0077", slug: "double-registration", survey_number: "77", district: "Bengaluru North", taluk: "Hoskote",
      village: "Hoskote", size_acres: 2.1, land_use: "Agricultural", seller: "H. Naveen", intent: "agricultural",
      rtc: { holders: ["H. Naveen"], class: "agricultural", extent_acres: 2.1 },
      chain: [
        { owner: "Chikkegowda", from: 1979, to: 2018, instrument: "ancestral", mutated: true },
        { owner: "Rajappa", from: 2018, to: 2020, instrument: "sale", registered: true, mutated: true, doc: "HSK-1-02218-2018", line: "A" },
        { owner: "H. Naveen", from: 2020, to: null, instrument: "sale", registered: true, mutated: true, doc: "HSK-1-01930-2020", line: "A" },
        { owner: "Shivanna", from: 2019, to: 2021, instrument: "sale", registered: true, mutated: false, doc: "HSK-1-03377-2019", line: "B" },
        { owner: "S. Deepa", from: 2021, to: null, instrument: "sale", registered: true, mutated: false, doc: "HSK-1-00415-2021", line: "B" }
      ],
      ec: [
        { kind: "competing_deed", desc: "Second registered sale deed for the same survey number", holder: "S. Deepa", year: 2021, state: "active" }
      ],
      survey: { record_extent: 2.1, sketch_extent: 2.1, has_11e: true, encroach_acres: 0, possession_disputed: true }
    },
    {
      id: "SD-BLR-2103", slug: "nhai-corridor", survey_number: "21/3", district: "Bengaluru North", taluk: "Nelamangala",
      village: "Nelamangala", size_acres: 1.3, land_use: "Agricultural", seller: "B. Lokesh", intent: "agricultural",
      rtc: { holders: ["B. Lokesh"], class: "agricultural", extent_acres: 1.3 },
      chain: [
        { owner: "B. Lokesh", from: 2005, to: null, instrument: "sale", registered: true, mutated: true, doc: "NML-1-03018-2005" }
      ],
      notices: [{ kind: "acquisition", authority: "NHAI", act: "National Highways Act, s.3A / 3D", stage: "3D published", year: 2024, acres: 0.35 }],
      ec: [
        { kind: "acquisition", desc: "Road-widening acquisition of the frontage strip (~0.35 acre)", holder: "National Highways Authority of India", year: 2024, state: "active" }
      ],
      survey: { record_extent: 1.3, sketch_extent: 1.3, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-BLR-1201", slug: "fabricated-mother-deed", survey_number: "12/1", district: "Bengaluru North", taluk: "Devanahalli",
      village: "Devanahalli", size_acres: 2.4, land_use: "Agricultural", seller: "Sunrise Estates", intent: "residential",
      rtc: { holders: ["Sunrise Estates"], class: "agricultural", extent_acres: 2.4 },
      conversion: { year: 2018, status: "not_on_record" },
      chain: [
        { owner: "Original grantee (per deed recital)", from: 1971, to: 2004, instrument: "sale", registered: true, mutated: false, doc: "DVN-1-00871-1971" },
        { owner: "K. Venkatappa", from: 2004, to: 2017, instrument: "sale", registered: true, mutated: true, doc: "DVN-1-01266-2004" },
        { owner: "Sunrise Estates", from: 2017, to: null, instrument: "sale", registered: true, mutated: true, doc: "DVN-1-05504-2017" }
      ],
      ec: [],
      survey: { record_extent: 2.4, sketch_extent: 2.4, has_11e: true, encroach_acres: 0, possession_disputed: true }
    },

    /* ---------------- Bengaluru Urban ---------------- */
    {
      id: "SD-BLR-4502", slug: "inherited", survey_number: "45/2", district: "Bengaluru Urban", taluk: "Anekal",
      village: "Sarjapura", size_acres: 1.8, land_use: "Agricultural", seller: "Lakshmamma K.", intent: "agricultural",
      rtc: { holders: ["Lakshmamma K."], class: "agricultural", extent_acres: 1.8 },
      chain: [
        { owner: "Kempegowda", from: 1978, to: 2015, instrument: "sale", registered: true, mutated: true, doc: "ANK-1-00472-1978" },
        { owner: "Three sons of Kempegowda (heirs)", from: 2015, to: 2018, instrument: "inheritance", mutated: true, mutation_year: 2018 },
        { owner: "Lakshmamma K.", from: 2018, to: null, instrument: "release", registered: true, mutated: true, doc: "ANK-1-06112-2018" }
      ],
      ec: [
        { kind: "charge", desc: "Charge in favour of a cooperative society", holder: "Sarjapura PACS", year: 2014, state: "cleared_pending" }
      ],
      survey: { record_extent: 1.8, sketch_extent: 1.8, has_11e: true, encroach_acres: 0, buffer: { type: "rajakaluve", acres: 0.08 } }
    },
    {
      id: "SD-BLR-1204", slug: "b-khata", survey_number: "12/4A", district: "Bengaluru Urban", taluk: "Bengaluru East",
      village: "Kadugodi", size_acres: 0.09, land_use: "Residential site", seller: "Prakash Rao", intent: "residential",
      rtc: { holders: ["Prakash Rao"], class: "site", extent_acres: 0.09, khata: "B" },
      conversion: { year: 2006, status: "valid" },
      layout: { approved: false, authority: null },
      chain: [
        { owner: "Revenue-layout developer", from: 2006, to: 2013, instrument: "layout_release", registered: true, mutated: true, doc: "KRP-1-00930-2006" },
        { owner: "Prakash Rao", from: 2013, to: null, instrument: "sale", registered: true, mutated: true, doc: "KRP-1-04471-2013" }
      ],
      ec: [],
      survey: { record_extent: 0.09, sketch_extent: 0.09, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-BLR-8806", slug: "akrama-sakrama", survey_number: "88/6", district: "Bengaluru Urban", taluk: "Yelahanka",
      village: "Yelahanka", size_acres: 0.11, land_use: "Residential, with a building", seller: "R. Sudha", intent: "residential",
      rtc: { holders: ["R. Sudha"], class: "site", extent_acres: 0.11, khata: "A" },
      conversion: { year: 1992, status: "valid" },
      layout: { approved: true, authority: "BDA" },
      structure: { deviation: true, detail: "setbacks short and one unsanctioned floor", regularisation: "Akrama-Sakrama application pending" },
      chain: [
        { owner: "K. Ramaiah", from: 1994, to: 2009, instrument: "sale", registered: true, mutated: true, doc: "YLK-1-00214-1994" },
        { owner: "R. Sudha", from: 2009, to: null, instrument: "sale", registered: true, mutated: true, doc: "YLK-1-03308-2009" }
      ],
      ec: [],
      survey: { record_extent: 0.11, sketch_extent: 0.11, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-BLR-6102", slug: "gpa-seller", survey_number: "61/2", district: "Bengaluru Urban", taluk: "Anekal",
      village: "Attibele", size_acres: 2.0, land_use: "Agricultural", seller: "S. Kumar", intent: "agricultural",
      seller_capacity: { type: "gpa", registered: true, year: 2019 },
      rtc: { holders: ["Anand Rao"], class: "agricultural", extent_acres: 2.0 },
      chain: [
        { owner: "Anand Rao", from: 2004, to: null, instrument: "sale", registered: true, mutated: true, doc: "ANK-1-02019-2004" }
      ],
      ec: [],
      survey: { record_extent: 2.0, sketch_extent: 2.0, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-BLR-5502", slug: "lake-buffer", survey_number: "55/2", district: "Bengaluru Urban", taluk: "Bengaluru East",
      village: "Varthur", size_acres: 1.1, land_use: "Agricultural", seller: "H. Venkatesh", intent: "agricultural",
      rtc: { holders: ["H. Venkatesh"], class: "agricultural", extent_acres: 1.1 },
      chain: [
        { owner: "Venkataramana", from: 1990, to: 2008, instrument: "sale", registered: true, mutated: true, doc: "KRP-1-00655-1990" },
        { owner: "H. Venkatesh", from: 2008, to: null, instrument: "gift", registered: true, mutated: true, doc: "KRP-1-02790-2008" }
      ],
      ec: [],
      survey: { record_extent: 1.1, sketch_extent: 1.1, has_11e: true, encroach_acres: 0, buffer: { type: "lake", name: "Varthur Lake", acres: 0.2 } }
    },
    {
      id: "SD-BLR-0088", slug: "high-risk", survey_number: "88", district: "Bengaluru Urban", taluk: "Anekal",
      village: "Attibele", size_acres: 3.2, land_use: "Agricultural, advertised as house sites", seller: "GreenAcres Developers", intent: "residential",
      rtc: { holders: ["GreenAcres Developers"], class: "granted", extent_acres: 3.2 },
      grant: { year: 1974, bar_years: 15, scheme: "Darkhast grant to a Scheduled Caste family" },
      chain: [
        { owner: "Muniyappa", from: 1974, to: 1985, instrument: "grant", mutated: true },
        { owner: "Yellappa", from: 1985, to: 2009, instrument: "sale", registered: true, mutated: true, doc: "ANK-1-00318-1985" },
        { owner: "GreenAcres Developers", from: 2009, to: null, instrument: "sale", registered: true, mutated: true, doc: "ANK-1-05817-2009" }
      ],
      ec: [
        { kind: "charge", desc: "Registered charge on the plot", holder: "Third party (per Kaveri EC)", year: 2016, state: "active" },
        { kind: "lis_pendens", desc: "Lis pendens recorded for O.S. 512/2021", holder: "Senior Civil Judge, Anekal", year: 2021, state: "active" }
      ],
      survey: { record_extent: 3.2, sketch_extent: 3.2, has_11e: true, encroach_acres: 0.3, buffer: { type: "tank", acres: 0.15 } }
    },
    {
      id: "SD-BLR-0008", slug: "e-swathu-revenue-site", survey_number: "Gramthana Site 8", district: "Bengaluru Urban", taluk: "Anekal",
      village: "Sarjapura", size_acres: 0.05, land_use: "Village site (panchayat record only)", seller: "Narasimhaiah", intent: "residential",
      rtc: null,
      gramthana: { doc: "Gram panchayat e-swathu Form 9 / 11" },
      chain: [
        { owner: "Narasimhaiah", from: 2015, to: null, instrument: "panchayat_entry", registered: false, mutated: false }
      ],
      ec: [],
      survey: { record_extent: null, sketch_extent: null, has_11e: false, encroach_acres: 0, layout_missing: true }
    },
    {
      id: "SD-BLR-4902", slug: "court-attachment", survey_number: "49/2", district: "Bengaluru Urban", taluk: "Anekal",
      village: "Anekal", size_acres: 1.7, land_use: "Agricultural", seller: "A. D'Souza", intent: "agricultural",
      rtc: { holders: ["A. D'Souza"], class: "agricultural", extent_acres: 1.7 },
      chain: [
        { owner: "A. D'Souza", from: 2001, to: null, instrument: "sale", registered: true, mutated: true, doc: "ANK-1-01577-2001" }
      ],
      ec: [
        { kind: "attachment", desc: "Attachment before judgment — transfer restrained", holder: "City Civil Court, Bengaluru", year: 2023, state: "active" }
      ],
      survey: { record_extent: 1.7, sketch_extent: 1.7, has_11e: true, encroach_acres: 0 }
    },

    /* ---------------- Bengaluru South ---------------- */
    {
      id: "SD-RMN-1453", slug: "clean-partition", survey_number: "145/3", district: "Bengaluru South", taluk: "Kanakapura",
      village: "Harohalli", size_acres: 2.2, land_use: "Agricultural", seller: "Devaraju M.", intent: "agricultural",
      rtc: { holders: ["Devaraju M."], class: "agricultural", extent_acres: 2.2 },
      chain: [
        { owner: "Muniyappa", from: 1980, to: 2014, instrument: "sale", registered: true, mutated: true, doc: "KNK-1-00808-1980" },
        { owner: "Four children of Muniyappa (heirs)", from: 2014, to: 2015, instrument: "inheritance", mutated: true, mutation_year: 2014 },
        { owner: "Devaraju M.", from: 2015, to: null, instrument: "partition", registered: true, mutated: true, doc: "KNK-1-02655-2015" }
      ],
      ec: [],
      survey: { record_extent: 2.2, sketch_extent: 2.2, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-RMN-2701", slug: "coparcener-noc", survey_number: "27/1", district: "Bengaluru South", taluk: "Channapatna",
      village: "Channapatna", size_acres: 2.6, land_use: "Agricultural", seller: "Gopala Gowda", intent: "agricultural",
      seller_capacity: { type: "joint", consenting: 3 },
      rtc: { holders: ["Gopala Gowda", "Ramesh Gowda", "Suresh Gowda", "Mahesh Gowda"], class: "agricultural", extent_acres: 2.6 },
      chain: [
        { owner: "Chowdaiah", from: 1969, to: 1997, instrument: "ancestral", mutated: true },
        { owner: "Four sons of Chowdaiah (joint)", from: 1997, to: null, instrument: "inheritance", mutated: true, mutation_year: 1997 }
      ],
      ec: [],
      survey: { record_extent: 2.6, sketch_extent: 2.6, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-RMN-4001", slug: "lapsed-conversion", survey_number: "40/1", district: "Bengaluru South", taluk: "Ramanagara",
      village: "Bidadi", size_acres: 1.4, land_use: "Advertised as converted", seller: "Nataraj Setty", intent: "residential",
      rtc: { holders: ["Nataraj Setty"], class: "agricultural", extent_acres: 1.4 },
      conversion: { year: 2009, status: "lapsed" },
      chain: [
        { owner: "Ramachandraiah", from: 1985, to: 2006, instrument: "sale", registered: true, mutated: true, doc: "RMN-1-00567-1985" },
        { owner: "Nataraj Setty", from: 2006, to: null, instrument: "sale", registered: true, mutated: true, doc: "RMN-1-03112-2006" }
      ],
      ec: [],
      survey: { record_extent: 1.4, sketch_extent: 1.4, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-RMN-1902", slug: "minor-share-ratified", survey_number: "19/2", district: "Bengaluru South", taluk: "Kanakapura",
      village: "Kanakapura", size_acres: 1.9, land_use: "Agricultural", seller: "Ravi Kumar", intent: "agricultural",
      minor: { transfer_year: 2011, sanction: false, ratified: { year: 2021, by: "Kavya S.", registered: true } },
      rtc: { holders: ["Ravi Kumar"], class: "agricultural", extent_acres: 1.9 },
      chain: [
        { owner: "Somashekar and two children (heirs)", from: 2001, to: 2011, instrument: "inheritance", mutated: true, mutation_year: 2002 },
        { owner: "Ravi Kumar", from: 2011, to: null, instrument: "sale", registered: true, mutated: true, doc: "KNK-1-04073-2011" }
      ],
      ec: [],
      survey: { record_extent: 1.9, sketch_extent: 1.9, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-RMN-0502", slug: "kiadb-acquired", survey_number: "5/2", district: "Bengaluru South", taluk: "Kanakapura",
      village: "Harohalli", size_acres: 2.7, land_use: "Agricultural", seller: "Manjappa", intent: "agricultural",
      rtc: { holders: ["Manjappa"], class: "agricultural", extent_acres: 2.7 },
      notices: [{ kind: "acquisition", authority: "KIADB", act: "KIAD Act, ss.28(1) & 28(4)", stage: "award passed", year: 2023, acres: 2.7 }],
      chain: [
        { owner: "Manjappa", from: 1989, to: null, instrument: "sale", registered: true, mutated: true, doc: "KNK-1-00941-1989" }
      ],
      ec: [
        { kind: "acquisition", desc: "Industrial-area acquisition — award passed", holder: "Karnataka Industrial Areas Development Board", year: 2023, state: "active" }
      ],
      survey: { record_extent: 2.7, sketch_extent: 2.7, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-RMN-3401", slug: "minor-no-sanction", survey_number: "34/1", district: "Bengaluru South", taluk: "Ramanagara",
      village: "Ramanagara", size_acres: 1.5, land_use: "Agricultural", seller: "R. Prakash", intent: "agricultural",
      minor: { transfer_year: 2022, sanction: false, ratified: null },
      rtc: { holders: ["R. Prakash"], class: "agricultural", extent_acres: 1.5 },
      chain: [
        { owner: "Ramesh", from: 2008, to: 2020, instrument: "sale", registered: true, mutated: true, doc: "RMN-1-01902-2008" },
        { owner: "Widow and two minor children of Ramesh", from: 2020, to: 2022, instrument: "inheritance", mutated: true, mutation_year: 2020 },
        { owner: "R. Prakash", from: 2022, to: null, instrument: "sale", registered: true, mutated: true, doc: "RMN-1-05530-2022" }
      ],
      ec: [],
      survey: { record_extent: 1.5, sketch_extent: 1.5, has_11e: true, encroach_acres: 0 }
    },

    /* ---------------- other districts ---------------- */
    {
      id: "SD-KOL-7602", slug: "clean-agri", survey_number: "76/2", district: "Kolar", taluk: "Malur",
      village: "Tekal", size_acres: 3.0, land_use: "Agricultural", seller: "Chikkanna G.", intent: "agricultural",
      rtc: { holders: ["Chikkanna G."], class: "agricultural", extent_acres: 3.0 },
      chain: [
        { owner: "Govindappa", from: 1975, to: 2003, instrument: "sale", registered: true, mutated: true, doc: "MLR-1-00233-1975" },
        { owner: "Chikkanna G.", from: 2003, to: null, instrument: "gift", registered: true, mutated: true, doc: "MLR-1-01788-2003" }
      ],
      ec: [],
      survey: { record_extent: 3.0, sketch_extent: 3.0, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-KOL-1430", slug: "inam-unregularised", survey_number: "143", district: "Kolar", taluk: "Mulbagal",
      village: "Mulbagal", size_acres: 4.0, land_use: "Former Inam land", seller: "K. Srinivas", intent: "agricultural",
      rtc: { holders: ["K. Srinivas"], class: "inam", extent_acres: 4.0 },
      inam: { abolished_year: 1955, occupancy_conferred: false },
      chain: [
        { owner: "Inamdar family", from: 1940, to: 1955, instrument: "inam" },
        { owner: "Cultivating family", from: 1955, to: 1998, instrument: "unregistered", registered: false, mutated: false },
        { owner: "K. Srinivas", from: 1998, to: null, instrument: "sale", registered: true, mutated: true, doc: "MBG-1-00726-1998" }
      ],
      ec: [],
      survey: { record_extent: 4.0, sketch_extent: null, has_11e: false, encroach_acres: 0 }
    },
    {
      id: "SD-CKB-6201", slug: "ptcl-current-bar", survey_number: "62/1", district: "Chikkaballapura", taluk: "Sidlaghatta",
      village: "Sidlaghatta", size_acres: 2.0, land_use: "Granted agricultural land", seller: "Yellamma", intent: "agricultural",
      rtc: { holders: ["Yellamma"], class: "granted", extent_acres: 2.0 },
      grant: { year: 2016, bar_years: 15, scheme: "Darkhast grant" },
      chain: [
        { owner: "Yellamma", from: 2016, to: null, instrument: "grant", mutated: true }
      ],
      ec: [],
      survey: { record_extent: 2.0, sketch_extent: 2.0, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-MND-1120", slug: "tenancy-endorsement", survey_number: "112", district: "Mandya", taluk: "Malavalli",
      village: "Malavalli", size_acres: 3.4, land_use: "Agricultural", seller: "Siddegowda", intent: "agricultural",
      rtc: { holders: ["Siddegowda"], class: "agricultural", extent_acres: 3.4,
             endorsements: [{ type: "Form 7 tenancy claim (Land Reforms Act, s.48A)", year: 1975, cleared_on_rtc: false }] },
      chain: [
        { owner: "Puttegowda", from: 1962, to: 1998, instrument: "ancestral", mutated: true },
        { owner: "Siddegowda", from: 1998, to: null, instrument: "inheritance", mutated: true, mutation_year: 1998 }
      ],
      ec: [],
      survey: { record_extent: 3.4, sketch_extent: 3.4, has_11e: true, encroach_acres: 0 }
    }
  ];

  /* Kaveri SRO index — registered document numbers that actually exist.
     Built from every deed above EXCEPT the fabricated root deed. */
  const SRO_INDEX = new Set(
    PLOTS.flatMap((p) => p.chain.map((t) => t.doc)).filter((d) => d && d !== "DVN-1-00871-1971")
  );

  /* Court index — what an eCourts / revenue-court search would return.
     Includes unrelated cases so the search has to actually match. */
  const COURT_INDEX = [
    { case_no: "PTCL Appeal No. 47/2020", court: "Assistant Commissioner, Bengaluru South Sub-Division", type: "ptcl", filed: 2020, status: "pending",
      parties: ["Legal heirs of Muniyappa", "GreenAcres Developers"], survey: { district: "Bengaluru Urban", number: "88" },
      summary: "Restoration of granted land under the PTCL Act, 1978 — the 1985 sale allegedly breached the non-alienation condition." },
    { case_no: "O.S. No. 512/2021", court: "Senior Civil Judge, Anekal", type: "civil", filed: 2021, status: "pending",
      parties: ["Legal heirs of Muniyappa", "GreenAcres Developers", "Yellappa"], survey: { district: "Bengaluru Urban", number: "88" },
      summary: "Declaration of title and permanent injunction; interim order restrains alienation." },
    { case_no: "O.S. No. 88/2022", court: "Civil Judge, Hoskote", type: "civil", filed: 2022, status: "pending",
      parties: ["H. Naveen", "S. Deepa"], survey: { district: "Bengaluru North", number: "77" },
      summary: "Declaration of title and possession between two purchasers holding rival registered deeds." },
    { case_no: "O.S. No. 401/2023", court: "City Civil Court, Bengaluru", type: "civil", filed: 2023, status: "pending",
      parties: ["N. Harish", "A. D'Souza"], survey: null,
      summary: "Civil suit against the owner; plaintiff has secured attachment before judgment of the owner's land." },
    { case_no: "LRF No. 211/1975", court: "Land Tribunal, Malavalli", type: "tenancy", filed: 1975, status: "disposed",
      parties: ["Thimmegowda", "Puttegowda"], survey: { district: "Mandya", number: "112" },
      summary: "Form 7 tenancy claim — rejected by the Land Tribunal; order not carried into the RTC." },
    // unrelated cases (must NOT match the plots above)
    { case_no: "O.S. No. 233/2019", court: "Civil Judge, Hoskote", type: "civil", filed: 2019, status: "pending",
      parties: ["K. Muniswamy", "R. Gangadhar"], survey: { district: "Bengaluru North", number: "112/3" }, summary: "Partition suit." },
    { case_no: "O.S. No. 610/2022", court: "Senior Civil Judge, Anekal", type: "civil", filed: 2022, status: "pending",
      parties: ["Venkatesh Murthy", "Sri Lakshmi Builders"], survey: { district: "Bengaluru Urban", number: "45/7" }, summary: "Specific performance of an agreement of sale." },
    { case_no: "PTCL Case No. 12/2021", court: "Assistant Commissioner, Doddaballapura Sub-Division", type: "ptcl", filed: 2021, status: "pending",
      parties: ["Legal heirs of Hanumaiah", "B. Ramesh"], survey: { district: "Bengaluru North", number: "32/9" }, summary: "Restoration of granted land." },
    { case_no: "O.S. No. 77/2018", court: "Civil Judge, Malur", type: "civil", filed: 2018, status: "disposed",
      parties: ["Chikkanna R.", "Narayanappa"], survey: { district: "Kolar", number: "76/9" }, summary: "Injunction over a cart-track — dismissed." },
    { case_no: "O.S. No. 145/2020", court: "Civil Judge, Kanakapura", type: "civil", filed: 2020, status: "disposed",
      parties: ["M. Devaraj", "Shivalingaiah"], survey: { district: "Bengaluru South", number: "145/8" }, summary: "Boundary dispute — compromised." },
    { case_no: "O.S. No. 59/2024", court: "Civil Judge, Nelamangala", type: "civil", filed: 2024, status: "pending",
      parties: ["Muniraju K.", "Gowramma"], survey: { district: "Bengaluru North", number: "133" }, summary: "Injunction suit." }
  ];

  global.SAFEDEED_RECORDS = { PLOTS, SRO_INDEX, COURT_INDEX };
})(window);
