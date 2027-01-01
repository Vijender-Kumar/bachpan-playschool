// One definition drives both the HTML form and the server-side validation.
import { db } from './db.js';

export const INDIA = ['Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];

const email = { n: 'email', label: 'Email ID', type: 'email' };
const mobile = { n: 'mobile', label: 'Mobile Number', type: 'tel' };

export const forms = {
  admission: [
    { n: 'program', label: 'Admission for', type: 'select', options: ['Playgroup', 'Nursery', 'LKG', 'UKG'] },
    { n: 'name', label: "Student's Name" }, email,
    { n: 'state', label: 'Select State', type: 'select', load: 'states' },
    { n: 'city', label: 'Select City', type: 'select', load: 'cities' },
    { n: 'branch', label: 'Select Branch', type: 'select', load: 'branches' }, mobile,
  ],
  franchise: [
    { n: 'name', label: 'Your Name' }, email, mobile, { n: 'address', label: 'Address' },
    { n: 'state', label: 'Select State', type: 'select', options: INDIA }, { n: 'city', label: 'City' },
    { n: 'query', label: 'Your Query', type: 'textarea', optional: true },
  ],
  contact: [{ n: 'name', label: 'Your Name' }, email, mobile, { n: 'message', label: 'Your Message', type: 'textarea' }],
  career: [
    { n: 'name', label: 'Full Name' }, email, mobile, { n: 'address', label: 'Address' },
    { n: 'state', label: 'Select State', type: 'select', options: INDIA }, { n: 'city', label: 'City' },
    { n: 'position', label: 'Applying for', type: 'select', options: ['Pre-School Teacher', 'School Counsellor', 'Activity Teacher', 'Centre Coordinator', 'Business Development Manager', 'Academic Trainer', 'Other'] },
    { n: 'other', label: 'If other, please specify', optional: true },
    { n: 'resume', label: 'Resume (PDF, DOC or DOCX, up to 5 MB)', type: 'file' },
  ],
};

export function validate(kind, body, file) {
  const values = {}; const errors = {};
  for (const f of forms[kind]) {
    if (f.type === 'file') { if (!file) errors[f.n] = 'Please attach a file.'; continue; }
    const v = String(body[f.n] ?? '').trim();
    values[f.n] = v;
    if (!v) { if (!f.optional) errors[f.n] = 'This field is required.'; }
    else if (v.length > (f.type === 'textarea' ? 2000 : 200)) errors[f.n] = 'This is too long.';
    else if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) errors[f.n] = 'Enter a valid email address.';
    else if (f.type === 'tel' && !/^[6-9]\d{9}$/.test(v)) errors[f.n] = 'Enter a 10-digit mobile number.';
    else if (f.options && !f.options.includes(v)) errors[f.n] = 'Choose an option from the list.';
  }
  if (kind === 'admission' && !errors.branch && !db.prepare('SELECT 1 FROM branches WHERE code=? AND state=? AND city=? AND active=1').get(values.branch, values.state, values.city)) {
    errors.branch = 'Choose a branch from the list.';
  }
  if (!body.consent) errors.consent = 'Please tick this box so we can contact you.';
  return { values, errors };
}
