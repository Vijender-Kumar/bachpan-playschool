// Downloads Bachpan's official images into public/images/ under the site's slot names.
// Run only with the brand owner's permission: npm run images
import fs from 'node:fs/promises';
const base = 'https://www.bachpanglobal.com/img/';
const t = 'images1/latest-photos/';
const files = {
  logo: 'bachpanlogo.webp', 'hero-1': 'bachban2.webp', 'hero-2': 'bachban3.webp', 'home-about': 'about-us.jpeg',
  'program-playgroup': 'playgroup1.webp', 'program-nursery': 'nursey.webp', 'program-lkg': 'lkg.webp', 'program-ukg': 'ukg.webp',
  'speaks-parents': 'What%20Parents%2001%20(2).webp', 'speaks-franchisees': 'What%20Parents%2002%20(1).webp', 'speaks-celebrities': 'What%20Parents%2003%20(1).webp',
  'award-1': 'Award01.webp', 'award-2': 'Award02.webp', 'award-3': 'Award03.webp', 'award-4': 'Award04.webp',
  'about-story': 'page%204.png', 'about-safety': 'aboutz.webp',
  'room-play': 'playarea%20(1).webp', 'room-art': 'art&craft.webp', 'room-doll': 'dollroom.webp',
  'banner-admission': 'Admission-banner%2001.webp', 'banner-program': 'Admission-banner%2001.webp', 'banner-curriculum': 'Sprout-Banner.webp',
  'team-1': t + 'ajay%20sir.jpg', 'team-4': t + 'N.K.%20Jain.jpg', 'team-5': t + 'Deepshikha%20Gupta.jpg', 'team-6': t + 'Mr.%20Krishan%20Sharma.jpg',
  'team-7': t + 'rosy-mam.jpg', 'team-8': t + 'Uma%20Devi%20Subraveti.jpg', 'team-9': t + 'Deepak%20Deopa.jpg', 'team-10': t + 'Aakash%20Gupta.jpg',
  'team-11': t + 'Girish%20Makwana.jpg', 'team-12': t + 'anamika-mam.jpg', 'team-15': t + 'Simran%20Kaur.jpg',
};
for (const [slot, file] of Object.entries(files)) {
  const r = await fetch(base + file);
  if (!r.ok || !r.headers.get('content-type')?.startsWith('image/')) { console.log('FAILED', slot, r.status); continue; }
  await fs.writeFile(`public/images/${slot}${file.slice(file.lastIndexOf('.'))}`, Buffer.from(await r.arrayBuffer()));
  console.log('saved', slot);
}
