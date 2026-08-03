// Web3Forms access key — same placeholder pattern as booking.js. Replace with your
// real key from web3forms.com once you have it (use the SAME key as booking.js).
const WEB3FORMS_ACCESS_KEY = 'YOUR_ACCESS_KEY_HERE';

// --- Supabase (not yet connected) -----------------------------------------
// Once you have a Supabase project URL and public "anon" key (Project Settings
// → API), paste them here and uncomment the block below. Until then, this form
// still works via Web3Forms email exactly like the Booking form does — nothing
// is broken by leaving this commented out, it just means inquiries aren't yet
// written to the database, only emailed.
//
// const SUPABASE_URL = 'YOUR_SUPABASE_PROJECT_URL';
// const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';
// const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
// -----------------------------------------------------------------------------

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

  // Future: once Supabase is connected (see block above), this is where the
  // inquiry gets written to the database, e.g.:
  //   await supabaseClient.from('inquiries').insert([inquiryData]);

  try{
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: 'New Inquiry — ' + firstName + ' ' + lastName,
        from_name: 'TRIO Executive Inquiry Form',
        ...inquiryData
      })
    });
    const result = await response.json();

    if(result.success){
      inquireForm.style.display = 'none';
      inquireSent.classList.add('show');
      inquireSent.style.display = 'block';
      inquireFormStatus.textContent = 'Thank you for your inquiry. Our team will contact you shortly.';
    } else {
      throw new Error(result.message || 'Submission failed');
    }
  } catch(err){
    inquireFormStatus.textContent = 'Something went wrong sending your inquiry.';
    showToast('Something went wrong. Please call us at (571) 268-8726.');
    inquireSubmitBtn.disabled = false;
    inquireBtnLabel.textContent = 'Submit Inquiry';
  }
});
