import { Board, Grade } from "../types";

export interface SyllabusChapter {
  id: string;
  chapterNumber: number;
  title: string;
  slug: string;
  description: string;
  importantTopics: string[];
  keywords: string[];
  learningObjectives: string[];
  youtubeSearchKeywords: string;
  // Details can be null; if null, the AI Generator fills it on-demand
  details?: {
    explanation: string;
    summary: string;
    formulas?: string[];
    definitions?: string[];
    importantQuestions: string[];
    quiz?: {
      quizId: string;
      title: string;
      questions: Array<{
        question: string;
        options: string[];
        correctAnswer: string;
        explanation: string;
      }>;
    };
  };
}

export interface SubjectSyllabus {
  subjectName: string;
  category: "Science" | "Commerce" | "Humanities" | "Language" | "General";
  chapters: SyllabusChapter[];
}

export interface GradeSyllabus {
  grade: Grade;
  subjects: SubjectSyllabus[];
}

export interface BoardCurriculum {
  boardId: Board;
  grades: GradeSyllabus[];
}

export const COMPLETE_CURRICULUM: BoardCurriculum[] = [
  {
    boardId: "CBSE",
    grades: [
      {
        grade: "6",
        subjects: [
          {
            subjectName: "Mathematics",
            category: "Science",
            chapters: [
              { id: "cbse-6-math-1", chapterNumber: 1, title: "Knowing Our Numbers", slug: "knowing-numbers", description: "Large numbers and place value.", importantTopics: ["Estimation", "Roman Numerals"], keywords: ["Number"], learningObjectives: ["Compare numbers"], youtubeSearchKeywords: "CBSE 6 Math Numbers" },
              { id: "cbse-6-math-2", chapterNumber: 2, title: "Whole Numbers", slug: "whole-numbers", description: "Natural and whole numbers.", importantTopics: ["Number line", "Properties"], keywords: ["Whole"], learningObjectives: ["Use number line"], youtubeSearchKeywords: "CBSE 6 Math Whole" },
              { id: "cbse-6-math-3", chapterNumber: 3, title: "Playing with Numbers", slug: "playing-numbers", description: "Factors and multiples.", importantTopics: ["HCF", "LCM", "Divisibility"], keywords: ["Factor"], learningObjectives: ["Find HCF"], youtubeSearchKeywords: "CBSE 6 playing with numbers" },
              { id: "cbse-6-math-4", chapterNumber: 4, title: "Basic Geometrical Ideas", slug: "geo-ideas", description: "Points, lines, and planes.", importantTopics: ["Angles", "Triangles"], keywords: ["Geometry"], learningObjectives: ["Identify shapes"], youtubeSearchKeywords: "CBSE 6 Math Geometry" },
              { id: "cbse-6-math-5", chapterNumber: 5, title: "Integers", slug: "integers-6", description: "Negative and positive numbers.", importantTopics: ["Addition", "Subtraction"], keywords: ["Negative"], learningObjectives: ["Understand zero"], youtubeSearchKeywords: "CBSE 6 Math Integers" },
              { id: "cbse-6-math-6", chapterNumber: 6, title: "Fractions", slug: "fractions-6", description: "Part of a whole.", importantTopics: ["Proper fractions", "Mixed fractions"], keywords: ["Fraction"], learningObjectives: ["Simplify fractions"], youtubeSearchKeywords: "CBSE 6 Math Fractions" },
              { id: "cbse-6-math-7", chapterNumber: 7, title: "Decimals", slug: "decimals-6", description: "Decimal place value.", importantTopics: ["Conversion", "Comparison"], keywords: ["Decimal"], learningObjectives: ["Use decimals"], youtubeSearchKeywords: "CBSE 6 Math Decimals" },
              { id: "cbse-6-math-8", chapterNumber: 8, title: "Data Handling", slug: "data-6", description: "Recording and organizing data.", importantTopics: ["Tally marks", "Pictographs"], keywords: ["Data"], learningObjectives: ["Read graphs"], youtubeSearchKeywords: "CBSE 6 Math Data" },
              { id: "cbse-6-math-9", chapterNumber: 9, title: "Mensuration", slug: "mensuration-6", description: "Perimeter and area of squares and rectangles.", importantTopics: ["Rectangle perimeter", "Square Area"], keywords: ["Area"], learningObjectives: ["Calculate perimeter"], youtubeSearchKeywords: "CBSE 6 Math Mensuration" },
              { id: "cbse-6-math-10", chapterNumber: 10, title: "Algebra", slug: "algebra-6", description: "Introduction to variables.", importantTopics: ["Expressions", "Equations"], keywords: ["Variable"], learningObjectives: ["Understand variables"], youtubeSearchKeywords: "CBSE 6 Math Algebra" }
            ]
          },
          {
            subjectName: "Science",
            category: "Science",
            chapters: [
              { id: "cbse-6-sci-1", chapterNumber: 1, title: "Components of Food", slug: "food-components", description: "Nutrients and balanced diet.", importantTopics: ["Vitamin", "Protein"], keywords: ["Food"], learningObjectives: ["Identify nutrients"], youtubeSearchKeywords: "CBSE 6 sci components of food" },
              { id: "cbse-6-sci-2", chapterNumber: 2, title: "Sorting Materials into Groups", slug: "sorting-materials", description: "Physical properties of objects.", importantTopics: ["Solubility", "Transparency"], keywords: ["Matter"], learningObjectives: ["Classify objects"], youtubeSearchKeywords: "CBSE 6 Science Sorting" },
              { id: "cbse-6-sci-3", chapterNumber: 3, title: "Separation of Substances", slug: "separation", description: "Methods like winnowing and filtration.", importantTopics: ["Sieving", "Decantation"], keywords: ["Pure"], learningObjectives: ["Separate mixtures"], youtubeSearchKeywords: "CBSE 6 Science Separation" },
              { id: "cbse-6-sci-4", chapterNumber: 4, title: "Getting to Know Plants", slug: "plants-intro", description: "Herbs, shrubs, and trees.", importantTopics: ["Leaf structure", "Roots"], keywords: ["Stem"], learningObjectives: ["Identify parts"], youtubeSearchKeywords: "CBSE 6 Science Plants" },
              { id: "cbse-6-sci-5", chapterNumber: 5, title: "Body Movements", slug: "body-move-6", description: "Skeleton and joints.", importantTopics: ["Fixed joints", "Ball and socket"], keywords: ["Bone"], learningObjectives: ["Explain locomotion"], youtubeSearchKeywords: "CBSE 6 Science Body" },
              { id: "cbse-6-sci-6", chapterNumber: 6, title: "The Living Organisms — Characteristics and Habitats", slug: "habitats-6", description: "Adaptations in various surroundings.", importantTopics: ["Desert plants", "Marine life"], keywords: ["Habitat"], learningObjectives: ["Define adaptation"], youtubeSearchKeywords: "CBSE 6 Science Habitat" },
              { id: "cbse-6-sci-7", chapterNumber: 7, title: "Motion and Measurement of Distances", slug: "motion-measure-6", description: "Standard units and types of motion.", importantTopics: ["SI Units", "Circular motion"], keywords: ["Distance"], learningObjectives: ["Measure correctly"], youtubeSearchKeywords: "CBSE 6 Science Motion" },
              { id: "cbse-6-sci-8", chapterNumber: 8, title: "Light, Shadows and Reflections", slug: "light-shadow-6", description: "Opaque, transparent and translucent.", importantTopics: ["Pinhole camera", "Mirror"], keywords: ["Light"], learningObjectives: ["Draw shadows"], youtubeSearchKeywords: "CBSE 6 Science Light" },
              { id: "cbse-6-sci-9", chapterNumber: 9, title: "Electricity and Circuits", slug: "elec-circuits-6", description: "Electric cell and bulb.", importantTopics: ["Conductors", "Insulators"], keywords: ["Electric"], learningObjectives: ["Create circuit"], youtubeSearchKeywords: "CBSE 6 Science Electricity" },
              { id: "cbse-6-sci-10", chapterNumber: 10, title: "Fun with Magnets", slug: "magnets-6", description: "Discovery and properties of magnets.", importantTopics: ["Magnetic poles", "Compass"], keywords: ["Magnet"], learningObjectives: ["Identify poles"], youtubeSearchKeywords: "CBSE 6 Science Magnets" }
            ]
          },
          {
            subjectName: "English",
            category: "Language",
            chapters: [
              { id: "cbse-6-eng-1", chapterNumber: 1, title: "Who Did Patrick’s Homework?", slug: "patrick-homework", description: "A magical encounter helps a boy study.", importantTopics: ["Self-reliance"], keywords: ["Magic"], learningObjectives: ["Read with expression"], youtubeSearchKeywords: "CBSE 6 English Patrick" }
            ]
          },
          {
            subjectName: "Social Science",
            category: "Humanities",
            chapters: [
              { id: "cbse-6-soc-1", chapterNumber: 1, title: "What, Where, How and When?", slug: "history-intro-6", description: "Introduction to historical sources.", importantTopics: ["Manuscripts", "Archaeology"], keywords: ["History"], learningObjectives: ["Identify sources"], youtubeSearchKeywords: "CBSE 6 History Intro" }
            ]
          },
          {
            subjectName: "Hindi",
            category: "Language",
            chapters: [
              { id: "cbse-6-hin-1", chapterNumber: 1, title: "Vah Chidiya Jo", slug: "vah-chidiya", description: "A poem about a blue bird's freedom.", importantTopics: ["Nature"], keywords: ["Hindi"], learningObjectives: ["Recite poem"], youtubeSearchKeywords: "CBSE 6 Hindi Chapter 1" }
            ]
          }
        ]
      },
      {
        grade: "7",
        subjects: [
          {
            subjectName: "Mathematics",
            category: "Science",
            chapters: [
              { id: "cbse-7-math-1", chapterNumber: 1, title: "Integers", slug: "integers-7", description: "Operations and properties.", importantTopics: ["Closure", "Commutativity"], keywords: ["Integer"], learningObjectives: ["Apply properties"], youtubeSearchKeywords: "CBSE 7 Math Integers" },
              { id: "cbse-7-math-2", chapterNumber: 2, title: "Fractions and Decimals", slug: "fractions-decimals-7", description: "Multiplication and division.", importantTopics: ["Mixed fractions"], keywords: ["Decimal"], learningObjectives: ["Solve problems"], youtubeSearchKeywords: "CBSE 7 Math Fractions" },
              { id: "cbse-7-math-3", chapterNumber: 3, title: "Data Handling", slug: "data-handling-7", description: "Mean, Median, and Mode.", importantTopics: ["Bar graphs", "Probability"], keywords: ["Average"], learningObjectives: ["Analyze data"], youtubeSearchKeywords: "CBSE 7 Math Data" }
            ]
          },
          {
            subjectName: "Science",
            category: "Science",
            chapters: [
              { id: "cbse-7-sci-1", chapterNumber: 1, title: "Nutrition in Plants", slug: "nutrition-plants", description: "Autotrophic nutrition.", importantTopics: ["Photosynthesis"], keywords: ["Stomata"], learningObjectives: ["Define photosynthesis"], youtubeSearchKeywords: "CBSE 7 Science Nutrition" },
              { id: "cbse-7-sci-2", chapterNumber: 2, title: "Nutrition in Animals", slug: "nutrition-animals", description: "Human digestive system.", importantTopics: ["Small Intestine"], keywords: ["Enzyme"], learningObjectives: ["Trace digestion"], youtubeSearchKeywords: "CBSE 7 Science Animals" },
              { id: "cbse-7-sci-3", chapterNumber: 3, title: "Heat", slug: "heat-7", description: "Transfer of heat.", importantTopics: ["Conduction", "Radiation"], keywords: ["Temperature"], learningObjectives: ["Explain thermometer"], youtubeSearchKeywords: "CBSE 7 Science Heat" },
              { id: "cbse-7-sci-4", chapterNumber: 4, title: "Acids, Bases and Salts", slug: "acids-7", description: "Natural indicators.", importantTopics: ["PH scale"], keywords: ["Litmus"], learningObjectives: ["Test substances"], youtubeSearchKeywords: "CBSE 7 Science Acids" }
            ]
          },
          { subjectName: "English", category: "Language", chapters: [] },
          { subjectName: "Social Science", category: "Humanities", chapters: [] },
          { subjectName: "Hindi", category: "Language", chapters: [] }
        ]
      },
      {
        grade: "8",
        subjects: [
          {
            subjectName: "Mathematics",
            category: "Science",
            chapters: [
              { id: "cbse-8-math-1", chapterNumber: 1, title: "Rational Numbers", slug: "rational-numbers-8", description: "Properties of rationals.", importantTopics: ["Associativity"], keywords: ["Rational"], learningObjectives: ["Solve rationals"], youtubeSearchKeywords: "CBSE 8 Math Rational" },
              { id: "cbse-8-math-2", chapterNumber: 2, title: "Linear Equations in One Variable", slug: "linear-eq-8", description: "Simple equations.", importantTopics: ["Variables"], keywords: ["Equality"], learningObjectives: ["Solve equations"], youtubeSearchKeywords: "CBSE 8 Math Linear" },
              { id: "cbse-8-math-3", chapterNumber: 3, title: "Understanding Quadrilaterals", slug: "quads-8", description: "Polygons and types.", importantTopics: ["Parallelograms"], keywords: ["Shape"], learningObjectives: ["Classify quads"], youtubeSearchKeywords: "CBSE 8 Math Quadrilaterals" }
            ]
          },
          {
            subjectName: "Science",
            category: "Science",
            chapters: [
              { id: "cbse-8-sci-1", chapterNumber: 1, title: "Crop Production and Management", slug: "crops-8", description: "Agricultural practices.", importantTopics: ["Irrigation", "Sowing"], keywords: ["Farm"], learningObjectives: ["Explain rotation"], youtubeSearchKeywords: "CBSE 8 Science Crops" },
              { id: "cbse-8-sci-2", chapterNumber: 2, title: "Microorganisms: Friend and Foe", slug: "microbes-8", description: "Bacteria, fungi, viruses.", importantTopics: ["Vaccines", "Food poisoning"], keywords: ["Pathogen"], learningObjectives: ["Identify uses"], youtubeSearchKeywords: "CBSE 8 Science Microbes" },
              { id: "cbse-8-sci-3", chapterNumber: 3, title: "Coal and Petroleum", slug: "fuels-8", description: "Fossil fuels.", importantTopics: ["Refining"], keywords: ["Energy"], learningObjectives: ["Trace origins"], youtubeSearchKeywords: "CBSE 8 Science Fuels" }
            ]
          },
          { subjectName: "English", category: "Language", chapters: [] },
          { subjectName: "Social Science", category: "Humanities", chapters: [] },
          { subjectName: "Hindi", category: "Language", chapters: [] }
        ]
      },
      {
        grade: "9",
        subjects: [
          {
            subjectName: "Science",
            category: "Science",
            chapters: [
              { id: "cbse-9-sci-1", chapterNumber: 1, title: "Matter in Our Surroundings", slug: "matter-9", description: "States of matter.", importantTopics: ["Evaporation"], keywords: ["Solid", "Liquid"], learningObjectives: ["States change"], youtubeSearchKeywords: "CBSE 9 Science Matter" },
              { id: "cbse-9-sci-2", chapterNumber: 2, title: "Is Matter Around Us Pure?", slug: "pure-matter-9", description: "Mixtures and solutions.", importantTopics: ["Colloids", "Suspensions"], keywords: ["Solution"], learningObjectives: ["Identify purity"], youtubeSearchKeywords: "CBSE 9 Science Pure" },
              { id: "cbse-9-sci-5", chapterNumber: 5, title: "The Fundamental Unit of Life", slug: "cell-9", description: "Cells and organelles.", importantTopics: ["Nucleus", "Mitochondria"], keywords: ["Cell"], learningObjectives: ["Identify organelles"], youtubeSearchKeywords: "CBSE 9 Science Cell" },
              { id: "cbse-9-sci-8", chapterNumber: 8, title: "Motion", slug: "motion-9", description: "Distance, displacement, velocity.", importantTopics: ["Equations of motion"], keywords: ["Speed"], learningObjectives: ["Draw graphs"], youtubeSearchKeywords: "CBSE 9 Science Motion" }
            ]
          },
          {
             subjectName: "Mathematics",
             category: "Science",
             chapters: [
               { id: "cbse-9-math-1", chapterNumber: 1, title: "Number Systems", slug: "num-sys-9", description: "Real numbers.", importantTopics: ["Rationalization"], keywords: ["Irrational"], learningObjectives: ["Represent numbers"], youtubeSearchKeywords: "CBSE 9 Math Number System" },
               { id: "cbse-9-math-2", chapterNumber: 2, title: "Polynomials", slug: "poly-9", description: "Remainder and Factor theorem.", importantTopics: ["Identities"], keywords: ["Variable"], learningObjectives: ["Factorize polynomials"], youtubeSearchKeywords: "CBSE 9 Math Polynomials" }
             ]
          },
          { subjectName: "English", category: "Language", chapters: [] },
          { subjectName: "Social Science", category: "Humanities", chapters: [] },
          { subjectName: "Hindi", category: "Language", chapters: [] }
        ]
      },
      {
        grade: "10",
        subjects: [
          {
            subjectName: "Science",
            category: "Science",
            chapters: [
              { id: "cbse-10-sci-1", chapterNumber: 1, title: "Chemical Reactions and Equations", slug: "chemical-reactions", description: "Basics of chemical changes.", importantTopics: ["Balancing Equations", "Types of Reactions"], keywords: ["Equation", "Catalyst"], learningObjectives: ["Balance equations"], youtubeSearchKeywords: "CBSE 10 Chemical Reactions" },
              { id: "cbse-10-sci-2", chapterNumber: 2, title: "Acids, Bases and Salts", slug: "acids-bases-salts", description: "pH scale and neutralization.", importantTopics: ["pH", "Indicators"], keywords: ["Acid", "Base"], learningObjectives: ["Understand acidity"], youtubeSearchKeywords: "CBSE 10 Acids Bases" },
              { id: "cbse-10-sci-3", chapterNumber: 3, title: "Metals and Non-Metals", slug: "metals-nonmetals", description: "Properties and reactivity series.", importantTopics: ["Reactivity Series", "Corrosion"], keywords: ["Metal", "Alloy"], learningObjectives: ["Identify properties"], youtubeSearchKeywords: "CBSE 10 Metals" },
              { id: "cbse-10-sci-4", chapterNumber: 4, title: "Carbon and its Compounds", slug: "carbon-compounds", description: "Versatile nature of carbon.", importantTopics: ["Covalent Bonding", "Functional Groups"], keywords: ["Carbon", "Alkane"], learningObjectives: ["Draw structures"], youtubeSearchKeywords: "CBSE 10 Carbon" },
              { id: "cbse-10-sci-5", chapterNumber: 5, title: "Life Processes", slug: "life-processes", description: "Nutrition, respiration, and transportation.", importantTopics: ["Digestion", "Circulation"], keywords: ["Life", "Cell"], learningObjectives: ["Explain processes"], youtubeSearchKeywords: "CBSE 10 Life Processes" },
              { id: "cbse-10-sci-6", chapterNumber: 6, title: "Control and Coordination", slug: "control-coordination", description: "Nervous system and hormones.", importantTopics: ["Reflex Action", "Brain"], keywords: ["Neuron", "Hormone"], learningObjectives: ["Draw brain"], youtubeSearchKeywords: "CBSE 10 Control Coordination" },
              { id: "cbse-10-sci-7", chapterNumber: 7, title: "How do Organisms Reproduce?", slug: "reproduction", description: "Sexual and asexual reproduction.", importantTopics: ["Fission", "Human Reproduction"], keywords: ["Gamete", "Zygote"], learningObjectives: ["Understand reproduction"], youtubeSearchKeywords: "CBSE 10 Reproduction" },
              { id: "cbse-10-sci-8", chapterNumber: 8, title: "Heredity", slug: "heredity", description: "Genetics and evolution basics.", importantTopics: ["Mendel's Laws", "Sex Determination"], keywords: ["Gene", "Allele"], learningObjectives: ["Solve crosses"], youtubeSearchKeywords: "CBSE 10 Heredity" },
              { id: "cbse-10-sci-9", chapterNumber: 9, title: "Light - Reflection and Refraction", slug: "light-physics", description: "Spherical mirrors and lenses.", importantTopics: ["Mirror Formula", "Snell's Law"], keywords: ["Refraction", "Lens"], learningObjectives: ["Solve numericals"], youtubeSearchKeywords: "CBSE 10 Light" },
              { id: "cbse-10-sci-10", chapterNumber: 10, title: "The Human Eye and the Colourful World", slug: "human-eye", description: "Vision and atmospheric refraction.", importantTopics: ["Myopia", "Dispersion"], keywords: ["Eye", "Rainbow"], learningObjectives: ["Correct defects"], youtubeSearchKeywords: "CBSE 10 Human Eye" },
              { id: "cbse-10-sci-11", chapterNumber: 11, title: "Electricity", slug: "electricity", description: "Ohm's law and heating effect.", importantTopics: ["Resistance", "Joule's Heating"], keywords: ["Voltage", "Ampere"], learningObjectives: ["Calculate power"], youtubeSearchKeywords: "CBSE 10 Electricity" },
              { id: "cbse-10-sci-12", chapterNumber: 12, title: "Magnetic Effects of Electric Current", slug: "magnetism", description: "Electromagnetism and motors.", importantTopics: ["Field Lines", "EM Induction"], keywords: ["Magnet", "Motor"], learningObjectives: ["Left hand rule"], youtubeSearchKeywords: "CBSE 10 Magnetism" },
              { id: "cbse-10-sci-13", chapterNumber: 13, title: "Our Environment", slug: "environment", description: "Ecosystems and waste management.", importantTopics: ["Food Chain", "Ozone Layer"], keywords: ["Ecosystem", "Biodegradable"], learningObjectives: ["Draw food web"], youtubeSearchKeywords: "CBSE 10 Environment" }
            ]
          },
          {
            subjectName: "Mathematics",
            category: "Science",
            chapters: [
              { id: "cbse-10-math-1", chapterNumber: 1, title: "Real Numbers", slug: "real-numbers", description: "HCF, LCM and irrationality.", importantTopics: ["HCF", "LCM"], keywords: ["Rational"], learningObjectives: ["Find HCF"], youtubeSearchKeywords: "CBSE 10 Real Numbers" },
              { id: "cbse-10-math-2", chapterNumber: 2, title: "Polynomials", slug: "polynomials", description: "Zeros of a polynomial.", importantTopics: ["Quadratic", "Cubic"], keywords: ["Algebra"], learningObjectives: ["Find roots"], youtubeSearchKeywords: "CBSE 10 Polynomials" },
              { id: "cbse-10-math-3", chapterNumber: 3, title: "Pair of Linear Equations in Two Variables", slug: "linear-equations", description: "Graphical and algebraic methods.", importantTopics: ["Substitution", "Elimination"], keywords: ["Variables"], learningObjectives: ["Solve systems"], youtubeSearchKeywords: "CBSE 10 Linear Equations" },
              { id: "cbse-10-math-4", chapterNumber: 4, title: "Quadratic Equations", slug: "quadratic", description: "Factorization and quadratic formula.", importantTopics: ["Roots", "Nature of Roots"], keywords: ["Parabola"], learningObjectives: ["Solve equations"], youtubeSearchKeywords: "CBSE 10 Quadratic" },
              { id: "cbse-10-math-5", chapterNumber: 5, title: "Arithmetic Progressions", slug: "ap", description: "nth term and sum of n terms.", importantTopics: ["Series", "Common Difference"], keywords: ["Sequence"], learningObjectives: ["Find nth term"], youtubeSearchKeywords: "CBSE 10 AP" },
              { id: "cbse-10-math-6", chapterNumber: 6, title: "Triangles", slug: "triangles", description: "Similarity of triangles and BPT.", importantTopics: ["BPT", "Similarity Criteria"], keywords: ["Congruence"], learningObjectives: ["Prove theorems"], youtubeSearchKeywords: "CBSE 10 Triangles" },
              { id: "cbse-10-math-7", chapterNumber: 7, title: "Coordinate Geometry", slug: "coord-geo", description: "Distance and section formulas.", importantTopics: ["Distance Formula", "Section Formula"], keywords: ["Origin", "Quadrant"], learningObjectives: ["Find distance"], youtubeSearchKeywords: "CBSE 10 Coord Geo" },
              { id: "cbse-10-math-8", chapterNumber: 8, title: "Introduction to Trigonometry", slug: "trigonometry", description: "Ratios and identities.", importantTopics: ["Sin", "Cos", "Tan"], keywords: ["Triangle"], learningObjectives: ["Apply ratios"], youtubeSearchKeywords: "CBSE 10 Trig" },
              { id: "cbse-10-math-9", chapterNumber: 9, title: "Some Applications of Trigonometry", slug: "trig-app", description: "Heights and distances.", importantTopics: ["Elevation", "Depression"], keywords: ["Angle"], learningObjectives: ["Solve heights"], youtubeSearchKeywords: "CBSE 10 Trig App" },
              { id: "cbse-10-math-10", chapterNumber: 10, title: "Circles", slug: "circles", description: "Tangents to a circle.", importantTopics: ["Tangent", "Secant"], keywords: ["Point of contact"], learningObjectives: ["Prove theorems"], youtubeSearchKeywords: "CBSE 10 Circles" },
              { id: "cbse-10-math-12", chapterNumber: 12, title: "Surface Areas and Volumes", slug: "surface-area-vol", description: "Solids and their combinations.", importantTopics: ["Sphere", "Cone", "Cylinder"], keywords: ["Volume", "Area"], learningObjectives: ["Calculate volume"], youtubeSearchKeywords: "CBSE 10 Area Vol" },
              { id: "cbse-10-math-13", chapterNumber: 13, title: "Statistics", slug: "stats", description: "Mean, median, and mode.", importantTopics: ["Mean", "Median", "Mode"], keywords: ["Frequency"], learningObjectives: ["Find mean"], youtubeSearchKeywords: "CBSE 10 Stats" },
              { id: "cbse-10-math-14", chapterNumber: 14, title: "Probability", slug: "probability", description: "Theoretical and experimental probability.", importantTopics: ["Cards", "Dice", "Coins"], keywords: ["Event", "Outcome"], learningObjectives: ["Find probability"], youtubeSearchKeywords: "CBSE 10 Probability" }
            ]
          },
          {
            subjectName: "Social Science",
            category: "Humanities",
            chapters: [
              { id: "cbse-10-soc-1", chapterNumber: 1, title: "The Rise of Nationalism in Europe", slug: "nat-europe", description: "French revolution and after.", importantTopics: ["Unification of Italy", "Germany"], keywords: ["Liberalism"], learningObjectives: ["Analyze rise of nationalism"], youtubeSearchKeywords: "CBSE 10 History Nat Europe" },
              { id: "cbse-10-soc-2", chapterNumber: 2, title: "Nationalism in India", slug: "nat-india", description: "Freedom struggle and Gandhi.", importantTopics: ["Non-cooperation", "Civil Disobedience"], keywords: ["Satyagraha"], learningObjectives: ["Explain Gandhi's role"], youtubeSearchKeywords: "CBSE 10 Nationalism India" },
              { id: "cbse-10-soc-3", chapterNumber: 3, title: "Resources and Development", slug: "resources-dev", description: "Types and conservation of resources.", importantTopics: ["Soil Erosion"], keywords: ["Conservation"], learningObjectives: ["Classify resources"], youtubeSearchKeywords: "CBSE 10 Geography Resources" },
              { id: "cbse-10-soc-4", chapterNumber: 4, title: "Power Sharing", slug: "power-sharing", description: "Prudential and moral reasons.", importantTopics: ["Belgium vs Sri Lanka"], keywords: ["Democracy"], learningObjectives: ["Explain power sharing"], youtubeSearchKeywords: "CBSE 10 Civics Power Sharing" }
            ]
          },
          { subjectName: "English", category: "Language", chapters: [] },
          { subjectName: "Hindi", category: "Language", chapters: [] }
        ]
      },
      {
        grade: "11",
        subjects: [
          {
            subjectName: "Physics",
            category: "Science",
            chapters: [
              { id: "cbse-11-phys-1", chapterNumber: 1, title: "Units and Measurements", slug: "units-measurements", description: "SI units and errors.", importantTopics: ["Dimensional Analysis"], keywords: ["Physics"], learningObjectives: ["Check consistency"], youtubeSearchKeywords: "CBSE 11 Units" },
              { id: "cbse-11-phys-2", chapterNumber: 2, title: "Motion in a Straight Line", slug: "line-motion", description: "Kinematics in 1D.", importantTopics: ["Velocity", "Acceleration"], keywords: ["Motion"], learningObjectives: ["Derive equations"], youtubeSearchKeywords: "CBSE 11 Motion 1D" },
              { id: "cbse-11-phys-5", chapterNumber: 5, title: "Laws of Motion", slug: "laws-of-motion", description: "Newton's laws and friction.", importantTopics: ["Inertia", "Momentum"], keywords: ["Force", "Mass"], learningObjectives: ["State laws"], youtubeSearchKeywords: "CBSE 11 Force" }
            ]
          },
          {
            subjectName: "Chemistry",
            category: "Science",
            chapters: [
               { id: "cbse-11-chem-1", chapterNumber: 1, title: "Some Basic Concepts of Chemistry", slug: "chem-basics", description: "Mole concept and stoichiometry.", importantTopics: ["Mole"], keywords: ["Atom"], learningObjectives: ["Calculate moles"], youtubeSearchKeywords: "CBSE 11 Chem Mole" },
               { id: "cbse-11-chem-2", chapterNumber: 2, title: "Structure of Atom", slug: "atom-structure", description: "Bohr's model and quantum numbers.", importantTopics: ["Orbitals"], keywords: ["Electron"], learningObjectives: ["Write configuration"], youtubeSearchKeywords: "CBSE 11 Structure of Atom" }
            ]
          },
          { subjectName: "Mathematics", category: "Science", chapters: [] },
          { subjectName: "Biology", category: "Science", chapters: [] },
          { subjectName: "English", category: "Language", chapters: [] }
        ]
      },
      {
        grade: "12",
        subjects: [
          {
            subjectName: "Physics",
            category: "Science",
            chapters: [
              { id: "cbse-12-phys-1", chapterNumber: 1, title: "Electric Charges and Fields", slug: "electric-charges", description: "Coulomb's law and flux.", importantTopics: ["Gauss Law"], keywords: ["Charge"], learningObjectives: ["Apply Gauss Law"], youtubeSearchKeywords: "CBSE 12 Physics Electric" },
              { id: "cbse-12-phys-3", chapterNumber: 3, title: "Current Electricity", slug: "current-elec", description: "Ohm's law and circuits.", importantTopics: ["Kirchhoff's Laws"], keywords: ["Voltage"], learningObjectives: ["Solve circuits"], youtubeSearchKeywords: "CBSE 12 Current Electricity" }
            ]
          },
          {
             subjectName: "Biology",
             category: "Science",
             chapters: [
               { id: "cbse-12-bio-1", chapterNumber: 1, title: "Sexual Reproduction in Flowering Plants", slug: "flowering-repro", description: "Pollination and fertilization.", importantTopics: ["Double Fertilization"], keywords: ["Pollen"], learningObjectives: ["Describe embryo sac"], youtubeSearchKeywords: "CBSE 12 Bio Flowering" },
               { id: "cbse-12-bio-2", chapterNumber: 2, title: "Human Reproduction", slug: "human-repro", description: "Male and female reproductive systems.", importantTopics: ["Gametogenesis"], keywords: ["Sperm", "Ovum"], learningObjectives: ["Explain IVF"], youtubeSearchKeywords: "CBSE 12 Human Reproduction" }
             ]
          },
          { subjectName: "Chemistry", category: "Science", chapters: [] },
          { subjectName: "Mathematics", category: "Science", chapters: [] },
          { subjectName: "English", category: "Language", chapters: [] }
        ]
      }
    ]
  },
  {
    boardId: "ICSE",
    grades: [
      {
        grade: "6",
        subjects: [
          {
            subjectName: "Physics",
            category: "Science",
            chapters: [
              { id: "icse-6-phys-1", chapterNumber: 1, title: "Matter", slug: "matter-icse-6", description: "States and characteristics.", importantTopics: ["Kinetic theory"], keywords: ["Atom"], learningObjectives: ["Identify states"], youtubeSearchKeywords: "ICSE 6 Physics Matter" }
            ]
          },
          { subjectName: "Chemistry", category: "Science", chapters: [] },
          { subjectName: "Biology", category: "Science", chapters: [] },
          { subjectName: "Mathematics", category: "Science", chapters: [] },
          { subjectName: "English", category: "Language", chapters: [] }
        ]
      },
      {
        grade: "7",
        subjects: [
          {
            subjectName: "Physics",
            category: "Science",
            chapters: [
              { id: "icse-7-phys-1", chapterNumber: 1, title: "Physical Quantities and Measurement", slug: "measurement-icse-7", description: "Volume and density.", importantTopics: ["Area of irregular shapes"], keywords: ["Liter"], learningObjectives: ["Measure volume"], youtubeSearchKeywords: "ICSE 7 Physics Measurement" }
            ]
          },
          { subjectName: "Chemistry", category: "Science", chapters: [] },
          { subjectName: "Biology", category: "Science", chapters: [] },
          { subjectName: "Mathematics", category: "Science", chapters: [] },
          { subjectName: "History & Civics", category: "Humanities", chapters: [] }
        ]
      },
      {
        grade: "8",
        subjects: [
          {
            subjectName: "Chemistry",
            category: "Science",
            chapters: [
              { id: "icse-8-chem-1", chapterNumber: 1, title: "Atomic Structure", slug: "atom-icse-8", description: "Valency and formulas.", importantTopics: ["Dalton's theory"], keywords: ["Proton"], learningObjectives: ["Write formulas"], youtubeSearchKeywords: "ICSE 8 Chem Atom" }
            ]
          },
          { subjectName: "Physics", category: "Science", chapters: [] },
          { subjectName: "Biology", category: "Science", chapters: [] },
          { subjectName: "Mathematics", category: "Science", chapters: [] },
          { subjectName: "Geography", category: "Humanities", chapters: [] }
        ]
      },
      {
        grade: "9",
        subjects: [
          {
            subjectName: "Biology",
            category: "Science",
            chapters: [
              { id: "icse-9-bio-1", chapterNumber: 1, title: "Cell: The Unit of Life", slug: "cell-icse-9", description: "Structure and functions.", importantTopics: ["Prokaryotic vs Eukaryotic"], keywords: ["DNA"], learningObjectives: ["Draw cell"], youtubeSearchKeywords: "ICSE 9 Biology Cell" }
            ]
          },
          { subjectName: "Physics", category: "Science", chapters: [] },
          { subjectName: "Chemistry", category: "Science", chapters: [] },
          { subjectName: "Mathematics", category: "Science", chapters: [] },
          { subjectName: "Commercial Studies", category: "Commerce", chapters: [] }
        ]
      },
      {
        grade: "10",
        subjects: [
          {
            subjectName: "Physics",
            category: "Science",
            chapters: [
              { id: "icse-10-phys-1", chapterNumber: 1, title: "Force", slug: "force-icse", description: "Moments and equilibrium.", importantTopics: ["Torque"], keywords: ["Moment"], learningObjectives: ["Calculate moments"], youtubeSearchKeywords: "ICSE 10 Force" },
              { id: "icse-10-phys-2", chapterNumber: 2, title: "Work, Energy and Power", slug: "work-icse", description: "Kinetic and potential energy.", importantTopics: ["Power", "Machines"], keywords: ["Joule"], learningObjectives: ["Solve problems"], youtubeSearchKeywords: "ICSE 10 Work Energy" }
            ]
          },
          {
            subjectName: "Mathematics",
            category: "Science",
            chapters: [
              { id: "icse-10-math-1", chapterNumber: 1, title: "Goods and Services Tax (GST)", slug: "gst-icse", description: "Tax calculations.", importantTopics: ["Input Tax Credit"], keywords: ["Audit"], learningObjectives: ["Calculate GST"], youtubeSearchKeywords: "ICSE 10 Math GST" },
              { id: "icse-10-math-2", chapterNumber: 2, title: "Banking", slug: "banking-icse", description: "Recurring deposits.", importantTopics: ["Interest Calculation"], keywords: ["Deposit"], learningObjectives: ["Calculate maturity value"], youtubeSearchKeywords: "ICSE 10 Math Banking" }
            ]
          },
          { subjectName: "Chemistry", category: "Science", chapters: [] },
          { subjectName: "Biology", category: "Science", chapters: [] },
          { subjectName: "History & Civics", category: "Humanities", chapters: [] }
        ]
      }
    ]
  },
  {
    boardId: "State Board",
    grades: [
      {
        grade: "6",
        subjects: [
          {
            subjectName: "Science",
            category: "Science",
            chapters: [
              { id: "state-6-sci-1", chapterNumber: 1, title: "Natural Resources - Air, Water and Land", slug: "resources-state-6", description: "Our environment.", importantTopics: ["Sustainability"], keywords: ["Land"], learningObjectives: ["Conserve resources"], youtubeSearchKeywords: "State Board 6 Science Resources" }
            ]
          },
          {
            subjectName: "Mathematics",
            category: "Science",
            chapters: [
              { id: "state-6-math-1", chapterNumber: 1, title: "Basic Concepts in Geometry", slug: "geo-state-6", description: "Points and lines.", importantTopics: ["Collinear points"], keywords: ["Plane"], learningObjectives: ["Identify shapes"], youtubeSearchKeywords: "State Board 6 Math Geometry" }
            ]
          },
          { subjectName: "English", category: "Language", chapters: [] },
          { subjectName: "Civics", category: "Humanities", chapters: [] },
          { subjectName: "History", category: "Humanities", chapters: [] }
        ]
      },
      {
        grade: "7",
        subjects: [
          {
            subjectName: "Science",
            category: "Science",
            chapters: [
              { id: "state-7-sci-1", chapterNumber: 1, title: "The Living World: Adaptations and Classification", slug: "adaptation-state-7", description: "Survival in ecosystems.", importantTopics: ["Insects", "Mammals"], keywords: ["Species"], learningObjectives: ["Identify adaptations"], youtubeSearchKeywords: "State Board 7 Science Living" }
            ]
          },
          { subjectName: "Mathematics", category: "Science", chapters: [] },
          { subjectName: "History", category: "Humanities", chapters: [] },
          { subjectName: "Geography", category: "Humanities", chapters: [] },
          { subjectName: "English", category: "Language", chapters: [] }
        ]
      },
      {
        grade: "8",
        subjects: [
          {
            subjectName: "Mathematics",
            category: "Science",
            chapters: [
              { id: "state-8-math-1", chapterNumber: 1, title: "Rational and Irrational Numbers", slug: "nums-state-8", description: "Basics of real numbers.", importantTopics: ["Number line"], keywords: ["Root"], learningObjectives: ["Compare numbers"], youtubeSearchKeywords: "State Board 8 Math Numbers" },
              { id: "state-8-math-2", chapterNumber: 2, title: "Parallel lines and transversals", slug: "parallel-8", description: "Angles formed by transversals.", importantTopics: ["Interior angles"], keywords: ["Parallel"], learningObjectives: ["Identify angles"], youtubeSearchKeywords: "State Board 8 Math Parallel" }
            ]
          },
          {
            subjectName: "Science",
            category: "Science",
            chapters: [
              { id: "state-8-sci-1", chapterNumber: 1, title: "Living World and Classification of Microbes", slug: "living-microbes-8", description: "Biological classification.", importantTopics: ["Five kingdom system"], keywords: ["Taxonomy"], learningObjectives: ["Classify microbes"], youtubeSearchKeywords: "State Board 8 Science Microbes" },
              { id: "state-8-sci-2", chapterNumber: 2, title: "Health and Diseases", slug: "health-8", description: "Infectious and non-infectious diseases.", importantTopics: ["Pathogens"], keywords: ["Immunity"], learningObjectives: ["Prevent diseases"], youtubeSearchKeywords: "State Board 8 Science Health" }
            ]
          },
          { subjectName: "English", category: "Language", chapters: [] },
          { subjectName: "History", category: "Humanities", chapters: [] },
          { subjectName: "Civics", category: "Humanities", chapters: [] }
        ]
      },
      {
        grade: "9",
        subjects: [
          {
            subjectName: "Mathematics",
            category: "Science",
            chapters: [
              { id: "state-9-math-1", chapterNumber: 1, title: "Sets", slug: "sets-state-9", description: "Collection of objects.", importantTopics: ["Venn diagrams"], keywords: ["Element"], learningObjectives: ["Define sets"], youtubeSearchKeywords: "State Board 9 Math Sets" }
            ]
          },
          { subjectName: "Science", category: "Science", chapters: [] },
          { subjectName: "Social Science", category: "Humanities", chapters: [] },
          { subjectName: "English", category: "Language", chapters: [] },
          { subjectName: "Economics", category: "Commerce", chapters: [] }
        ]
      },
      {
        grade: "10",
        subjects: [
          {
            subjectName: "Mathematics",
            category: "Science",
            chapters: [
              { id: "state-10-math-1", chapterNumber: 1, title: "Arithmetic Progression", slug: "ap-state", description: "Nth term calculations.", importantTopics: ["Sum of AP"], keywords: ["Series"], learningObjectives: ["Identify AP"], youtubeSearchKeywords: "State Board 10 AP" },
              { id: "state-10-math-2", chapterNumber: 2, title: "Quadratic Equations", slug: "quad-state-10", description: "Factorization methods.", importantTopics: ["Discriminant"], keywords: ["Roots"], learningObjectives: ["Solve equations"], youtubeSearchKeywords: "State Board 10 Math Quadratic" }
            ]
          },
          {
            subjectName: "Science",
            category: "Science",
            chapters: [
              { id: "state-10-sci-1", chapterNumber: 1, title: "Gravitation", slug: "grav-state-10", description: "Newton's universal law.", importantTopics: ["Kepler's laws"], keywords: ["Gravity"], learningObjectives: ["Calculate weight"], youtubeSearchKeywords: "State Board 10 Science Gravitation" }
            ]
          },
          { subjectName: "History", category: "Humanities", chapters: [] },
          { subjectName: "Geography", category: "Humanities", chapters: [] },
          { subjectName: "English", category: "Language", chapters: [] }
        ]
      },
      {
        grade: "12",
        subjects: [
          {
            subjectName: "Physics",
            category: "Science",
            chapters: [
              { id: "state-12-phys-1", chapterNumber: 1, title: "Rotational Dynamics", slug: "rotation-state-12", description: "Circular and rotational motion.", importantTopics: ["Moment of inertia"], keywords: ["Torque"], learningObjectives: ["Apply formulas"], youtubeSearchKeywords: "State Board 12 Physics Rotation" }
            ]
          },
          { subjectName: "Chemistry", category: "Science", chapters: [] },
          { subjectName: "Mathematics", category: "Science", chapters: [] },
          { subjectName: "Biology", category: "Science", chapters: [] },
          { subjectName: "English", category: "Language", chapters: [] }
        ]
      }
    ]
  }
];
