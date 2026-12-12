// PLACEHOLDER academic structure. See README.md in this folder.
// University > Faculty > Program > Academic period > Subject > Chapter

export const universities = [
  {
    id: 'sample-university-a',
    name: 'Sample University A',
    shortName: 'SUA',
    location: 'Sample City 1',
    description: 'A placeholder university used to preview the layout.',
  },
  {
    id: 'sample-university-b',
    name: 'Sample University B',
    shortName: 'SUB',
    location: 'Sample City 2',
    description: 'A placeholder university used to preview the layout.',
  },
  {
    id: 'sample-university-c',
    name: 'Sample University C',
    shortName: 'SUC',
    location: 'Sample City 3',
    description: 'A placeholder university whose program has no faculty (faculty is optional).',
  },
  {
    // Deliberately has no faculties or programs, so the empty state can be seen and tested.
    id: 'sample-university-d',
    name: 'Sample University D',
    shortName: 'SUD',
    location: 'Sample City 4',
    description: 'A placeholder university with nothing added yet.',
  },
]

export const faculties = [
  { id: 'sample-faculty-a-management', universityId: 'sample-university-a', name: 'Sample Faculty of Management' },
  { id: 'sample-faculty-a-science', universityId: 'sample-university-a', name: 'Sample Faculty of Science and Technology' },
  { id: 'sample-faculty-a-education', universityId: 'sample-university-a', name: 'Sample Faculty of Education' },
  { id: 'sample-faculty-b-management', universityId: 'sample-university-b', name: 'Sample Faculty of Management' },
  {
    id: 'sample-faculty-b-humanities',
    universityId: 'sample-university-b',
    name: 'Sample Faculty of Humanities and Social Sciences',
  },
]

// `structure` is how the program is divided: by "year" or by "semester".
export const programs = [
  {
    id: 'sample-program-a-bbs',
    universityId: 'sample-university-a',
    facultyId: 'sample-faculty-a-management',
    name: 'Sample Bachelor of Business Studies',
    shortName: 'SBBS',
    structure: 'year',
    periodCount: 4,
    description: 'A placeholder four-year program.',
  },
  {
    id: 'sample-program-a-bba',
    universityId: 'sample-university-a',
    facultyId: 'sample-faculty-a-management',
    name: 'Sample Bachelor of Business Administration',
    shortName: 'SBBA',
    structure: 'semester',
    periodCount: 8,
    description: 'A placeholder eight-semester program.',
  },
  {
    id: 'sample-program-a-bca',
    universityId: 'sample-university-a',
    facultyId: 'sample-faculty-a-science',
    name: 'Sample Bachelor of Computer Applications',
    shortName: 'SBCA',
    structure: 'semester',
    periodCount: 8,
    description: 'A placeholder eight-semester program.',
  },
  {
    id: 'sample-program-a-bicte',
    universityId: 'sample-university-a',
    facultyId: 'sample-faculty-a-education',
    name: 'Sample Bachelor of ICT in Education',
    shortName: 'SBICTE',
    structure: 'semester',
    periodCount: 8,
    description: 'A placeholder eight-semester program.',
  },
  {
    id: 'sample-program-b-bhm',
    universityId: 'sample-university-b',
    facultyId: 'sample-faculty-b-management',
    name: 'Sample Bachelor of Hotel Management',
    shortName: 'SBHM',
    structure: 'semester',
    periodCount: 8,
    description: 'A placeholder eight-semester program.',
  },
  {
    id: 'sample-program-b-ba',
    universityId: 'sample-university-b',
    facultyId: 'sample-faculty-b-humanities',
    name: 'Sample Bachelor of Arts',
    shortName: 'SBA',
    structure: 'year',
    periodCount: 3,
    description: 'A placeholder three-year program.',
  },
  {
    id: 'sample-program-c-dit',
    universityId: 'sample-university-c',
    facultyId: null, // a program does not have to belong to a faculty
    name: 'Sample Diploma in Information Technology',
    shortName: 'SDIT',
    structure: 'semester',
    periodCount: 6,
    description: 'A placeholder six-semester program with no faculty.',
  },
]

