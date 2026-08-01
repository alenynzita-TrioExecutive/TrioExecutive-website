// Web3Forms access key — replace the placeholder below with your real key from web3forms.com
// once you've verified your email. This is the ONE line that needs to change.
const WEB3FORMS_ACCESS_KEY = 'YOUR_ACCESS_KEY_HERE';

const bookingForm = document.getElementById('bookingForm');
const bookingSubmitBtn = document.getElementById('bookingSubmitBtn');
const bookingBtnLabel = bookingSubmitBtn.querySelector('.btn-label');
const dateInput = document.getElementById('date');
dateInput.min = new Date().toISOString().split('T')[0];

bookingForm.addEventListener('submit', async function(e){
  e.preventDefault();
  const pickup = document.getElementById('pickup').value.trim();
  const dropoff = document.getElementById('dropoff').value.trim();
  const date = document.getElementById('date').value;
  const time = document.getElementById('time').value;
  const pax = document.getElementById('pax').value;
  const vehicle = document.getElementById('vehicle').value;
  const flight = document.getElementById('flight').value.trim();
  const requests = document.getElementById('requests').value.trim();

  let ok = true;
  ok = validateField('pickup', pickup.length>0) && ok;
  ok = validateField('dropoff', dropoff.length>0) && ok;
  ok = validateField('date', date.length>0) && ok;
  ok = validateField('time', time.length>0) && ok;
  ok = validateField('pax', pax.length>0) && ok;
  ok = validateField('vehicle', vehicle.length>0) && ok;

  if(!ok){ showToast('Please complete the highlighted fields.'); return; }

  const ref = 'TRIO-' + Math.floor(100000 + Math.random()*900000);

  bookingSubmitBtn.disabled = true;
  bookingBtnLabel.textContent = 'Sending...';

  try{
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: 'New Reservation Request — ' + ref,
        from_name: 'TRIO Executive Booking Form',
        reference: ref,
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

    if(result.success){
      document.getElementById('confirmRef').textContent = 'Request Reference: ' + ref;
      bookingForm.style.display = 'none';
      document.getElementById('confirmPanel').classList.add('show');
      showToast('Booking request submitted successfully.');
    } else {
      throw new Error(result.message || 'Submission failed');
    }
  } catch(err){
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
