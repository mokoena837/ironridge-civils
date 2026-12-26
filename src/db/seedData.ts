import { sql } from 'drizzle-orm';
import { db } from './index.ts';
import { jobs, newsArticles, projects, quoteRequests, services, contactMessages, jobApplications } from './schema.ts';

const IMAGES = {
  heroBridge: '/src/assets/images/hero_highway_bridge_1798321935534.jpg',
  earthworks: '/src/assets/images/project_earthworks_1798321935613.jpg',
  urbanRoad: '/src/assets/images/project_urban_road_1798321935703.jpg',
  waterPlant: '/src/assets/images/project_water_plant_1798321936924.jpg',
  commercialFrame: '/src/assets/images/project_commercial_frame_1798321937209.jpg',
  safetyTeam: '/src/assets/images/safety_team_site_1798321938236.jpg',
};

let seedPromise: Promise<void> | null = null;

async function runSeedInternal(): Promise<void> {
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(services);

  if (Number(count) > 0) {
    return;
  }

  const serviceRows = await db
    .insert(services)
    .values([
      {
        slug: 'roads-and-bridges',
        title: 'Roads & Bridges',
        summary: 'Arterial highways, cantilevered concrete viaducts, asphalt rehabilitation, and grade-separated interchanges engineered for heavy freight loads.',
        description:
          'Ironridge Civils constructs high-capacity road corridors and structural concrete bridges across urban and regional networks. Our in-house survey, formwork, and surfacing crews manage every phase from geotechnical piling through lane markings and guardrail commissioning under live traffic management protocols.',
        capabilities: JSON.stringify([
          'Post-tensioned concrete viaducts and box-girder bridges',
          'Dual-carriageway highway construction and widening',
          'Heavy-duty asphalt paving and pavement rehabilitation',
          'Bridge deck waterproofing, bearings, and expansion joints',
          'Precast kerbing, acoustic barriers, and smart road signage',
        ]),
        iconName: 'Route',
        imageUrl: IMAGES.heroBridge,
        orderIndex: 1,
        featured: true,
      },
      {
        slug: 'bulk-earthworks',
        title: 'Bulk Earthworks',
        summary: 'GPS machine-controlled cut-to-fill, rock blasting, slope stabilization, and engineered platform compaction for industrial and energy precincts.',
        description:
          'We mobilize our own fleet of heavy excavators, articulated dump trucks, and compaction trains to shape complex terrain to millimeter tolerances. Integrated Trimble 3D grading controls cut rework, verify layer density in real time, and keep earthmoving schedules predictable across wet and dry seasons.',
        capabilities: JSON.stringify([
          '3D GPS laser-graded industrial and warehouse platforms',
          'Mass cut-to-fill balancing and haul-road engineering',
          'Controlled rock excavation, crushing, and screening',
          'Soil nail walls, gabions, and embankment stabilization',
          'Dynamic compaction and geotechnical layer verification',
        ]),
        iconName: 'Layers',
        imageUrl: IMAGES.earthworks,
        orderIndex: 2,
        featured: true,
      },
      {
        slug: 'water-and-utilities',
        title: 'Water & Utilities',
        summary: 'Municipal reinforced concrete reservoirs, bulk water pipelines, stormwater attenuation systems, and pump station civil works.',
        description:
          'Reliable water and municipal utility infrastructure demands water-tight concrete precision and disciplined pressure testing. Ironridge Civils partners with metropolitan municipalities and industrial estates to deliver potable water storage, rising mains, sewer trunk lines, and underground ducting.',
        capabilities: JSON.stringify([
          'Reinforced concrete reservoirs and water-retaining structures',
          'HDPE, ductile iron, and steel bulk water pipelines',
          'Stormwater box culverts and regional attenuation basins',
          'Pump station civil construction and valve chamber galleries',
          'Sub-surface electrical, fiber, and gas utility corridors',
        ]),
        iconName: 'Droplets',
        imageUrl: IMAGES.waterPlant,
        orderIndex: 3,
        featured: true,
      },
      {
        slug: 'commercial-builds',
        title: 'Commercial & Industrial Builds',
        summary: 'Turnkey logistics hubs, steel portal-frame warehouses, laser-screeded floor slabs, and heavy-vehicle concrete hardstands.',
        description:
          'From brownfield site clearance to final occupancy sign-off, our building division delivers high-bay industrial facilities, cold-storage terminals, and corporate fleet depots. We self-perform structural concrete, reinforcing steel, and site-wide civil services to keep handover dates locked in.',
        capabilities: JSON.stringify([
          'Structural steel portal-frame logistics and manufacturing plants',
          'Super-flat laser-screeded industrial floor slabs',
          'Reinforced concrete apron slabs and interlink loading docks',
          'Perimeter security walls, gatehouses, and weighbridge civils',
          'Full design-build coordination with structural engineers',
        ]),
        iconName: 'Building2',
        imageUrl: IMAGES.commercialFrame,
        orderIndex: 4,
        featured: true,
      },
      {
        slug: 'concrete-structures',
        title: 'Structural Concrete',
        summary: 'Architectural off-shutter concrete, heavy machine foundations, retaining walls, and complex civil formwork packages.',
        description:
          'Our specialist concrete teams execute high-specification structural pours where durability, finish quality, and tight tolerances cannot be compromised. Using modular formwork and continuous thermal curing sensors, we achieve consistent structural integrity across bridges, shafts, and foundations.',
        capabilities: JSON.stringify([
          'Deep pile caps, raft foundations, and heavy equipment plinths',
          'Off-shutter architectural concrete walls and bridge piers',
          'Post-tensioned transfer beams and suspended concrete slabs',
          'Cantilever and reinforced earth retaining wall systems',
          'Structural concrete repair, jacketing, and cathodic protection',
        ]),
        iconName: 'Hammer',
        imageUrl: IMAGES.urbanRoad,
        orderIndex: 5,
        featured: false,
      },
      {
        slug: 'safety-and-compliance',
        title: 'Traffic & Site Engineering',
        summary: 'ISO-aligned construction management, live corridor traffic accommodation, environmental remediation, and QA surveying.',
        description:
          'Every project is backed by our internal safety engineering, environmental control, and survey verification team. We design phased traffic accommodation plans, sediment containment schemes, and digital as-built models that protect workers, commuters, and adjacent ecosystems.',
        capabilities: JSON.stringify([
          'Phased highway traffic accommodation and detour signage',
          'Environmental management, silt traps, and dust suppression',
          'High-precision UAV drone volumetric progress surveys',
          'Concrete lab testing, density logs, and digital QA dossiers',
          'Zero-harm permit-to-work systems and subcontractor audits',
        ]),
        iconName: 'ShieldCheck',
        imageUrl: IMAGES.safetyTeam,
        orderIndex: 6,
        featured: false,
      },
    ])
    .onConflictDoNothing()
    .returning();

  const serviceBySlug = new Map<string, number>();
  const allServices =
    serviceRows.length > 0 ? serviceRows : await db.select().from(services);
  for (const s of allServices) {
    serviceBySlug.set(s.slug, s.id);
  }

  await db
    .insert(projects)
    .values([
      {
        slug: 'kestrel-gorge-viaduct',
        title: 'Kestrel Gorge Viaduct',
        client: 'National Roads Directorate',
        location: 'Eastern Escarpment Corridor',
        sector: 'Roads & Bridges',
        status: 'Completed',
        contractValue: 'R510M',
        completionDate: 'February 2026',
        summary: 'Twin-leg cantilevered reinforced concrete highway bridge spanning 340m across an active river gorge with zero lost-time injuries.',
        scope:
          'Ironridge Civils acted as principal contractor for the 340-meter balanced-cantilever concrete viaduct connecting two mountain freight corridors. Works included deep rock-socketed piling, inclined concrete V-piers, post-tensioned box-girder segments, waterproof bridge deck surfacing, and crash-rated steel parapet barriers.',
        outcome:
          'Opened six weeks ahead of the contractual baseline, cutting average heavy-haul transit times across the ridge by 24 minutes while logging 612,000 injury-free work hours.',
        highlights: JSON.stringify([
          '340m total span with 68m gorge clearance',
          '14,800m³ high-strength 60MPa structural concrete poured',
          'Delivered 6 weeks ahead of baseline schedule',
          '612,000 work hours with zero lost-time injuries',
        ]),
        imageUrl: IMAGES.heroBridge,
        featured: true,
        serviceId: serviceBySlug.get('roads-and-bridges') ?? null,
      },
      {
        slug: 'highveld-logistics-earthworks',
        title: 'Highveld Freight Park Earthworks',
        client: 'Meridian Industrial REIT',
        location: 'Midrand, Gauteng',
        sector: 'Bulk Earthworks',
        status: 'Completed',
        contractValue: 'R210M',
        completionDate: 'November 2025',
        summary: 'Precision terraced bulk earthworks and stabilized gravel pads covering 48 hectares for a multi-tenant distribution hub.',
        scope:
          'Our earthmoving division relocated 1.4 million cubic meters of shale and dolerite using GPS-guided excavators and articulated haul fleets. Scope encompassed engineered cut-to-fill balancing, sub-grade lime stabilization, perimeter stormwater berms, and ready-to-build concrete service trenches.',
        outcome:
          'Handed over four fully serviced industrial platforms with 98% Mod AASHTO compaction compliance verified across 2,140 density tests, enabling steel erection to start two months early.',
        highlights: JSON.stringify([
          '1.4M m³ total earth and rock volume shifted',
          '48-hectare master-graded precinct with 4 terrace pads',
          '100% onsite material reuse eliminating external spoil haulage',
          '2,140 nuclear density tests passed first submission',
        ]),
        imageUrl: IMAGES.earthworks,
        featured: true,
        serviceId: serviceBySlug.get('bulk-earthworks') ?? null,
      },
      {
        slug: 'westgate-arterial-interchange',
        title: 'Westgate Arterial Interchange',
        client: 'Metropolitan Transit Authority',
        location: 'Pretoria West',
        sector: 'Roads & Bridges',
        status: 'Completed',
        contractValue: 'R345M',
        completionDate: 'August 2025',
        summary: 'Grade-separated dual carriageway interchange eliminating a major freight bottleneck along the western ring road.',
        scope:
          'Executed under continuous daytime commuter traffic, this project replaced a signalized junction with two curved overpass ramps, 6.4km of widened asphalt carriageway, precast median drainage channels, LED mast lighting, and smart intersection loop sensors.',
        outcome:
          'Reduced peak-hour queue delays by 63% across the western freight belt while maintaining uninterrupted two-lane access throughout 18 months of staged construction.',
        highlights: JSON.stringify([
          '6.4km of heavy-duty polymer-modified asphalt carriageway',
          'Two curved precast beam overpass ramps',
          '63% reduction in measured peak-hour freight congestion',
          'Zero night-time corridor closures missed',
        ]),
        imageUrl: IMAGES.urbanRoad,
        featured: true,
        serviceId: serviceBySlug.get('roads-and-bridges') ?? null,
      },
      {
        slug: 'clearwater-45ml-reservoir',
        title: 'Clearwater 45ML Reservoir & Gallery',
        client: 'Regional Water Board',
        location: 'Centurion East',
        sector: 'Water & Utilities',
        status: 'In Progress',
        contractValue: 'R265M',
        completionDate: 'July 2026',
        summary: 'Reinforced concrete potable water storage reservoir paired with an automated stainless-steel valve gallery and telemetry chamber.',
        scope:
          'Construction of a dual-cell 45-megaliter reinforced concrete water reservoir, complete with under-drainage leakage detection, internal stainless-steel pipework manifolds, actuated butterfly valves, elevated galvanized inspection walkways, and 3.2km of DN900 rising main.',
        outcome:
          'Currently at 82% completion with structural hydro-testing of Cell A passed at zero drop over 72 hours. Once commissioned, the facility will secure reserve capacity for 140,000 residents.',
        highlights: JSON.stringify([
          '45-megaliter dual-cell water-retaining concrete structure',
          'DN900 welded steel rising main and valve gallery',
          'Cell A passed 72-hour hydrostatic drop test',
          '82% complete and tracking on budget',
        ]),
        imageUrl: IMAGES.waterPlant,
        featured: true,
        serviceId: serviceBySlug.get('water-and-utilities') ?? null,
      },
      {
        slug: 'foundry-south-distribution-hub',
        title: 'Foundry South Distribution Hub',
        client: 'Vanguard Cold Chain',
        location: 'Alberton Industrial Zone',
        sector: 'Commercial Builds',
        status: 'Completed',
        contractValue: 'R295M',
        completionDate: 'January 2026',
        summary: 'Turnkey 32,000m² clear-span steel logistics warehouse featuring a jointless laser-screeded slab and 18 loading bays.',
        scope:
          'Delivered as a single-point design-build package incorporating piling foundations, structural steel portal framing, high-tolerance FM2 industrial concrete flooring, external reinforced interlink hardstands, fire water tank plinths, and perimeter drainage.',
        outcome:
          'Completed within 11 months from site establishment to practical completion, allowing Vanguard Cold Chain to commission automated racking systems right on launch date.',
        highlights: JSON.stringify([
          '32,000m² steel portal frame with 14.5m eave height',
          'FM2 flatness-rated laser-screeded fiber concrete slab',
          '18 dock-levelers and heavy-duty concrete yard apron',
          'Delivered on fixed-price turnkey contract in 11 months',
        ]),
        imageUrl: IMAGES.commercialFrame,
        featured: false,
        serviceId: serviceBySlug.get('commercial-builds') ?? null,
      },
      {
        slug: 'ridgeway-stormwater-culvert',
        title: 'Ridgeway Flood Attenuation Upgrade',
        client: 'City Infrastructure Office',
        location: 'Johannesburg South',
        sector: 'Civil Infrastructure',
        status: 'In Progress',
        contractValue: 'R142M',
        completionDate: 'September 2026',
        summary: 'Precast twin box culverts, energy dissipation structures, and gabion channel lining protecting 120 hectares of urban industrial land.',
        scope:
          'Designed to resolve recurring 1-in-50-year stormwater flooding, Ironridge Civils is installing 2.1km of twin precast concrete box culverts, reinforced headwalls, silt retention forebays, and rehabilitated riparian embankment zones.',
        outcome:
          'Phase 1 upstream culvert ties are live and weathered two major seasonal storm events with zero surface inundation reported across adjacent warehouses.',
        highlights: JSON.stringify([
          '2.1km of twin 2.4m × 1.8m precast box culverts',
          '1-in-50-year storm event capacity upgrade',
          'Integrated silt forebays and wetland filtration banks',
          'Phase 1 operational with zero flooding incidents',
        ]),
        imageUrl: IMAGES.safetyTeam,
        featured: false,
        serviceId: serviceBySlug.get('safety-and-compliance') ?? null,
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(newsArticles)
    .values([
      {
        slug: 'kestrel-gorge-viaduct-opens-early',
        title: 'Kestrel Gorge Viaduct Opens Six Weeks Ahead of Schedule',
        category: 'Project Milestone',
        excerpt: 'Our bridge division completed final deck waterproofing and load testing on the 340m viaduct with over 612,000 injury-free hours logged.',
        content:
          'Following 26 months of continuous structural work across challenging alpine terrain, Ironridge Civils has formally handed over the Kestrel Gorge Viaduct to the National Roads Directorate six weeks ahead of the original baseline schedule.\n\nThe twin-leg inclined V-piers were cast using custom self-climbing formwork designed to minimize ground disturbance along the gorge floor. By operating parallel batching and pre-assembly yards on both abutments, our bridge crews shortened balanced-cantilever cycle times by 18%.\n\nFull dynamic load testing confirmed deflection readings comfortably within design tolerances, and the corridor is now open to unrestricted regional freight traffic.',
        author: 'Daniel Mokoena, Operations Director',
        publishedAt: '2026-03-14',
        readTime: '4 min read',
        imageUrl: IMAGES.heroBridge,
        published: true,
      },
      {
        slug: 'two-million-hours-zero-lti',
        title: 'Ironridge Civils Surpasses Two Million Injury-Free Site Hours',
        category: 'Safety',
        excerpt: 'Strict permit-to-work routines, weekly leadership walks, and crane exclusion zones powered our strongest annual safety record.',
        content:
          'Every active site across our road, water, and building divisions contributed to surpassing two million consecutive work hours without a lost-time injury this quarter.\n\nRather than treating safety as a paperwork exercise, our site supervisors lead short visual risk briefings before every shift change. All heavy-plant corridors enforce physical pedestrian separation, automated reversing radar, and spotter sign-off prior to blind lifts.\n\nWe will continue investing in formal rigging, working-at-heights, and temporary traffic management certifications across both permanent staff and specialist subcontractor teams.',
        author: 'Nadia Patel, Head of HSE',
        publishedAt: '2026-02-21',
        readTime: '3 min read',
        imageUrl: IMAGES.safetyTeam,
        published: true,
      },
      {
        slug: 'clearwater-cell-a-hydro-test-passed',
        title: 'Clearwater Reservoir Cell A Passes 72-Hour Hydrostatic Test',
        category: 'Project Milestone',
        excerpt: 'Zero measurable seepage recorded across the 22.5ML primary concrete cell as mechanical valve installation advances on schedule.',
        content:
          'The first 22.5-megaliter cell at the Clearwater potable water reservoir has successfully completed its mandatory 72-hour hydrostatic drop test, clearing the way for internal disinfection and phased tie-in to the municipal distribution ring.\n\nOur structural concrete team specified crystalline waterproofing admixtures combined with continuous PVC waterstops at every vertical pour joint. Stainless-steel manifold installation inside the lower valve gallery is now underway, with commissioning scheduled for mid-year.',
        author: 'Trevor Botha, Senior Contracts Manager',
        publishedAt: '2026-01-29',
        readTime: '3 min read',
        imageUrl: IMAGES.waterPlant,
        published: true,
      },
      {
        slug: 'gps-earthmoving-fleet-expansion',
        title: 'Eight Next-Generation GPS Graders Join the Ironridge Fleet',
        category: 'Company',
        excerpt: 'Expanded in-house earthmoving capacity improves cut-to-fill precision and cuts fuel consumption on large industrial precincts.',
        content:
          'Ironridge Civils has commissioned eight new heavy excavators and articulated motor graders equipped with factory-integrated 3D machine-control positioning.\n\nDirect model-to-cab transfers mean operators cut directly to digital engineering surfaces without waiting for repeated timber staking, lowering survey turnaround times and reducing excess fuel burn by roughly 14% per shift.',
        author: 'Ironridge Fleet Desk',
        publishedAt: '2025-12-10',
        readTime: '3 min read',
        imageUrl: IMAGES.earthworks,
        published: true,
      },
      {
        slug: 'artisan-apprenticeship-intake-2026',
        title: 'Applications Open for Our 2026 Civil Artisan Apprenticeship',
        category: 'Community',
        excerpt: 'Twenty-four paid training placements available across shutter carpentry, steel fixing, plant operations, and site surveying.',
        content:
          'Ironridge Civils is partnering with regional technical colleges to sponsor 24 paid apprenticeships starting next quarter. Successful candidates split time between classroom theory and mentored placements on active bridge, road, and water infrastructure sites.\n\nGraduates earn nationally recognized trade qualifications alongside first-consideration pathways into full-time foreman and technician roles across our project network.',
        author: 'Thandi Nkosi, People & Training',
        publishedAt: '2025-11-18',
        readTime: '2 min read',
        imageUrl: IMAGES.commercialFrame,
        published: true,
      },
    ])
    .onConflictDoNothing();

  await db
    .insert(jobs)
    .values([
      {
        slug: 'senior-site-agent-roads-bridges',
        title: 'Senior Site Agent — Roads & Bridges',
        department: 'Civil Operations',
        location: 'Gauteng & Eastern Corridor',
        employmentType: 'Full-Time',
        experience: '7+ years civil contracting',
        salaryRange: 'R1,080,000 – R1,420,000 / yr',
        summary: 'Lead day-to-day site execution, subcontractor sequencing, quality sign-offs, and zero-harm compliance on highway bridge and interchange packages.',
        requirements: JSON.stringify([
          'BEng / BTech in Civil Engineering or equivalent construction qualification',
          'Proven delivery of R150M+ concrete bridge or arterial road contracts',
          'Strong command of GCC/FIDIC contract administration and daily cost tracking',
          'Valid Code B driver’s license and willingness to travel to active SA corridors',
        ]),
        active: true,
        closingDate: '2026-06-30',
      },
      {
        slug: 'quantity-surveyor-tendering',
        title: 'Quantity Surveyor — Estimating & Tenders',
        department: 'Commercial',
        location: 'Midrand Head Office',
        employmentType: 'Full-Time',
        experience: '4+ years infrastructure QS',
        salaryRange: 'R760,000 – R980,000 / yr',
        summary: 'Prepare competitive bills of quantities, subcontractor procurement schedules, and monthly interim payment certificates across civil tenders.',
        requirements: JSON.stringify([
          'Degree or diploma in Quantity Surveying or Construction Economics',
          'Experience pricing bulk earthworks, concrete, and municipal pipelines',
          'Proficiency in Candy (CCS) or similar civil estimating software',
          'Clear written communication for client variation proposals',
        ]),
        active: true,
        closingDate: '2026-05-31',
      },
      {
        slug: 'hse-site-officer',
        title: 'Health, Safety & Environment Officer',
        department: 'HSE & Compliance',
        location: 'Centurion East',
        employmentType: 'Full-Time',
        experience: '3+ years heavy civil safety',
        salaryRange: 'R540,000 – R720,000 / yr',
        summary: 'Manage inductions, confined-space permits, crane lift plans, and weekly safety audits at the Clearwater 45ML Reservoir site.',
        requirements: JSON.stringify([
          'Recognized OHS certification and active professional registration',
          'Practical experience with water-retaining structures, excavations, and lifting gear',
          'Ability to run clear toolbox talks and close audit actions quickly',
          'Strong record keeping for ISO 45001 compliance packs',
        ]),
        active: true,
        closingDate: '2026-05-20',
      },
      {
        slug: 'civil-artisan-apprentice',
        title: 'Civil Artisan Apprentice',
        department: 'Training & Fleet',
        location: 'Various Active Sites',
        employmentType: 'Apprenticeship',
        experience: 'Entry level (trade school preferred)',
        salaryRange: 'Paid stipend + site allowance',
        summary: 'Rotate through shutter carpentry, reinforcing steel, concrete testing, and survey assistance under experienced site foremen.',
        requirements: JSON.stringify([
          'Completed high school mathematics and physical science or N3 civil certificate',
          'Commitment to safe site conduct and early-morning shift schedules',
          'Willingness to work outdoors across regional infrastructure builds',
          'Positive attitude and teamwork under tight concrete pour windows',
        ]),
        active: true,
        closingDate: '2026-07-15',
      },
    ])
    .onConflictDoNothing();

  // Sample submissions (strictly admin-only via API)
  const [{ quoteCount }] = await db
    .select({ quoteCount: sql<number>`count(*)::int` })
    .from(quoteRequests);

  if (Number(quoteCount) === 0) {
    await db
      .insert(quoteRequests)
      .values([
        {
          referenceCode: 'IRC-2026-1041',
          fullName: 'Gareth Lindholm',
          company: 'Apex Freight Terminals',
          email: 'g.lindholm@apexfreight.example',
          phone: '+27 82 419 7731',
          serviceType: 'Bulk Earthworks',
          projectLocation: 'Kempton Park East',
          estimatedBudget: 'R80M – R250M',
          timeline: 'Short-term (1–3 months)',
          details: 'Looking for full cut-to-fill platform preparation across an 18-hectare logistics site including stormwater attenuation pond and access road tie-in.',
          status: 'Reviewing',
          internalNotes: 'Geotech report received; QS preparing rate breakdown.',
        },
        {
          referenceCode: 'IRC-2026-1042',
          fullName: 'Sibusiso Dlamini',
          company: 'Ekurhuleni Utilities Dev',
          email: 'sdlamini@utilities.example',
          phone: '+27 83 508 6214',
          serviceType: 'Water & Utilities',
          projectLocation: 'Boksburg North',
          estimatedBudget: 'R20M – R80M',
          timeline: 'Medium-term (3–6 months)',
          details: 'Tender preparation for 1.8km DN600 HDPE rising main replacement with three concrete valve chambers and asphalt road crossings.',
          status: 'New',
          internalNotes: null,
        },
      ])
      .onConflictDoNothing();
  }

  const [{ contactCount }] = await db
    .select({ contactCount: sql<number>`count(*)::int` })
    .from(contactMessages);

  if (Number(contactCount) === 0) {
    await db.insert(contactMessages).values([
      {
        fullName: 'Claire Vermeulen',
        email: 'claire@steelworks-supply.example',
        phone: '+27 11 312 4409',
        subject: 'Subcontractor & Steel Supply Registration',
        message: 'We supply cut-and-bent reinforcing steel across Gauteng and would like to submit our ISO certifications for your approved vendor list.',
        status: 'New',
      },
    ]);
  }

  const [{ appCount }] = await db
    .select({ appCount: sql<number>`count(*)::int` })
    .from(jobApplications);

  if (Number(appCount) === 0) {
    const firstJob = await db.select().from(jobs).limit(1);
    await db.insert(jobApplications).values([
      {
        jobId: firstJob[0]?.id ?? null,
        jobTitle: firstJob[0]?.title ?? 'Senior Site Agent — Roads & Bridges',
        fullName: 'Kagiso Mahlangu',
        email: 'kagiso.m@example.com',
        phone: '+27 72 884 3190',
        yearsExperience: '8–10 years',
        portfolioUrl: 'https://linkedin.com/in/example-civil-agent',
        coverNote: 'Led two balanced-cantilever highway overpass projects valued at R280M+ with full GCC contract control and zero LTIs over 3 years.',
        status: 'Shortlisted',
      },
    ]);
  }
}

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeedInternal().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  await seedPromise;
}
