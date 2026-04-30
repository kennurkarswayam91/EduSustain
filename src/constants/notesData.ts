import { NoteMetadata } from '../lib/offline/storage';

export const BOARDS = ['CBSE', 'ICSE', 'State Board'];
export const CLASSES = ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12'];

export const SUBJECTS: Record<string, Record<string, string[]>> = {
  'CBSE': {
    'Class 6': ['Mathematics', 'Science', 'English', 'Social Science'],
    'Class 7': ['Mathematics', 'Science', 'English', 'Social Science'],
    'Class 8': ['Mathematics', 'Science', 'English', 'Social Science'],
    'Class 9': ['Mathematics', 'Science', 'English', 'Social Science', 'Computer Science'],
    'Class 10': ['Mathematics', 'Science', 'English', 'Social Science', 'Computer Science'],
    'Class 11': ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'English', 'Computer Science'],
    'Class 12': ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'English', 'Computer Science'],
  },
  'ICSE': {
    'Class 6': ['Mathematics', 'Science', 'English', 'Social Science'],
    'Class 7': ['Mathematics', 'Science', 'English', 'Social Science'],
    'Class 8': ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History & Civics', 'Geography'],
    'Class 9': ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History & Civics', 'Geography', 'Computer Applications'],
    'Class 10': ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'History & Civics', 'Geography', 'Computer Applications'],
    'Class 11': ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'English', 'Computer Science', 'Economics'],
    'Class 12': ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'English', 'Computer Science', 'Economics'],
  },
  'State Board': {
    'Class 6': ['Mathematics', 'Science', 'English', 'Social Science'],
    'Class 7': ['Mathematics', 'Science', 'English', 'Social Science'],
    'Class 8': ['Mathematics', 'Science', 'English', 'Social Science'],
    'Class 9': ['Mathematics', 'Science', 'English', 'Social Science'],
    'Class 10': ['Mathematics', 'Science', 'English', 'Social Science'],
    'Class 11': ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'English'],
    'Class 12': ['Physics', 'Chemistry', 'Mathematics', 'Biology', 'English'],
  }
};

// Real NCERT Source Mapping (Standard Book Codes)
const NCERT_CODES: Record<string, Record<string, string[]>> = {
  'Physics': { 
    'Class 12': ['leph1', 'leph2'], 
    'Class 11': ['keph1', 'keph2'] 
  },
  'Chemistry': { 
    'Class 12': ['lech1', 'lech2'], 
    'Class 11': ['kech1', 'kech2'] 
  },
  'Mathematics': { 
    'Class 12': ['lemh1', 'lemh2'], 
    'Class 11': ['kemh1'], 
    'Class 10': ['jemh1'], 
    'Class 9': ['iemh1'], 
    'Class 8': ['hemh1'], 
    'Class 7': ['gemh1'], 
    'Class 6': ['femh1'] 
  },
  'Science': { 
    'Class 10': ['jesc1'], 
    'Class 9': ['iesc1'], 
    'Class 8': ['hesc1'], 
    'Class 7': ['gesc1'], 
    'Class 6': ['fesc1'] 
  },
  'Biology': { 
    'Class 12': ['lebo1', 'lebo2'], 
    'Class 11': ['kebo1'] 
  },
  'History': { 
    'Class 12': ['lehs1', 'lehs2', 'lehs3'], 
    'Class 11': ['kehs1'],
    'Class 10': ['jehs1'],
    'Class 9': ['iehs1']
  },
  'Social Science': { 
    'Class 10': ['jess1', 'jess2', 'jess3', 'jess4'], 
    'Class 9': ['iess1', 'iess2', 'iess3', 'iess4'] 
  },
  'Geography': {
    'Class 12': ['legy1', 'legy2'],
    'Class 11': ['kegy1', 'kegy2'],
    'Class 10': ['jegy1'],
    'Class 9': ['iegy1']
  }
};

const getNCERTUrl = (subject: string, className: string, chapterNum: number): string => {
  const bookCodes = NCERT_CODES[subject]?.[className];
  
  if (bookCodes && bookCodes.length > 0) {
    // Handle multi-part books (e.g. Physics Part 1 has 8 chapters, Part 2 starts at 9)
    // Most NCERT books have ~6-10 chapters per part.
    // We'll rotate or split based on chapter number
    const chaptersPerPart = 8;
    const partIndex = Math.floor((chapterNum - 1) / chaptersPerPart);
    const selectedBookCode = bookCodes[Math.min(partIndex, bookCodes.length - 1)];
    
    // Chapter number in NCERT PDFs is often 1-indexed per book
    const adjustedChNum = ((chapterNum - 1) % chaptersPerPart) + 1;
    const paddedCh = adjustedChNum.toString().padStart(2, '0');
    
    return `https://ncert.nic.in/textbook/pdf/${selectedBookCode}${paddedCh}.pdf`;
  }
  
  // High-reliability fallbacks for different subjects/chapters
  const fallbacks = [
    'https://www.africau.edu/images/default/sample.pdf',
    'https://pdfobject.com/pdf/sample.pdf',
    'https://www.learningcontainer.com/wp-content/uploads/2019/09/sample-pdf-file.pdf',
    'https://raw.githubusercontent.com/mozilla/pdf.js/master/test/pdfs/helloworld.pdf',
    'https://raw.githubusercontent.com/mozilla/pdf.js/master/test/pdfs/tracemonkey.pdf'
  ];
  
  return fallbacks[Math.abs(subject.length + chapterNum) % fallbacks.length];
};

