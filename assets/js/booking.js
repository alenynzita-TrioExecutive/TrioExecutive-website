// Web3Forms access key — connected and live as of this build (same key as inquire.js).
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

const VEHICLE_ENUM = {
  'Executive Sedan':'executive_sedan','Luxury Sedan':'luxury_sedan','Premium SUV':'premium_suv',
  'Executive SUV':'executive_suv','Mercedes Sprinter Van':'mercedes_sprinter','Executive Shuttle':'executive_shuttle'
};

const bookingForm = document.getElementById('bookingForm');
const bookingSubmitBtn = document.getElementById('bookingSubmitBtn');
const bookingBtnLabel = bookingSubmitBtn.querySelector('.btn-label');
const dateInput = document.getElementById('date');
dateInput.min = new Date().toISOString().split('T')[0];

bookingForm.addEventListener('submit', async function(e){
  e.preventDefault();

  const firstName = document.getElementById('bfname').value.trim();
  const lastName = document.getElementById('blname').value.trim();
  const email = document.getElementById('bemail').value.trim();
  const phone = document.getElementById('bphone').value.trim();
  const pickup = document.getElementById('pickup').value.trim();
  const dropoff = document.getElementById('dropoff').value.trim();
  const date = document.getElementById('date').value;
  const time = document.getElementById('time').value;
  const pax = document.getElementById('pax').value;
  const vehicle = document.getElementById('vehicle').value;
  const flight = document.getElementById('flight').value.trim();
  const requests = document.getElementById('requests').value.trim();

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const phoneOk = phone.replace(/\D/g,'').length >= 10;

  let ok = true;
  ok = validateField('bfname', firstName.length>0) && ok;
  ok = validateField('blname', lastName.length>0) && ok;
  ok = validateField('bemail', emailOk) && ok;
  ok = validateField('bphone', phoneOk) && ok;
  ok = validateField('pickup', pickup.length>0) && ok;
  ok = validateField('dropoff', dropoff.length>0) && ok;
  ok = validateField('date', date.length>0) && ok;
  ok = validateField('time', time.length>0) && ok;
  ok = validateField('pax', pax.length>0) && ok;
  ok = validateField('vehicle', vehicle.length>0) && ok;

  if(!ok){ showToast('Please complete the highlighted fields.'); return; }

  // The reservation id is created here (the public key cannot read rows back),
  // and the customer-facing reference is derived from it so staff can find the record.
  const reservationId = crypto.randomUUID();
  const customerId = crypto.randomUUID();
  const ref = 'TRIO-' + reservationId.replace(/-/g,'').slice(0,6).toUpperCase();

  bookingSubmitBtn.disabled = true;
  bookingBtnLabel.textContent = 'Sending...';

  // 1) Save to the database (best effort — the email below is the safety net).
  let dbSaved = false;
  try{
    await supabaseInsert('customers', {
      id: customerId,
      name: firstName + ' ' + lastName,
      email: email,
      phone: phone
    });
    await supabaseInsert('reservations', {
      id: reservationId,
      customer_id: customerId,
      pickup_location: pickup,
      dropoff_location: dropoff,
      pickup_date: date,
      pickup_time: time,
      passenger_count: parseInt(pax, 10) || 1,
      vehicle_category_requested: VEHICLE_ENUM[vehicle],
      flight_number: flight || null,
      special_requests: requests || null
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
        subject: 'New Reservation Request — ' + ref,
        from_name: 'TRIO Executive Booking Form',
        reference: ref,
        saved_to_database: dbSaved ? 'Yes' : 'NO — handle from this email',
        first_name: firstName,
        last_name: lastName,
        email: email,
        phone: phone,
        pickup: pickup,
        dropoff: dropoff,
        date: date,
        time: time,
        passengers: pax,
        vehicle_type: vehicle,
        flight_number: flight || 'Not provided',
        special_requests: requests || 'None'
      })
    });
    const result = await response.json();
    emailSent = !!result.success;
  } catch(mailErr){
    console.warn(mailErr);
  }

  if(dbSaved || emailSent){
    document.getElementById('confirmRef').textContent = 'Request Reference: ' + ref;
    bookingForm.style.display = 'none';
    document.getElementById('confirmPanel').classList.add('show');
    showToast('Booking request submitted successfully.');
  } else {
    showToast('Something went wrong sending your request. Please call us at (571) 268-8726.');
    bookingSubmitBtn.disabled = false;
    bookingBtnLabel.textContent = 'Submit Request';
  }
});

document.getElementById('newBookingBtn').addEventListener('click', ()=>{
  bookingForm.reset();
  bookingSubmitBtn.disabled = false;
  bookingBtnLabel.textContent = 'Submit Request';
  document.querySelectorAll('#bookingForm .field-icon').forEach(f=>f.classList.remove('invalid'));
  document.getElementById('confirmPanel').classList.remove('show');
  bookingForm.style.display = 'block';
});
