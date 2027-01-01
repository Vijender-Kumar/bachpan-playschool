// MODULE 2: HOME PAGE TEXT
import { site } from '../config/site.js';
const s = site.name;

export const slides = [
  { slot: 'hero-1', art: 'hero1', title: 'A Happy Start to a Lifetime of Learning', badge: 'Admissions Open', sub: 'Enrol your child today', href: '/apply-for-admission' },
  { slot: 'hero-2', art: 'hero2', title: 'Open a Preschool in Your City', badge: 'Franchise', sub: 'Partner with us', href: '/apply-for-franchise' },
  { slot: 'hero-3', art: 'hero3', title: 'Play. Explore. Grow. Every Single Day', badge: 'Find a School', sub: 'Visit a branch near you', href: '/locate-school' },
];
export const about = {
  kicker: 'Where curiosity feels at home', title: `About ${s}`,
  text: [`${s} has been part of early education in India since 2004, and play is at the heart of what we do. Our classrooms are warm, bright and built at a child's height, so little ones can explore safely and at their own pace.`,
    'Trained teachers guide each day with stories, music, movement and hands-on materials. Parents stay involved at every step, because children do best when home and school work together.'],
};
export const usps = [['screen', 'Smart Classes'], ['pen', 'Speak-O-Kit'], ['leaf', 'SPROUT Curriculum'], ['tools', 'Bachpan 360 App'], ['book', 'Montessori Toys'], ['home', 'Concept Rooms'], ['robot', 'Robotime'], ['puzzle', 'Learning Kit']];
export const classroom = {
  kicker: '"Children learn best when they are having fun."', title: 'A First Classroom That Can', accent: 'Sing, Listen and Wonder',
  text: ['Lessons here move. One morning may hold a puppet show, a counting hunt in the garden and a song that teaches the sound of a letter.',
    'Technology plays a supporting role: interactive screens, talking books and simple robots spark questions, while teachers keep conversation and hands-on play at the centre.',
    'Come and see a class in action before you decide.'],
};
export const speaks = [
  { slot: 'speaks-parents', art: 'parents', title: 'Parent Speaks', video: 'parents', color: '#56a79f' },
  { slot: 'speaks-franchisees', art: 'partners', title: 'Franchisee Speaks', video: 'franchisees', color: '#5f80b3' },
  { slot: 'speaks-celebrities', art: 'guests', title: 'Celebrity Speaks', video: 'celebrities', color: '#2f92c4' },
];
export const reasons = [
  ['book', 'Early Phonics', 'Rhymes and sound games help children connect letters with sounds and enjoy their first words.'],
  ['shield', 'Safety First', 'Secure entry, child-safe furniture and attentive staff let parents go about their day with ease.'],
  ['puzzle', 'Problem Solving', 'Sorting, patterns and puzzles teach children to try, notice and try again.'],
  ['apple', 'Healthy Habits', 'Shared snack times and pretend cooking make good food and clean hands part of the routine.'],
  ['heart', 'Big Feelings', 'Stories and role play give children words for emotions and gentle ways to handle them.'],
  ['chat', 'Confident Talking', 'Circle time gives every child, including the quiet ones, a turn to speak and be heard.'],
];
export const franchise = {
  kicker: 'Build something meaningful', title: 'Partner With', text: [`Parents everywhere are looking for a preschool they can trust. As a ${s} partner you bring local knowledge and commitment, and we bring the curriculum, training and day-to-day guidance.`, 'From choosing a location to your first open day, our team works alongside you.'],
  points: [['star', 'Trusted Name'], ['chart', 'Sound Economics'], ['tools', 'Hands-on Support'], ['bulb', 'Proven Model'], ['people', 'Shared Scale'], ['screen', 'School App']],
};
export const more = {
  awards: { intro: 'A few of the awards our preschools have received over the years.', items: [['Knowledge Review Magazine', '2022'], ['India Didactics Association', '2022'], ['India K-12 Awards', '2022'], ['Indian Education Excellence', '2022']] },
  ventures: [['AHPS', 'Academic Heights Public School, our K-12 school chain, launched in 2009.'], ['Prismart Productions', 'Our e-learning and technology partner since 2013.'], ['Rishihood University', 'A university co-founded by our founder, Mr. Ajay Gupta.']],
  values: [['Respect', 'We celebrate every family, language and festival.'], ['Curiosity', 'Questions are welcome, especially the hard ones.'], ['Resilience', 'Mistakes are how we learn, so we make room for them.'], ['Joy', 'Children should look forward to tomorrow.']],
  philosophy: [['Strong Foundations', 'Kindness, honesty and responsibility are practised daily, not just taught.'], ['Every Child Is Different', 'We watch, listen and adapt so that each child moves at the right pace.'], ['Spaces That Teach', 'Thoughtful rooms invite children to touch, build, pretend and discover.']],
};
