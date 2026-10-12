// Web3Forms access key — connected and live as of this build (same key as booking.js).
const WEB3FORMS_ACCESS_KEY = 'e31b57bc-d6cb-40dd-bf9b-9cbab211897f';

// --- Supabase (database) ---------------------------------------------------
// The Publishable key is designed to be public. It can only INSERT new rows
// (enforced by Row Level Security in the database) and cannot read anything.
const SUPABASE_URL = 'https://vqdpegdhzpvmncgixwqh.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_B36fb52wbC9Ypm_9NqBNpg__p0rlNyb';

async function supabaseInsert(table, row){
  const res = await fetch(SUPABASE_URL + '/rest/v1/' + table, {
    method: 'POST',
    headers: {
      'apikey': SUPABASE_PUBLISHABLE_KEY,
      'Content-Type': 'application/json',
      'Prefer': 'return=minimal'
    },
    body: JSON.stringify(row)
  });
  if(!res.ok){ throw new Error('Database ' + table + ' insert failed (' + res.status + ')'); }
}
// ---------------------------------------------------------------------------

const inquireForm = document.getElementById('inquireForm');
const inquireSent = document.getElementById('inquireSent');
const inquireSubmitBtn = document.getElementById('inquireSubmitBtn');
const inquireBtnLabel = inquireSubmitBtn.querySelector('.btn-label');
const inquireFormStatus = document.getElementById('inquireFormStatus');

// Prevent selecting a pickup date before today
const inquireDateInput = document.getElementById('idate');
inquireDateInput.min = new Date().toISOString().split('T')[0];

inquireForm.addEventListener('submit', async function(e){
  e.preventDefault();

  const firstName = document.getElementById('ifname').value.trim();
  const lastName = document.getElementById('ilname').value.trim();
  const email = document.getElementById('iemail').value.trim();
  const phone = document.getElementById('iphone').value.trim();
  const company = document.getElementById('icompany').value.trim();
  const service = document.getElementById('iservice').value;
  const passengers = document.getElementById('ipax').value;
  const date = document.getElementById('idate').value;
  const time = document.getElementById('itime').value;
  const pickup = document.getElementById('ipickup').value.trim();
  const destination = document.getElementById('idestination').value.trim();
  const details = document.getElementById('idetails').value.trim();

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const phoneOk = phone.replace(/\D/g,'').length >= 10;

  let ok = true;
  ok = validateField('ifname', firstName.length>0) && ok;
  ok = validateField('ilname', lastName.length>0) && ok;
  ok = validateField('iemail', emailOk) && ok;
  ok = validateField('iphone', phoneOk) && ok;
  ok = validateField('iservice', service.length>0) && ok;
  ok = validateField('ipax', passengers.length>0) && ok;
  ok = validateField('idate', date.length>0) && ok;
  ok = validateField('itime', time.length>0) && ok;
  ok = validateField('ipickup', pickup.length>0) && ok;
  ok = validateField('idestination', destination.length>0) && ok;

  if(!ok){
    inquireFormStatus.textContent = 'Please complete the highlighted fields.';
    showToast('Please complete the highlighted fields.');
    return;
  }

  inquireSubmitBtn.disabled = true;
  inquireBtnLabel.textContent = 'Sending...';
  inquireFormStatus.textContent = 'Sending your inquiry...';

  // Values for the email (friendly placeholders for blanks)
  const inquiryData = {
    first_name: firstName,
    last_name: lastName,
    email: email,
    phone: phone,
    company: company || 'Not provided',
    service_needed: service,
    passengers: passengers,
    pickup_date: date,
    pickup_time: time,
    pickup_location: pickup,
    destination: destination,
    details: details || 'None provided'
  };

  // 1) Save to the database (best effort — the email below is the safety net).
  //    Blank optional fields are stored as NULL, not as placeholder text.
  let dbSaved = false;
  try{
    await supabaseInsert('inquiries', {
      first_name: firstName,
      last_name: lastName,
      email: email,
      phone: phone,
      company: company || null,
      service_needed: service,
      passengers: passengers,
      pickup_date: date,
      pickup_time: time,
      pickup_location: pickup,
      destination: destination,
      details: details || null
    });
    dbSaved = true;
  } catch(dbErr){
    console.warn(dbErr);
  }

  // 2) Email the owner (backup + notification).
  let emailSent = false;
  try{
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: 'New Inquiry — ' + firstName + ' ' + lastName,
        from_name: 'TRIO Executive Inquiry Form',
        saved_to_database: dbSaved ? 'Yes' : 'NO — handle from this email',
        ...inquiryData
      })
    });
    const result = await response.json();
    emailSent = !!result.success;
  } catch(mailErr){
    console.warn(mailErr);
  }

  if(dbSaved || emailSent){
    inquireForm.style.display = 'none';
    inquireSent.classList.add('show');
    inquireSent.style.display = 'block';
    inquireFormStatus.textContent = 'Thank you for your inquiry. Our team will contact you shortly.';
  } else {
    inquireFormStatus.textContent = 'Something went wrong sending your inquiry.';
    showToast('Something went wrong. Please call us at (571) 268-8726.');
    inquireSubmitBtn.disabled = false;
    inquireBtnLabel.textContent = 'Submit Inquiry';
  }
});
