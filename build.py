#!/usr/bin/env python3
"""
Build script for TRIO Executive site.
Assembles final HTML pages from partials/ (shared header, footer, per-page content)
so header/footer/nav only need to be edited in one place.

Usage: python3 build.py
Outputs: index.html, about.html, services.html, fleet.html, booking.html,
         corporate-accounts.html, faq.html, inquire.html, privacy-policy.html,
         terms.html at the project root.
"""
import os

ROOT = os.path.dirname(os.path.abspath(__file__))
PARTIALS = os.path.join(ROOT, 'partials')

def read(name):
    with open(os.path.join(PARTIALS, name), encoding='utf-8') as f:
        return f.read().rstrip('\n')

HEADER = read('header.html')
FOOTER = read('footer.html')

DOMAIN = 'https://www.trioexecutive.com'

JSONLD = '''<!-- Schema.org structured data: LocalBusiness -->
<!-- address, geo coordinates, and sameAs (social profiles) are still intentionally omitted
     until real business details are available. Publishing placeholder data would be inaccurate
     and misleading to customers and search engines. Add them back once real. -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": "''' + DOMAIN + '''/#business",
  "name": "TRIO Executive",
  "legalName": "Trio Rental LLC",
  "image": "''' + DOMAIN + '''/assets/images/og-image.png",
  "logo": "''' + DOMAIN + '''/assets/images/trio-logo-nav.png",
  "url": "''' + DOMAIN + '''/",
  "telephone": "+1-571-268-8726",
  "priceRange": "$$$",
  "description": "TRIO Executive provides luxury chauffeur and executive transportation for diplomats, corporate travelers, and VIP clients across Washington, D.C., Maryland, and Virginia. Airport transfers, embassy transportation, and hourly chauffeur service. Office hours: Monday-Friday, 8:00 AM-5:00 PM.",
  "areaServed": [
    {"@type": "City", "name": "Washington, D.C."},
    {"@type": "State", "name": "Maryland"},
    {"@type": "State", "name": "Virginia"}
  ],
  "openingHoursSpecification": {
    "@type": "OpeningHoursSpecification",
    "dayOfWeek": ["Monday","Tuesday","Wednesday","Thursday","Friday"],
    "opens": "08:00",
    "closes": "17:00"
  }
}
</script>'''

def page_template(title, description, canonical_path, extra_head, body_content, scripts, robots=None, body_class=''):
    canonical = DOMAIN + canonical_path
    og_image = DOMAIN + '/assets/images/og-image.png'
    robots_tag = f'\n<meta name="robots" content="{robots}">' if robots else ''
    script_tags = '\n'.join(f'<script src="{s}"></script>' for s in scripts)
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title}</title>
<meta name="description" content="{description}">
<link rel="canonical" href="{canonical}">{robots_tag}

<!-- Favicons -->
<link rel="icon" type="image/x-icon" href="assets/icons/favicon.ico">
<link rel="icon" type="image/png" sizes="32x32" href="assets/icons/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="assets/icons/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="assets/icons/apple-touch-icon.png">
<link rel="manifest" href="assets/icons/site.webmanifest">
<meta name="theme-color" content="#0b1730">

<!-- Open Graph / Social sharing -->
<meta property="og:type" content="website">
<meta property="og:site_name" content="TRIO Executive">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{description}">
<meta property="og:image" content="{og_image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:url" content="{canonical}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{description}">
<meta name="twitter:image" content="{og_image}">

<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">

{JSONLD}
{extra_head}
<link rel="stylesheet" href="assets/css/style.css">
</head>
<body{' class=\"' + body_class + '\"' if body_class else ''}>

{HEADER}

{body_content}

{FOOTER}

