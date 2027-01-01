// MODULE 1: BRAND & CONTACT. Everything here appears across the whole site.
export const site = {
  name: 'Bachpan Play School',
  legalName: 'S.K. Educations Pvt. Ltd.',
  foundedYear: 2004,
  description: 'Bachpan Play School: playful early learning for children across India since 2004.',
  // Shown in the hero and footer. Use real, provable numbers only.
  stats: [
    { value: '1300+', label: 'Branches' },
    { value: '400+', label: 'Cities' },
    { value: '2 Lac+', label: 'Students' },
  ],
  address: '9988/B-1, S.K Tower, Sarai Rohilla, New Rohtak Road, Delhi-110005',
  phones: ['011-35106666', '011-35107777'],
  email: 'response@bachpanglobal.com',
  whatsapp: '919958872699', // country code + number, digits only, e.g. 919800000000
  mapEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d112027.81425786515!2d77.181547!3d28.663635000000003!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390cfd7f27998d63%3A0xcab4cee068cbffb1!2sS.K%20Educations%20Pvt.%20Ltd.(Bachpan%20play%20school)!5e0!3m2!1sen!2sus!4v1704099910124!5m2!1sen!2sus', // Google Maps > Share > Embed a map > the src="..." URL
  social: { facebook: 'https://www.facebook.com/bachpanschool/', instagram: 'https://www.instagram.com/bachpanglobal/', youtube: 'https://www.youtube.com/user/bachpanglobal' },
  contacts: [
    { title: 'For Parents', phone: '+91 7290047000', email: 'admissions@bachpanglobal.com' },
    { title: 'For Aspiring Entrepreneurs', phone: '+91 9811437000', email: 'franchise@bachpanglobal.com' },
    { title: 'For Job Applicants', phone: '+91 9811837111', email: 'hr@bachpanglobal.com' },
  ],
  // External systems. A button appears in the footer once its url is filled in.
  portals: [
    { label: 'Bachpan 360° Login', url: 'https://www.bachpanglobal.com/bachpan-360/' },
    { label: 'Corporate Login', url: 'https://webmail.bachpanglobal.com/' },
    { label: 'eVault Login', url: 'https://evault.bachpanglobal.com/' },
  ],
  // YouTube links for the testimonial cards and the admission page video
  videos: { parents: 'https://www.youtube.com/watch?v=XdtPnG-C2HI', franchisees: 'https://www.youtube.com/watch?v=SySEvcR-SdU', celebrities: 'https://www.youtube.com/watch?v=qxVgWSFD26o', admission: 'https://www.youtube.com/watch?v=fcmA9obR3v0' },
};

export const nav = [
  ['Home', '/'], ['Admission', '/apply-for-admission'], ['Franchise', '/apply-for-franchise'],
  ['Branches', '/locate-school'], ['Blog', '/blog'], ['Contact', '/contact-us'],
];

export const quickLinks = [
  ['About Us', '/about-us'], ['SPROUT', '/curriculum'], ['Franchise', '/apply-for-franchise'],
  ['Digital Media Coverage', '/media'], ['Careers', '/career'], ['Blog', '/blog'],
  ['Management', '/management'], ['Print Media Coverage', '/print-media'],
  ['Privacy Policy', '/privacy-policy'], ['Refund Policy', '/refund-policy'],
  ['Terms and Conditions', '/terms-and-conditions'], ['Bachpan 360 App', '/parent-app'],
];
