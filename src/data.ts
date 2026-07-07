import { Category, Anime, Character, Manufacturer, Product, Manga, Poster, Coupon, Banner } from './types';

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Estatuas Premium', slug: 'estatuas-premium', description: 'Obras maestras de polystone de edición ultra-limitada.' },
  { id: 'cat-2', name: 'Figuras de Colección', slug: 'figuras-coleccion', description: 'Figuras de PVC articuladas y estáticas con detalles de alta fidelidad.' },
  { id: 'cat-3', name: 'Mangas Exclusivos', slug: 'mangas', description: 'Ediciones deluxe, tomos especiales y colecciones completas en español/inglés.' },
  { id: 'cat-4', name: 'Posters de Autor', slug: 'posters', description: 'Litografías, impresiones holográficas y posters de alta gama.' },
  { id: 'cat-5', name: 'Accesorios Premium', slug: 'accesorios', description: 'Réplicas oficiales a escala, joyería de colección y wearables.' }
];

export const INITIAL_ANIMES: Anime[] = [
  { id: 'anime-1', name: 'Neon Genesis Evangelion', slug: 'evangelion' },
  { id: 'anime-2', name: 'Dragon Ball Z', slug: 'dragon-ball' },
  { id: 'anime-3', name: 'One Piece', slug: 'one-piece' },
  { id: 'anime-4', name: 'Kimetsu no Yaiba (Demon Slayer)', slug: 'demon-slayer' },
  { id: 'anime-5', name: 'Berserk', slug: 'berserk' },
  { id: 'anime-6', name: 'Jujutsu Kaisen', slug: 'jujutsu-kaisen' },
  { id: 'anime-7', name: 'Naruto Shippuden', slug: 'naruto' },
  { id: 'anime-8', name: 'Attack on Titan', slug: 'attack-on-titan' }
];

export const INITIAL_CHARACTERS: Character[] = [
  { id: 'char-1', name: 'EVA-01 Test Type', animeId: 'anime-1' },
  { id: 'char-2', name: 'Goku Super Saiyan 4', animeId: 'anime-2' },
  { id: 'char-3', name: 'Roronoa Zoro', animeId: 'anime-3' },
  { id: 'char-4', name: 'Kyojuro Rengoku', animeId: 'anime-4' },
  { id: 'char-5', name: 'Guts (The Black Swordsman)', animeId: 'anime-5' },
  { id: 'char-6', name: 'Gojo Satoru', animeId: 'anime-6' },
  { id: 'char-7', name: 'Uchiha Itachi', animeId: 'anime-7' },
  { id: 'char-8', name: 'Levi Ackerman', animeId: 'anime-8' }
];