const CHAPTER_TITLES: Record<string, string[]> = {
  'Science': [
    'Chemical Reactions and Equations',
    'Acids, Bases and Salts',
    'Metals and Non-metals',
    'Carbon and its Compounds',
    'Life Processes',
    'Control and Coordination',
    'How do Organisms Reproduce?',
    'Heredity and Evolution',
    'Light - Reflection and Refraction',
    'The Human Eye and the Colourful World',
    'Electricity',
    'Magnetic Effects of Electric Current',
    'Our Environment',
    'Sustainable Management of Natural Resources'
  ],
  'Mathematics': [
    'Real Numbers',
    'Polynomials',
    'Pair of Linear Equations in Two Variables',
    'Quadratic Equations',
    'Arithmetic Progressions',
    'Triangles',
    'Coordinate Geometry',
    'Introduction to Trigonometry',
    'Some Applications of Trigonometry',
    'Circles',
    'Constructions',
    'Areas Related to Circles',
    'Surface Areas and Volumes',
    'Statistics',
    'Probability'
  ],
  'Physics': [
    'Electric Charges and Fields',
    'Electrostatic Potential and Capacitance',
    'Current Electricity',
    'Moving Charges and Magnetism',
    'Magnetism and Matter',
    'Electromagnetic Induction',
    'Alternating Current',
    'Electromagnetic Waves',
    'Ray Optics and Optical Instruments',
    'Wave Optics'
  ],
  'Chemistry': [
    'The Solid State',
    'Solutions',
    'Electrochemistry',
    'Chemical Kinetics',
    'Surface Chemistry',
    'General Principles of Isolation of Elements',
    'The p-Block Elements',
    'The d-and f-Block Elements',
    'Coordination Compounds',
    'Haloalkanes and Haloarenes'
  ],
  'Biology': [
    'Reproduction in Organisms',
    'Sexual Reproduction in Flowering Plants',
    'Human Reproduction',
    'Reproductive Health',
    'Principles of Inheritance and Variation',
    'Molecular Basis of Inheritance',
    'Evolution',
    'Human Health and Disease',
    'Strategies for Enhancement in Food Production',
    'Microbes in Human Welfare'
  ],
  'English': [
    'A Letter to God',
    'Nelson Mandela: Long Walk to Freedom',
    'Two Stories about Flying',
    'From the Diary of Anne Frank',
    'The Hundred Dresses - I',
    'The Hundred Dresses - II',
    'Glimpses of India',
    'Mijbil the Otter',
    'Madam Rides the Bus',
    'The Sermon at Benares'
  ],
  'Social Science': [
    'The Rise of Nationalism in Europe',
    'Nationalism in India',
    'The Making of a Global World',
    'The Age of Industrialisation',
    'Print Culture and the Modern World',
    'Resources and Development',
    'Forest and Wildlife Resources',
    'Water Resources',
    'Agriculture',
    'Minerals and Energy Resources'
  ],
  'Computer Science': [
    'Object Oriented Programming',
    'Data Structures',
    'Stack, Queue and Linked List',
    'Database Concepts',
    'Structured Query Language',
    'Boolean Algebra',
    'Networking Concepts',
    'Cyber Safety',
    'Web Services',
    'Communication Technologies'
  ],
  'History & Civics': [
    'The First War of Independence',
    'Growth of Nationalism',
    'First World War',
    'The Second World War',
    'The United Nations',
    'The Union Parliament',
    'The President and the Vice-President',
    'The Prime Minister and the Council of Ministers'
  ],
  'Geography': [
    'Interpretation of Topographical Maps',
    'Map of India',
    'The Climate of India',
    'Soils of India',
    'Natural Vegetation of India',
    'Water Resources',
    'Mineral and Energy Resources',
    'Agriculture in India'
  ],
  'Computer Applications': [
    'Introduction to Java',
    'Elementary Concept of Objects and Classes',
    'Values and Data Types',
    'Operators in Java',
    'Input in Java',
    'Mathematical Library Methods',
    'Conditional Constructs in Java',
    'Iterative Constructs in Java'
  ],
  'Economics': [
    'Understanding Economics',
    'Basic Concepts of Economics',
    'Theory of Consumer Behaviour',
    'Supply and Demand',
    'Market Structure',
    'National Income',
    'Money and Banking',
    'Public Finance'
  ]
};

const generateChapters = (board: string, className: string, subject: string, count: number = 10): NoteMetadata[] => {
  const titles = CHAPTER_TITLES[subject] || ['Introduction to Concepts', 'Advanced Study Material', 'Practice Questions'];
  
  return Array.from({ length: count }, (_, i) => {
    const titleIndex = i % titles.length;
    const url = getNCERTUrl(subject, className, i + 1);
    
    return {
      id: `${board.toLowerCase().replace(' ', '')}-${className.toLowerCase().replace(' ', '')}-${subject.toLowerCase()}-ch${i + 1}`,
      title: `${subject}: ${titles[titleIndex]}`,
      subject,
      chapter: `Chapter ${i + 1}`,
      class: className,
      board,
      fileSize: `${(Math.random() * 2 + 0.8).toFixed(1)} MB`,
      url,
      downloadStatus: 'not_downloaded' as const
    };
  });
};

export const SAMPLE_NOTES: NoteMetadata[] = [
  // Generate for ALL combinations to ensure no empty screens
  ...BOARDS.flatMap(board => 
    CLASSES.flatMap(className => 
      (SUBJECTS[board]?.[className] || []).flatMap(subject => 
        generateChapters(board, className, subject, board === 'CBSE' ? 10 : 6)
      )
    )
  )
];