{script_tags}
</body>
</html>
'''

PAGES = [
    dict(
        filename='index.html',
        title='TRIO Executive — Luxury Chauffeur Service | Washington DC',
        description='Luxury chauffeur and executive transportation for diplomats, executives, and VIP clients across Washington, D.C., Maryland, and Virginia.',
        canonical_path='/',
        content_files=['hero_section.html', 'trusted_section.html', 'cta_banner.html'],
        scripts=['assets/js/shared.js'],
    ),
    dict(
        filename='about.html',
        title='About TRIO Executive | Executive Transportation DC',
        description="TRIO Executive delivers luxury chauffeur and diplomatic transportation for embassies, executives, and corporate travelers across DC, Maryland, and Virginia.",
        canonical_path='/about.html',
        content_files=['about_section.html'],
        scripts=['assets/js/shared.js'],
    ),
    dict(
        filename='services.html',
        title='Chauffeur Services | Executive Transportation Washington DC',
        description='Executive chauffeur, embassy transportation, airport transfers, and corporate transportation across Washington DC, Maryland, and Virginia.',
        canonical_path='/services.html',
        content_files=['services_section.html'],
        scripts=['assets/js/shared.js'],
        extra_head='''<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "Do I need to create an account?", "acceptedAnswer": {"@type": "Answer", "text": "No, you can submit a reservation request as a guest. No account is required."}},
    {"@type": "Question", "name": "Can I reserve transportation for someone else?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. Include their contact details in the reservation and we will coordinate directly with them if needed."}},
    {"@type": "Question", "name": "Which airports do you serve?", "acceptedAnswer": {"@type": "Answer", "text": "Reagan National (DCA), Washington Dulles (IAD), and Baltimore/Washington (BWI)."}},
    {"@type": "Question", "name": "Do you provide transportation for embassies?", "acceptedAnswer": {"@type": "Answer", "text": "Yes, embassy and diplomatic transportation is one of our core specialties."}},
    {"@type": "Question", "name": "Can I request hourly service?", "acceptedAnswer": {"@type": "Answer", "text": "Yes, hourly chauffeur service is available for meetings, appointments, or multiple stops in a single reservation."}},
    {"@type": "Question", "name": "Can I make changes after submitting my reservation?", "acceptedAnswer": {"@type": "Answer", "text": "Cancellation and rescheduling policies will be communicated during the booking process. Contact our office as early as possible if your plans change."}},
    {"@type": "Question", "name": "What payment methods do you accept?", "acceptedAnswer": {"@type": "Answer", "text": "Accepted payment methods will be communicated during the reservation process."}}
  ]
}
</script>''',
    ),
    dict(
        filename='fleet.html',
        title='Our Vehicles | Executive Transportation Washington DC',
        description='Executive sedans, luxury SUVs, and sprinter vans for executive and embassy transportation across Washington DC, Maryland, and Virginia.',
        canonical_path='/fleet.html',
        content_files=['fleet_section.html'],
        scripts=['assets/js/shared.js', 'assets/js/fleet.js'],
        extra_head='''<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "Can I request a specific vehicle?", "acceptedAnswer": {"@type": "Answer", "text": "You're welcome to note a preference when booking, and we'll do our best to accommodate it based on availability."}},
    {"@type": "Question", "name": "What if my preferred vehicle is unavailable?", "acceptedAnswer": {"@type": "Answer", "text": "An equivalent premium vehicle in the same category will be provided so your trip is never at risk."}},
    {"@type": "Question", "name": "Can you accommodate large groups?", "acceptedAnswer": {"@type": "Answer", "text": "Yes, our Sprinter Van and Executive Shuttle options are built for delegations, teams, and group transportation."}},
    {"@type": "Question", "name": "Can I request child seats?", "acceptedAnswer": {"@type": "Answer", "text": "Yes, note this in your reservation's special requests and we will arrange it in advance."}},
    {"@type": "Question", "name": "Do all vehicles include professional chauffeurs?", "acceptedAnswer": {"@type": "Answer", "text": "Yes, every reservation includes a professional chauffeur, with no exceptions."}},
    {"@type": "Question", "name": "Can I request multiple vehicles?", "acceptedAnswer": {"@type": "Answer", "text": "Yes, for delegations or larger parties we can coordinate multiple vehicles for a single itinerary."}}
  ]
}
</script>''',
    ),
    dict(
        filename='booking.html',
        title='Book a Chauffeur — Reserve Your Ride | TRIO Executive',
        description='Reserve your luxury chauffeur with TRIO Executive. Airport transfers and hourly service across Washington, D.C., Maryland, and Virginia.',
        canonical_path='/booking.html',
        content_files=['booking_section.html'],
        scripts=['assets/js/shared.js', 'assets/js/booking.js'],
    ),
    dict(
        filename='inquire.html',
        title='Inquire Now | TRIO Executive Chauffeur Services',
        description="Submit an inquiry with TRIO Executive's concierge team for executive, embassy, or corporate chauffeur service across Washington, D.C., Maryland, and Virginia.",
        canonical_path='/inquire.html',
        content_files=['inquire_section.html'],
        scripts=['assets/js/shared.js', 'assets/js/inquire.js'],
    ),
    dict(
        filename='corporate-accounts.html',
        title='Corporate Accounts | TRIO Executive',
        description='Corporate transportation accounts with TRIO Executive: dedicated account management, consolidated billing, and priority scheduling across the DMV.',
        canonical_path='/corporate-accounts.html',
        content_files=['corporate_accounts_section.html'],
        scripts=['assets/js/shared.js'],
    ),
    dict(
        filename='faq.html',
        title='FAQ | Executive Transportation Washington DC',
        description='Answers about booking, service area, vehicle options, embassy transportation, corporate accounts, and payment for TRIO Executive across the DMV.',
        canonical_path='/faq.html',
        content_files=['faq_section.html'],
        scripts=['assets/js/shared.js'],
        extra_head='''<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type": "Question", "name": "How far in advance should I book?", "acceptedAnswer": {"@type": "Answer", "text": "We recommend booking as early as possible to secure availability. Our office is available Monday-Friday, 8:00 AM-5:00 PM, to assist with your request."}},
    {"@type": "Question", "name": "What happens after I submit a reservation?", "acceptedAnswer": {"@type": "Answer", "text": "Every reservation is personally reviewed by our team, and availability is confirmed before it becomes final. You will receive confirmation and any additional information needed once that review is complete. We do not offer automatic, instant confirmation."}},
    {"@type": "Question", "name": "Can I cancel or reschedule my reservation?", "acceptedAnswer": {"@type": "Answer", "text": "Cancellation and rescheduling policies will be communicated during the booking process."}},
    {"@type": "Question", "name": "What payment methods do you accept?", "acceptedAnswer": {"@type": "Answer", "text": "Accepted payment methods will be communicated during the reservation process."}},
    {"@type": "Question", "name": "What areas do you serve?", "acceptedAnswer": {"@type": "Answer", "text": "We serve Washington, D.C., Maryland, and Virginia, with additional metropolitan markets planned as we grow."}},
    {"@type": "Question", "name": "What types of vehicles are available?", "acceptedAnswer": {"@type": "Answer", "text": "Vehicle options include Executive Sedans, Luxury Sedans, Premium SUVs, Executive SUVs, Mercedes Sprinter Vans, and Executive Shuttles."}},
    {"@type": "Question", "name": "Do you provide chauffeurs for embassies and diplomatic missions?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. Embassy and diplomatic transportation is a core specialty, and our chauffeurs are experienced with the protocol and discretion this work requires."}},
    {"@type": "Question", "name": "Can our organization set up a corporate account?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. Visit Corporate Accounts or contact us directly to discuss scheduling and billing for your organization."}},
    {"@type": "Question", "name": "How do I get in touch?", "acceptedAnswer": {"@type": "Answer", "text": "Visit our Contact page to call or request a quote. Our office is available Monday-Friday, 8:00 AM-5:00 PM."}}
  ]
}
</script>''',
    ),
    dict(
        filename='privacy-policy.html',
        title='Privacy Policy | TRIO Executive',
        description='Privacy policy for TRIO Executive.',
        canonical_path='/privacy-policy.html',
        content_files=['privacy_policy_section.html'],
        scripts=['assets/js/shared.js'],
        robots='noindex,follow',
    ),
    dict(
        filename='terms.html',
        title='Terms of Service | TRIO Executive',
        description='Terms of Service for TRIO Executive chauffeur reservations and website use.',
        canonical_path='/terms.html',
        content_files=['terms_section.html'],
        scripts=['assets/js/shared.js'],
        robots='noindex,follow',
    ),
]

def build():
    for page in PAGES:
        body = '\n\n'.join(read(f) for f in page['content_files'])
        html = page_template(
            title=page['title'],
            description=page['description'],
            canonical_path=page['canonical_path'],
            extra_head=page.get('extra_head', ''),
            body_content=body,
            scripts=page['scripts'],
            robots=page.get('robots'),
            body_class=page.get('body_class', ''),
        )
        out_path = os.path.join(ROOT, page['filename'])
        with open(out_path, 'w', encoding='utf-8') as f:
            f.write(html)
        print(f"built {page['filename']} ({len(html)/1024:.1f} KB)")

if __name__ == '__main__':
    build()