export const INITIAL_MANUFACTURERS: Manufacturer[] = [
  { id: 'mfr-1', name: 'Prime 1 Studio', country: 'Japón' },
  { id: 'mfr-2', name: 'Tsume Art', country: 'Luxemburgo' },
  { id: 'mfr-3', name: 'Good Smile Company', country: 'Japón' },
  { id: 'mfr-4', name: 'Kotobukiya', country: 'Japón' },
  { id: 'mfr-5', name: 'Megahouse', country: 'Japón' },
  { id: 'mfr-6', name: 'Max Factory', country: 'Japón' }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Neon Genesis Evangelion - Ultimate EVA-01 Concept by Josh Nizzi',
    slug: 'eva-01-ultimate-concept-josh-nizzi',
    categoryId: 'cat-1',
    animeId: 'anime-1',
    characterId: 'char-1',
    manufacturerId: 'mfr-1',
    scale: 'Non-Scale (Art Statue)',
    dimensions: '67.5cm (W) x 66cm (D) x 76.8cm (H)',
    height: '76.8 cm',
    weight: '24.6 kg',
    material: 'Polystone, PU y Fibra de Vidrio con iluminación LED',
    stock: 3,
    price: 1599,
    previousPrice: 1850,
    isOffer: true,
    isNew: true,
    isExclusive: true,
    images: [
      'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1608889175123-8ec330b86f84?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1618336753974-aae8e04506aa?w=1000&auto=format&fit=crop&q=80'
    ],
    description: 'Diseñada por el legendario artista conceptual Josh Nizzi, esta obra maestra captura al EVA-01 en un estado hiper-realista, cubierto de armadura táctica metálica y detalles cibernéticos orgánicos. Cuenta con sistemas de iluminación LED en la cabeza y el núcleo S2, con una base detallada de la ciudad post-apocalíptica de Tokio-3 en ruinas.',
    features: [
      'Diseño conceptual hiper-realista por el artista Josh Nizzi.',
      'Sistemas de iluminación LED incorporados en ojos, hombros y núcleo S2.',
      'Base diorama súper detallada de Tokio-3 destruido por Ángeles.',
      'Placa metálica grabada con el número de serie único y firma impresa.',
      'Certificado de autenticidad emitido por Prime 1 Studio.'
    ],
    rating: 4.9,
    reviewCount: 14
  },
  {
    id: 'prod-2',
    name: 'Goku Super Saiyan 4 - Legacy Masterpiece Deluxe Edition',
    slug: 'goku-ssj4-legacy-masterpiece-deluxe',
    categoryId: 'cat-1',
    animeId: 'anime-2',
    characterId: 'char-2',
    manufacturerId: 'mfr-1',
    scale: '1/3',
    dimensions: '45.2cm (W) x 48.1cm (D) x 82.5cm (H)',
    height: '82.5 cm',
    weight: '18.2 kg',
    material: 'Polystone translúcido de alta densidad para efectos de energía',
    stock: 5,
    price: 1299,
    previousPrice: 1299,
    isOffer: false,
    isNew: true,
    isExclusive: true,
    images: [
      'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=1000&auto=format&fit=crop&q=80'
    ],
    description: 'La estatua definitiva a escala 1/3 de Goku en su icónica transformación de Super Saiyan 4 de Dragon Ball GT. Con un modelado anatómico impecable que recrea el pelaje rojizo con sombreado de alta fidelidad, cabello salvaje esculpido mechón por mechón, y efectos de aura de Ki translúcidos con luces LED de parpadeo dinámico.',
    features: [
      'Efectos de Ki translúcidos con retroiluminación LED rítmica.',
      'Retrato intercambiable alternativo con expresión de combate.',
      'Pintura texturizada que emula pelaje natural e iluminación ambiental dorada.',
      'Base esculpida con rocas de Planeta Tsufru destruyéndose.',
      'Edición exclusiva limitada a 500 unidades en todo el mundo.'
    ],
    rating: 5.0,
    reviewCount: 22
  },
  {
    id: 'prod-3',
    name: 'Kyojuro Rengoku - Flame Breathing Esoteric Ninth Form: Rengoku',
    slug: 'kyojuro-rengoku-flame-breathing-ninth-form',
    categoryId: 'cat-1',
    animeId: 'anime-4',
    characterId: 'char-4',
    manufacturerId: 'mfr-2',
    scale: '1/4',
    dimensions: '52cm (W) x 46cm (D) x 72cm (H)',
    height: '72 cm',
    weight: '15.4 kg',
    material: 'Polystone & resina ABS especial para fuego translúcido',
    stock: 2,
    price: 949,
    previousPrice: 1099,
    isOffer: true,
    isNew: false,
    isExclusive: true,
    images: [
      'https://images.unsplash.com/photo-1563089145-599997674d42?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=1000&auto=format&fit=crop&q=80'
    ],
    description: 'Representando el clímax de la batalla en el Tren Infinito, esta asombrosa estatua de Tsume Art captura a Kyojuro Rengoku en el momento exacto de lanzar la Novena Postura de la Respiración de la Flama. El dragón de fuego translúcido rodea por completo el cuerpo de Rengoku en un torbellino de luces cálidas y dinamismo puro.',
    features: [
      'Representación ultra-dinámica de la Novena Postura: Rengoku.',
      'Efectos de llamas translúcidas con gradación de color pintada a mano.',
      'Base esculpida con el riel metálico doblado y carbón del Tren Infinito.',
      'Pintura termocromática sensible que intensifica el brillo bajo focos de luz cálida.',
      'Placa con firma de autorización de los creadores del anime.'
    ],
    rating: 4.8,
    reviewCount: 9
  },
  {
    id: 'prod-4',
    name: 'Roronoa Zoro - Ashura Ichibugin: Three-Sword Style Demon Slash',
    slug: 'roronoa-zoro-ashura-three-sword-demon-slash',
    categoryId: 'cat-1',
    animeId: 'anime-3',
    characterId: 'char-3',
    manufacturerId: 'mfr-2',
    scale: '1/4',
    dimensions: '48cm (W) x 42cm (D) x 62cm (H)',
    height: '62 cm',
    weight: '12.8 kg',
    material: 'Resina PU de alta resistencia con espadas de metal real',
    stock: 4,
    price: 1150,
    previousPrice: 1150,
    isOffer: false,
    isNew: true,
    isExclusive: true,
    images: [
      'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000&auto=format&fit=crop&q=80'
    ],
    description: 'Captura el místico y letal estilo Ashura de Roronoa Zoro. La estatua presenta al espadachín de los Sombreros de Paja rodeado de un aura demoníaca morada oscura con seis brazos y tres cabezas espectrales superpuestas en resina translúcida de tono místico. Sus tres katanas principales (Wado Ichimonji, Sandai Kitetsu y Shusui) están fundidas en metal real.',
    features: [
      'Tres katanas con hojas fabricadas en acero real templado sin filo.',
      'Efectos espectrales de Ashura moldeados en resina violeta neón.',
      'Doble retrato intercambiable: bandana puesta con katana en boca y bandana en el brazo.',
      'Diorama detallado con ruinas de piedra de Onigashima.'
    ],
    rating: 4.9,
    reviewCount: 18
  },
  {
    id: 'prod-5',
    name: 'Guts (The Black Swordsman) - Rage of Berserker Armor',
    slug: 'guts-rage-of-berserker-armor-statue',
    categoryId: 'cat-1',
    animeId: 'anime-5',
    characterId: 'char-5',
    manufacturerId: 'mfr-1',
    scale: '1/4',
    dimensions: '58cm (W) x 56cm (D) x 74cm (H)',
    height: '74 cm',
    weight: '21.0 kg',
    material: 'Polystone ultra denso, texturizado para simular metal oxidado',
    stock: 1,
    price: 1450,
    previousPrice: 1600,
    isOffer: true,
    isNew: false,
    isExclusive: true,
    images: [
      'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1502239608882-93b729c6af43?w=1000&auto=format&fit=crop&q=80'
    ],
    description: 'Una representación brutalmente cruda de Guts consumido por la Armadura de Berserker en el acantilado maldito. El Caballero Negro blande la colosal espada Dragon Slayer salpicada con sangre en relieve brillante. El set incluye luces LED de color rojo sangre que brillan a través de los ojos del casco de la armadura en modo posesión salvaje.',
    features: [
      'Casco de Berserker con luces LED de brillo carmesí en los ojos.',
      'Texturizado manual de metal martillado y capas de capa de tela desgastada real.',
      'Dragon Slayer de 55cm esculpida con fluidos de sangre acrílica hiper-realista.',
      'Diorama de acantilado rocoso plagado de espectros de la Mano de Dios.'
    ],
    rating: 5.0,
    reviewCount: 31
  },
  {
    id: 'prod-6',
    name: 'Gojo Satoru - Unlimited Void (Domain Expansion) 1/7 Scale',
    slug: 'gojo-satoru-unlimited-void-scale-figure',
    categoryId: 'cat-2',
    animeId: 'anime-6',
    characterId: 'char-6',
    manufacturerId: 'mfr-3',
    scale: '1/7',
    dimensions: '28cm (W) x 25cm (D) x 36cm (H)',
    height: '36 cm',
    weight: '3.1 kg',
    material: 'PVC & ABS de alta calidad con acabados metálicos y mate',
    stock: 12,
    price: 349,
    previousPrice: 349,
    isOffer: false,
    isNew: true,
    isExclusive: false,
    images: [
      'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1561715276-a2d087060f1d?w=1000&auto=format&fit=crop&q=80'
    ],
    description: 'El Hechicero más fuerte, Gojo Satoru, ejecutando su legendaria Expansión de Dominio: "Vacío Infinito". Su pose relajada pero dominante se complementa con un vendaje de ojos removible que revela el deslumbrante diseño tridimensional de sus "Seis Ojos" (Rikugan) pintados con laca cristalina brillante.',
    features: [
      'Retrato dual: Cabeza alternativa con venda clásica y cabello hacia abajo con ojos visibles.',
      'Efectos de distorsión espacial de energía maldita morada y azul translúcida.',
      'Base espejada de resina oscura que emula el infinito del dominio cósmico.',
      'Pintura especial reflectante ultravioleta que brilla bajo luz negra.'
    ],
    rating: 4.7,
    reviewCount: 45
  },
  {
    id: 'prod-7',
    name: 'Uchiha Itachi - Susano\'o Awakening & Crow Illusion Masterpiece',
    slug: 'uchiha-itachi-susanoo-awakening',
    categoryId: 'cat-1',
    animeId: 'anime-7',
    characterId: 'char-7',
    manufacturerId: 'mfr-2',
    scale: '1/4',
    dimensions: '45cm (W) x 40cm (D) x 65cm (H)',
    height: '65 cm',
    weight: '14.2 kg',
    material: 'Polystone de alta fidelidad, con resina roja translúcida premium',
    stock: 2,
    price: 1050,
    previousPrice: 1199,
    isOffer: true,
    isNew: false,
    isExclusive: true,
    images: [
      'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1000&auto=format&fit=crop&q=80'
    ],
    description: 'La estatua definitiva del legendario ninja renegado Uchiha Itachi. Muestra a Itachi en una mirada melancólica mientras invoca la caja torácica y el brazo esquelético dorado/rojo translúcido de su guerrero espiritual Susano\'o. A su alrededor, una bandada de cuervos esculpidos individualmente se desintegra en ilusiones de Genjutsu.',
    features: [
      'Estructura de Susano\'o translúcida con relieves internos de luz LED dorada.',
      'Cuervos montados con soportes de alambre invisible para dar efecto de suspensión aérea.',
      'Manto de Akatsuki modelado en pleno vuelo con sombreado degradado.',
      'Base diorama con el símbolo Uchiha agrietado bajo llamas de Amaterasu.'
    ],
    rating: 4.9,
    reviewCount: 16
  },
  {
    id: 'prod-8',
    name: 'Levi Ackerman - Fortitude Edition: Beast Titan Decimation',
    slug: 'levi-ackerman-fortitude-beast-titan',
    categoryId: 'cat-2',
    animeId: 'anime-8',
    characterId: 'char-8',
    manufacturerId: 'mfr-4',
    scale: '1/6',
    dimensions: '32cm (W) x 28cm (D) x 45cm (H)',
    height: '45 cm',
    weight: '4.8 kg',
    material: 'PVC robusto y resina PU inyectada para efectos dinámicos',
    stock: 8,
    price: 399,
    previousPrice: 399,
    isOffer: false,
    isNew: true,
    isExclusive: false,
    images: [
      'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1000&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?w=1000&auto=format&fit=crop&q=80'
    ],
    description: 'Kotobukiya presenta en su línea de alta gama la estatua del Capitán Levi Ackerman en su ataque más devastador contra el Titán Bestia. Esculpido suspendido en el aire con cuchillas dobles cubiertas de sangre y cables de su Equipo de Maniobra Tridimensional retorciéndose con un dinamismo de 360 grados.',
    features: [
      'Efectos de humo y ráfagas de aire moldeadas en resina mate translúcida.',
      'Capa de la Legión de Reconocimiento removible con capucha ondulante.',
      'Base especial modelada como la mano gigante del Titán Bestia siendo rebanada.',
      'Pintura con sombreado de anime cel-shaded hiper detallado.'
    ],
    rating: 4.9,
    reviewCount: 37
  }
];

