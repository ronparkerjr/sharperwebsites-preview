# Sharper Websites homepage redesign (preview)

Static site: no build step. Open `index.html` through any web server.

`client-onboarding.html` is the form to send new clients after the sale. It is not linked from the site and stays `noindex` after launch. Answers go through FormSubmit (`js/onboarding.js`); send one test from the live domain, because FormSubmit may ask you to activate it again there.

Before launch:
1. Remove the `noindex` meta tag in `index.html`.
2. Connect the quote form to the live form handler (`js/main.js`, last block). In the preview it opens an email draft.

Before/after projects are listed in the `P` array in `js/main.js`; images are `img/<key>-before.webp`, `img/<key>-after.webp`, plus `-m` versions for phones.