/** Years and semesters are generated from each program's structure: "Semester 1" ... "Semester 8". */
export function buildPeriods(programList) {
  return programList.flatMap((program) =>
    Array.from({ length: program.periodCount }, (_, index) => {
      const number = index + 1
      const word = program.structure === 'semester' ? 'Semester' : 'Year'
      return {
        id: periodId(program, number),
        programId: program.id,
        kind: program.structure,
        number,
        name: `${word} ${number}`,
      }
    }),
  )
}

export function periodId(program, number) {
  return `${program.id}-${program.structure === 'semester' ? 's' : 'y'}${number}`
}

const programById = Object.fromEntries(programs.map((program) => [program.id, program]))

function subject(slug, programId, periodNumber, code, name) {
  return {
    id: `sample-subject-${slug}`,
    programId,
    periodId: periodId(programById[programId], periodNumber),
    code,
    name,
    description: 'A placeholder subject used to preview the layout.',
  }
}

export const subjects = [
  // Bachelor of Computer Applications
  subject('computer-fundamentals', 'sample-program-a-bca', 1, 'SCA101', 'Sample Computer Fundamentals'),
  subject('programming-basics', 'sample-program-a-bca', 1, 'SCA102', 'Sample Programming Basics'),
  subject('mathematics-one', 'sample-program-a-bca', 1, 'SCA103', 'Sample Mathematics I'),
  subject('communication-skills', 'sample-program-a-bca', 1, 'SCA104', 'Sample Communication Skills'),
  subject('data-structures', 'sample-program-a-bca', 2, 'SCA201', 'Sample Data Structures'),
  subject('digital-logic', 'sample-program-a-bca', 2, 'SCA202', 'Sample Digital Logic'),
  subject('statistics', 'sample-program-a-bca', 2, 'SCA203', 'Sample Statistics'),
  // Bachelor of Business Studies (year 1)
  subject('business-english', 'sample-program-a-bbs', 1, 'SBS101', 'Sample Business English'),
  subject('principles-of-management', 'sample-program-a-bbs', 1, 'SBS102', 'Sample Principles of Management'),
  subject('financial-accounting', 'sample-program-a-bbs', 1, 'SBS103', 'Sample Financial Accounting'),
  subject('microeconomics', 'sample-program-a-bbs', 1, 'SBS104', 'Sample Microeconomics'),
  // Bachelor of ICT in Education
  subject('foundations-of-education', 'sample-program-a-bicte', 1, 'SIE101', 'Sample Foundations of Education'),
  subject('introduction-to-ict', 'sample-program-a-bicte', 1, 'SIE102', 'Sample Introduction to ICT'),
  subject('educational-psychology', 'sample-program-a-bicte', 1, 'SIE103', 'Sample Educational Psychology'),
  // Bachelor of Arts (year 1)
  subject('introduction-to-sociology', 'sample-program-b-ba', 1, 'SBA101', 'Sample Introduction to Sociology'),
  subject('language-and-literature', 'sample-program-b-ba', 1, 'SBA102', 'Sample Language and Literature'),
]

const CHAPTER_TITLES = [
  'Introduction and Scope',
  'Core Concepts',
  'Methods and Techniques',
  'Applications and Case Studies',
  'Review and Practice',
]

// How many chapters each subject has. Subjects not listed here have none (chapter is optional).
const CHAPTER_COUNTS = {
  'sample-subject-computer-fundamentals': 4,
  'sample-subject-programming-basics': 5,
  'sample-subject-data-structures': 4,
  'sample-subject-principles-of-management': 4,
  'sample-subject-foundations-of-education': 3,
}

export const chapters = Object.entries(CHAPTER_COUNTS).flatMap(([subjectId, count]) =>
  Array.from({ length: count }, (_, index) => ({
    id: `${subjectId}-ch${index + 1}`,
    subjectId,
    number: index + 1,
    title: CHAPTER_TITLES[index],
  })),
)