export const INITIAL_MANGAS: Manga[] = [
  {
    id: 'manga-1',
    title: 'Berserk Deluxe Edition - Vol. 1 (Hardcover)',
    author: 'Kentaro Miura',
    volumesCount: 1,
    synopsis: 'La obra maestra de fantasía oscura definitiva en su edición de lujo definitiva. Encuadernado en tapa dura de piel sintética negra gofrada con el Sello del Sacrificio. Contiene los tomos 1, 2 y 3 originales de la serie en tamaño de página gigante para apreciar el arte hiper detallado de Kentaro Miura.',
    price: 49.99,
    coverImage: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600&auto=format&fit=crop&q=80',
    publisher: 'Dark Horse Manga',
    isNew: true,
    isOffer: false,
    stock: 25,
    animeId: 'anime-5'
  },
  {
    id: 'manga-2',
    title: 'Chainsaw Man Box Set - Part 1 (Vols. 1-11)',
    author: 'Tatsuki Fujimoto',
    volumesCount: 11,
    synopsis: 'La colección completa de la primera parte del manga fenómeno mundial Chainsaw Man de Tatsuki Fujimoto. Empacado en una caja rígida premium de colección ilustrada en todas sus caras, que además incluye un poster holográfico exclusivo de doble cara.',
    price: 99.99,
    coverImage: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&auto=format&fit=crop&q=80',
    publisher: 'Viz Media',
    isNew: false,
    isOffer: true,
    stock: 14,
    animeId: 'anime-6' // related enough to modern shonen
  },
  {
    id: 'manga-3',
    title: 'Vagabond VizBig Edition - Vol. 1',
    author: 'Takehiko Inoue',
    volumesCount: 1,
    synopsis: 'La legendaria epopeya histórica sobre la vida del samurái Miyamoto Musashi, dibujada con pinceladas magistrales por Takehiko Inoue. Esta edición de lujo de tamaño extendido combina tres tomos originales, incluye páginas a todo color inéditas y papel de alto gramaje para preservación de galería.',
    price: 29.99,
    coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&auto=format&fit=crop&q=80',
    publisher: 'Viz Media',
    isNew: true,
    isOffer: false,
    stock: 18
  }
];

