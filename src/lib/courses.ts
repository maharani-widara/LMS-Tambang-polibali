// Sumber data sementara untuk landing page.
// Nantinya idealnya diganti query Prisma, misal:
// export const courses = await prisma.course.findMany({ orderBy: { depthOrder: 'asc' } })

export type Course = {
  slug: string
  title: string
  description: string
  depthRange: string
  color: string
}

export const courses: Course[] = [
  {
    slug: 'open-pit-mining',
    title: 'Open-Pit Mining',
    description:
      'Dasar perencanaan dan operasi tambang terbuka — lapisan permukaan yang jadi fondasi semua modul lain.',
    depthRange: '0–40 m',
    color: '#C99A4A',
  },
  {
    slug: 'mechanical-earth-moving',
    title: 'Mechanical Earth Moving',
    description: 'Alat berat dan mekanisme pemindahan material dalam operasi penambangan.',
    depthRange: '40–90 m',
    color: '#B87B4A',
  },
  {
    slug: 'coal-handling',
    title: 'Coal Handling',
    description: 'Penanganan batubara dari titik ekstraksi hingga siap diangkut dan diproses.',
    depthRange: '90–150 m',
    color: '#A65A34',
  },
  {
    slug: 'mine-drainage-systems',
    title: 'Mine Drainage Systems',
    description:
      'Sistem pengelolaan air tambang — mengalirkan yang perlu dialirkan, menahan yang perlu ditahan.',
    depthRange: '150–220 m',
    color: '#3E6E64',
  },
  {
    slug: 'acid-mine-drainage',
    title: 'Acid Mine Drainage',
    description:
      'Lapisan paling teknis: kualitas air asam tambang, mitigasi, dan dampak lingkungan jangka panjang.',
    depthRange: '220–300 m',
    color: '#2C4A43',
  },
]
