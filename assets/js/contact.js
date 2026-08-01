// Web3Forms access key — replace the placeholder below with your real key from web3forms.com
// once you've verified your email. This is the ONE line that needs to change.
// (If you already set this in booking.js, use the exact same key here.)
const WEB3FORMS_ACCESS_KEY = 'YOUR_ACCESS_KEY_HERE';

const quoteForm = document.getElementById('quoteForm');
const pageQuoteSent = document.getElementById('pageQuoteSent');
const quoteSubmitBtn = document.getElementById('quoteSubmitBtn');
const quoteBtnLabel = quoteSubmitBtn.querySelector('.btn-label');
const quoteFormStatus = document.getElementById('quoteFormStatus');

quoteForm.addEventListener('submit', async function(e){
  e.preventDefault();
  const name = document.getElementById('qname').value.trim();
  const email = document.getElementById('qemail').value.trim();
  const message = document.getElementById('qmsg').value.trim();
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  let ok = true;
  ok = validateField('qname', name.length>0) && ok;
  ok = validateField('qemail', emailOk) && ok;

  if(!ok){
    quoteFormStatus.textContent = 'Please complete the highlighted fields.';
    showToast('Please complete the highlighted fields.');
    return;
  }

  quoteSubmitBtn.disabled = true;
  quoteBtnLabel.textContent = 'Sending...';
  quoteFormStatus.textContent = 'Sending your request...';

  try{
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: 'New Quote Request from ' + name,
        from_name: 'TRIO Executive Contact Form',
        name: name,
        email: email,
        message: message || 'No message provided'
      })
    });
    const result = await response.json();

    if(result.success){
      quoteForm.style.display = 'none';
      pageQuoteSent.classList.add('show');
      pageQuoteSent.style.display = 'block';
      quoteFormStatus.textContent = 'Your request has been sent. Our team will respond as soon as possible during normal business hours.';
    } else {
      throw new Error(result.message || 'Submission failed');
    }
  } catch(err){
    quoteFormStatus.textContent = 'Something went wrong sending your request.';
    showToast('Something went wrong. Please call us at (571) 268-8726.');
    quoteSubmitBtn.disabled = false;
    quoteBtnLabel.textContent = 'Send Request';
  }
});