export const INITIAL_POSTERS: Poster[] = [
  {
    id: 'poster-1',
    title: 'Neo-Tokyo Cyberpunk Akira Holographic Litography',
    dimensions: '61cm x 91.5cm (Standard Maxi)',
    paperType: 'Lámina de Aluminio Holográfica de 350g, Acabado Arcoíris',
    price: 45,
    image: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=800&auto=format&fit=crop&q=80',
    isExclusive: true,
    isNew: true,
    stock: 50
  },
  {
    id: 'poster-2',
    title: 'Ghost in the Shell - Minimalist Tech Screenprint',
    dimensions: '50cm x 70cm',
    paperType: 'Papel de Algodón de Bellas Artes de 300g, Numerado a mano',
    price: 60,
    image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=800&auto=format&fit=crop&q=80',
    isExclusive: true,
    isNew: false,
    stock: 15
  },
  {
    id: 'poster-3',
    title: 'Neon Genesis Evangelion - Unit-01 Awakening Lithograph',
    dimensions: '61cm x 91.5cm',
    paperType: 'Papel Estucado Premium con Tinta de Brillo UV Selectivo',
    price: 35,
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80',
    isExclusive: false,
    isNew: true,
    stock: 40,
    animeId: 'anime-1'
  }
];

export const INITIAL_COUPONS: Coupon[] = [
  { code: 'OTAKU15', discountType: 'percentage', value: 15, isActive: true },
  { code: 'SHOGUN10', discountType: 'fixed', value: 10, minSpend: 100, isActive: true },
  { code: 'KAISEN20', discountType: 'percentage', value: 20, minSpend: 250, isActive: true },
  { code: 'PREMIUMVIP', discountType: 'percentage', value: 25, minSpend: 500, isActive: true }
];

