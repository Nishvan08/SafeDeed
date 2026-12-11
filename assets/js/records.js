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
    },
    /* ---------------- added: 23 more plots across Karnataka ---------------- */
    // LOW
    {
      id: "SD-MYS-1708", slug: "mysuru-muda-site", survey_number: "17 (Site 8)", district: "Mysuru", taluk: "Mysuru",
      village: "Bogadi", size_acres: 0.07, land_use: "Residential site", seller: "R. Lakshmi", intent: "residential",
      rtc: { holders: ["R. Lakshmi"], class: "site", extent_acres: 0.07, khata: "A" },
      conversion: { year: 2009, status: "valid" },
      layout: { approved: true, authority: "MUDA" },
      chain: [
        { owner: "Bogadi layout developer", from: 2009, to: 2014, instrument: "layout_release", registered: true, mutated: true, doc: "MYS-1-01844-2009" },
        { owner: "R. Lakshmi", from: 2014, to: null, instrument: "sale", registered: true, mutated: true, doc: "MYS-1-06207-2014" }
      ],
      ec: [],
      survey: { record_extent: 0.07, sketch_extent: 0.07, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-HSN-2210", slug: "hassan-clean-gift", survey_number: "22/10", district: "Hassan", taluk: "Hasana",
      village: "Shantigrama", size_acres: 2.8, land_use: "Agricultural", seller: "Puttaswamy K.", intent: "agricultural",
      rtc: { holders: ["Puttaswamy K."], class: "agricultural", extent_acres: 2.8 },
      chain: [
        { owner: "Kalegowda", from: 1971, to: 2008, instrument: "sale", registered: true, mutated: true, doc: "HSN-1-00163-1971" },
        { owner: "Puttaswamy K.", from: 2008, to: null, instrument: "gift", registered: true, mutated: true, doc: "HSN-1-02941-2008" }
      ],
      ec: [],
      survey: { record_extent: 2.8, sketch_extent: 2.8, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-MNG-0415", slug: "bantwal-converted", survey_number: "41/5", district: "Dakshina Kannada", taluk: "Bantwal",
      village: "Bantwal", size_acres: 0.4, land_use: "Converted — residential", seller: "Prakash Shetty", intent: "residential",
      rtc: { holders: ["Prakash Shetty"], class: "converted", extent_acres: 0.4, khata: "A" },
      conversion: { year: 2017, status: "valid" },
      chain: [
        { owner: "Mohan Bhandary", from: 1994, to: 2016, instrument: "sale", registered: true, mutated: true, doc: "BNT-1-00521-1994" },
        { owner: "Prakash Shetty", from: 2016, to: null, instrument: "sale", registered: true, mutated: true, doc: "BNT-1-03308-2016" }
      ],
      ec: [],
      survey: { record_extent: 0.4, sketch_extent: 0.4, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-BGM-0921", slug: "belagavi-clean-agri", survey_number: "92/1", district: "Belagavi", taluk: "Belagavi",
      village: "Kakati", size_acres: 3.5, land_use: "Agricultural", seller: "Shivaji Patil", intent: "agricultural",
      rtc: { holders: ["Shivaji Patil"], class: "agricultural", extent_acres: 3.5 },
      chain: [
        { owner: "Yallappa Desai", from: 1983, to: 2011, instrument: "sale", registered: true, mutated: true, doc: "BGM-1-00932-1983" },
        { owner: "Shivaji Patil", from: 2011, to: null, instrument: "sale", registered: true, mutated: true, doc: "BGM-1-05170-2011" }
      ],
      ec: [],
      survey: { record_extent: 3.5, sketch_extent: 3.5, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-TMK-3306", slug: "kunigal-partition", survey_number: "33/6", district: "Tumakuru", taluk: "Kunigal",
      village: "Kunigal", size_acres: 1.6, land_use: "Agricultural", seller: "Nagaraju H.", intent: "agricultural",
      rtc: { holders: ["Nagaraju H."], class: "agricultural", extent_acres: 1.6 },
      chain: [
        { owner: "Hanumanthaiah", from: 1977, to: 2019, instrument: "sale", registered: true, mutated: true, doc: "KNG-1-00405-1977" },
        { owner: "Three children of Hanumanthaiah (heirs)", from: 2019, to: 2020, instrument: "inheritance", mutated: true, mutation_year: 2019 },
        { owner: "Nagaraju H.", from: 2020, to: null, instrument: "partition", registered: true, mutated: true, doc: "KNG-1-02166-2020" }
      ],
      ec: [],
      survey: { record_extent: 1.6, sketch_extent: 1.6, has_11e: true, encroach_acres: 0 }
    },

    // MEDIUM
    {
      id: "SD-MND-0712", slug: "maddur-extent-mismatch", survey_number: "71/2", district: "Mandya", taluk: "Madduru",
      village: "Maddur", size_acres: 2.0, land_use: "Agricultural", seller: "Shivanna M.", intent: "agricultural",
      rtc: { holders: ["Shivanna M."], class: "agricultural", extent_acres: 2.0 },
      chain: [
        { owner: "Madegowda", from: 1980, to: 2006, instrument: "sale", registered: true, mutated: true, doc: "MDR-1-00284-1980" },
        { owner: "Shivanna M.", from: 2006, to: null, instrument: "sale", registered: true, mutated: true, doc: "MDR-1-01977-2006" }
      ],
      ec: [],
      survey: { record_extent: 2.0, sketch_extent: 1.82, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-CTA-1140", slug: "hiriyur-ownership-gap", survey_number: "114", district: "Chitradurga", taluk: "Hiriyuru",
      village: "Hiriyur", size_acres: 4.2, land_use: "Agricultural", seller: "Thippeswamy", intent: "agricultural",
      rtc: { holders: ["Thippeswamy"], class: "agricultural", extent_acres: 4.2 },
      chain: [
        { owner: "Obalappa", from: 1971, to: 1990, instrument: "sale", registered: true, mutated: true, doc: "HRR-1-00117-1971" },
        { owner: "Ramappa", from: 1994, to: 2010, instrument: "sale", registered: true, mutated: true, doc: "HRR-1-00653-1994" },
        { owner: "Thippeswamy", from: 2010, to: null, instrument: "sale", registered: true, mutated: true, doc: "HRR-1-02281-2010" }
      ],
      ec: [],
      survey: { record_extent: 4.2, sketch_extent: 4.2, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-DVG-0509", slug: "harihara-heirs-charge", survey_number: "50/9", district: "Davanagere", taluk: "Harihara",
      village: "Harihara", size_acres: 2.4, land_use: "Agricultural", seller: "Geetha B.", intent: "agricultural",
      rtc: { holders: ["Geetha B."], class: "agricultural", extent_acres: 2.4 },
      chain: [
        { owner: "Basappa", from: 1985, to: 2012, instrument: "sale", registered: true, mutated: true, doc: "HRH-1-00749-1985" },
        { owner: "Two daughters of Basappa (heirs)", from: 2012, to: 2017, instrument: "inheritance", mutated: true, mutation_year: 2016 },
        { owner: "Geetha B.", from: 2017, to: null, instrument: "release", registered: true, mutated: true, doc: "HRH-1-04412-2017" }
      ],
      ec: [
        { kind: "charge", desc: "Charge in favour of a cooperative society", holder: "Harihara PACS", year: 2010, state: "cleared_pending" }
      ],
      survey: { record_extent: 2.4, sketch_extent: 2.4, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-CKB-2214", slug: "gauribidanur-possession", survey_number: "221/4", district: "Chikkaballapura", taluk: "Gauribidanuru",
      village: "Gauribidanuru", size_acres: 1.9, land_use: "Agricultural", seller: "Venkatesh Reddy", intent: "agricultural",
      rtc: { holders: ["Venkatesh Reddy"], class: "agricultural", extent_acres: 1.9 },
      chain: [
        { owner: "Chinnappa Reddy", from: 1979, to: 2015, instrument: "sale", registered: true, mutated: true, doc: "GBN-1-00610-1979" },
        { owner: "Venkatesh Reddy", from: 2015, to: null, instrument: "gift", registered: true, mutated: true, doc: "GBN-1-03154-2015" }
      ],
      ec: [],
      survey: { record_extent: 1.9, sketch_extent: 1.9, has_11e: true, encroach_acres: 0, possession_disputed: true }
    },
    {
      id: "SD-DWD-0317", slug: "kelageri-lake-buffer", survey_number: "31/7", district: "Dharwad", taluk: "Dharawada",
      village: "Kelageri", size_acres: 1.3, land_use: "Agricultural", seller: "Mahesh Kulkarni", intent: "agricultural",
      rtc: { holders: ["Mahesh Kulkarni"], class: "agricultural", extent_acres: 1.3 },
      chain: [
        { owner: "Ningappa Hosamani", from: 1988, to: 2013, instrument: "sale", registered: true, mutated: true, doc: "DWD-1-00877-1988" },
        { owner: "Mahesh Kulkarni", from: 2013, to: null, instrument: "sale", registered: true, mutated: true, doc: "DWD-1-04936-2013" }
      ],
      ec: [],
      survey: { record_extent: 1.3, sketch_extent: 1.3, has_11e: true, encroach_acres: 0, buffer: { type: "lake", name: "Kelageri Lake", acres: 0.12 } }
    },
    {
      id: "SD-MYS-0920", slug: "hunsur-unapproved-layout", survey_number: "92 (Site 31)", district: "Mysuru", taluk: "Hunasuru",
      village: "Hunsur", size_acres: 0.06, land_use: "Residential site", seller: "Abdul Rahim", intent: "residential",
      rtc: { holders: ["Abdul Rahim"], class: "site", extent_acres: 0.06 },
      conversion: { year: 2012, status: "valid" },
      layout: { approved: false, authority: null },
      chain: [
        { owner: "Hunsur site developer", from: 2012, to: 2018, instrument: "layout_release", registered: true, mutated: true, doc: "HNS-1-01090-2012" },
        { owner: "Abdul Rahim", from: 2018, to: null, instrument: "sale", registered: true, mutated: true, doc: "HNS-1-03742-2018" }
      ],
      ec: [],
      survey: { record_extent: 0.06, sketch_extent: 0.06, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-UDP-1103", slug: "kundapura-conversion-missing", survey_number: "110/3", district: "Udupi", taluk: "Kundapura",
      village: "Kundapura", size_acres: 0.8, land_use: "Advertised as converted", seller: "Coastal Homes", intent: "residential",
      rtc: { holders: ["Coastal Homes"], class: "agricultural", extent_acres: 0.8 },
      conversion: { year: 2021, status: "not_on_record" },
      chain: [
        { owner: "Ramachandra Bhat", from: 1990, to: 2020, instrument: "sale", registered: true, mutated: true, doc: "KDP-1-00744-1990" },
        { owner: "Coastal Homes", from: 2020, to: null, instrument: "sale", registered: true, mutated: true, doc: "KDP-1-04218-2020" }
      ],
      ec: [],
      survey: { record_extent: 0.8, sketch_extent: 0.8, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-SMG-0640", slug: "sagara-tenancy", survey_number: "64", district: "Shivamogga", taluk: "Sagara",
      village: "Sagara", size_acres: 3.1, land_use: "Agricultural", seller: "Narayana Hegde", intent: "agricultural",
      rtc: { holders: ["Narayana Hegde"], class: "agricultural", extent_acres: 3.1,
             endorsements: [{ type: "Form 7 tenancy claim (Land Reforms Act, s.48A)", year: 1976, cleared_on_rtc: false }] },
      chain: [
        { owner: "Subraya Hegde", from: 1958, to: 2001, instrument: "ancestral", mutated: true },
        { owner: "Narayana Hegde", from: 2001, to: null, instrument: "inheritance", mutated: true, mutation_year: 2001 }
      ],
      ec: [],
      survey: { record_extent: 3.1, sketch_extent: 3.1, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-KWR-2100", slug: "sirsi-co-owners", survey_number: "210", district: "Uttara Kannada", taluk: "Shirasi",
      village: "Sirsi", size_acres: 2.2, land_use: "Agricultural", seller: "Ganapati Hegde", intent: "agricultural",
      seller_capacity: { type: "joint", consenting: 2 },
      rtc: { holders: ["Ganapati Hegde", "Shridhar Hegde", "Savitri Hegde"], class: "agricultural", extent_acres: 2.2 },
      chain: [
        { owner: "Krishna Hegde", from: 1966, to: 2009, instrument: "ancestral", mutated: true },
        { owner: "Three children of Krishna Hegde (joint)", from: 2009, to: null, instrument: "inheritance", mutated: true, mutation_year: 2009 }
      ],
      ec: [],
      survey: { record_extent: 2.2, sketch_extent: 2.2, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-MNG-0927", slug: "bantwal-gpa", survey_number: "92/7", district: "Dakshina Kannada", taluk: "Bantwal",
      village: "Bantwal", size_acres: 1.1, land_use: "Agricultural", seller: "K. Raghavendra", intent: "agricultural",
      seller_capacity: { type: "gpa", registered: true, year: 2022 },
      rtc: { holders: ["Lilly D'Cunha"], class: "agricultural", extent_acres: 1.1 },
      chain: [
        { owner: "Lilly D'Cunha", from: 1999, to: null, instrument: "sale", registered: true, mutated: true, doc: "BNT-1-01412-1999" }
      ],
      ec: [],
      survey: { record_extent: 1.1, sketch_extent: 1.1, has_11e: true, encroach_acres: 0 }
    },

    // HIGH
    {
      id: "SD-MNG-0302", slug: "mudipu-active-charge", survey_number: "30/2", district: "Dakshina Kannada", taluk: "Ullala",
      village: "Mudipu", size_acres: 1.5, land_use: "Agricultural", seller: "Haneef M.", intent: "agricultural",
      rtc: { holders: ["Haneef M."], class: "agricultural", extent_acres: 1.5 },
      chain: [
        { owner: "Ibrahim K.", from: 1987, to: 2014, instrument: "sale", registered: true, mutated: true, doc: "ULL-1-00398-1987" },
        { owner: "Haneef M.", from: 2014, to: null, instrument: "sale", registered: true, mutated: true, doc: "ULL-1-02854-2014" }
      ],
      ec: [
        { kind: "charge", desc: "Registered charge on the plot", holder: "Third party (per Kaveri EC)", year: 2021, state: "active" }
      ],
      survey: { record_extent: 1.5, sketch_extent: 1.5, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-TMK-4507", slug: "kunigal-kiadb", survey_number: "45/7", district: "Tumakuru", taluk: "Kunigal",
      village: "Kunigal", size_acres: 3.0, land_use: "Agricultural", seller: "Rangaswamy", intent: "agricultural",
      rtc: { holders: ["Rangaswamy"], class: "agricultural", extent_acres: 3.0 },
      notices: [{ kind: "acquisition", authority: "KIADB", act: "KIAD Act, ss.28(1) & 28(4)", stage: "final notification", year: 2024, acres: 3.0 }],
      chain: [
        { owner: "Rangaswamy", from: 1992, to: null, instrument: "sale", registered: true, mutated: true, doc: "KNG-1-00870-1992" }
      ],
      ec: [
        { kind: "acquisition", desc: "Industrial-area acquisition — final notification issued", holder: "Karnataka Industrial Areas Development Board", year: 2024, state: "active" }
      ],
      survey: { record_extent: 3.0, sketch_extent: 3.0, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-RCR-0118", slug: "sindhanur-granted", survey_number: "11/8", district: "Raichur", taluk: "Sindhanuru",
      village: "Sindhanur", size_acres: 2.5, land_use: "Granted agricultural land", seller: "Hanumanthi", intent: "agricultural",
      rtc: { holders: ["Hanumanthi"], class: "granted", extent_acres: 2.5 },
      grant: { year: 2018, bar_years: 15, scheme: "Darkhast grant" },
      chain: [
        { owner: "Hanumanthi", from: 2018, to: null, instrument: "grant", mutated: true }
      ],
      ec: [],
      survey: { record_extent: 2.5, sketch_extent: 2.5, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-VJP-0263", slug: "indi-unregistered-link", survey_number: "26/3", district: "Vijayapura", taluk: "Indi",
      village: "Indi", size_acres: 5.0, land_use: "Agricultural", seller: "Siddaram Biradar", intent: "agricultural",
      rtc: { holders: ["Siddaram Biradar"], class: "agricultural", extent_acres: 5.0 },
      chain: [
        { owner: "Mallappa Teli", from: 1980, to: 2002, instrument: "sale", registered: true, mutated: true, doc: "IND-1-00191-1980" },
        { owner: "Basavaraj Teli", from: 2002, to: 2012, instrument: "unregistered", registered: false, mutated: false },
        { owner: "Siddaram Biradar", from: 2012, to: null, instrument: "sale", registered: true, mutated: true, doc: "IND-1-02605-2012" }
      ],
      ec: [],
      survey: { record_extent: 5.0, sketch_extent: 5.0, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-KLB-0705", slug: "alanda-attachment", survey_number: "70/5", district: "Kalaburagi", taluk: "Alanda",
      village: "Alanda", size_acres: 3.3, land_use: "Agricultural", seller: "Gurunath Sajjan", intent: "agricultural",
      rtc: { holders: ["Gurunath Sajjan"], class: "agricultural", extent_acres: 3.3 },
      chain: [
        { owner: "Gurunath Sajjan", from: 2004, to: null, instrument: "sale", registered: true, mutated: true, doc: "ALD-1-00982-2004" }
      ],
      ec: [
        { kind: "attachment", desc: "Attachment before judgment — transfer restrained", holder: "Senior Civil Judge, Kalaburagi", year: 2025, state: "active" }
      ],
      survey: { record_extent: 3.3, sketch_extent: 3.3, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-BDR-1580", slug: "bhalki-pending-suit", survey_number: "158", district: "Bidar", taluk: "Bhalki",
      village: "Bhalki", size_acres: 2.7, land_use: "Agricultural", seller: "Anita Kulkarni", intent: "agricultural",
      rtc: { holders: ["Anita Kulkarni"], class: "agricultural", extent_acres: 2.7 },
      chain: [
        { owner: "Shivaraj Biradar", from: 1999, to: 2015, instrument: "sale", registered: true, mutated: true, doc: "BLK-1-00760-1999" },
        { owner: "Anita Kulkarni", from: 2015, to: null, instrument: "sale", registered: true, mutated: true, doc: "BLK-1-03218-2015" }
      ],
      ec: [],
      survey: { record_extent: 2.7, sketch_extent: 2.7, has_11e: true, encroach_acres: 0 }
    },
    {
      id: "SD-MND-0060", slug: "srirangapatna-gramthana", survey_number: "Gramthana Site 6", district: "Mandya", taluk: "Srirangapattana",
      village: "Srirangapatna", size_acres: 0.04, land_use: "Village site (panchayat record only)", seller: "Lakshmamma S.", intent: "residential",
      rtc: null,
      gramthana: { doc: "Gram panchayat e-swathu Form 9 / 11" },
      chain: [
        { owner: "Lakshmamma S.", from: 2016, to: null, instrument: "panchayat_entry", registered: false, mutated: false }
      ],
      ec: [],
      survey: { record_extent: null, sketch_extent: null, has_11e: false, encroach_acres: 0, layout_missing: true }
    },
    {
      id: "SD-CTA-0441", slug: "hiriyur-fabricated-deed", survey_number: "44/1", district: "Chitradurga", taluk: "Hiriyuru",
      village: "Hiriyur", size_acres: 3.8, land_use: "Agricultural", seller: "Golden Acres Realty", intent: "residential",
      rtc: { holders: ["Golden Acres Realty"], class: "agricultural", extent_acres: 3.8 },
      chain: [
        { owner: "Original holder (per deed recital)", from: 1968, to: 2005, instrument: "sale", registered: true, mutated: false, doc: "HRR-1-00412-1968" },
        { owner: "M. Nagaraj", from: 2005, to: 2019, instrument: "sale", registered: true, mutated: true, doc: "HRR-1-01509-2005" },
        { owner: "Golden Acres Realty", from: 2019, to: null, instrument: "sale", registered: true, mutated: true, doc: "HRR-1-03861-2019" }
      ],
      ec: [],
      survey: { record_extent: 3.8, sketch_extent: 3.8, has_11e: true, encroach_acres: 0 }
    }
  ];

  /* Kaveri SRO index — registered document numbers that actually exist.
     Built from every deed above EXCEPT the fabricated root deeds. */
  const FABRICATED = new Set(["DVN-1-00871-1971", "HRR-1-00412-1968"]);
  const SRO_INDEX = new Set(
    PLOTS.flatMap((p) => p.chain.map((t) => t.doc)).filter((d) => d && !FABRICATED.has(d))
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
      parties: ["Muniraju K.", "Gowramma"], survey: { district: "Bengaluru North", number: "133" }, summary: "Injunction suit." },
    { case_no: "O.S. No. 302/2024", court: "Civil Judge, Bhalki", type: "civil", filed: 2024, status: "pending",
      parties: ["Mallikarjun Patil", "Shivaraj Biradar"], survey: null, district: "Bidar",
      summary: "Declaration of title: the plaintiff says Shivaraj Biradar had already agreed to sell the land to him before the 2015 sale." },
    { case_no: "O.S. No. 118/2025", court: "Senior Civil Judge, Kalaburagi", type: "civil", filed: 2025, status: "pending",
      parties: ["Basavaraj Hiremath", "Gurunath Sajjan"], survey: null, district: "Kalaburagi",
      summary: "Civil suit against the owner; the plaintiff has secured attachment of the owner's land pending the outcome." },
    { case_no: "LRF No. 87/1976", court: "Land Tribunal, Sagara", type: "tenancy", filed: 1976, status: "disposed",
      parties: ["Manjunatha Naik", "Subraya Hegde"], survey: { district: "Shivamogga", number: "64" },
      summary: "Form 7 tenancy claim — rejected by the Land Tribunal; order not carried into the RTC." },
    // more decoys
    { case_no: "O.S. No. 41/2023", court: "Civil Judge, Sirsi", type: "civil", filed: 2023, status: "pending",
      parties: ["Ganapati Hegde K.", "Ramachandra Naik"], survey: { district: "Uttara Kannada", number: "201" }, summary: "Easement dispute over a footpath." },
    { case_no: "O.S. No. 77/2024", court: "Civil Judge, Maddur", type: "civil", filed: 2024, status: "pending",
      parties: ["Shivanna R.", "Kempamma"], survey: { district: "Mandya", number: "17/2" }, summary: "Partition suit." }
  ];

  global.SAFEDEED_RECORDS = { PLOTS, SRO_INDEX, COURT_INDEX };
})(window);
