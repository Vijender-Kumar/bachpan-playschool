# What to share, module by module

Pictures go in `public/images/` using the slot name plus .jpg, .png or .webp, for example `hero-1.jpg`.
Only share photos you own or have a licence for, with written parental consent for any child shown.

## 1. Brand and contact (needed first)
- [ ] School name, company legal name, founding year
- [ ] Logo (`logo`, transparent PNG or SVG), `favicon`, `mascot` if you have one, `share` (1200 x 630)
- [ ] Brand colours
- [ ] Address, phones, email, WhatsApp number, Google Maps embed link
- [ ] Facebook, Instagram and YouTube links
- [ ] Real numbers for branches, cities and students

## 2. Home page
- [ ] 3 banners: `hero-1` to `hero-3` (1920 x 800) and where each should link
- [ ] About text and photo `home-about`
- [ ] Your 8 selling points
- [ ] Video links and photos: `speaks-parents`, `speaks-franchisees`, `speaks-celebrities`
- [ ] Awards (name, year, `award-1` to `award-4`), other ventures, values

## 3. Programs (Playgroup, Nursery, LKG, UKG)
- [ ] Exact age group and description for each
- [ ] Learning outcomes, activities and FAQs
- [ ] Photos: `program-playgroup`, `program-nursery`, `program-lkg`, `program-ukg`, and `playgroup-about`, `nursery-about`, `lkg-about`, `ukg-about`

## 4. About, curriculum and management
- [ ] Your story, milestones, and the safety measures you really provide
- [ ] Curriculum name, explanation and framework followed
- [ ] Each leader's name, role and photo (`team-1`, `team-2`, ...)
- [ ] Photos: `about-story`, `about-safety`, `curriculum-about`

## 5. Admissions
- [ ] Any extra form fields, documents list, process, FAQs
- [ ] Email address that should receive enquiries
- [ ] Video link, `admission-video`, and `room-av`, `room-play`, `room-art`, `room-doll`

## 6. Franchise
- [ ] Space, investment, agreement term, support offered, FAQs
- [ ] Email address that should receive enquiries

## 7. Branch locator
- [ ] Excel/CSV of branches: code, name, state, city, address, PIN, phone, email, map link
      (template and import: Admin > Branches)

## 8. Blog and media
- [ ] Articles with category and cover image; news links and newspaper scans (added in Admin)
- [ ] Should newsletter sign-ups go to a tool such as Mailchimp?

## 9. Careers
- [ ] Job roles, and the email address that should receive applications

## 10. Legal pages
- [ ] Approved privacy, refund and terms text, and how long enquiries are kept

## 11. Parent app and other logins
- [ ] Links to existing systems. These are separate products and are not part of this codebase.

## 12. Launch (put secrets in `.env` yourself; never send passwords in chat)
- [ ] Domain name and hosting choice
- [ ] Email sending (SMTP) details in `.env`
- [ ] Google Tag Manager ID, if used

## Inner page banners (1920 x 430)
`banner-about`, `banner-admission`, `banner-franchise`, `banner-program`, `banner-curriculum`, `banner-locate`, `banner-branch`, `banner-contact`, `banner-career`, `banner-app`
