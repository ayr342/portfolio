/* Aryan Pillai: portfolio
   Shelf engine (one rAF loop), case-study sheets, lightbox and small interactions. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const IMG = (n) => `assets/img/${n}.jpg`;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const EASE = "cubic-bezier(.22,1,.36,1)";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ================= DATA ================= */
  const P = [
    {
      id: "anchor", no: "01", ord: 1, shelf: "projects", title: "Anchor", cat: "assistive", catLabel: "Accessibility", book: { c: "#e4531f", ink: "#ffe8c9", h: 92, w: 52, mark: "01" },
      sub: "Universal seal opener for people with Muscular Dystrophy",
      cover: "anchor-hero", pos: "50% 50%", thumb: "anchor-hero",
      box: { bg: "#1b1b1a", fg: "#f1eee8", band: "#e2621b" }, accent: "#d4531c",
      meta: [["Focus", "Accessibility"], ["Type", "Assistive device"], ["Mechanism", "Spur-gear torque"], ["Scope", "Research → CAD → Render"]],
      blocks: [
        { t: "split", n: "01", label: "The problem", lead: "Standard caps demand grip force and wrist rotation that people with Muscular Dystrophy often don't have.",
          points: [["Grip force", "Standard caps require a high grip force to break the seal."], ["Wrist rotation", "Twisting the wrist causes fatigue and pain."]] },
        { t: "grid", cls: "g2", imgs: [["anchor-problem1", "Gripping a cap"], ["anchor-problem2", "Opening a bottle"]] },
        { t: "split", n: "02", label: "The opportunity", lead: "A lightweight, low-effort, ergonomically optimised assistive product that lets the user open containers with minimal strain.",
          points: [["Leverage", "Mechanically reduce the torque the user needs to apply."], ["Contact area", "Spread the force across a larger contact surface."]] },
        { t: "split", n: "03", label: "Ideation", lead: "Dozens of grip, clamp and gear configurations, narrowed to a two-handle body around a central gearbox.", img: ["anchor-sketches", "Ideation sketches"] },
        { t: "split", n: "04", label: "Mechanism", lead: "A spur-gear system amplifies torque. A small input from the user becomes a much larger rotational force at the cap.",
          text: ["The housing holds two large ergonomic handles, the spur-gear train, a base stabilisation clamp and slip-resistant pads, so seals open with less wrist force and more stability."] },
        { t: "grid", cls: "g2", imgs: [["anchor-gears", "Spur gear train"], ["anchor-body", "The body"]] },
        { t: "full", img: ["anchor-exploded", "Exploded view: housing, seal-grip gears, main gear, base plate, handles"] },
        { t: "split", n: "05", label: "Gears in action", lead: "The seal grippers close in on the cap, then spin it open." },
        { t: "toggle", a: ["Gears closed", "anchor-closed"], b: ["Gears open", "anchor-open"] },
        { t: "grid", cls: "g2", imgs: [["anchor-render", "Main product"], ["anchor-hero", "Final render"]] },
      ],
    },
    {
      id: "terragrip", no: "02", ord: 2, shelf: "projects", title: "TerraGrip", cat: "assistive", catLabel: "Ergonomics", book: { c: "#2b1d14", ink: "#d2e77e", h: 96, w: 50, mark: "02" },
      sub: "Ergonomic gardening trowel for elderly gardeners",
      cover: "terragrip-hero", pos: "45% 55%", thumb: "terragrip-hero",
      box: { bg: "#2d4f31", fg: "#eef2e6", band: "#a9cf8c" }, accent: "#5f7a1f",
      meta: [["Focus", "Ergonomics"], ["Users", "Elderly gardeners"], ["Research", "3 interviews + observation"], ["Scope", "Research → Prototype → Render"]],
      blocks: [
        { t: "split", n: "01", label: "Research", lead: "Interviews and observations with three gardeners explored what goes wrong when using a trowel." },
        { t: "personas", items: [["67", "Retired Teacher", "Gardens 3–4 times a week"], ["44", "Jewellery Designer", "Gardens only on weekends"], ["50", "Professional Gardener", "Gardens daily"]] },
        { t: "insights", items: [["Narrow grip", "Every user found the handle too thin and hard to grip comfortably.", 3], ["High force required", "Digging in compact or dry soil takes excessive force and effort.", 3], ["Wrist pain & fatigue", "Repeated wrist deviation leads to pain during long sessions.", 2], ["Low soil capacity", "Soil falls off while transferring, so it takes more scoops and more time.", 1]] },
        { t: "quote", q: "“The handle feels too thin for my hand. After some time my wrist starts hurting, especially when digging in hard soil.”", by: "Retired Teacher, 67" },
        { t: "split", n: "02", label: "The problems", lead: "Design a trowel that reduces wrist deviation, improves grip comfort and digs and scoops more efficiently.",
          points: [["Grip", "Small, narrow handles are hard to hold."], ["Scooping motion", "Repetitive scooping strains the wrist."], ["Strength", "Compact soil is hard to push into."], ["Fatigue", "Heavy trowels tire the user quickly."]] },
        { t: "full", img: ["terragrip-01", "Grip · Scooping · Strength · Fatigue"] },
        { t: "split", n: "03", label: "Sketch to prototype", lead: "Four directions, from a motorised soil coil to a re-angled grip with a wrist strap, each prototyped quickly in form.",
          points: [["A", "Change the grip angle to cut wrist deviation."], ["B", "A coil that rotates via a motor to loosen soil."], ["C", "A new grip position plus an adjustable wrist strap."], ["D", "An added grip and a thicker handle for strength."]] },
        { t: "full", img: ["terragrip-02", "Concept sketches"] },
        { t: "full", img: ["terragrip-03", "Form prototypes"] },
        { t: "split", n: "04", label: "Final product", lead: "A second grip that removes wrist deviation, a larger scoop that carries more soil, and an adjustable strap for stability and strength." },
        { t: "grid", cls: "g2 cover", imgs: [["terragrip-04", "Annotated final"], ["terragrip-05", "In use"]] },
        { t: "full", img: ["terragrip-06", "Final render"] },
      ],
    },
    {
      id: "edgeside", no: "S1", ord: 6, shelf: "misc", title: "EdgeSide", cat: "furniture", catLabel: "Form exploration", book: { c: "#c3301f", ink: "#f6dfb6", h: 100, w: 46, mark: "ES" },
      sub: "Adaptive side table for small-space living",
      cover: "edgeside-hero", pos: "68% 50%", thumb: "edgeside-hero",
      box: { bg: "#5e3d2a", fg: "#f4e9dc", band: "#d8b88d" }, accent: "#c3301f",
      meta: [["Focus", "Form exploration"], ["Type", "Furniture"], ["Mechanism", "Tongue-and-groove slide"], ["Materials", "Oak · Walnut"]],
      blocks: [
        { t: "split", n: "01", label: "The problem", lead: "Static furniture is inefficient in compact homes. It takes up the same space whether or not you're using it.",
          points: [["Optimises limited space", "The surface grows only when needed."], ["Used only when needed", "It shrinks back the rest of the time."], ["Smarter living", "Less clutter in small rooms."]] },
        { t: "split", n: "02", label: "Concept", lead: "An adaptive, space-efficient side table that adjusts its usable surface to what you need, without giving up function." },
        { t: "grid", cls: "g3 cover", imgs: [["edgeside-01", "Stool to side table"], ["edgeside-02", "Slide expanding, tongue and groove"], ["edgeside-03", "Stackable stool"]] },
        { t: "split", n: "03", label: "Try it", lead: "Drag the slider to pull the walnut top out of the oak body." },
        { t: "extend" },
        { t: "split", n: "04", label: "Product mechanism", lead: "Tongue-and-groove joinery guides the linear movement and prevents sideways misalignment, so the surface extends and retracts smoothly without extra hardware.",
          text: ["Leg locks: a retention element on the underside keeps the attached legs from disengaging and falling during the movement."] },
        { t: "full", img: ["edgeside-04", "Opening mechanism"] },
        { t: "split", n: "05", label: "Material board", lead: "Two woods give the two surfaces their own roles.",
          points: [["Natural Oak", "Main top"], ["Smoked Walnut", "Sliding top"], ["Dark Oak", "Legs"], ["Matte clear coat", "Body"]] },
        { t: "full", img: ["edgeside-05", "CMF board"] },
        { t: "split", n: "06", label: "Use case", lead: "Closed beside the sofa, open when the tea, the book and the laptop all arrive at once." },
        { t: "grid", cls: "g2 cover", imgs: [["edgeside-06", "Extending"], ["edgeside-07", "In the living room"]] },
        { t: "full", img: ["edgeside-08", "Bedside use"] },
      ],
    },
    {
      id: "flowsofa", no: "S2", ord: 7, shelf: "misc", title: "FlowSofa", cat: "furniture", catLabel: "Form exploration", book: { c: "#2645b4", ink: "#f7e7a2", h: 84, w: 58, mark: "FS" },
      sub: "A wave-form sofa with storage built into the dips",
      cover: "flowsofa-hero", pos: "40% 50%", thumb: "flowsofa-hero", fit: true,
      box: { bg: "#e4dccd", fg: "#3a2a22", band: "#9b2c1f" }, accent: "#2645b4",
      meta: [["Focus", "Form exploration"], ["Keywords", "Comfort · Abstract · Wavy · Multipurpose"], ["Type", "Modular seating"], ["Postures", "Up to 12+ comfy positions"]],
      blocks: [
        { t: "split", n: "01", label: "What we were exploring", lead: "Furniture shaped by four keywords: comfort, abstract, wavy, multipurpose. The goal was to explore form freely and see what a sofa could become." },
        { t: "grid", cls: "g2", imgs: [["fs-sketches", "Form ideations"], ["fs-concept", "Ribbon chair / sofa concept"]] },
        { t: "split", n: "02", label: "Material board", lead: "Soft where the body rests, solid where things are stored." },
        { t: "swatches", items: [["mat-weave", "Textured weave", "Upholstery"], ["mat-foam", "High-resilience foam", "Cushioning"], ["mat-oak", "Oak veneer", "Storage boxes"], ["mat-ply", "Birch plywood core", "Structure"]] },
        { t: "split", n: "03", label: "Use cases", lead: "One continuous ribbon you can sit on, sprawl on, read on, nap on, store things under and gather around.", chips: ["Sitting", "Relaxing", "Reading", "Napping", "Storing stuff", "Social"] },
        { t: "full", img: ["fs-usecases", "Use-case sketches"] },
        { t: "grid", cls: "g2 cover", imgs: [["flowsofa-use1", "Napping and storing"], ["flowsofa-use2", "Reading and social"]] },
        { t: "split", n: "04", label: "Product render", lead: "The ribbon rises into backrests and dips into oak storage cubbies." },
        { t: "full", img: ["fs-render", "Product render"] },
        { t: "full", img: ["fs-orthos", "Top, front, sides, bottom and back"], note: "Renders AI-generated, as credited in the original portfolio." },
      ],
    },
    {
      id: "watch", no: "03", ord: 3, shelf: "projects", title: "Shukti & Tāra", cat: "lifestyle", catLabel: "Watch design", book: { c: "#3a2e29", ink: "#c9a35e", h: 88, w: 54, mark: "03" },
      sub: "Everyday timepieces for the modern cultural woman",
      cover: "shukti-hero", pos: "58% 50%", thumb: "watch-life2",
      bookImgs: [["shukti-form", "Shukti"], ["tara-form", "Tāra"]],
      box: { bg: "#1f2340", fg: "#efe6d2", band: "#c9a96b" }, accent: "#a27c3d",
      meta: [["Focus", "Watch design"], ["User", "Modern cultural woman, 27–36"], ["Collection", "2 watches × 4 colourways"], ["Idea", "Heritage, worn quietly"]],
      blocks: [
        { t: "split", n: "01", label: "Who she is", lead: "She moves between a design review and a family sangeet in the same day, and wants one watch that belongs in both rooms.",
          text: ["A creative, design or corporate professional who needs an everyday watch that moves easily from workwear to Indian or evening attire. It should celebrate heritage subtly, without looking ornate or traditional."] },
        { t: "grid", cls: "g2 cover", imgs: [["watch-life1", "Desk to evening"], ["watch-life2", "Everyday wear"]] },
        { t: "split", n: "02", label: "Theme board", lead: "Handloom textures, carved stone, lotus motifs, bandhani silk and the night sky." },
        { t: "grid", cls: "g3 cover", imgs: [["theme-1", "Paithani sari"], ["theme-2", "Handloom linen"], ["theme-3", "Carved stone jali"], ["theme-4", "Bandhani silk"], ["theme-5", "Lotus pattern"], ["theme-6", "Star chart"]] },
        { t: "split", n: "03", label: "Ideation", lead: "From many dials, a quiet few: cushion and rounded-square cases with lotus, buti-star and constellation markers, testing how much ornament a dial can hold before it stops feeling everyday." },
        { t: "grid", cls: "g2", imgs: [["watch-sketch1", "Dial sketches"], ["watch-sketch2", "Marker studies"]] },
        { t: "full", img: ["watch-sketch3", "Two silhouettes, carried forward: Shukti (morning) and Tāra (night)"] },
        { t: "split", n: "04", label: "The collection", lead: "Two watches, one for the morning and one for the night. Scroll on to meet both." },
        { t: "watch", k: "shukti", n: "05" },
        { t: "watch", k: "tara", n: "06" },
      ],
    },
    {
      id: "packaging", no: "04", ord: 4, shelf: "projects", title: "Pen Packaging", spine: "Packaging", cat: "packaging", catLabel: "Packaging design",
      book: { c: "#0b0b0b", ink: "#cfae62", h: 80, w: 48, mark: "04", pose: "lean" },
      sub: "A layered unboxing for a Montblanc rollerball pen",
      cover: "pk-final2", pos: "50% 50%", thumb: "pk-sec2", accent: "#b8901f",
      meta: [["Focus", "Packaging design"], ["Team", "Harshith Iyer, Aryan Pillai, Ashay Bandvalkar"], ["Audience", "Gift buyers and collectors, 30 to 65"], ["Scope", "Primary and secondary packaging"]],
      blocks: [
        { t: "split", n: "01", label: "The brand", lead: "Founded in 1906 in Hamburg, Montblanc has become synonymous with the art of writing and fine craftsmanship.",
          text: ["Our task: reimagine the unboxing of the Montblanc Rollerball pen with packaging that communicates luxury, protection and the brand story."],
          points: [["Audience", "Business people, high net worth individuals, gift buyers and collectors aged 30 to 65."], ["Market", "Premium gifting, corporate gifting and personal luxury retail."], ["Constraint", "Secondary and tertiary packaging."]] },
        { t: "split", n: "02", label: "Existing packaging", lead: "We started by taking the original box apart and measuring every piece of it." },
        { t: "grid", cls: "g2 cover", imgs: [["pk-existing1", "The original sleeve"], ["pk-existing2", "Opened"]] },
        { t: "full", img: ["pk-orig-dims", "Original packaging dimensions"] },
        { t: "split", n: "03", label: "Design brief", lead: "Packaging that carries a feeling of pride and the brand identity, unboxes in layers, and stores the pen easily." },
        { t: "split", n: "04", label: "Ideations", lead: "Cylinders, flip caps, spring lifts and folding shells, all sketched around the six point star." },
        { t: "grid", cls: "g3 cover", imgs: [["pk-idea1", "Twist open cylinder"], ["pk-idea3", "Spring lift"], ["pk-idea4", "Shell forms"], ["pk-idea5", "Rotating base"], ["pk-idea6", "Insert studies"], ["pk-idea2", "Pen holder"]] },
        { t: "grid", cls: "g2", imgs: [["pk-sketch1", "Primary packaging"], ["pk-sketch2", "Secondary packaging"], ["pk-sketch3", "Star lid"], ["pk-sketch4", "Folding sleeve"]] },
        { t: "split", n: "05", label: "Concept", lead: "A tall cylinder for the primary pack, sized to the pen, inside a secondary shell with the star cut into its lid." },
        { t: "full", img: ["pk-concept-dims", "Concept packaging dimensions"] },
        { t: "split", n: "06", label: "Mock-ups", lead: "Quick paper and plastic mock-ups tested how the pen presents itself as the pack opens." },
        { t: "grid", cls: "g4 cover", imgs: [["pk-mock1", "Mock-up 1"], ["pk-mock2", "Mock-up 2"], ["pk-mock3", "Mock-up 3"], ["pk-mock4", "Mock-up 4"]] },
        { t: "split", n: "07", label: "Final", lead: "A black cylinder that splits along its length, tied with a gold cord, with the six point star set into the lid." },
        { t: "grid", cls: "g2", imgs: [["pk-final1", "Closed"], ["pk-final2", "Opening"]] },
        { t: "split", n: "08", label: "Secondary packaging", lead: "160 × 70 mm. It comes apart into two shells that cradle the primary pack." },
        { t: "grid", cls: "g3 cover", imgs: [["pk-sec-top", "Star lid"], ["pk-sec1", "Tied shut"], ["pk-sec2", "Lid detail"]] },
        { t: "full", img: ["pk-disassembled", "Disassembled"] },
        { t: "split", n: "09", label: "Primary packaging", lead: "160 × 40 mm. A star profiled sleeve that lifts away to present the pen." },
        { t: "grid", cls: "g2 cover", imgs: [["pk-prim2", "Closed"], ["pk-prim1", "Pen revealed"]] },
      ],
    },

    /* ---- Miscellaneous shelf ---- */
    {
      id: "puc", no: "05", ord: 5, shelf: "projects", title: "PUC Reimagined", spine: "PUC Reimagined", cat: "interaction", catLabel: "Interaction design",
      book: { c: "#232427", ink: "#f2c230", h: 42, w: 214, mark: "05", pose: "lying" },
      sub: "A self-service Pollution Under Control test for Indian petrol stations",
      cover: "puc-hero", pos: "50% 50%", thumb: "puc-hero", accent: "#c99a12",
      meta: [["Focus", "Digital interaction design"], ["Team", "Aryan Pillai, Aaditya Karwa, Ashay Bandvalkar, Sara Khan"], ["Research", "Operator interviews + survey of 21 drivers"], ["Scope", "Portal, kiosk and VR training world"]],
      blocks: [],
    },
    {
      id: "xerox", no: "06", ord: 5.5, shelf: "projects", title: "Print & Xerox Redesigned", spine: "Printing Service", cat: "service", catLabel: "Service design",
      book: { c: "#16223a", ink: "#01d09c", h: 46, w: 232, mark: "06", pose: "lying" },
      sub: "A campus print and Xerox service, redesigned around one order ID",
      cover: "xerox-hero", pos: "50% 50%", thumb: "xerox-hero", accent: "#01a87e",
      meta: [["Focus", "Service design"], ["Team", "Aryan Pillai, Mrinalini N Nambiar, Niyati Shah"], ["Research", "Survey of 38 students, 4 operator interviews"], ["Scope", "Student app, floor kiosk and operator ledger"]],
      blocks: [],
    },
    {
      id: "sketching", no: "S3", ord: 8, shelf: "misc", title: "Sketching", cat: "skill", catLabel: "Skill showcase",
      book: { c: "#e8b931", ink: "#2a2310", h: 90, w: 52, mark: "SK" },
      sub: "Pencil, pen, marker and digital sketches, from form studies to finished renders",
      cover: "sk-bag-render", pos: "50% 50%", thumb: "sk-bags", accent: "#a87a0c",
      meta: [["Media", "Pencil · pen · markers"], ["Digital", "Sketched renders"], ["Focus", "Form exploration"], ["Subjects", "Bags, appliances, furniture, watches"]],
      blocks: [
        { t: "split", n: "01", label: "Bag form exploration", lead: "Dozens of silhouettes, narrowed to one sling bag and rendered digitally with its straps, pockets and front view." },
        { t: "full", img: ["sk-bags", "Bag form exploration"] },
        { t: "full", img: ["sk-bag-render", "Final digitally sketched render"] },
        { t: "split", n: "02", label: "Product studies", lead: "Appliance studies in pen and marker, from exploded attachment ideas to a fully coloured hair dryer." },
        { t: "grid", cls: "g2", imgs: [["sk-device", "Attachment study"], ["sk-dryer-sketch", "Appliance study"]] },
        { t: "full", img: ["sk-dryer-marker", "Marker render"] },
        { t: "split", n: "03", label: "From the projects", lead: "Every project on the shelf started on paper." },
        { t: "grid", cls: "g2", imgs: [["anchor-sketches", "Anchor ideation"], ["fs-sketches", "FlowSofa forms"], ["fs-concept", "Ribbon sofa concept"], ["es-sketch2", "EdgeSide mechanism"]] },
        { t: "grid", cls: "g3", imgs: [["watch-sketch1", "Dial sketches"], ["watch-sketch2", "Marker studies"], ["pk-sketch3", "Packaging lid"]] },
      ],
    },
    {
      id: "modelling", no: "S4", ord: 9, shelf: "misc", title: "3D Modelling", cat: "skill", catLabel: "Skill showcase",
      book: { c: "#2f6fdb", ink: "#f2f6ff", h: 100, w: 56, mark: "3D" },
      sub: "CAD explorations and product renders in Fusion 360, Blender and KeyShot",
      cover: null, thumb: "cad-board", accent: "#2f6fdb",
      meta: [["Software", "Fusion 360 · Blender · KeyShot"], ["Focus", "Mechanisms, toys, products"], ["Output", "CAD, exploded views, renders"], ["Experience", "3D Visualiser, Morgan Consultants"]],
      blocks: [
        { t: "split", n: "01", label: "CAD explorations", lead: "A toy figure, a giraffe lamp, an electric toothbrush and an engine, each modelled part by part." },
        { t: "full", img: ["cad-board", "CAD explorations"] },
        { t: "grid", cls: "g3", imgs: [["cad-1", "Toy figure"], ["cad-3", "Engine block"], ["cad-5", "Pistons and crank"]] },
        { t: "split", n: "02", label: "Mechanisms", lead: "Modelling the moving parts is how I check that an idea actually works." },
        { t: "grid", cls: "g2", imgs: [["anchor-exploded", "Anchor exploded view"], ["anchor-gears", "Spur gear train"]] },
        { t: "split", n: "03", label: "Renders", lead: "Final renders, lit and staged so the product reads at a glance." },
        { t: "grid", cls: "g2 cover", imgs: [["anchor-hero", "Anchor"], ["terragrip-hero", "TerraGrip"], ["es-render", "EdgeSide"], ["fs-render", "FlowSofa"]] },
      ],
    },
    {
      id: "resume", no: "S5", ord: 10, shelf: "misc", title: "Résumé", cat: "profile", catLabel: "One page",
      book: { c: "#2b4a6b", ink: "#f2ece0", h: 32, w: 170, mark: "CV", pose: "lying" },
      sub: "Education, experience and skills on one page",
      cover: null, thumb: null, accent: "#d9531e",
      meta: [["Name", "Aryan Pillai"], ["Role", "Industrial Designer"], ["Based in", "Mumbai, Maharashtra"], ["Format", "PDF, one page"]],
      blocks: [{ t: "resume" }],
    },
    {
      id: "about", no: "S6", ord: 11, shelf: "misc", title: "About me", cat: "profile", catLabel: "Profile",
      book: { c: "#6d5f4f", ink: "#f4efe6", h: 40, w: 196, mark: "AP", pose: "lying" },
      sub: "Industrial Design student at ISDI, Atlas SkillTech University",
      cover: "about-photo", pos: "50% 30%", thumb: "about-photo", accent: "#d9531e",
      meta: [["Studying", "B.Des Product Design, 2023 to 2027"], ["Based in", "Mumbai"], ["Software", "Blender · Fusion 360 · KeyShot"], ["Languages", "English · Hindi · Marathi"]],
      blocks: [{ t: "about" }],
    },
  ];
  P.sort((a, b) => a.ord - b.ord);
  const N = P.length;

  const WATCH = {
    shukti: {
      name: "Shukti", sub: "Sanskrit · mother-of-pearl", swatch: "linear-gradient(135deg,#f3ede2,#c9a96b)",
      story: "Shukti captures the quiet calm of morning light over still water. A single golden lotus sits at twelve on a mother-of-pearl dial, with fine radiating lines like light breaking across water. The rounded cushion case in warm gold sits on a handloom-textured strap.",
      cols: [["Pearl", "#efe9df"], ["Linen", "#e3d8c3"], ["Gold", "#c9a96b"]],
      imgs: [["shukti-pair", "Shukti: the pair"], ["shukti-dial", "A lotus resting on pearl"], ["shukti-form", "Soft cushion, woven strap"], ["shukti-colours", "Four pearls, four mornings"]],
    },
    tara: {
      name: "Tāra", sub: "Sanskrit · star", swatch: "linear-gradient(135deg,#d9d2e8,#b8b8bf)",
      story: "Tāra draws on the tiny four-point buti stars woven into heirloom silk saris and on the night sky. Buti stars mark the hours on a dial textured like handwoven silk, with a zodiac gemstone set into the star. The owner's constellation is engraved on the caseback.",
      cols: [["Lavender", "#c9c0dc"], ["Blush", "#ecd3d0"], ["Silver", "#c8c8cc"]],
      imgs: [["tara-pair", "Tāra: the pair"], ["tara-dial", "Buti stars on woven silk"], ["tara-form", "Moonlit silver, lavender strap"], ["tara-colours", "A sky in four shades"]],
    },
  };

  const PROCESS = [
    { step: "Research", img: "terragrip-problems", cap: "TerraGrip · user interviews", title: "Watch people struggle first", body: "For TerraGrip I interviewed three gardeners aged 44 to 67. All three found the handle too thin, and that single finding shaped the whole product.", tools: ["Interviews", "Observation", "Personas"], src: "terragrip", x: -72, y: -36, r: -4 },
    { step: "Ideate", img: "anchor-sketches", cap: "Anchor · concept sketches", title: "Sketch many, keep a few", body: "Pages of grips, clamps and gear layouts come before any CAD. For Anchor, the two handle gearbox only appeared after dozens of other attempts.", tools: ["Pen sketching", "Marker rendering", "Mood boards"], src: "anchor", x: 64, y: -28, r: 3 },
    { step: "Prototype", img: "tg-prototypes", cap: "TerraGrip · form prototypes", title: "Test it in the hand", body: "Four TerraGrip directions were each prototyped quickly in form, so grip angle, scoop size and strap position could be judged by feel and not on paper.", tools: ["Form models", "Grip tests", "Iteration"], src: "terragrip", x: -48, y: 32, r: -2 },
    { step: "Engineer", img: "anchor-exploded", cap: "Anchor · exploded view", title: "Make the mechanism do the work", body: "A spur gear train, tongue and groove slides, leg locks. I model the moving parts in Fusion 360 so the object, not the user, provides the force.", tools: ["Fusion 360", "Mechanisms", "Technical drawing"], src: "anchor", x: 56, y: 36, r: 4 },
    { step: "Visualise", img: "edgeside-cmf", cap: "EdgeSide · CMF board", title: "Render it in the room it lives in", body: "CMF boards, material swatches and scene renders in Blender and KeyShot show how a product looks, feels and fits into an actual home.", tools: ["Blender", "KeyShot", "CMF"], src: "edgeside", x: 0, y: 0, r: -1 },
  ];

  /* ================= NAV ================= */
  const nav = $("#nav"), menuBtn = $("#menuBtn"), navLinks = $("#navLinks");
  let lastY = 0;
  addEventListener("scroll", () => {
    const y = scrollY;
    nav.classList.toggle("is-scrolled", y > 20);
    nav.classList.toggle("is-hidden", y > 300 && y > lastY && !navLinks.classList.contains("is-open"));
    lastY = y;
  }, { passive: true });
  menuBtn.addEventListener("click", () => {
    const open = navLinks.classList.toggle("is-open");
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  $$("a", navLinks).forEach((a) => a.addEventListener("click", () => {
    navLinks.classList.remove("is-open"); menuBtn.setAttribute("aria-expanded", "false");
  }));
  const spy = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) $$("a", navLinks).forEach((a) => a.classList.toggle("is-current", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  ["work", "process", "about", "contact"].forEach((id) => spy.observe(document.getElementById(id)));

  /* ================= WALL SHELVES ================= */
  const mod = (a, n) => ((a % n) + n) % n;
  let mx = innerWidth / 2, my = innerHeight / 2, caseOpen = false, active = -1, lastBook = null;

  function showNow(i) {
    if (i === active) return;
    active = i;
    $$(".book").forEach((b) => b.classList.toggle("is-current", +b.dataset.i === i));
  }
  const goTo = (i) => showNow(i);

  /* build the books */
  const books = [];
  P.forEach((p, i) => {
    const b = document.createElement("button");
    const bk = p.book;
    b.className = `book ${bk.pose || ""}`;
    b.dataset.i = i;
    b.style.setProperty("--c", bk.c);
    b.style.setProperty("--ink", bk.ink);
    b.style.setProperty("--h", bk.h);
    b.style.setProperty("--w", bk.w);
    b.setAttribute("aria-label", `Open ${p.title}: ${p.sub}`);
    b.innerHTML = `<span class="bk-top"></span><span class="bk-sd bk-l"></span><span class="bk-sd bk-r"></span><span class="bk-face"><span class="bk-stripes"></span><span class="bk-title">${esc(p.spine || p.title)}</span><span class="bk-no">${esc(bk.mark)}</span></span>`;
    b.addEventListener("focus", () => showNow(i));
    b.addEventListener("click", (e) => {
      if (dragJustEnded) { e.preventDefault(); return; }
      lastBook = b;
      pullOut(i, b);
    });
    if ((bk.pose || "").includes("lying")) $(p.shelf === "misc" ? "#stackMisc" : "#stackProjects").appendChild(b);
    else $(p.shelf === "misc" ? "#booksMisc" : "#booksProjects").appendChild(b);
    books.push(b);
  });
  [["projects", "#countProjects"], ["misc", "#countMisc"]].forEach(([sh, id]) =>
    $(id).textContent = String(P.filter((p) => p.shelf === sh).length).padStart(2, "0") + " books");

  /* ---------- shelf physics: each upright book is a damped rotational spring.
     Books pivot on their bottom corner, knock their neighbours when they tip,
     lift a little when you point at them and can be dragged over. ---------- */
  const RAD = Math.PI / 180;
  const bodies = books.filter((b) => !b.classList.contains("lying")).map((el) => ({
    el, shelf: el.parentNode, th0: el.classList.contains("lean") ? -9 : 0, th: 0, om: 0,
    y: 0, vy: 0, ty: 0, drag: false, dragTh: 0, wake: 0, h: 0, x: 0, w: 0,
  }));
  bodies.forEach((B) => { B.th = B.th0; });
  let dragJustEnded = false, physAwake = true;
  function measure() {
    bodies.forEach((B) => { B.h = B.el.offsetHeight; B.x = B.el.offsetLeft; B.w = B.el.offsetWidth; });
    // a leaning book tips until its top corner rests on the book to its left (or on that book's top corner)
    bodies.forEach((B, k) => {
      const A = bodies[k - 1];
      if (!B.el.classList.contains("lean") || !A || A.shelf !== B.shelf) return;
      const gap = Math.max(0, B.x - (A.x + A.w)) + 1;
      let th = Math.asin(Math.min(1, gap / B.h));
      if (A.h < B.h * Math.cos(th)) th = Math.atan(gap / A.h);
      B.th0 = -th / RAD;
      if (!B.drag) B.th = B.th0;
    });
  }
  measure();
  addEventListener("resize", () => { measure(); physAwake = true; });
  const pairs = [];
  for (let k = 0; k < bodies.length - 1; k++) if (bodies[k].shelf === bodies[k + 1].shelf) pairs.push([bodies[k], bodies[k + 1]]);

  // books fall onto the shelf and bounce
  if (!reduce) {
    const t0 = performance.now() + 300;
    bodies.forEach((B, k) => { B.y = -90; B.wake = t0 + k * 70; B.el.style.opacity = 0; });
    books.filter((b) => b.classList.contains("lying")).forEach((b, k) =>
      b.animate([{ transform: "translateY(-40px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 700, easing: EASE, delay: 900 + k * 90, fill: "backwards" }));
  }

  function physics(dt, now) {
    if (reduce || !physAwake) return;
    let energy = 0;
    for (const B of bodies) {
      if (now < B.wake) continue;
      if (B.el.style.opacity === "0") B.el.style.opacity = "";
      // rotation
      const target = B.drag ? B.dragTh : B.th0;
      const K = B.drag ? 520 : 150, C = B.drag ? 40 : 10;
      B.om += (-K * (B.th - target) - C * B.om) * dt;
      B.th += B.om * dt;
      B.th = Math.max(-38, Math.min(38, B.th));
      // lift (falls with gravity, then rests on the plank)
      if (B.y < B.ty - 0.5 && B.ty === 0 && !B.landed) { B.vy += 2600 * dt; }
      else { B.vy += (-320 * (B.y - B.ty) - 24 * B.vy) * dt; }
      B.y += B.vy * dt;
      if (B.ty === 0 && B.y > 0) { B.y = 0; B.vy = -B.vy * 0.28; B.landed = true; if (Math.abs(B.vy) < 20) B.vy = 0; }
      energy += Math.abs(B.om) + Math.abs(B.th - target) * 4 + Math.abs(B.vy) + Math.abs(B.y - B.ty) * 4;
    }
    // contacts between neighbours, measured at the height of the shorter book
    for (let it = 0; it < 3; it++) {
      for (const [A, Bk] of pairs) {
        const hc = Math.min(A.h, Bk.h) * 0.92;
        const gap = Bk.x - (A.x + A.w);
        const eA = hc * Math.sin(A.th * RAD), eB = hc * Math.sin(Bk.th * RAD);
        const pen = eA - eB - gap;
        if (pen <= 0) continue;
        const shareA = A.drag ? 0 : Bk.drag ? 1 : 0.5;
        const nA = (eA - pen * shareA) / hc, nB = (eB + pen * (1 - shareA)) / hc;
        A.th = Math.asin(Math.max(-1, Math.min(1, nA))) / RAD;
        Bk.th = Math.asin(Math.max(-1, Math.min(1, nB))) / RAD;
        const v = (A.om + Bk.om) / 2;           // inelastic: they move together
        if (!A.drag) A.om = v; if (!Bk.drag) Bk.om = v;
      }
    }
    for (const B of bodies) {
      if (now < B.wake) { B.el.style.transform = `translateY(${B.y}px) rotate(${B.th}deg)`; continue; }
      B.el.style.transformOrigin = B.th >= 0 ? "100% 100%" : "0% 100%";
      B.el.style.transform = `translateY(${B.y.toFixed(2)}px) rotate(${B.th.toFixed(3)}deg)`;
    }
    if (energy < 0.05 && bodies.every((B) => now >= B.wake && !B.drag)) physAwake = false;
  }
  const wakeUp = () => { physAwake = true; };

  bodies.forEach((B) => {
    const el = B.el;
    el.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { B.ty = -14; wakeUp(); } showNow(+el.dataset.i); });
    el.addEventListener("pointerleave", () => { if (!B.drag) { B.ty = 0; wakeUp(); } });
    // brushing past a book gives it a nudge in the direction of travel
    el.addEventListener("pointermove", (e) => {
      if (B.drag || e.pointerType !== "mouse" || down) return;
      B.om += Math.max(-60, Math.min(60, e.movementX * 3.2)); wakeUp();
    });
    let down = null;
    el.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      down = { x: e.clientX, t: performance.now(), lastX: e.clientX, lastT: performance.now(), v: 0 };
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - down.x, now = performance.now();
      down.v = (e.clientX - down.lastX) / Math.max(1, now - down.lastT); down.lastX = e.clientX; down.lastT = now;
      if (!B.drag && Math.abs(dx) > 6) { B.drag = true; el.parentNode.classList.add("is-grabbing"); }
      if (B.drag) { B.dragTh = Math.max(-34, Math.min(34, dx * 0.4)); wakeUp(); }
    });
    const end = () => {
      if (!down) return;
      if (B.drag) {
        B.drag = false; B.om += down.v * 220; B.ty = 0; wakeUp();
        el.parentNode.classList.remove("is-grabbing");
        dragJustEnded = true; setTimeout(() => { dragJustEnded = false; }, 0);
      }
      down = null;
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
  });
  if (reduce) bodies.forEach((B) => { if (B.th0) B.el.style.transform = `rotate(${B.th0}deg)`; });

  /* ---------- click: the book slides up out of the shelf, turns to face you,
     opens, and waits for a second click before growing into the project page ---------- */
  let flying = false, flyWait = null;
  function pullOut(i, el) {
    if (flying) return;
    if (reduce) { openCase(i, el.getBoundingClientRect(), "book"); return; }
    flying = true;
    const p = P[i], bk = p.book, lying = el.classList.contains("lying");
    const B = bodies.find((x) => x.el === el);
    const len = lying ? el.offsetWidth : el.offsetHeight, thick = lying ? el.offsetHeight : el.offsetWidth;
    if (B) { B.drag = false; B.ty = 0; }

    // 1. slide out of the shelf (the real book, in 2D)
    const lift = lying ? 0 : -len * 0.42, shift = lying ? -len * 0.35 : 0;
    const startT = B ? `translateY(${B.y}px) rotate(${B.th}deg)` : "none";
    const slide = el.animate([{ transform: startT }, { transform: `translate(${shift}px, ${lift}px)` }],
      { duration: 420, easing: "cubic-bezier(.3,0,.2,1)", fill: "forwards" });

    slide.onfinish = () => {
      const r = el.getBoundingClientRect();
      const vw = innerWidth, vh = innerHeight;
      // portrait phones: the cover flips up like a top bound notebook, so the page can use the full width
      // phones held upright only: touch screen, no hover, portrait. Computers always open sideways, whatever the window shape
      const tall = vh > vw && vw < 820 && matchMedia("(hover: none) and (pointer: coarse)").matches;
      let H, W, fx, fy;
      if (tall) {
        W = Math.min(vw * 0.88, 460); H = Math.min(vh * 0.56, W * 1.45);
        fx = (vw - W) / 2; fy = vh * 0.97 - H;      // page sits low; the opened cover runs up past the top edge
      } else {
        H = Math.min(vh * 0.66, 560, (vw * 0.9) / 1.44); W = H * 0.72;
        fx = vw / 2; fy = vh / 2 - H / 2;           // spine on the centre line, cover opens to the left
      }
      const k0 = len / H, T = thick / k0;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const rz = lying ? 90 : 0;

      const fly = document.createElement("div");
      fly.className = "fly";
      fly.innerHTML = `<div class="fly-shade"></div>
        <div class="fly-book" style="width:${W}px;height:${H}px;--c:${bk.c};--ink:${bk.ink}">
          <div class="fb-back" style="transform:translateZ(${-T / 2}px) rotateY(180deg)"></div>
          <div class="fb-block" style="width:${T}px;transform:translateZ(${T / 2}px) rotateY(90deg)"></div>
          <div class="fb-page" style="--acc:${p.accent || "#d9531e"};transform:translateZ(${T / 2 - 1}px)">
            <p class="caption-3">${esc(p.shelf === "misc" ? "Miscellaneous" : "Project " + p.no)}</p>
            <h3>${esc(p.title)}</h3><p class="body-3">${esc(p.sub)}</p>
            ${p.bookImgs ? `<div class="fb-duo">${p.bookImgs.map(([im, cap]) => `<figure><div class="fb-img"><img src="${IMG(im)}" alt="${esc(cap)}" ${SLOT}></div><figcaption class="caption-4">${esc(cap)}</figcaption></figure>`).join("")}</div>`
            : (p.cover || p.thumb) ? `<div class="fb-img"><img src="${IMG(p.cover || p.thumb)}" alt="" style="object-position:${p.pos || "50% 50%"}" ${SLOT}></div>` : ""}
            <p class="fb-hint caption-3">Click again to view whole project</p></div>
          <div class="fb-cover" style="transform:translateZ(${T / 2}px)">
            <div class="fb-front"><div class="fb-stripes"></div><h3>${esc(p.title)}</h3><p>${esc(p.catLabel)}</p><span class="fb-mark">${esc(bk.mark)} · Aryan Pillai</span></div>
            <div class="fb-inside"></div></div>
          <div class="fb-spine" style="width:${T}px;height:${H}px;transform:translateZ(${-T / 2}px) rotateY(-90deg)">
            <div class="book" style="--c:${bk.c};--ink:${bk.ink};position:absolute;left:0;top:0;width:${thick}px;height:${len}px;transform:scale(${1 / k0});transform-origin:0 0">
              <span class="bk-face"><span class="bk-stripes"></span><span class="bk-title">${esc(p.spine || p.title)}</span><span class="bk-no">${esc(bk.mark)}</span></span></div></div>
        </div>`;
      document.body.appendChild(fly);
      const book3d = $(".fly-book", fly), cover = $(".fb-cover", fly), shade = $(".fly-shade", fly), hint = $(".fb-hint", fly);
      el.classList.add("is-flying");

      // perspective() sits inside the book's own transform, so the book is always seen head on
      const pose = (x, y, rot, ry, s) => `translate3d(${x}px,${y}px,0) perspective(${1800 * s}px) rotateZ(${rot}deg) rotateY(${ry}deg) scale(${s})`;
      const TURN = 820, OPEN = 720;
      // 2. turn around while travelling to the centre
      const turn = book3d.animate([
        { transform: pose(cx, cy - H / 2, rz, 90, k0) },
        { transform: pose(fx, fy, 0, 0, 1) },
      ], { duration: TURN, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" });
      const dim = shade.animate([{ opacity: 0 }, { opacity: 1 }], { duration: TURN, easing: EASE, fill: "forwards" });
      // 3. open the cover
      if (tall) { fly.classList.add("is-tall"); cover.style.transformOrigin = "50% 0"; }
      const ax = tall ? "rotateX" : "rotateY", ang = tall ? 165 : -165;
      const open = cover.animate([
        { transform: `translateZ(${T / 2}px) ${ax}(0deg)` },
        { transform: `translateZ(${T / 2}px) ${ax}(${ang}deg)` },
      ], { duration: OPEN, delay: TURN + 40, easing: "cubic-bezier(.55,0,.2,1)", fill: "forwards" });

      const finish = () => { fly.remove(); slide.cancel(); el.classList.remove("is-flying"); flying = false; flyWait = null; };

      open.onfinish = () => {
        hint.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 500, easing: EASE, fill: "forwards" });
        fly.classList.add("is-waiting");
        // 4a. second click on the book: grow the page into the project
        const go = () => {
          fly.classList.remove("is-waiting"); flyWait = null;
          if (B) { B.y = 0; B.vy = 0; }
          const pr = $(".fb-page", fly).getBoundingClientRect();
          try { openCase(i, pr, "book"); } catch (err) { finish(); throw err; }
          fly.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, delay: 120, easing: EASE, fill: "forwards" }).onfinish = finish;
        };
        // 4b. click outside or Escape: close it and put it back on the shelf
        const back = () => {
          fly.classList.remove("is-waiting");
          hint.style.opacity = 0;
          open.reverse();
          open.onfinish = () => {
            turn.reverse(); dim.reverse();
            turn.onfinish = () => {
              if (B) { B.y = lift; B.vy = 0; B.th = 0; B.om = 0; wakeUp(); }
              finish();
            };
          };
        };
        book3d.addEventListener("click", go, { once: true });
        shade.addEventListener("click", back, { once: true });
        flyWait = back;
      };
    };
  }
  addEventListener("pointermove", (e) => {
    mx = e.clientX; my = e.clientY;
  }, { passive: true });

  addEventListener("keydown", (e) => {
    if (lbOpen) {
      if (e.key === "Escape") closeLB(); else if (e.key === "ArrowLeft") stepLB(-1); else if (e.key === "ArrowRight") stepLB(1);
      return;
    }
    if (flyWait && e.key === "Escape") { flyWait(); return; }
    if (caseOpen && e.key === "Escape") requestClose();
  });

  /* the cursor lives in cursor.js, shared with the showcases */
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000); last = now;
    if (!caseOpen) { const steps = 3; for (let s = 0; s < steps; s++) physics(dt / steps, now); }
    requestAnimationFrame(frame);
  }

  /* ================= INDEX LIST ================= */
  const index = $("#index");
  P.forEach((p, i) => {
    if (p.shelf !== "projects") return;
    const b = document.createElement("button");
    b.className = "row";
    b.innerHTML = `<span class="lbl">${p.no}</span><span class="row-title">${esc(p.title)}</span><span class="row-sub">${esc(p.sub)}</span><span class="lbl row-cat">${esc(p.catLabel)}</span>`;
    b.addEventListener("click", () => openCase(i, b.getBoundingClientRect()));
    index.appendChild(b);
  });

  /* ================= PROCESS ================= */
  const stepsEl = $("#steps");
  const ARROW = '<svg width="16" height="16" viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="m221.66 133.66-72 72a8 8 0 0 1-11.32-11.32L196.69 136H40a8 8 0 0 1 0-16h156.69l-58.35-58.34a8 8 0 0 1 11.32-11.32l72 72a8 8 0 0 1 0 11.32Z"/></svg>';
  PROCESS.forEach((st, i) => {
    const proj = P.find((p) => p.id === st.src);
    const li = document.createElement("li");
    li.className = "step";
    li.innerHTML = `
      <p class="step-no">${String(i + 1).padStart(2, "0")}</p>
      <div class="step-main">
        <p class="caption-3 step-name">${st.step}</p>
        <h3>${st.title}</h3>
      </div>
      <div class="step-detail">
        <p class="body-3">${st.body}</p>
        <ul class="step-tools caption-4" aria-label="Tools">${st.tools.map((t) => `<li>${t}</li>`).join("")}</ul>
        <button class="step-link" type="button">See it in ${proj.title} ${ARROW}</button>
      </div>`;
    li.querySelector(".step-link").addEventListener("click", (e) => openCase(P.indexOf(proj), li.getBoundingClientRect()));
    stepsEl.appendChild(li);
  });
  // rows rise in once as they enter
  const stepIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); stepIO.unobserve(e.target); }
  }), { rootMargin: "0px 0px -10% 0px" });
  $$(".step", stepsEl).forEach((s) => stepIO.observe(s));


  /* ================= CASE STUDY ================= */
  const caseEl = $("#case"), caseBody = $("#caseBody"), caseProg = $("#caseProg"), caseCrumb = $("#caseCrumb");
  let curCase = -1, closeRect = null, pushed = false;

  const SLOT = `onerror="this.parentNode.classList.add('is-empty');this.remove()"`;
  const fig = ([src, cap], extra = "") => `<figure class="c-fig ${extra}" data-lb><img src="${IMG(src)}" alt="${esc(cap)}" loading="lazy" ${SLOT}><figcaption class="lbl">${esc(cap)}</figcaption></figure>`;
  function renderBlock(b) {
    switch (b.t) {
      case "split": return `<section class="c-sec"><div class="c-split"><p class="lbl c-label"><b>${b.n}</b>${esc(b.label)}</p><div>
        <p class="c-lead">${esc(b.lead)}</p>${(b.text || []).map((t) => `<p class="c-text">${esc(t)}</p>`).join("")}
        ${b.chips ? `<div class="chips">${b.chips.map((c) => `<span>${esc(c)}</span>`).join("")}</div>` : ""}
        ${b.points ? `<div class="c-points">${b.points.map(([h, p], i) => `<div class="c-point"><span class="lbl">${String(i + 1).padStart(2, "0")}</span><h4>${esc(h)}</h4><p>${esc(p)}</p></div>`).join("")}</div>` : ""}
        ${b.img ? `<div class="c-full">${fig(b.img)}</div>` : ""}</div></div></section>`;
      case "grid": return `<section class="c-sec" style="padding-top:16px"><div class="c-grid ${b.cls}">${b.imgs.map((im) => fig(im)).join("")}</div></section>`;
      case "full": return `<section class="c-sec" style="padding-top:16px">${fig(b.img)}${b.note ? `<p class="lbl c-note">${esc(b.note)}</p>` : ""}</section>`;
      case "quote": return `<section class="c-sec"><div class="c-split"><span></span><blockquote style="margin:0"><p class="c-quote">${esc(b.q)}</p><span class="lbl c-cite">${esc(b.by)}</span></blockquote></div></section>`;
      case "personas": return `<section class="c-sec" style="padding-top:0"><div class="personas">${b.items.map(([a, r, f]) => `<div class="persona"><div class="age">${a}<small>yrs</small></div><h4>${esc(r)}</h4><p>${esc(f)}</p></div>`).join("")}</div></section>`;
      case "insights": return `<section class="c-sec" style="padding-top:0"><div class="insights">${b.items.map(([h, p, n]) => `<div class="insight"><h4>${esc(h)}</h4><p>${esc(p)}</p><div class="meter" aria-label="${n} of 3 users">${[0, 1, 2].map((k) => `<i class="${k < n ? "on" : ""}" style="transition-delay:${k * 120}ms"></i>`).join("")}<span class="lbl">${n}/3</span></div></div>`).join("")}</div></section>`;
      case "toggle": return `<section class="c-sec" style="padding-top:0"><div class="c-split"><span></span><div>
        <div class="seg" role="tablist"><span class="thumb"></span><button class="is-active" role="tab" aria-selected="true" data-i="0">${esc(b.a[0])}</button><button role="tab" aria-selected="false" data-i="1">${esc(b.b[0])}</button></div>
        <div class="swap-stage"><img class="is-on" src="${IMG(b.a[1])}" alt="${esc(b.a[0])}"><img src="${IMG(b.b[1])}" alt="${esc(b.b[0])}"></div></div></div></section>`;
      case "extend": return `<section class="c-sec" style="padding-top:0"><div class="extend">
        <svg viewBox="0 0 640 260" role="img" aria-label="Side table elevation with an extending walnut top">
          <line x1="0" y1="236" x2="640" y2="236" stroke="rgba(20,20,20,.25)"/>
          <g id="esSlide"><rect x="160" y="92" width="240" height="26" rx="2" fill="#6b4630"/><rect x="372" y="118" width="12" height="118" fill="#3d2a1f"/></g>
          <rect x="140" y="86" width="250" height="34" rx="3" fill="#d6b88f"/>
          <rect x="140" y="86" width="250" height="5" fill="#e6cda8"/>
          <rect x="156" y="120" width="12" height="116" fill="#3d2a1f"/><rect x="362" y="120" width="12" height="116" fill="#3d2a1f"/>
          <text x="265" y="74" text-anchor="middle" font-family="Space Grotesk" font-weight="600" font-size="11" letter-spacing="1" fill="#5e5a52">OAK MAIN TOP</text>
          <text id="esLabel" x="400" y="146" text-anchor="middle" font-family="Space Grotesk" font-weight="600" font-size="11" letter-spacing="1" fill="#5e5a52" opacity="0">WALNUT SLIDE</text>
        </svg>
        <div><p class="lbl">Usable surface</p><div class="readout"><span id="esOut">+0%</span><small>illustrative</small></div>
          <p>The walnut top rides out on a tongue-and-groove rail, carrying its own pair of legs.</p>
          <label class="lbl" for="esRange" style="display:block;margin-bottom:4px">Pull the top</label>
          <input id="esRange" type="range" min="0" max="100" value="0"></div></div></section>`;
      case "swatches": return `<section class="c-sec" style="padding-top:0"><div class="swatches">${b.items.map(([im, h, p]) => `<div class="swatch"><img src="${IMG(im)}" alt="${esc(h)}" loading="lazy"><div><h4>${esc(h)}</h4><p>${esc(p)}</p></div></div>`).join("")}</div></section>`;
      case "watch": { const w = WATCH[b.k]; return `<section class="c-sec watch-sec"><div class="c-split"><p class="lbl c-label"><b>${b.n}</b>${esc(w.name)}</p><div>
        <h3 class="watch-name">${esc(w.name)}</h3><p class="lbl watch-sub">${esc(w.sub)}</p>
        <p class="c-lead">${esc(w.story)}</p>
        <div class="variant-dots">${w.cols.map(([n, c]) => `<span class="lbl"><i style="background:${c}"></i>${esc(n)}</span>`).join("")}</div></div></div>
        <div class="c-full">${fig(w.imgs[0])}</div>
        <div class="c-grid g3 cover">${w.imgs.slice(1).map((im) => fig(im)).join("")}</div></section>`; }
      case "variant": return `<section class="c-sec" style="padding-top:0"><div class="variant">
        <div class="variant-tabs" role="tablist">${Object.entries(WATCH).map(([k, w], i) => `<button role="tab" aria-selected="${i === 0}" class="${i === 0 ? "is-active" : ""}" data-v="${k}"><i style="background:${w.swatch}"></i>${esc(w.name)}</button>`).join("")}</div>
        <div class="variant-body"><div class="v-swap" id="vFig"></div><div class="v-swap" id="vText"></div></div>
        <div class="c-grid g3 cover v-swap" id="vGrid"></div></div></section>`;
    }
    if (b.t === "resume") return `<section class="c-sec"><div class="resume-solo">
        <div class="resume-side"><p class="c-lead">The short version of everything on these shelves.</p>
          <p class="c-text">Education, work experience, skills and academic projects on one A4 page.</p>
          <a class="btn" href="assets/Aryan-Pillai-Resume.pdf" download>Download PDF</a>
          <a class="link-arrow" href="assets/Aryan-Pillai-Resume.pdf" target="_blank" rel="noopener">Open in a new tab</a></div></div></section>`;
    if (b.t === "about") return `<section class="c-sec"><div class="c-split"><p class="lbl c-label"><b>01</b>Profile</p><div>
        <p class="c-lead">An Industrial Design student passionate about concept development and form exploration, with an interest in furniture, toys and automotive design.</p>
        <p class="c-text">I bring ideas to life through sketching and 3D modelling in Blender and Fusion 360, and I enjoy refining concepts into thoughtful, well executed design solutions.</p></div></div></section>
      <section class="c-sec"><div class="c-split"><p class="lbl c-label"><b>02</b>Experience</p><div class="c-points">
        <div class="c-point"><span class="lbl">May to Nov 2024</span><h4>3D Visualiser, Morgan Consultants and Services</h4><p>3D visualisations of floor layouts, room spaces built in Blender, and research on site.</p></div>
        <div class="c-point"><span class="lbl">May to Aug 2024</span><h4>Set Design, Gandhi The Musical</h4><p>Designed the sets, created the props and managed backstage prop fixes.</p></div></div></div></section>
      <section class="c-sec"><div class="c-split"><p class="lbl c-label"><b>03</b>Education</p><div class="c-points">
        <div class="c-point"><span class="lbl">2023 to 2027</span><h4>B.Des Product Design</h4><p>ISDI, Atlas SkillTech University (ongoing)</p></div>
        <div class="c-point"><span class="lbl">2021 to 2023</span><h4>Senior Secondary (XII)</h4><p>RD and SH National College</p></div></div></div></section>
      <section class="c-sec"><div class="c-split"><p class="lbl c-label"><b>04</b>Skills and interests</p><div>
        <div class="chips">${["CAD modelling", "Technical drawing", "Product sketching", "Rapid prototyping", "Concept development"].map((s) => `<span>${s}</span>`).join("")}</div>
        <div class="chips">${["Furniture", "Toys", "Automobiles", "3D visualisation"].map((s) => `<span>${s}</span>`).join("")}</div>
        <p class="c-text" style="margin-top:24px"><a class="link-arrow" href="mailto:arynndzns@gmail.com">arynndzns@gmail.com</a></p></div></div></section>`;
    return "";
  }

  // project id → folder in showcases/
  const SHOWCASE = { anchor: "anchor", terragrip: "terragrip", edgeside: "edgeside", flowsofa: "flowsofa", packaging: "pen-packaging", watch: "shukti-tara", puc: "puc", xerox: "xerox" };
  // the showcase's own menu asks to switch project or go back to the shelves
  addEventListener("message", (e) => {
    const s = e.data && e.data.showcase;
    if (!s || !caseOpen) return;
    if (s === "close") return requestClose();
    const n = P.findIndex((p) => p.id === s);
    if (n < 0) return;
    goTo(n);
    history.replaceState({ case: P[n].id }, "", "#/" + P[n].id);
    showCase(n, true);
  });

  /* ---------- Glass bar: Home, Contact, Résumé, Next book ---------- */
  const glass = $("#glassBar"), gThumb = $("#glassThumb"), gNext = $("#glassNext");
  let afterClose = null;   // run once the sheet has fully closed (e.g. scroll to Contact)
  const nextOnShelf = (i) => {
    const same = P.map((q, k) => k).filter((k) => P[k].shelf === P[i].shelf && SHOWCASE[P[k].id]);
    return same[(same.indexOf(i) + 1) % same.length];
  };
  const updateGlass = (i) => gNext.setAttribute("aria-label", `Next book: ${P[nextOnShelf(i)].title}`);
  glass.addEventListener("click", (e) => {
    const b = e.target.closest("[data-g]"); if (!b) return;
    const g = b.dataset.g;
    if (g === "home") requestClose();
    else if (g === "contact") {
      afterClose = () => requestAnimationFrame(() => $("#contact").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }));
      requestClose();
    } else if (g === "next" && curCase >= 0) {
      const n = nextOnShelf(curCase);
      goTo(n);
      history.replaceState({ case: P[n].id }, "", "#/" + P[n].id);
      showCase(n, true);
    }
  });
  // the dark highlight: two critically damped springs, one per edge, so it stretches like a liquid and can be redirected mid-flight
  {
    const sp = { l: { x: 0, v: 0, t: 0 }, r: { x: 0, v: 0, t: 0 } };
    let raf = 0, last = 0, lit = null, placed = false;
    const K = (resp) => (2 * Math.PI / resp) ** 2;
    const step = (s, k, dt) => { const c = 2 * Math.sqrt(k); s.v += (-k * (s.x - s.t) - c * s.v) * dt; s.x += s.v * dt; };
    const paint = () => {
      const w = gThumb.offsetWidth;
      gThumb.style.clipPath = `inset(0 ${Math.max(0, w - sp.r.x)}px 0 ${Math.max(0, sp.l.x)}px round 9999px)`;
    };
    const tick = (now) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016); last = now;
      const goingRight = sp.r.t > sp.r.x;   // the edge in the direction of travel leads
      for (let n = 0; n < 2; n++) {
        step(sp.l, K(goingRight ? 0.42 : 0.26), dt / 2);
        step(sp.r, K(goingRight ? 0.26 : 0.42), dt / 2);
      }
      paint();
      const busy = [sp.l, sp.r].some((s) => Math.abs(s.x - s.t) > 0.3 || Math.abs(s.v) > 3);
      raf = busy ? requestAnimationFrame(tick) : 0;
      if (!busy) { sp.l.x = sp.l.t; sp.r.x = sp.r.t; paint(); }
    };
    const moveTo = (el) => {
      if (lit) lit.classList.remove("is-lit");
      lit = el; el.classList.add("is-lit");
      const tb = gThumb.getBoundingClientRect(), r = el.getBoundingClientRect();
      sp.l.t = r.left - tb.left; sp.r.t = r.right - tb.left;
      if (!placed || reduce) { sp.l.x = sp.l.t; sp.r.x = sp.r.t; sp.l.v = sp.r.v = 0; placed = true; paint(); }
      else if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
      glass.classList.add("has-thumb");
    };
    const rest = () => {
      glass.classList.remove("has-thumb");
      if (lit) lit.classList.remove("is-lit");
      lit = null; placed = false;
    };
    // respond on pointer-down as well as hover, so a tap lights the item instantly
    glass.addEventListener("pointerover", (e) => { const b = e.target.closest(".glass-item"); if (b && b !== lit) moveTo(b); });
    glass.addEventListener("pointerdown", (e) => { const b = e.target.closest(".glass-item"); if (b && b !== lit) moveTo(b); });
    glass.addEventListener("pointerleave", (e) => { if (!glass.contains(document.activeElement) || e.pointerType === "mouse") rest(); });
    glass.addEventListener("focusin", (e) => { const b = e.target.closest(".glass-item"); if (b) moveTo(b); });
    glass.addEventListener("focusout", (e) => { if (!glass.contains(e.relatedTarget)) rest(); });
  }

  function buildCase(i) {
    const p = P[i];
    const same = P.map((q, k) => k).filter((k) => P[k].shelf === p.shelf);
    const ni = same[(same.indexOf(i) + 1) % same.length], nx = P[ni];
    caseBody.style.setProperty("--accent", p.accent);
    caseBody.classList.toggle("c-fit", !!p.fit);
    const kick = p.shelf === "misc" ? `Miscellaneous · ${p.catLabel}` : `Project ${p.no} of ${String(P.filter((q) => q.shelf === "projects").length).padStart(2, "0")} · ${p.catLabel}`;
    caseCrumb.textContent = kick;
    // projects with a product showcase: show that page instead of the block layout
    const show = SHOWCASE[p.id];
    caseEl.classList.toggle("is-show", !!show);
    $("#caseClose").textContent = show ? "← Back to shelves" : "← Close";
    if (show) {
      updateGlass(i);
      caseBody.innerHTML = `<h2 class="sr-only" id="caseTitle">${esc(p.title)}</h2>
        <iframe class="c-show" src="showcases/${show}/index.html" title="${esc(p.title)} showcase"></iframe>`;
      return;
    }
    caseBody.innerHTML = `
      <header class="c-hero">
        <p class="lbl c-kicker"><span class="mask"><span class="rise">${esc(kick)}</span></span></p>
        <h2 class="c-title" id="caseTitle"><span class="mask"><span class="rise">${esc(p.title)}</span></span></h2>
        <p class="c-sub"><span class="mask"><span class="rise">${esc(p.sub)}</span></span></p>
        ${p.cover ? `<div class="c-cover"><img src="${IMG(p.cover)}" alt="${esc(p.title)}: cover" style="object-position:${p.pos}" ${SLOT}></div>` : ""}
        <div class="c-meta">${p.meta.map(([k, v]) => `<div><p class="lbl">${esc(k)}</p><p>${esc(v)}</p></div>`).join("")}</div>
      </header>
      ${p.blocks.map(renderBlock).join("")}
      <nav class="c-next" aria-label="Next project"><button data-next="${(i + 1) % N}">
        <div><p class="lbl">${p.shelf === "misc" ? "Next on the shelf" : "Next project · " + nx.no}</p><h3>${esc(nx.title)}</h3></div>
        ${nx.thumb ? `<div class="thumb"><img src="${IMG(nx.thumb)}" alt="" loading="lazy" ${SLOT}></div>` : ""}</button></nav>`;
    wireCase();
  }

  function wireCase() {
    // toggles
    $$(".seg", caseBody).forEach((seg) => {
      const btns = $$("button", seg), thumb = $(".thumb", seg), imgs = $$("img", seg.nextElementSibling);
      const place = (b) => { thumb.style.width = b.offsetWidth + "px"; thumb.style.transform = `translateX(${b.offsetLeft}px)`; };
      requestAnimationFrame(() => place(btns[0]));
      btns.forEach((b, i) => b.addEventListener("click", () => {
        btns.forEach((x) => { x.classList.toggle("is-active", x === b); x.setAttribute("aria-selected", x === b); });
        imgs.forEach((im, j) => im.classList.toggle("is-on", j === i));
        place(b);
      }));
    });
    // extend demo
    const rng = $("#esRange", caseBody);
    if (rng) {
      const slide = $("#esSlide", caseBody), out = $("#esOut", caseBody), lab = $("#esLabel", caseBody);
      const upd = () => {
        const t = rng.value / 100, ext = t * 190;
        slide.setAttribute("transform", `translate(${ext} 0)`);
        lab.setAttribute("x", 400 + ext / 2 + 40 * t); lab.setAttribute("opacity", t > 0.25 ? 1 : 0);
        out.textContent = `+${Math.round((ext / 250) * 100)}%`;
      };
      rng.addEventListener("input", upd); upd();
    }
    // watch variants
    const vt = $$(".variant-tabs button", caseBody);
    if (vt.length) {
      const fillV = (k) => {
        const w = WATCH[k];
        $("#vFig", caseBody).innerHTML = fig(w.imgs[0]);
        $("#vText", caseBody).innerHTML = `<h3>${esc(w.name)}</h3><span class="lbl">${esc(w.sub)}</span><p class="c-text">${esc(w.story)}</p>
          <div class="variant-dots">${w.cols.map(([n, c]) => `<span class="lbl"><i style="background:${c}"></i>${esc(n)}</span>`).join("")}</div>`;
        $("#vGrid", caseBody).innerHTML = w.imgs.slice(1).map((im) => fig(im)).join("");
      };
      fillV("shukti");
      vt.forEach((b) => b.addEventListener("click", () => {
        if (b.classList.contains("is-active")) return;
        vt.forEach((x) => { x.classList.toggle("is-active", x === b); x.setAttribute("aria-selected", x === b); });
        const parts = $$(".v-swap", caseBody);
        parts.forEach((p) => p.classList.add("is-out"));
        setTimeout(() => { fillV(b.dataset.v); requestAnimationFrame(() => parts.forEach((p) => p.classList.remove("is-out"))); }, reduce ? 0 : 260);
      }));
    }
    // meters animate in when seen
    const mo = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); mo.unobserve(e.target); } }), { root: caseEl, threshold: 0.6 });
    $$(".meter", caseBody).forEach((m) => mo.observe(m));
    // next project
    $("[data-next]", caseBody).addEventListener("click", (e) => {
      const n = +e.currentTarget.dataset.next;
      goTo(n);
      history.replaceState({ case: P[n].id }, "", "#/" + P[n].id);
      showCase(n, true);
    });
  }

  function riseIn(delay = 0) {
    if (reduce) return;
    $$(".c-hero .rise", caseBody).forEach((r, i) =>
      r.animate([{ transform: "translateY(110%)" }, { transform: "translateY(0)" }], { duration: 900, easing: EASE, delay: delay + i * 75, fill: "both" }));
    const cov = $(".c-cover", caseBody);
    if (!cov) return;
    cov.animate([{ clipPath: "inset(18% 8% 0 8% round 12px)", transform: "translateY(30px)" }, { clipPath: "inset(0 0 0 0 round 12px)", transform: "none" }], { duration: 1100, easing: EASE, delay: delay + 200, fill: "both" });
  }

  function showCase(i, fresh) {
    curCase = i; buildCase(i);
    caseEl.scrollTop = 0; caseProg.style.transform = "scaleX(0)";
    if (fresh) riseIn(0);
  }

  function coverRect() {
    if (!lastBook) return null;
    const r = lastBook.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight ? r : null;
  }

  function openCase(i, rect, tilt = false, push = true) {
    if (i < 0) return;
    if (caseOpen) { showCase(i, true); return; }
    caseOpen = true; closeRect = tilt === "book" ? "cover" : rect; tilt = false;
    showCase(i, false);
    caseEl.hidden = false; document.body.classList.add("locked");
    // the glass bar materialises: it settles down into place and comes into focus
    if (SHOWCASE[P[i].id]) glass.animate(reduce
      ? [{ opacity: 0 }, { opacity: 1 }]
      : [{ opacity: 0, transform: "translateX(-50%) translateY(-12px) scale(.94)" }, { opacity: 1, transform: "translateX(-50%) translateY(0) scale(1)" }],
      { duration: reduce ? 200 : 600, delay: reduce || !rect ? 0 : 750, easing: EASE, fill: "backwards" });
    if (push) { history.pushState({ case: P[i].id }, "", "#/" + P[i].id); pushed = true; }
    const vw = innerWidth, vh = innerHeight;
    if (!reduce && rect) {
      const from = `inset(${rect.top}px ${vw - rect.right}px ${vh - rect.bottom}px ${rect.left}px round 3px)`;
      caseEl.style.transformOrigin = `${rect.left + rect.width / 2}px ${rect.top + rect.height / 2}px`;
      caseEl.animate([{ clipPath: from, transform: `rotate(${tilt ? -4.5 : 0}deg)` }, { clipPath: "inset(0 0 0 0 round 0px)", transform: "rotate(0deg)" }],
        { duration: 1050, easing: "cubic-bezier(.76,0,.18,1)", fill: "both" });
      riseIn(620);
    } else riseIn(0);
    setTimeout(() => $("#caseClose").focus({ preventScroll: true }), reduce ? 0 : 700);
  }

  function closeCase() {
    if (!caseOpen) return;
    caseOpen = false;
    const done = () => {
      caseEl.hidden = true; caseEl.getAnimations().forEach((a) => a.cancel());
      document.body.classList.remove("locked"); caseBody.innerHTML = "";
      if (afterClose) { const f = afterClose; afterClose = null; f(); }
    };
    let rect = null, tilt = false;
    if (closeRect === "cover") { rect = coverRect(); tilt = false; }
    if (reduce || !rect) {
      if (reduce) return done();
      caseEl.animate([{ clipPath: "inset(0 0 0 0)", transform: "translateY(0)" }, { clipPath: "inset(100% 0 0 0)", transform: "translateY(40px)" }],
        { duration: 650, easing: "cubic-bezier(.76,0,.18,1)", fill: "both" }).onfinish = done;
      return;
    }
    const vw = innerWidth, vh = innerHeight;
    caseEl.style.transformOrigin = `${rect.left + rect.width / 2}px ${rect.top + rect.height / 2}px`;
    caseEl.animate([{ clipPath: "inset(0 0 0 0 round 0px)", transform: "rotate(0deg)" },
      { clipPath: `inset(${rect.top}px ${vw - rect.right}px ${vh - rect.bottom}px ${rect.left}px round 3px)`, transform: `rotate(${tilt ? -4.5 : 0}deg)` }],
      { duration: 850, easing: "cubic-bezier(.76,0,.18,1)", fill: "both" }).onfinish = done;
  }
  function requestClose() {
    if (pushed) { pushed = false; history.back(); }
    else { closeCase(); history.replaceState(null, "", location.pathname + location.search); }
  }
  $("#caseClose").addEventListener("click", requestClose);
  addEventListener("popstate", () => {
    const id = (location.hash.match(/^#\/(\w+)/) || [])[1];
    const i = P.findIndex((p) => p.id === id);
    if (i >= 0) { goTo(i); caseOpen ? showCase(i, true) : openCase(i, null, false, false); }
    else { pushed = false; closeCase(); }
  });
  caseEl.addEventListener("scroll", () => {
    const m = caseEl.scrollHeight - caseEl.clientHeight;
    caseProg.style.transform = `scaleX(${m > 0 ? caseEl.scrollTop / m : 0})`;
  }, { passive: true });
  // focus trap
  caseEl.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const f = $$("button, a, input, [tabindex]:not([tabindex='-1'])", caseEl).filter((x) => x.offsetParent);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });

  /* ================= LIGHTBOX ================= */
  const lb = $("#lightbox"), lbImg = $("#lbImg"), lbCap = $("#lbCap");
  let lbList = [], lbI = 0, lbOpen = false;
  caseBody.addEventListener("click", (e) => {
    const f = e.target.closest("[data-lb]"); if (!f || !$("img", f)) return;
    lbList = $$("[data-lb] img", caseBody); lbI = lbList.indexOf($("img", f));
    showLB(); lb.hidden = false; lbOpen = true;
    if (!reduce) lb.animate([{ clipPath: "inset(50% 0 50% 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 500, easing: EASE });
    $("#lbClose").focus();
  });
  function showLB() { const im = lbList[lbI]; lbImg.src = im.src; lbImg.alt = im.alt; lbCap.textContent = `${im.alt} · ${lbI + 1} / ${lbList.length}`; }
  function stepLB(d) { lbI = mod(lbI + d, lbList.length); showLB(); }
  function closeLB() { lb.hidden = true; lbOpen = false; }
  $("#lbClose").addEventListener("click", closeLB);
  $("#lbPrev").addEventListener("click", () => stepLB(-1));
  $("#lbNext").addEventListener("click", () => stepLB(1));
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLB(); });

  /* ================= SMALL THINGS ================= */
  const toast = $("#toast"); let toastTO;
  function say(msg) { toast.textContent = msg; toast.classList.add("is-on"); clearTimeout(toastTO); toastTO = setTimeout(() => toast.classList.remove("is-on"), 2200); }
  $("#copyEmail").addEventListener("click", async (e) => {
    const email = e.currentTarget.dataset.email;
    try { await navigator.clipboard.writeText(email); }
    catch { const t = document.createElement("textarea"); t.value = email; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove(); }
    $("#emailHint").textContent = "Copied"; say("Email copied to clipboard");
    setTimeout(() => { $("#emailHint").textContent = "Copy"; }, 2400);
  });

  /* postcard note: validate, then open the visitor's email app with it filled in */
  const noteForm = $("#noteForm"), noteName = $("#noteName"), noteMsg = $("#noteMsg"), noteErr = $("#noteErr");
  function checkNote() {
    const name = noteName.value.trim(), msg = noteMsg.value.trim();
    noteName.setAttribute("aria-invalid", !name);
    noteMsg.setAttribute("aria-invalid", msg.length < 10);
    if (!name && msg.length < 10) return "Add your name and a short note.";
    if (!name) return "Add your name so I know who wrote.";
    if (msg.length < 10) return "Write at least a sentence in the note.";
    return "";
  }
  noteForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const err = checkNote();
    noteErr.textContent = err;
    if (err) { (noteName.getAttribute("aria-invalid") === "true" ? noteName : noteMsg).focus(); return; }
    const topic = noteForm.elements.topic.value;
    const subject = `${topic} · from ${noteName.value.trim()}`;
    const body = `${noteMsg.value.trim()}\n\n${noteName.value.trim()}`;
    location.href = `mailto:arynndzns@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    say("Opening your email app");
  });
  [noteName, noteMsg].forEach((f) => f.addEventListener("input", () => {
    if (noteErr.textContent) noteErr.textContent = checkNote();
  }));
  $("#pmYear").textContent = new Date().getFullYear();

  // observe the (unclipped) parent: a fully clipped element never reports as intersecting
  const ro = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    $$(":scope > .reveal", e.target).forEach((el, i) => setTimeout(() => el.classList.add("is-in"), i * 120));
    ro.unobserve(e.target);
  }), { threshold: 0.15 });
  new Set($$(".reveal").map((el) => el.parentElement)).forEach((p) => ro.observe(p));

  $("#year").textContent = new Date().getFullYear();
  const clock = $("#clock");
  const tick = () => { clock.textContent = new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }) + " IST"; };
  tick(); setInterval(tick, 30000);

  /* tagline: each word lights up as it crosses a line 55% down the viewport */
  const tag = $("#tagText");
  if (tag) {
    tag.innerHTML = tag.textContent.trim().split(/\s+/).map((w) => `<span class="w">${esc(w)}</span>`).join(" ");
    if (reduce) $$(".w", tag).forEach((w) => w.classList.add("on"));
    else {
      const wo = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("on"); wo.unobserve(e.target); }
      }), { rootMargin: "0px 0px -45% 0px" });
      $$(".w", tag).forEach((w) => wo.observe(w));
    }
  }

  /* hero copy entrance */
  // headline lines rise out of their masks, the rest follows
  if (!reduce) {
    $$(".hero .hl .ln > span").forEach((el, i) =>
      el.animate([{ transform: "translateY(105%)" }, { transform: "none" }], { duration: 1100, easing: EASE, delay: 100 + i * 110, fill: "backwards" }));
    $$(".hero-copy > :not(h1)").forEach((el, i) =>
      el.animate([{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }], { duration: 800, easing: EASE, delay: 420 + i * 80, fill: "backwards" }));
    $$(".shelf-unit").forEach((el, i) =>
      el.animate([{ opacity: 0, transform: "translateY(40px)" }, { opacity: 1, transform: "none" }], { duration: 1000, easing: EASE, delay: 300 + i * 160, fill: "backwards" }));
  }

  /* magnetic buttons (mouse only) */
  if (!reduce && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    $$(".magnet").forEach((m) => {
      m.addEventListener("pointermove", (e) => {
        const r = m.getBoundingClientRect();
        m.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      m.addEventListener("pointerleave", () => { m.style.transform = ""; });
    });
  }

  /* hero entrance */
  if (!reduce) $$(".hero-head .rise").forEach((r, i) =>
    r.animate([{ transform: "translateY(110%)" }, { transform: "translateY(0)" }], { duration: 1000, easing: EASE, delay: 120 + i * 90, fill: "both" }));

  /* boot */
  P.forEach((p) => { if (p.cover) { const im = new Image(); im.src = IMG(p.cover); } });
  const startId = (location.hash.match(/^#\/(\w+)/) || [])[1];
  const startI = P.findIndex((p) => p.id === startId);
  if (startI >= 0) { history.replaceState({ case: startId }, "", "#/" + startId); openCase(startI, null, false, false); }
  requestAnimationFrame(frame);
})();