export const INITIAL_BANNERS: Banner[] = [
  {
    id: 'banner-1',
    imageUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=1600&auto=format&fit=crop&q=80',
    title: 'PIEZAS DE EXPOSICIÓN MUSEÍSTICA',
    subtitle: 'NUEVAS ESTATUAS ULTRA PREMIUM ESCALA 1/3 Y 1/4',
    linkText: 'Explorar Colección',
    isActive: true
  },
  {
    id: 'banner-2',
    imageUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=1600&auto=format&fit=crop&q=80',
    title: 'ARTE JAPONÉS CONTEMPORÁNEO',
    subtitle: 'EDICIONES EXCLUSIVAS PARA COLECCIONISTAS EXIGENTES',
    linkText: 'Ver Exclusividades',
    isActive: true
  },
  {
    id: 'banner-3',
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1600&auto=format&fit=crop&q=80',
    title: 'MANGAS DELUXE Y POSTERS DE AUTOR',
    subtitle: 'SANGRE, TINTO Y METAL EN ACABADOS EMBALAJADOS PREMIUM',
    linkText: 'Ver Catálogo',
    isActive: true
  }
];

export const REVIEWS_POOL = [
  { id: 'rev-1', username: 'Kurosaki_99', rating: 5, comment: 'Es sencillamente espectacular. El nivel de detalle en los ojos de Gojo y la resina translúcida valen cada centavo.', createdAt: '2026-06-25T14:30:00Z' },
  { id: 'rev-2', username: 'EvaPilot01', rating: 5, comment: 'La estatua de Josh Nizzi del EVA-01 es la corona de mi colección. El embalaje de madera y el certificado numerado son de un lujo extremo.', createdAt: '2026-06-21T09:15:00Z' },
  { id: 'rev-3', username: 'MugiwaraZ', rating: 4, comment: 'Las espadas de Zoro de metal real son increíbles, pero tengan cuidado al ensamblarlas porque pesan bastante.', createdAt: '2026-06-18T18:45:00Z' },
  { id: 'rev-4', username: 'Guts_Rage', rating: 5, comment: 'Un nivel de detalle enfermizo. Se siente la desesperación y el peso del metal. Totalmente fiel a Kentaro Miura.', createdAt: '2026-06-15T22:10:00Z' }
];
