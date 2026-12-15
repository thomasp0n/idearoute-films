/* =========================================================
   IdeaRoute Films — site content
   Single source of truth for work, services and partners.
   To add a film: copy a line in WORK and change the fields.
   `id` is the YouTube video id (the part after watch?v=).
   ========================================================= */

window.IRF = {
  categories: {
    tvc:       'Commercials',
    music:     'Music videos',
    corporate: 'Corporate & documentary',
    reel:      'Showreel'
  },

  work: [
    // ---- Showreel
    { id: 'sQk8NkhT8UU', cat: 'reel',      title: 'Showreel',            client: 'IdeaRoute Films', featured: true },

    // ---- Commercials
    { id: '-RTfaKyKY_8', cat: 'tvc',       title: 'WOW B',               client: 'Bairaha', featured: true },
    { id: '8ZVcz7cMAi4', cat: 'tvc',       title: 'Guru Panduru',        client: 'Rainco' },
    { id: 'nRAb_AzfN00', cat: 'tvc',       title: 'Christmas',           client: 'Arpico Super Centre', featured: true },
    { id: 'e3r3atWHYkk', cat: 'tvc',       title: 'Favourite Colour',    client: 'Dulux SuperKote', featured: true },
    { id: 'yVLubOxsvFU', cat: 'tvc',       title: 'Aloe Relief',         client: 'Aloe Relief' },
    { id: 'oB80fJkuoUE', cat: 'tvc',       title: 'Flair',               client: 'Thilakawardhana' },

    // ---- Music videos
    { id: 'MtAXfij4x00', cat: 'music',     title: 'Veenavi',             client: 'Iraj ft. Ashanya, Neo & Jay Princce', featured: true },
    { id: 'z-PAp-WOYcA', cat: 'music',     title: 'Kolam Natannata',     client: 'Nadeemal Perera' },
    { id: 'ZDUMvC_WNsk', cat: 'music',     title: 'Hasangana',           client: 'Tilan GT x Pop Punk' },
    { id: 'geDLgasXNv4', cat: 'music',     title: 'Mandarame',           client: 'Pop Punk feat. BigDoggy' },
    { id: 'iHitM-uVmwE', cat: 'music',     title: 'Matta Matti',         client: 'Sunny Austin ft. Hirushi Jayasena' },
    { id: 'DQQcqDqMhsM', cat: 'music',     title: 'Hadakari',            client: 'Nadeemal Perera x Pasan Liyanage' },
    { id: 'HfDPzA0V2xw', cat: 'music',     title: 'Trip',                client: 'Nipuna Fernando x Costa' },
    { id: 'ynN0c10kqw4', cat: 'music',     title: 'Saavi',               client: 'Dimi3 x Lil Hassi ft. Yasas Medagedara' },
    { id: 'I313PpwgWvs', cat: 'music',     title: 'Passa',               client: 'Ravi Royster x Dimi3' },
    { id: '8qXFdrzgBMU', cat: 'music',     title: 'Kasi Panam',          client: 'Big Doggy x Pop Punk' },
    { id: 'Q3Egm57k8fk', cat: 'music',     title: 'Sihine Mayawi',       client: 'A Ryan' },
    { id: 'iDz0zmlCgx4', cat: 'music',     title: 'Samsara',             client: 'Pop Punk feat. Shadhir Ahamed' },
    { id: '8dH0kNOP4UY', cat: 'music',     title: 'Mareeza',             client: 'Amal Perera' },
    { id: 'GlIRiOYc6lM', cat: 'music',     title: 'Sithuvili',           client: 'Eranga UG, Chandralekha Perera & Rookantha Goonatillake' },
    { id: 'rlwzjp7yv8M', cat: 'music',     title: 'Oya Nisane',          client: 'Dimi3' },

    // ---- Corporate & documentary
    { id: 'm_JhIERspQI', cat: 'corporate', title: "It's Martini Time",   client: 'Martini', featured: true },
    { id: 'xGjE5pkanJk', cat: 'corporate', title: 'Senehasa Foundation', client: 'Documentary' }
  ],

  // `filter` links a service to a category in the work index (null = no filter)
  services: [
    { title: 'TV commercials',                 filter: 'tvc',       text: 'Broadcast commercials crafted for local and global audiences, from script to final grade.' },
    { title: 'Digital films & branded content', filter: 'tvc',      text: 'Stories built for social platforms, web campaigns and online audiences.' },
    { title: 'Music videos',                   filter: 'music',     text: 'Conceptual, performance-driven and narrative music videos with strong creative direction.' },
    { title: 'Documentary films',              filter: 'corporate', text: 'Authentic, insightful documentaries with cinematic visuals and real storytelling.' },
    { title: 'Corporate & brand films',        filter: 'corporate', text: 'Company profiles and brand films that show your vision, culture and achievements.' },
    { title: 'Event films',                    filter: null,        text: 'Coverage and highlight films for corporate events, brand activations, launches and concerts.' },
    { title: 'VFX, 3D & CGI',                  filter: null,        text: '3D modelling, CGI product shots, compositing, set extensions and motion graphics, built by our in-house VFX team.' },
    { title: 'AI hybrid production',           filter: null,        tag: 'New',
      text: 'Live action and AI imagery in the same frame. We use AI for concept frames, previs and storyboards, generated environments and set extensions, and fast versioning for campaigns. Our artists then composite, grade and finish every frame to broadcast standard.',
      points: ['AI concept art & previs', 'Generated environments & set extension', 'AI-assisted VFX & clean-up', 'Campaign versions & localisation', 'Finished and graded by our artists'] },
    { title: 'Post-production',                filter: null,        text: 'Editing, colour grading, sound design and final delivery for broadcast, cinema and every social format.' }
  ],

  // a name can carry a size boost for logos that look small in the strip, e.g. 'Bairaha:1.2'
  partners: [
    'Samsung', 'Microsoft', 'Standard-Chartered', 'Dulux', 'Arpico', 'Hemas', 'Elephant-House', 'Martini',
    'Maliban', 'Softlogic', 'Mortein', 'Surf-Excel', 'Sunlight', 'Libera', 'Bairaha:1.2', 'Baurs',
    'Kumarika', 'Fems', 'Baby-Cheramy', 'British-Cosmetics', 'Cool-Planet', 'Sunquick', 'Thilakawardhana'
  ]
};
