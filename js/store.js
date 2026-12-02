/* ==========================================================================
   BHAVYA GROVER // CREATIVE ARCHIVE — CENTRAL STORE & INDEXEDDB ENGINE
   Manages published/draft states, previous-publish snapshots, binary media
   storage (IndexedDB), and full JSON + media backup export/import.
   ========================================================================== */

(function (global) {
  'use strict';

  const DB_NAME = 'BhavyaCreativeArchiveDB_v1';
  const DB_VERSION = 1;
  const STATE_STORE = 'states';
  const MEDIA_STORE = 'media';

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function makePlaceholderSvg(code, title, subtitle, ratio = 'landscape') {
    const dims = {
      portrait: [600, 800],
      landscape: [900, 620],
      square: [700, 700],
      panoramic: [1100, 520]
    };
    const [w, h] = dims[ratio] || dims.landscape;
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#171717"/>
            <stop offset="100%" stop-color="#080808"/>
          </linearGradient>
          <linearGradient id="sh" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.16"/>
            <stop offset="100%" stop-color="#111111" stop-opacity="0.9"/>
          </linearGradient>
        </defs>
        <rect width="${w}" height="${h}" fill="url(#bg)"/>
        <g stroke="#ffffff" stroke-opacity="0.06" stroke-width="1">
          <line x1="0" y1="${Math.round(h * 0.25)}" x2="${w}" y2="${Math.round(h * 0.25)}"/>
          <line x1="0" y1="${Math.round(h * 0.5)}" x2="${w}" y2="${Math.round(h * 0.5)}"/>
          <line x1="0" y1="${Math.round(h * 0.75)}" x2="${w}" y2="${Math.round(h * 0.75)}"/>
          <line x1="${Math.round(w * 0.25)}" y1="0" x2="${Math.round(w * 0.25)}" y2="${h}"/>
          <line x1="${Math.round(w * 0.5)}" y1="0" x2="${Math.round(w * 0.5)}" y2="${h}"/>
          <line x1="${Math.round(w * 0.75)}" y1="0" x2="${Math.round(w * 0.75)}" y2="${h}"/>
        </g>
        <polygon points="${Math.round(w * 0.14)},${Math.round(h * 0.84)} ${Math.round(w * 0.44)},${Math.round(h * 0.18)} ${Math.round(w * 0.84)},${Math.round(h * 0.84)}" fill="url(#sh)"/>
        <circle cx="${Math.round(w * 0.5)}" cy="${Math.round(h * 0.46)}" r="${Math.round(Math.min(w, h) * 0.16)}" fill="none" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1.5"/>
        <rect x="24" y="24" width="${w - 48}" height="${h - 48}" fill="none" stroke="#ffffff" stroke-opacity="0.12" stroke-width="1"/>
        <text x="40" y="56" fill="#ffffff" fill-opacity="0.5" font-family="monospace" font-size="13" letter-spacing="2">[PLACEHOLDER // ${code}]</text>
        <text x="40" y="${h - 62}" fill="#ffffff" fill-opacity="0.88" font-family="sans-serif" font-weight="700" font-size="24" letter-spacing="1">${title}</text>
        <text x="40" y="${h - 38}" fill="#ffffff" fill-opacity="0.45" font-family="monospace" font-size="12" letter-spacing="1">${subtitle}</text>
      </svg>
    `;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function createDefaultState() {
    return {
      schemaVersion: 2,
      updatedAt: new Date().toISOString(),
      hero: {
        headingLine1: 'BHAVYA',
        headingLine2: 'GROVER.',
        designation: 'Fashion Design / Graphic Design',
        intro: 'A multidisciplinary creative practice exploring garment construction, visual communication, material experimentation and research-led design.',
        primaryCtaText: 'EXPLORE SELECTED WORK',
        primaryCtaHref: '#work',
        secondaryCtaText: 'DOWNLOAD CV',
        secondaryCtaHref: 'Pdf/Bhavya_Grover_Resume_A4.pdf',
        heroImageSrc: 'Images/CWhite 1.png',
        heroImageAlt: 'Bhavya Grover — Portrait & Creative Archive',
        heroImageCrop: 'center top',
        heroImageIsPlaceholder: false,
        location: 'BASED IN PUNJAB, INDIA',
        availability: 'AVAILABLE FOR INTERNSHIPS',
        infoLabels: [
          'BASED IN PUNJAB, INDIA',
          'FASHION DESIGN / GRAPHIC DESIGN / PHOTOGRAPHY',
          'AVAILABLE FOR INTERNSHIPS'
        ]
      },
      categories: [
        'Fashion Design',
        'Graphic Design',
        'Photography',
        'Experimental Work',
        'Other'
      ],
      projects: [
        {
          id: 'PRJ_1796199816616',
          code: '01',
          title: 'FASHION PORTFOLIO',
          category: 'Fashion Design',
          projectType: 'Portfolio',
          year: '2026',
          featured: false,
          status: 'published',
          order: 1,
          shortDesc: 'A collection of fashion design projects exploring conceptual storytelling, material experimentation, garment construction, and contemporary menswear and womenswear.',
          description: 'This portfolio brings together selected projects developed throughout my journey as a fashion design student. It documents my approach to translating research, observations, and conceptual ideas into tangible design outcomes.\n\nThe projects explore different aspects of fashion design, from conceptual collection development and silhouette experimentation to functional clothing, material exploration, and garment construction.\n\nThrough projects such as Inner Bastion, Ex Fonte ad Speculum, Glass Men, and Re:Work, the portfolio reflects an evolving design practice that combines research-driven thinking, experimentation, craftsmanship, and visual storytelling.\n\nRather than focusing solely on finished garments, the portfolio presents the process behind them — from initial inspiration and research to design development, technical exploration, prototyping, and final presentation.',
          research: 'Research across philosophy, cultural and historical references, contemporary fashion, human behaviour, functional clothing, material studies, and visual storytelling.\n\nKey explorations include Shaolin philosophy and warrior traditions, conceptual interpretations of identity and duality, and the relationship between clothing, movement, and functionality.',
          development: 'Concept development, visual research, moodboarding, colour exploration, silhouette development, fashion illustration, draping, pattern development, fabric manipulation, surface experimentation, prototyping, and garment construction.',
          technicalDetails: 'Fashion illustrations, design development sheets, technical flats, pattern development, garment prototypes, fabric and material swatches, construction techniques, and final garment documentation.',
          outcomes: 'A curated body of fashion design work featuring conceptual collections, experimental garment explorations, functional clothing, material experimentation, and completed garments.\n\nThe portfolio documents both the creative process and the physical outcomes of each project.',
          credits: 'Bhavya Grover',
          externalUrl: 'https://www.behance.net/gallery/258646985/Fashion-Portfolio',
          coverSrc: 'Images/WhatsApp Image 2026-11-22 at 12.41.53 AM.jpeg',
          coverCrop: 'center center',
          isPlaceholder: false,
          images: [
            {
              src: 'Images/WhatsApp Image 2026-11-22 at 12.41.53 AM.jpeg',
              caption: 'Fashion Portfolio — Conceptual Visual Study.'
            },
            {
              src: 'Images/WhatsApp Image 2026-12-02 at 1.32.58 PM.jpeg',
              caption: 'Material Exploration & Textile Printing Study.'
            }
          ]
        },
        {
          id: 'PRJ_06',
          code: '02',
          title: 'Graphic Design Portfolio',
          category: 'Graphic Design',
          projectType: 'Portfolio',
          year: '2025',
          featured: true,
          status: 'published',
          order: 2,
          shortDesc: 'A curated collection of graphic design projects exploring visual identity, typography, digital interfaces, editorial communication, pattern design, and advertising.',
          description: 'A collection of graphic design explorations and projects developed during my design education, showcasing my approach to visual communication, brand building, and digital design.\n\nThe portfolio brings together a diverse range of disciplines, including brand identity development, expressive typography, poster design, font exploration, brochure design, pattern creation, website design, and advertising campaigns.\n\nProjects such as Oliver Bound explore visual identity systems and brand applications, while Havock demonstrates the translation of a brand concept into a digital commerce interface. Other explorations investigate expressive typography, experimental patterns, promotional communication, and campaign-based storytelling.\n\nThe work reflects an interest in combining conceptual thinking, visual experimentation, and functional design to create distinctive and coherent visual experiences.',
          research: 'Contemporary visual communication, typography, brand identity systems, digital design, advertising, editorial layouts, experimental graphic compositions, and visual storytelling.\n\nExplorations draw from contemporary branding, gaming culture, fashion communication, geometric forms, typography, and the relationship between visual identity and its real-world applications.',
          development: 'Visual research, concept development, moodboarding, typography exploration, logo construction, colour system development, layout experimentation, graphic composition, pattern creation, digital interface design, and advertising campaign development.',
          technicalDetails: 'Brand identity systems, modular logo construction, typography and font exploration, vector illustration, poster layouts, brochure design, repeat pattern development, digital website interfaces, advertising creatives, and visual mockups.\n\nSoftware and tools include Adobe Illustrator, Adobe Photoshop, Figma, and AI-assisted visual ideation.',
          outcomes: 'A 2026 graphic design portfolio featuring brand identity projects, typographic experiments, poster and brochure designs, original pattern explorations, a gaming hardware website concept, and advertising campaign visuals.\n\nSelected projects include Oliver Bound, Havock, and Adhunik, alongside independent graphic and typographic explorations.',
          credits: 'Graphic Design: Bhavya Grover',
          externalUrl: 'https://www.behance.net/bvgr4',
          coverSrc: 'Images/Screenshot 2026-12-02 141704.png',
          coverCrop: 'center center',
          isPlaceholder: false,
          images: [
            {
              src: 'Images/Screenshot 2026-12-02 141704.png',
              caption: 'Graphic Design Portfolio — 2026 Index Cover.'
            },
            {
              src: 'Images/5.png',
              caption: 'Havock Works — Custom Wordmark & Grid Identity.'
            }
          ]
        },
        {
          id: 'PRJ_04',
          code: '03',
          title: 'HAVOCK WORKS',
          category: 'Graphic Design',
          projectType: 'Visual Identity',
          year: '2025',
          featured: false,
          status: 'published',
          order: 3,
          shortDesc: 'Gaming hardware brand identity and e-commerce website design featuring bold visual branding, futuristic product presentation, and an immersive digital storefront.',
          description: 'Havock Works is a conceptual gaming hardware brand developed around performance, precision, and individuality. The project explores the intersection of gaming culture, technology, and digital commerce through a cohesive visual identity and e-commerce website experience.\n\nThe design combines a bold red wordmark, high-contrast typography, geometric graphics, and an immersive dark interface to create a distinctive brand presence. The website showcases gaming peripherals, PC components, product categories, and promotional campaigns through a structured, visually engaging shopping experience.',
          research: 'Gaming and esports culture, contemporary gaming hardware, futuristic industrial aesthetics, technology-focused e-commerce platforms, and high-energy digital brand identities.',
          development: 'Development of the Havock Works wordmark and visual identity, exploration of geometric graphic elements, dark interface layouts, product display systems, promotional banners, category-based navigation, and modular e-commerce page sections.',
          technicalDetails: 'Custom wordmark and brand identity, dark-mode website interface, modular navigation system, product category grids, promotional hero banners, component showcase sections, interactive-style customization interface, editorial content cards, and responsive-oriented page composition.',
          outcomes: 'A cohesive gaming hardware brand identity and a complete e-commerce website homepage concept, showcasing product categories, gaming peripherals, PC components, promotional campaigns, and brand communication.',
          credits: 'Visual Identity & Digital UI: Bhavya Grover',
          externalUrl: 'https://www.behance.net/bvgr4',
          coverSrc: 'Images/5.png',
          coverCrop: 'center center',
          isPlaceholder: false,
          images: [
            {
              src: 'Images/5.png',
              caption: 'Havock Works — Wordmark & Modular Grid Concept.'
            }
          ]
        },
        {
          id: 'PRJ_01',
          code: '04',
          title: 'INNER BASTION',
          category: 'Fashion Design',
          projectType: 'Contemporary Couture',
          year: '2026',
          featured: false,
          status: 'draft',
          order: 4,
          shortDesc: 'A couture exploration of protection, discipline, and impermanence through bespoke menswear structure and tactile fabric manipulation.',
          description: 'INNER BASTION is a conceptual fashion collection rooted in menswear tailoring, armor-inspired silhouettes, and personal philosophy. Structural defense is translated into wearable forms through controlled layering and tactile fabrication.',
          research: 'Grounded in historical armor construction, cultural narratives of resilience, and psychological notions of shielding vs. vulnerability.',
          development: 'Iterative pattern drafting exploring articulated shoulder geometry, box pleating volume control, and collar tension.',
          technicalDetails: 'Bespoke menswear pattern drafting, multi-layered pleating, Zardozi embellishment, heavy cotton-wool blends, 2D technical flats and production spec sheets.',
          outcomes: 'Completed capsule collection, technical flats, and editorial lookbook documentation.',
          credits: 'Design, Pattern Drafting & Styling: Bhavya Grover',
          externalUrl: 'https://www.behance.net/gallery/258646985/Fashion-Portfolio',
          coverSrc: 'Images/WhatsApp Image 2026-11-22 at 12.41.53 AM.jpeg',
          coverCrop: 'center center',
          isPlaceholder: false,
          images: [
            {
              src: 'Images/WhatsApp Image 2026-11-22 at 12.41.53 AM.jpeg',
              caption: 'Inner Bastion conceptual silhouette study.'
            }
          ]
        },
        {
          id: 'PRJ_03',
          code: '05',
          title: 'OLIVER BOUND',
          category: 'Graphic Design',
          projectType: 'Brand Identity',
          year: '2026',
          featured: false,
          status: 'draft',
          order: 5,
          shortDesc: 'Complete brand identity and visual communication system for a conceptual premium leather-goods label.',
          description: 'Oliver Bound balances heritage saddle-making craftsmanship with sharp typographic discipline across monogram marks, packaging, and print stationery.',
          research: 'Historical stationery, blind debossing traditions, archival monograph typography, and tactile paper stocks.',
          development: 'Logo grid construction, modular monogram scaling, color discipline, and packaging dieline prototyping.',
          technicalDetails: 'Primary wordmark, monogram icon, box dielines, hangtags, and stationery print layouts.',
          outcomes: 'Full identity suite documented in graphic portfolio.',
          credits: 'Brand Identity & Packaging: Bhavya Grover',
          externalUrl: 'https://www.behance.net/bvgr4',
          coverSrc: 'Images/Screenshot 2026-12-02 141704.png',
          coverCrop: 'center center',
          isPlaceholder: false,
          images: [
            {
              src: 'Images/Screenshot 2026-12-02 141704.png',
              caption: 'Included inside the Graphic Design Portfolio archive.'
            }
          ]
        },
        {
          id: 'PRJ_05',
          code: '06',
          title: 'WORKWEAR EXPLORATION',
          category: 'Fashion Design',
          projectType: 'Functional Garments',
          year: '2025',
          featured: false,
          status: 'draft',
          order: 6,
          shortDesc: 'Utility outerwear and functional pocket architecture combining durable canvas textiles with modern everyday ergonomics.',
          description: 'Research-led exploration of functional clothing, utilitarian seam reinforcement, and modular storage geometry.',
          research: 'Archival industrial garments, movement ergonomics, and heavy-duty stitch construction.',
          development: 'Pocket placement prototyping, durable cotton-canvas testing, and functional hardware trials.',
          technicalDetails: 'Triple-stitched seams, gusseted utility pockets, matte metal hardware, technical flat schematics.',
          outcomes: 'Portfolio garment exploration series.',
          credits: 'Concept & Garment Development: Bhavya Grover',
          externalUrl: 'https://www.behance.net/gallery/258646985/Fashion-Portfolio',
          coverSrc: 'Images/WhatsApp Image 2026-12-02 at 1.32.58 PM.jpeg',
          coverCrop: 'center center',
          isPlaceholder: false,
          images: [
            {
              src: 'Images/WhatsApp Image 2026-12-02 at 1.32.58 PM.jpeg',
              caption: 'Studio workwear & textile surface experimentation.'
            }
          ]
        }
      ],
      galleryCategories: [
        'Architecture',
        'Landscapes',
        'Street',
        'Details',
        'Experiments',
        'Miscellaneous'
      ],
      gallery: [
        {
          id: 'PHO_01',
          order: 1,
          category: 'Landscapes',
          title: '01',
          caption: '',
          location: 'Punjab, India',
          date: '2026',
          aspectRatio: 'auto',
          featured: false,
          visible: true,
          isPlaceholder: false,
          src: 'Images/WhatsApp Image 2026-11-22 at 1.18.22 AM (17).jpeg'
        },
        {
          id: 'PHO_02',
          order: 2,
          category: 'Experiments',
          title: '02',
          caption: '',
          location: 'Punjab, India',
          date: '2026',
          aspectRatio: 'auto',
          featured: false,
          visible: true,
          isPlaceholder: false,
          src: 'Images/vlcsnap-2026-12-02-15h07m46s204.png'
        },
        {
          id: 'PHO_03',
          order: 3,
          category: 'Experiments',
          title: '03',
          caption: '',
          location: 'Punjab, India',
          date: '2026',
          aspectRatio: 'auto',
          featured: false,
          visible: true,
          isPlaceholder: false,
          src: 'Images/vlcsnap-2026-12-02-15h08m02s915.png'
        },
        {
          id: 'PHO_04',
          order: 4,
          category: 'Landscapes',
          title: '04',
          caption: '',
          location: 'Himalayas, India',
          date: '2026',
          aspectRatio: 'auto',
          featured: false,
          visible: true,
          isPlaceholder: false,
          src: 'Images/WhatsApp Image 2026-11-22 at 1.18.22 AM (7).jpeg'
        },
        {
          id: 'PHO_05',
          order: 5,
          category: 'Architecture',
          title: '05',
          caption: '',
          location: 'India',
          date: '2026',
          aspectRatio: 'auto',
          featured: false,
          visible: true,
          isPlaceholder: false,
          src: 'Images/WhatsApp Image 2026-11-22 at 1.18.22 AM (3).jpeg'
        },
        {
          id: 'PHO_06',
          order: 6,
          category: 'Architecture',
          title: '06',
          caption: '',
          location: 'India',
          date: '2026',
          aspectRatio: 'auto',
          featured: false,
          visible: true,
          isPlaceholder: false,
          src: 'Images/WhatsApp Image 2026-11-22 at 1.18.22 AM.jpeg'
        },
        {
          id: 'PHO_07',
          order: 7,
          category: 'Street',
          title: '07',
          caption: '',
          location: 'India',
          date: '2026',
          aspectRatio: 'auto',
          featured: false,
          visible: true,
          isPlaceholder: false,
          src: 'Images/WhatsApp Image 2026-11-22 at 1.18.22 AM (4).jpeg'
        },
        {
          id: 'PHO_08',
          order: 8,
          category: 'Street',
          title: '08',
          caption: '',
          location: 'Punjab, India',
          date: '2026',
          aspectRatio: 'auto',
          featured: false,
          visible: true,
          isPlaceholder: false,
          src: 'Images/WhatsApp Image 2026-11-22 at 1.18.22 AM (5).jpeg'
        },
        {
          id: 'PHO_09',
          order: 9,
          category: 'Street',
          title: '09',
          caption: '',
          location: 'Punjab, India',
          date: '2026',
          aspectRatio: 'auto',
          featured: false,
          visible: true,
          isPlaceholder: false,
          src: 'Images/WhatsApp Image 2026-11-22 at 1.18.22 AM (16).jpeg'
        },
        {
          id: 'PHO_10',
          order: 10,
          category: 'Architecture',
          title: '10',
          caption: '',
          location: 'Rishikesh, India',
          date: '2026',
          aspectRatio: 'auto',
          featured: false,
          visible: true,
          isPlaceholder: false,
          src: 'Images/WhatsApp Image 2026-11-22 at 1.18.22 AM (6).jpeg'
        },
        {
          id: 'PHO_11',
          order: 11,
          category: 'Landscapes',
          title: '11',
          caption: '',
          location: 'Coast, India',
          date: '2026',
          aspectRatio: 'auto',
          featured: false,
          visible: true,
          isPlaceholder: false,
          src: 'Images/WhatsApp Image 2026-11-22 at 1.18.22 AM (8).jpeg'
        },
        {
          id: 'PHO_12',
          order: 12,
          category: 'Landscapes',
          title: '12',
          caption: '',
          location: 'Rishikesh, India',
          date: '2026',
          aspectRatio: 'auto',
          featured: false,
          visible: true,
          isPlaceholder: false,
          src: 'Images/WhatsApp Image 2026-11-22 at 1.18.22 AM (2).jpeg'
        },
        {
          id: 'PHO_13',
          order: 13,
          category: 'Landscapes',
          title: '13',
          caption: '',
          location: 'Himalayas, India',
          date: '2026',
          aspectRatio: 'auto',
          featured: false,
          visible: true,
          isPlaceholder: false,
          src: 'Images/WhatsApp Image 2026-11-22 at 1.18.22 AM (11).jpeg'
        },
        {
          id: 'PHO_14',
          order: 14,
          category: 'Landscapes',
          title: '14',
          caption: '',
          location: 'Himalayas, India',
          date: '2026',
          aspectRatio: 'auto',
          featured: false,
          visible: true,
          isPlaceholder: false,
          src: 'Images/WhatsApp Image 2026-11-22 at 1.18.22 AM (15).jpeg'
        },
        {
          id: 'PHO_15',
          order: 15,
          category: 'Landscapes',
          title: '15',
          caption: '',
          location: 'Himalayas, India',
          date: '2026',
          aspectRatio: 'auto',
          featured: false,
          visible: true,
          isPlaceholder: false,
          src: 'Images/WhatsApp Image 2026-11-22 at 1.18.22 AM (1).jpeg'
        },
        {
          id: 'PHO_16',
          order: 16,
          category: 'Landscapes',
          title: '16',
          caption: '',
          location: 'Himalayas, India',
          date: '2026',
          aspectRatio: 'auto',
          featured: false,
          visible: true,
          isPlaceholder: false,
          src: 'Images/WhatsApp Image 2026-11-22 at 1.18.22 AM (12).jpeg'
        },
        {
          id: 'PHO_17',
          order: 17,
          category: 'Street',
          title: '17',
          caption: '',
          location: 'Punjab, India',
          date: '2026',
          aspectRatio: 'auto',
          featured: false,
          visible: true,
          isPlaceholder: false,
          src: 'Images/WhatsApp Image 2026-11-22 at 1.29.31 AM.jpeg'
        }
      ],
      disciplines: [
        {
          id: 'DISC_01',
          code: '01',
          title: 'FASHION DESIGN',
          tags: ['Menswear', 'Tailoring', 'Garment Construction', 'Material Exploration'],
          summary: 'Primary discipline exploring bespoke tailoring, menswear construction, tactile surface manipulation, and research-led conceptual garments.',
          previewSrc: 'Images/WhatsApp Image 2026-11-22 at 12.41.53 AM.jpeg',
          targetType: 'work-filter',
          targetValue: 'Fashion Design',
          ctaText: 'VIEW FASHION WORK ↓'
        },
        {
          id: 'DISC_02',
          code: '02',
          title: 'GRAPHIC DESIGN',
          tags: ['Brand Identity', 'Typography', 'Editorial', 'Digital Design'],
          summary: 'Secondary practice centered on brand identity development, packaging dielines, typographic systems, and structured digital interfaces.',
          previewSrc: 'Images/Screenshot 2026-12-02 141704.png',
          targetType: 'work-filter',
          targetValue: 'Graphic Design',
          ctaText: 'VIEW GRAPHIC WORK ↓'
        },
        {
          id: 'DISC_03',
          code: '03',
          title: 'PHOTOGRAPHY',
          tags: ['Architecture', 'Light', 'Composition', 'Visual Storytelling'],
          summary: 'Ongoing personal archive dedicated to observing natural light, architectural structure, garment details, and everyday textures.',
          previewSrc: 'Images/WhatsApp Image 2026-11-22 at 1.18.22 AM (17).jpeg',
          targetType: 'page',
          targetValue: 'gallery.html',
          ctaText: 'ENTER PHOTOGRAPHY ARCHIVE ↗'
        }
      ],
      about: {
        portraitSrc: 'Images/WhatsApp Image 2026-12-02 at 1.32.58 PM.jpeg',
        portraitIsPlaceholder: false,
        intro: 'I am Bhavya Grover, an emerging designer based in Punjab, India, working primarily in fashion design alongside graphic design and personal photography.',
        philosophy: 'My practice is driven by research, material experimentation, garment construction, and visual storytelling—studying how history, culture, and structure translate into tactile clothing and disciplined graphic systems.',
        education: 'Design Education — Add your institution, degree, and timeline in Owner Mode (kept blank rather than assuming unverified credentials).',
        interests: 'Menswear Tailoring, Functional Outerwear, Tactile Textile Manipulation, Brand Systems, Architectural & Street Photography.',
        direction: 'Seeking design internships and collaborative studio opportunities across menswear, apparel design, and multidisciplinary visual direction.',
        skills: [
          'Brand Identity & Logotypes',
          'Editorial Typography & Packaging',
          'APPAREL DESIGN & DEVELOPMENT',
          'PHOTOGRAPHY',
          'VISUAL COMMUNICATION',
          'ADOBE CREATIVE SUITE',
          'FASHION ILLUSTRATION',
          'TECH PACK DEVELOPMENT',
          '3D GARMENT VISUALIZATION',
          'IDEATION'
        ],
        experience: [
          {
            role: 'Volunteer — City Needs',
            place: 'Ludhiana, Punjab',
            period: 'June 2025 – July 2025',
            notes: 'Designed and facilitated wellness-focused engagement activities, conducted health and hygiene awareness sessions, and contributed to a fundraising initiative for essential infrastructure and equipment.'
          },
          {
            role: 'Joint Secretary — Design Inclusivity Society',
            place: 'Chandigarh University',
            period: '2024-2026',
            notes: 'Student leadership, coordination, and participation in design-related activities and initiatives.'
          }
        ],
        customBlocks: []
      },
      contact: {
        email: 'bhavyagrov4u@yahoo.com',
        whatsappDisplay: '+91 70095 03506',
        whatsappUrl: 'https://wa.me/917009503506',
        instagramHandle: '@bavera.archive',
        instagramUrl: 'https://www.instagram.com/bavera.archive/',
        behanceHandle: 'behance.net/bvgr4',
        behanceUrl: 'https://www.behance.net/bvgr4',
        linkedinHandle: 'linkedin.com/in/bgvr4',
        linkedinUrl: 'https://www.linkedin.com/in/bgvr4',
        cvLabel: 'DOWNLOAD CV [PDF]',
        cvUrl: 'Pdf/Bhavya_Grover_Resume_A4.pdf',
        availabilityText: 'AVAILABLE FOR INTERNSHIPS // 2026',
        availabilityActive: true
      },
      music: {
        enabled: true,
        defaultTrackId: 'TRK_DEFAULT_01',
        tracks: [
          {
            id: 'TRK_DEFAULT_01',
            title: 'Supercut',
            artist: 'Lorde',
            audioSrc: 'track.mp3',
            coverSrc: 'default_cover.png',
            isBuiltIn: true
          }
        ]
      },
      settings: {
        siteTitle: 'BHAVYA GROVER // Creative Archive',
        seoDescription: 'Portfolio and visual archive of Bhavya Grover — Fashion Design, Graphic Design, and Photography.',
        socialImage: '',
        accentColor: '#ffffff',
        layoutVariation: 'editorial-wide',
        sectionOrder: ['hero', 'about', 'work', 'disciplines', 'contact'],
        enabledSections: {
          hero: true,
          work: true,
          disciplines: true,
          about: true,
          contact: true
        },
        footerText: 'BHAVYA GROVER // CREATIVE ARCHIVE — PUNJAB, INDIA'
      }
    };
  }

  let dbPromise = null;
  const objectUrlCache = new Map();

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STATE_STORE)) {
          db.createObjectStore(STATE_STORE, { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains(MEDIA_STORE)) {
          db.createObjectStore(MEDIA_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbPromise;
  }

  async function idbGet(storeName, key) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbPut(storeName, value) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(value);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function idbGetAll(storeName) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function ensureSeeded() {
    const pub = await idbGet(STATE_STORE, 'published');
    const draft = await idbGet(STATE_STORE, 'draft');

    // Upgrade legacy placeholder-seeded v1 IndexedDB caches (e.g. from earlier GitHub Pages visits)
    const isStalePlaceholderSeed = pub && (pub.data.schemaVersion || 1) < 2 && (
      (pub.data.hero && pub.data.hero.heroImageIsPlaceholder) ||
      (pub.data.projects || []).some((p) => p.status === 'published' && p.isPlaceholder)
    );

    if (pub && draft && !isStalePlaceholderSeed) {
      return { published: pub.data, draft: draft.data };
    }

    const seed = createDefaultState();
    let publishedData = (pub && !isStalePlaceholderSeed) ? pub.data : clone(seed);
    let draftData = (draft && !isStalePlaceholderSeed) ? draft.data : clone(publishedData);

    // Preserve any valid custom local music tracks when upgrading a stale placeholder seed
    if (isStalePlaceholderSeed && pub.data.music && Array.isArray(pub.data.music.tracks)) {
      const preserved = [];
      for (const t of pub.data.music.tracks) {
        if (t && t.audioSrc && t.audioSrc.startsWith('idb://')) {
          const rec = await idbGet(MEDIA_STORE, t.audioSrc.slice(6));
          if (rec && rec.blob) preserved.push(t);
        }
      }
      if (preserved.length) {
        publishedData.music.tracks = [...publishedData.music.tracks, ...preserved];
        draftData.music.tracks = clone(publishedData.music.tracks);
      }
    }

    if (!pub || isStalePlaceholderSeed) await idbPut(STATE_STORE, { key: 'published', data: publishedData });
    if (!draft || isStalePlaceholderSeed) await idbPut(STATE_STORE, { key: 'draft', data: draftData });

    return { published: publishedData, draft: draftData };
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }

  function dataUrlToBlob(dataUrl) {
    const parts = dataUrl.split(',');
    const meta = parts[0] || '';
    const mimeMatch = meta.match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
    const bstr = atob(parts[1] || '');
    let n = bstr.length;
    const u8 = new Uint8Array(n);
    while (n--) u8[n] = bstr.charCodeAt(n);
    return new Blob([u8], { type: mime });
  }

  const ArchiveStore = {
    isPreviewMode() {
      return new URLSearchParams(global.location.search).get('preview') === 'draft';
    },

    createDefaultState,
    makePlaceholderSvg,

    async getPublishedState() {
      const { published } = await ensureSeeded();
      return published;
    },

    async getDraftState() {
      const { draft } = await ensureSeeded();
      return draft;
    },

    async getActiveState() {
      const { published, draft } = await ensureSeeded();
      return this.isPreviewMode() ? draft : published;
    },

    async getPreviousPublishedState() {
      const rec = await idbGet(STATE_STORE, 'previous_published');
      return rec ? rec.data : null;
    },

    async hasUnpublishedChanges() {
      const { published, draft } = await ensureSeeded();
      return JSON.stringify(published) !== JSON.stringify(draft);
    },

    async saveDraft(state) {
      state.updatedAt = new Date().toISOString();
      await idbPut(STATE_STORE, { key: 'draft', data: state });
      return state;
    },

    async publishDraft() {
      const { published, draft } = await ensureSeeded();
      await idbPut(STATE_STORE, { key: 'previous_published', data: clone(published) });
      const nextPublished = clone(draft);
      nextPublished.updatedAt = new Date().toISOString();
      await idbPut(STATE_STORE, { key: 'published', data: nextPublished });
      await idbPut(STATE_STORE, { key: 'draft', data: clone(nextPublished) });
      return nextPublished;
    },

    async discardDraft() {
      const { published } = await ensureSeeded();
      const reverted = clone(published);
      await idbPut(STATE_STORE, { key: 'draft', data: reverted });
      return reverted;
    },

    async restorePrevious() {
      const prev = await this.getPreviousPublishedState();
      if (!prev) return null;
      await idbPut(STATE_STORE, { key: 'draft', data: clone(prev) });
      return clone(prev);
    },

    async saveMediaFile(file, prefix = 'MED') {
      const id = `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      await idbPut(MEDIA_STORE, {
        id,
        name: file.name || id,
        mimeType: file.type || 'application/octet-stream',
        blob: file,
        createdAt: new Date().toISOString()
      });
      return `idb://${id}`;
    },

    async resolveMediaUrl(ref) {
      if (!ref || typeof ref !== 'string') return '';
      if (!ref.startsWith('idb://')) return ref;
      if (objectUrlCache.has(ref)) return objectUrlCache.get(ref);

      const id = ref.slice(6);
      const record = await idbGet(MEDIA_STORE, id);
      if (!record || !record.blob) return '';
      const url = URL.createObjectURL(record.blob);
      objectUrlCache.set(ref, url);
      return url;
    },

    async getMediaBlob(ref) {
      if (!ref || typeof ref !== 'string' || !ref.startsWith('idb://')) return null;
      const record = await idbGet(MEDIA_STORE, ref.slice(6));
      return (record && record.blob) || null;
    },

    async getMediaRecord(ref) {
      if (!ref || typeof ref !== 'string' || !ref.startsWith('idb://')) return null;
      return await idbGet(MEDIA_STORE, ref.slice(6));
    },

    /* ----------------------------------------------------------------------
       PURE-JS ID3v2 (2.2 / 2.3 / 2.4) + ID3v1 METADATA EXTRACTOR
       Returns { title: '', artist: '', coverBlob: null } (blank if absent)
       ---------------------------------------------------------------------- */
    async extractAudioMetadata(file) {
      const result = { title: '', artist: '', coverBlob: null };
      if (!file || typeof file.slice !== 'function') return result;

      try {
        const readSynchsafe = (arr, o) =>
          ((arr[o] & 0x7f) << 21) | ((arr[o + 1] & 0x7f) << 14) | ((arr[o + 2] & 0x7f) << 7) | (arr[o + 3] & 0x7f);

        const readUint32 = (arr, o) =>
          ((arr[o] << 24) >>> 0) | (arr[o + 1] << 16) | (arr[o + 2] << 8) | arr[o + 3];

        const removeUnsync = (arr) => {
          const out = [];
          for (let i = 0; i < arr.length; i++) {
            out.push(arr[i]);
            if (arr[i] === 0xff && i + 1 < arr.length && arr[i + 1] === 0x00) i++;
          }
          return new Uint8Array(out);
        };

        const decodeText = (bytes, encByte) => {
          if (!bytes || !bytes.length) return '';
          let label = 'iso-8859-1';
          let slice = bytes;
          if (encByte === 3) {
            label = 'utf-8';
          } else if (encByte === 1) {
            if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
              label = 'utf-16be';
              slice = bytes.subarray(2);
            } else if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
              label = 'utf-16le';
              slice = bytes.subarray(2);
            } else {
              label = 'utf-16le';
            }
          } else if (encByte === 2) {
            label = 'utf-16be';
          }
          try {
            return new TextDecoder(label).decode(slice).replace(/[\uFEFF\0]+/g, '').trim();
          } catch (e) {
            return new TextDecoder('utf-8').decode(slice).replace(/[\uFEFF\0]+/g, '').trim();
          }
        };

        const findNullEnd = (bytes, start, isUtf16) => {
          if (!isUtf16) {
            for (let i = start; i < bytes.length; i++) {
              if (bytes[i] === 0) return i + 1;
            }
            return bytes.length;
          }
          for (let i = start; i + 1 < bytes.length; i += 2) {
            if (bytes[i] === 0 && bytes[i + 1] === 0) return i + 2;
          }
          return bytes.length;
        };

        // Read header to determine full ID3v2 tag size
        const headBuf = await file.slice(0, Math.min(file.size, 10)).arrayBuffer();
        const head = new Uint8Array(headBuf);

        if (head.length >= 10 && head[0] === 0x49 && head[1] === 0x44 && head[2] === 0x33) {
          const major = head[3];
          const flags = head[5];
          const globalUnsync = (flags & 0x80) !== 0;
          const tagSize = readSynchsafe(head, 6);
          const totalRead = Math.min(file.size, 10 + tagSize, 12 * 1024 * 1024);

          const tagBuf = await file.slice(10, totalRead).arrayBuffer();
          let raw = new Uint8Array(tagBuf);
          if (major <= 3 && globalUnsync) raw = removeUnsync(raw);

          let offset = 0;
          // Skip Extended Header in v2.3 / v2.4
          if ((flags & 0x40) !== 0 && raw.length >= 4) {
            const extSize = major === 4 ? readSynchsafe(raw, 0) : (readUint32(raw, 0) + 4);
            if (extSize > 0 && extSize < raw.length) offset += extSize;
          }

          let fallbackCover = null;
          const headerLen = major === 2 ? 6 : 10;

          while (offset + headerLen <= raw.length) {
            let frameId = '';
            let frameSize = 0;
            let frameUnsync = false;

            if (major === 2) {
              if (raw[offset] === 0) break;
              frameId = String.fromCharCode(raw[offset], raw[offset + 1], raw[offset + 2]);
              frameSize = (raw[offset + 3] << 16) | (raw[offset + 4] << 8) | raw[offset + 5];
            } else {
              if (raw[offset] === 0) break;
              frameId = String.fromCharCode(raw[offset], raw[offset + 1], raw[offset + 2], raw[offset + 3]);
              if (major === 4) {
                const synch = readSynchsafe(raw, offset + 4);
                const raw32 = readUint32(raw, offset + 4);
                const hasHighBit = ((raw[offset + 4] | raw[offset + 5] | raw[offset + 6] | raw[offset + 7]) & 0x80) !== 0;
                const nextAtSynch = offset + 10 + synch;
                const looksValidAtSynch = nextAtSynch === raw.length ||
                  (nextAtSynch + 4 <= raw.length && (raw[nextAtSynch] === 0 || /^[A-Z0-9]{4}$/.test(String.fromCharCode(raw[nextAtSynch], raw[nextAtSynch + 1], raw[nextAtSynch + 2], raw[nextAtSynch + 3]))));
                frameSize = (!hasHighBit && looksValidAtSynch) ? synch : raw32;
              } else {
                frameSize = readUint32(raw, offset + 4);
              }
              const frameFlags2 = raw[offset + 9];
              frameUnsync = major === 4 && (frameFlags2 & 0x02) !== 0;
            }

            offset += headerLen;
            if (frameSize <= 0 || offset + frameSize > raw.length) break;

            let data = raw.subarray(offset, offset + frameSize);
            offset += frameSize;
            if (frameUnsync || (major === 4 && globalUnsync)) {
              data = removeUnsync(data);
            }

            if ((frameId === 'TIT2' || frameId === 'TT2') && data.length > 1) {
              const val = decodeText(data.subarray(1), data[0]);
              if (val) result.title = val;
            } else if ((frameId === 'TPE1' || frameId === 'TP1') && data.length > 1) {
              const val = decodeText(data.subarray(1), data[0]);
              if (val) result.artist = val;
            } else if (frameId === 'APIC' && data.length > 4) {
              const enc = data[0];
              const mimeEnd = findNullEnd(data, 1, false);
              let mime = new TextDecoder('iso-8859-1').decode(data.subarray(1, Math.max(1, mimeEnd - 1))).trim().toLowerCase();
              if (mime && !mime.includes('/')) mime = `image/${mime}`;
              if (!mime || mime === 'image/') mime = 'image/jpeg';
              if (mime === 'image/jpg') mime = 'image/jpeg';

              const picType = data[mimeEnd];
              const isUtf16 = enc === 1 || enc === 2;
              const imgStart = findNullEnd(data, mimeEnd + 1, isUtf16);
              if (imgStart < data.length) {
                const blob = new Blob([data.subarray(imgStart)], { type: mime });
                if (picType === 3 || !fallbackCover) {
                  fallbackCover = blob;
                  if (picType === 3) result.coverBlob = blob;
                }
              }
            } else if (frameId === 'PIC' && data.length > 6) {
              const enc = data[0];
              const fmt = String.fromCharCode(data[1], data[2], data[3]).toLowerCase();
              const mime = fmt === 'png' ? 'image/png' : 'image/jpeg';
              const picType = data[4];
              const imgStart = findNullEnd(data, 5, enc === 1 || enc === 2);
              if (imgStart < data.length) {
                const blob = new Blob([data.subarray(imgStart)], { type: mime });
                if (picType === 3 || !fallbackCover) {
                  fallbackCover = blob;
                  if (picType === 3) result.coverBlob = blob;
                }
              }
            }
          }

          if (!result.coverBlob && fallbackCover) {
            result.coverBlob = fallbackCover;
          }
        }

        // ID3v1 fallback at last 128 bytes if title or artist still blank
        if ((!result.title || !result.artist) && file.size >= 128) {
          const tailBuf = await file.slice(file.size - 128, file.size).arrayBuffer();
          const tail = new Uint8Array(tailBuf);
          if (tail[0] === 0x54 && tail[1] === 0x41 && tail[2] === 0x47) {
            const dec = new TextDecoder('iso-8859-1');
            if (!result.title) {
              result.title = dec.decode(tail.subarray(3, 33)).replace(/\0+/g, '').trim();
            }
            if (!result.artist) {
              result.artist = dec.decode(tail.subarray(33, 63)).replace(/\0+/g, '').trim();
            }
          }
        }
      } catch (err) {
        console.warn('ID3 metadata extraction skipped:', err);
      }

      return result;
    },

    async exportBackupBundle(includeMedia = true) {
      const { published, draft } = await ensureSeeded();
      const previous = await this.getPreviousPublishedState();
      const mediaPayload = [];

      if (includeMedia) {
        const allMedia = await idbGetAll(MEDIA_STORE);
        for (const item of allMedia) {
          if (item && item.blob) {
            mediaPayload.push({
              id: item.id,
              name: item.name,
              mimeType: item.mimeType,
              createdAt: item.createdAt,
              dataUrl: await blobToDataUrl(item.blob)
            });
          }
        }
      }

      return {
        archiveBackupVersion: 1,
        exportedAt: new Date().toISOString(),
        includesMedia: includeMedia,
        published,
        draft,
        previous,
        media: mediaPayload
      };
    },

    async importBackupBundle(bundleObj) {
      if (!bundleObj || (!bundleObj.draft && !bundleObj.published)) {
        throw new Error('Invalid archive backup JSON.');
      }

      if (Array.isArray(bundleObj.media)) {
        for (const m of bundleObj.media) {
          if (m && m.id && m.dataUrl) {
            const blob = dataUrlToBlob(m.dataUrl);
            await idbPut(MEDIA_STORE, {
              id: m.id,
              name: m.name || m.id,
              mimeType: m.mimeType || blob.type,
              blob,
              createdAt: m.createdAt || new Date().toISOString()
            });
          }
        }
      }

      objectUrlCache.forEach((url) => URL.revokeObjectURL(url));
      objectUrlCache.clear();

      const nextDraft = bundleObj.draft || bundleObj.published;
      await idbPut(STATE_STORE, { key: 'draft', data: nextDraft });
      if (bundleObj.published) {
        await idbPut(STATE_STORE, { key: 'published', data: bundleObj.published });
      }
      if (bundleObj.previous) {
        await idbPut(STATE_STORE, { key: 'previous_published', data: bundleObj.previous });
      }
      return nextDraft;
    }
  };

  global.ArchiveStore = ArchiveStore;
})(window);
