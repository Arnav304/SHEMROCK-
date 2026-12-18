const {
  useState,
  useEffect
} = React;
function Gallery({
  photos,
  alt
}) {
  const [selected, select] = useState(0);
  return /*#__PURE__*/React.createElement("div", {
    className: "gal"
  }, /*#__PURE__*/React.createElement("div", {
    className: "gm"
  }, photos.map(([src,, label], i) => /*#__PURE__*/React.createElement("img", {
    key: i,
    src: src,
    className: selected === i ? "on" : "",
    alt: alt + " – " + label,
    width: "640",
    height: "640"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "ths"
  }, photos.map(([, thumb, label], i) => /*#__PURE__*/React.createElement("button", {
    key: i,
    type: "button",
    className: "th",
    "aria-label": label,
    "aria-pressed": selected === i,
    onClick: () => select(i)
  }, /*#__PURE__*/React.createElement("img", {
    src: thumb,
    alt: "",
    width: "200",
    height: "200"
  })))));
}
function enquiryText(division, data) {
  const labels = {
    name: 'Name',
    company: 'Company',
    country: 'Country',
    email: 'Email',
    phone: 'Phone',
    enquiry_type: 'Enquiry',
    product: 'Product',
    material: 'Material',
    message: 'Message'
  };
  const lines = [division === '/api/metals' ? 'Hello Shemrock Global, I have a metals enquiry.' : 'Hello Shemrock, I have a safety footwear enquiry.', ''];
  for (const [key, label] of Object.entries(labels)) {
    const value = data.get(key)?.trim();
    if (value) lines.push(label + ': ' + value);
  }
  return lines.join('\n');
}
async function submit(event) {
  event.preventDefault();
  const form = event.currentTarget,
    data = new URLSearchParams(new FormData(form));
  if (data.get('website')) return;
  const note = form.querySelector('.note'),
    buttons = form.querySelectorAll('button[type=submit]');
  const email = event.nativeEvent.submitter?.value === 'email';
  const endpoint = form.dataset.endpoint,
    metals = endpoint === '/api/metals';
  const address = metals ? 'Prateek@shemrockglobal.com' : 'prateek.shemrockglobal@gmail.com';
  const subject = metals ? 'Metal import enquiry' : 'Safety footwear enquiry';
  const body = encodeURIComponent(enquiryText(endpoint, data));
  const url = email ? 'mailto:' + address + '?subject=' + encodeURIComponent(subject) + '&body=' + body : 'https://wa.me/' + form.dataset.phone.replace(/\D/g, '') + '?text=' + body;
  const link = document.createElement('a');
  link.href = url;
  link.textContent = email ? 'Open email draft' : 'Open WhatsApp again';
  note.classList.add('show');
  function draft() {
    note.replaceChildren('Review the draft and press Send in your email app. ', link, ' or email ' + address + '.');
    location.href = url;
  }
  if (!email) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    note.replaceChildren('Review your message and tap Send in WhatsApp. ', link);
    window.open(url, '_blank', 'noopener,noreferrer');
  } else if (location.protocol === 'file:') {
    draft();
    return;
  } else note.textContent = 'Preparing your email…';
  if (location.protocol === 'file:') return;
  data.set('channel', email ? 'email' : 'whatsapp');
  buttons.forEach(b => b.disabled = true);
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      body: data,
      keepalive: true
    });
    if (!response.ok) throw Error();
    const result = await response.json();
    if (!result.saved) throw Error();
    if (email) {
      if (result.mailed) note.textContent = 'Thank you. Your enquiry was accepted for email delivery.';else if (result.mailError) note.replaceChildren('Your enquiry was saved, but email delivery could not be confirmed. ', link, ' to send it yourself.');else draft();
    }
  } catch {
    if (email) note.replaceChildren('Submission could not be confirmed. ', link, ' to send directly to ' + address + '.');else note.append(' The website could not save a copy. You can still send your message in WhatsApp.');
  } finally {
    buttons.forEach(b => b.disabled = false);
  }
}
function EnquiryActions() {
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("p", {
    className: "wa-help"
  }, "Choose WhatsApp or email. If a draft opens, press Send to finish. ", location.protocol !== 'file:' && 'This website saves a copy when you continue.'), /*#__PURE__*/React.createElement("div", {
    className: "enquiry-actions"
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn wa-submit",
    type: "submit",
    value: "whatsapp"
  }, "Continue to WhatsApp \u2197"), /*#__PURE__*/React.createElement("button", {
    className: "btn",
    type: "submit",
    value: "email"
  }, "Continue with Email")));
}
function App() {
  const [hash, setHash] = useState(location.hash.slice(1) || 'home');
  const [open, setOpen] = useState(false);
  const page = ['explore', 'about', 'import'].find(k => hash === k || hash.startsWith(k + '-')) || 'home';
  const active = page === 'home' ? hash : page;
  const metals = page === 'import';
  const phone = metals ? '+91 98110 43358' : '+91 99996 43358';
  const email = metals ? 'Prateek@shemrockglobal.com' : 'prateek.shemrockglobal@gmail.com';
  useEffect(() => {
    const route = () => setHash(location.hash.slice(1) || 'home');
    const escape = e => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('hashchange', route);
    window.addEventListener('keydown', escape);
    return () => {
      window.removeEventListener('hashchange', route);
      window.removeEventListener('keydown', escape);
    };
  }, []);
  useEffect(() => {
    document.title = {
      home: 'Shemrock Safety Shoes | Safety Shoes Manufacturer & Exporter in India',
      about: 'About Shemrock Safety Shoes',
      explore: 'Explore Industrial Safety Shoes | Shemrock',
      import: 'Shemrock Global | Metal Scrap Import & Trading'
    }[page];
    const target = document.getElementById(hash);
    if (target && hash !== page) target.scrollIntoView();else window.scrollTo(0, 0);
  }, [hash]);
  function choose(event) {
    const link = event.target.closest('[data-product]');
    if (link) {
      document.getElementById('product').value = link.dataset.product;
      document.getElementById('etype').value = 'Bulk Order Enquiry';
    }
  }
  return /*#__PURE__*/React.createElement("div", {
    onClick: choose
  }, /*#__PURE__*/React.createElement("header", null, /*#__PURE__*/React.createElement("div", {
    className: "container hin"
  }, /*#__PURE__*/React.createElement("a", {
    className: "logo",
    href: "#home",
    "aria-label": "Shemrock Safety Shoes home"
  }, /*#__PURE__*/React.createElement("span", {
    className: "dot"
  }), /*#__PURE__*/React.createElement("span", null, "SHEMROCK", /*#__PURE__*/React.createElement("small", null, "SAFETY SHOES"))), /*#__PURE__*/React.createElement("button", {
    className: "burger",
    "aria-expanded": open,
    onClick: () => setOpen(!open),
    "aria-controls": "nav",
    "aria-label": "Toggle menu"
  }, /*#__PURE__*/React.createElement("i", null), /*#__PURE__*/React.createElement("i", null), /*#__PURE__*/React.createElement("i", null)), /*#__PURE__*/React.createElement("nav", {
    className: open ? "open" : "",
    onClick: () => setOpen(false),
    id: "nav",
    "aria-label": "Main"
  }, /*#__PURE__*/React.createElement("ul", null, /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: "#home",
    "aria-current": active === "home" ? "page" : undefined
  }, "Home")), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: "#explore",
    "aria-current": active === "explore" ? "page" : undefined
  }, "Explore")), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: "#about",
    "aria-current": active === "about" ? "page" : undefined
  }, "About Us")), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: "#import",
    "aria-current": active === "import" ? "page" : undefined
  }, "Import")), /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("a", {
    href: "#contact",
    "aria-current": active === "contact" ? "page" : undefined
  }, "Contact")))))), /*#__PURE__*/React.createElement("main", {
    id: "view-home",
    hidden: page !== "home"
  }, /*#__PURE__*/React.createElement("span", {
    id: "home"
  }), /*#__PURE__*/React.createElement("section", {
    className: "hero"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "tag"
  }, "\u25A0 Manufactured in India \u25A0 Exported Worldwide \u25A0"), /*#__PURE__*/React.createElement("h1", null, "Industrial Safety Shoes ", /*#__PURE__*/React.createElement("span", null, "Manufacturer & Exporter"), " in India"), /*#__PURE__*/React.createElement("p", {
    className: "sub"
  }, "Shemrock Safety Shoes has manufactured and exported industrial safety footwear from New Delhi since 2009, supplying buyers across the Middle East, Africa, Europe and Asia."), /*#__PURE__*/React.createElement("div", {
    className: "btns"
  }, /*#__PURE__*/React.createElement("a", {
    className: "btn",
    href: "#contact"
  }, "Request a Quotation"), /*#__PURE__*/React.createElement("a", {
    className: "btn ghost",
    href: "#explore"
  }, "Explore Safety Shoes")))), /*#__PURE__*/React.createElement("section", {
    id: "home-about"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sh rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kick"
  }, "About Us"), /*#__PURE__*/React.createElement("h2", null, "Safety Footwear Manufacturer Built for Industry"), /*#__PURE__*/React.createElement("div", {
    className: "rule"
  })), /*#__PURE__*/React.createElement("p", {
    className: "lead rv"
  }, "Established in 2009 in New Delhi, Shemrock Safety Shoes is an Indian manufacturer and exporter that specialises exclusively in industrial safety footwear."), /*#__PURE__*/React.createElement("p", {
    className: "lead rv"
  }, "We work with distributors, wholesalers, importers and private-label brands that want a dependable safety footwear supplier in India, whether from our own range or developed to their specification."), /*#__PURE__*/React.createElement("p", {
    className: "lead rv"
  }, /*#__PURE__*/React.createElement("a", {
    href: "#about"
  }, "Read more about our manufacturing and export capabilities \u2192")))), /*#__PURE__*/React.createElement("section", {
    id: "capabilities",
    className: "cream"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sh rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kick"
  }, "What We Do"), /*#__PURE__*/React.createElement("h2", null, "Manufacturing & Export Capabilities"), /*#__PURE__*/React.createElement("div", {
    className: "rule"
  })), /*#__PURE__*/React.createElement("div", {
    className: "caps"
  }, /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "01"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "Manufacturing & Export"), /*#__PURE__*/React.createElement("p", null, "Manufacturing and export of industrial safety shoes to buyers across the Middle East, Africa, Europe and Asia."))), /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "02"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "OEM & Private Label"), /*#__PURE__*/React.createElement("p", null, "Private-label manufacturing for safety footwear brands, produced to buyer specifications."))), /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "03"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "Large-Scale Production"), /*#__PURE__*/React.createElement("p", null, "Production capability to support high-volume, bulk safety shoe requirements."))), /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "04"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "Custom Designs"), /*#__PURE__*/React.createElement("p", null, "Custom shoe designs, colours and specifications developed around buyer requirements.")))))), /*#__PURE__*/React.createElement("section", {
    id: "home-products"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container wide"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sh rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kick"
  }, "Explore"), /*#__PURE__*/React.createElement("h2", null, "Our Safety Shoe Range"), /*#__PURE__*/React.createElement("div", {
    className: "rule"
  })), /*#__PURE__*/React.createElement("div", {
    className: "pks"
  }, /*#__PURE__*/React.createElement("article", {
    className: "pk rv"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pimg"
  }, /*#__PURE__*/React.createElement("img", {
    src: "images/shoe-0.webp",
    width: "900",
    height: "900",
    loading: "lazy",
    alt: "HC-6001 high cut steel toe safety shoe in black leather with amaze branding"
  })), /*#__PURE__*/React.createElement("div", {
    className: "pkb"
  }, /*#__PURE__*/React.createElement("span", {
    className: "code"
  }, "HC-6001"), /*#__PURE__*/React.createElement("h3", null, "High Cut Safety Shoe"), /*#__PURE__*/React.createElement("p", {
    className: "series"
  }, "Regular Series \xB7 Black/Grey"), /*#__PURE__*/React.createElement("ul", {
    className: "specs"
  }, /*#__PURE__*/React.createElement("li", null, "Synthetic leather upper"), /*#__PURE__*/React.createElement("li", null, "3mm EVA speed mesh in socks"), /*#__PURE__*/React.createElement("li", null, "Metal toe capping with 2.5mm EVA PP"), /*#__PURE__*/React.createElement("li", null, "Steel toe \xB7 acid & oil resistant"), /*#__PURE__*/React.createElement("li", null, "Size range: 40\u201345")), /*#__PURE__*/React.createElement("div", {
    className: "pkbtn"
  }, /*#__PURE__*/React.createElement("a", {
    className: "btn",
    href: "#contact",
    "data-product": "HC-6001 High Cut Safety Shoe - Black/Grey"
  }, "Enquire about HC-6001"), /*#__PURE__*/React.createElement("a", {
    className: "lnk",
    href: "#explore"
  }, "View all angles \u2192")))), /*#__PURE__*/React.createElement("article", {
    className: "pk rv"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pimg"
  }, /*#__PURE__*/React.createElement("img", {
    src: "images/shoe-1.webp",
    width: "900",
    height: "900",
    loading: "lazy",
    alt: "LC-1001 low cut safety shoe in black with grey stitching and FR safety shoes label"
  })), /*#__PURE__*/React.createElement("div", {
    className: "pkb"
  }, /*#__PURE__*/React.createElement("span", {
    className: "code"
  }, "LC-1001"), /*#__PURE__*/React.createElement("h3", null, "Low Cut Safety Shoe"), /*#__PURE__*/React.createElement("p", {
    className: "series"
  }, "Spider Pro Series \xB7 Black"), /*#__PURE__*/React.createElement("ul", {
    className: "specs"
  }, /*#__PURE__*/React.createElement("li", null, "Synthetic leather upper"), /*#__PURE__*/React.createElement("li", null, "2mm air mesh, 3mm foam lining"), /*#__PURE__*/React.createElement("li", null, "Metal toe capping with 2.5mm EVA PP"), /*#__PURE__*/React.createElement("li", null, "Size range: 40\u201346"), /*#__PURE__*/React.createElement("li", null, "Steel toe \xB7 anti-slip sole")), /*#__PURE__*/React.createElement("div", {
    className: "pkbtn"
  }, /*#__PURE__*/React.createElement("a", {
    className: "btn",
    href: "#contact",
    "data-product": "LC-1001 Low Cut Safety Shoe - Black"
  }, "Enquire about LC-1001"), /*#__PURE__*/React.createElement("a", {
    className: "lnk",
    href: "#explore"
  }, "View all angles \u2192")))), /*#__PURE__*/React.createElement("article", {
    className: "pk rv"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pimg"
  }, /*#__PURE__*/React.createElement("img", {
    src: "images/shoe-2.webp",
    width: "900",
    height: "900",
    loading: "lazy",
    alt: "LC-1001 low cut safety shoe in brown suede-look upper with black toe cap and FR safety shoes label"
  })), /*#__PURE__*/React.createElement("div", {
    className: "pkb"
  }, /*#__PURE__*/React.createElement("span", {
    className: "code"
  }, "LC-1001"), /*#__PURE__*/React.createElement("h3", null, "Low Cut Safety Shoe"), /*#__PURE__*/React.createElement("p", {
    className: "series"
  }, "Spider Pro Series \xB7 Brown/Black"), /*#__PURE__*/React.createElement("ul", {
    className: "specs"
  }, /*#__PURE__*/React.createElement("li", null, "Synthetic leather upper"), /*#__PURE__*/React.createElement("li", null, "2mm air mesh, 3mm foam lining"), /*#__PURE__*/React.createElement("li", null, "Metal toe capping with 2.5mm EVA PP"), /*#__PURE__*/React.createElement("li", null, "Size range: 40\u201346"), /*#__PURE__*/React.createElement("li", null, "Oil & acid resistant")), /*#__PURE__*/React.createElement("div", {
    className: "pkbtn"
  }, /*#__PURE__*/React.createElement("a", {
    className: "btn",
    href: "#contact",
    "data-product": "LC-1001 Low Cut Safety Shoe - Brown/Black"
  }, "Enquire about LC-1001"), /*#__PURE__*/React.createElement("a", {
    className: "lnk",
    href: "#explore"
  }, "View all angles \u2192"))))), /*#__PURE__*/React.createElement("p", {
    className: "rv",
    style: {
      "textAlign": "center",
      "margin": "34px 0 0"
    }
  }, /*#__PURE__*/React.createElement("a", {
    className: "btn ghost dk",
    href: "#explore"
  }, "Explore the Full Range")))), /*#__PURE__*/React.createElement("section", {
    id: "brands",
    className: "dark"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sh rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kick"
  }, "Export Expertise"), /*#__PURE__*/React.createElement("h2", null, "Trusted OEM & Private-Label Partner"), /*#__PURE__*/React.createElement("div", {
    className: "rule"
  })), /*#__PURE__*/React.createElement("p", {
    className: "lead rv"
  }, "We manufacture for multiple international brands, with experience in export packaging and documentation for distributors, wholesalers and brands."), /*#__PURE__*/React.createElement("div", {
    className: "chips rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "chip"
  }, "Alraha"), /*#__PURE__*/React.createElement("span", {
    className: "chip"
  }, "Al-Forat"), /*#__PURE__*/React.createElement("span", {
    className: "chip"
  }, "Aladin"), /*#__PURE__*/React.createElement("span", {
    className: "chip"
  }, "Big Boss"), /*#__PURE__*/React.createElement("span", {
    className: "chip"
  }, "FR"), /*#__PURE__*/React.createElement("span", {
    className: "chip"
  }, "SS"), /*#__PURE__*/React.createElement("span", {
    className: "chip"
  }, "+ More")), /*#__PURE__*/React.createElement("div", {
    className: "amaze rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kick"
  }, "\u25A0 Our In-House Brand \u25A0"), /*#__PURE__*/React.createElement("b", null, "AMAZE"), /*#__PURE__*/React.createElement("p", null, "Our in-house brand reflects our commitment to innovation, safety and modern design for demanding industrial environments.")))), /*#__PURE__*/React.createElement("section", {
    id: "why",
    className: "cream"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sh rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kick"
  }, "Why Choose Shemrock"), /*#__PURE__*/React.createElement("h2", null, "Why International Buyers Work With Us"), /*#__PURE__*/React.createElement("div", {
    className: "rule"
  })), /*#__PURE__*/React.createElement("div", {
    className: "why"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wc rv"
  }, /*#__PURE__*/React.createElement("em", null, "01"), /*#__PURE__*/React.createElement("h3", null, "Established Manufacturing Experience"), /*#__PURE__*/React.createElement("p", null, "Manufacturing and export experience dating back to 2009.")), /*#__PURE__*/React.createElement("div", {
    className: "wc rv"
  }, /*#__PURE__*/React.createElement("em", null, "02"), /*#__PURE__*/React.createElement("h3", null, "International Export Experience"), /*#__PURE__*/React.createElement("p", null, "Supplying safety footwear to buyers across the Middle East, Africa, Europe and Asia.")), /*#__PURE__*/React.createElement("div", {
    className: "wc rv"
  }, /*#__PURE__*/React.createElement("em", null, "03"), /*#__PURE__*/React.createElement("h3", null, "OEM & Private Label Manufacturing"), /*#__PURE__*/React.createElement("p", null, "Manufacturing solutions developed around buyer specifications and private-label requirements.")), /*#__PURE__*/React.createElement("div", {
    className: "wc rv"
  }, /*#__PURE__*/React.createElement("em", null, "04"), /*#__PURE__*/React.createElement("h3", null, "Customised Product Development"), /*#__PURE__*/React.createElement("p", null, "Custom shoe designs, colours and specifications based on buyer requirements.")), /*#__PURE__*/React.createElement("div", {
    className: "wc rv"
  }, /*#__PURE__*/React.createElement("em", null, "05"), /*#__PURE__*/React.createElement("h3", null, "Large-Scale Production"), /*#__PURE__*/React.createElement("p", null, "Manufacturing capabilities designed to support high-volume requirements.")), /*#__PURE__*/React.createElement("div", {
    className: "wc rv"
  }, /*#__PURE__*/React.createElement("em", null, "06"), /*#__PURE__*/React.createElement("h3", null, "Quality-Focused Manufacturing"), /*#__PURE__*/React.createElement("p", null, "A focus on product quality, consistency and buyer requirements."))))), /*#__PURE__*/React.createElement("section", {
    id: "faq"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sh rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kick"
  }, "FAQ"), /*#__PURE__*/React.createElement("h2", null, "Safety Shoe Manufacturing & Export: Your Questions"), /*#__PURE__*/React.createElement("div", {
    className: "rule"
  })), /*#__PURE__*/React.createElement("div", {
    className: "faq rv"
  }, /*#__PURE__*/React.createElement("details", null, /*#__PURE__*/React.createElement("summary", null, /*#__PURE__*/React.createElement("b", null, "01"), /*#__PURE__*/React.createElement("h3", null, "Who Is Shemrock Safety Shoes \u2013 An Industrial Safety Shoes Manufacturer in India?")), /*#__PURE__*/React.createElement("p", null, "Shemrock Safety Shoes is an Indian safety footwear manufacturer and exporter based in New Delhi, India. Established in 2009, the company specialises in manufacturing and exporting industrial safety shoes and protective footwear for domestic and international markets. With capabilities in OEM manufacturing, private-label production, customised safety shoe designs and large-scale manufacturing, Shemrock serves distributors, wholesalers, international buyers and safety footwear brands looking for an Indian manufacturing partner.")), /*#__PURE__*/React.createElement("details", null, /*#__PURE__*/React.createElement("summary", null, /*#__PURE__*/React.createElement("b", null, "02"), /*#__PURE__*/React.createElement("h3", null, "Is Shemrock a Safety Shoes Manufacturer or a Safety Shoes Exporter in India?")), /*#__PURE__*/React.createElement("p", null, "Shemrock is both a safety shoes manufacturer and an exporter in India. The company specialises in industrial safety footwear manufacturing and exports safety shoes to international buyers across the Middle East, Africa, Europe and Asia. Its capabilities include full-cycle safety footwear manufacturing, bulk production, OEM safety shoe manufacturing and private-label production according to buyer specifications.")), /*#__PURE__*/React.createElement("details", null, /*#__PURE__*/React.createElement("summary", null, /*#__PURE__*/React.createElement("b", null, "03"), /*#__PURE__*/React.createElement("h3", null, "Where Can I Find a Reliable Industrial Safety Footwear Manufacturer in India?")), /*#__PURE__*/React.createElement("p", null, "Shemrock Safety Shoes is headquartered in New Delhi, India, and has been engaged in safety footwear manufacturing and exports since 2009. The company works with international buyers, distributors, wholesalers and footwear brands seeking industrial safety shoes manufactured in India. Buyers can enquire about product specifications, customised designs, OEM manufacturing and bulk safety footwear requirements directly with Shemrock.")), /*#__PURE__*/React.createElement("details", null, /*#__PURE__*/React.createElement("summary", null, /*#__PURE__*/React.createElement("b", null, "04"), /*#__PURE__*/React.createElement("h3", null, "Does Shemrock Export Safety Shoes and Industrial Safety Footwear from India?")), /*#__PURE__*/React.createElement("p", null, "Yes. Shemrock manufactures and exports industrial safety shoes and safety footwear from India to international markets. Its export activities serve buyers across the Middle East, Africa, Europe and Asia. The company provides manufacturing and export solutions for distributors, wholesalers, international brands and businesses looking to source safety shoes from an Indian manufacturer.")), /*#__PURE__*/React.createElement("details", null, /*#__PURE__*/React.createElement("summary", null, /*#__PURE__*/React.createElement("b", null, "05"), /*#__PURE__*/React.createElement("h3", null, "Which Countries and International Markets Does Shemrock Export Safety Shoes To?")), /*#__PURE__*/React.createElement("p", null, "Shemrock Safety Shoes serves international buyers across the Middle East, Africa, Europe and Asia. As an Indian safety footwear manufacturer and exporter, the company works with international distributors, wholesalers and brands seeking industrial safety shoes and OEM manufacturing solutions. Businesses interested in importing safety shoes from India can contact Shemrock to discuss their destination market and product requirements.")), /*#__PURE__*/React.createElement("details", null, /*#__PURE__*/React.createElement("summary", null, /*#__PURE__*/React.createElement("b", null, "06"), /*#__PURE__*/React.createElement("h3", null, "Does Shemrock Offer OEM Safety Shoes Manufacturing in India?")), /*#__PURE__*/React.createElement("p", null, "Yes. Shemrock offers OEM safety shoe manufacturing for businesses and brands looking for an industrial safety footwear manufacturing partner in India. OEM production can be developed according to buyer-provided product specifications, design preferences and quality requirements. International brands, distributors and wholesalers can contact Shemrock to discuss OEM safety shoes, manufacturing requirements and bulk production enquiries.")), /*#__PURE__*/React.createElement("details", null, /*#__PURE__*/React.createElement("summary", null, /*#__PURE__*/React.createElement("b", null, "07"), /*#__PURE__*/React.createElement("h3", null, "Can Shemrock Manufacture Customised Safety Shoes and Private-Label Safety Footwear?")), /*#__PURE__*/React.createElement("p", null, "Yes. Shemrock provides customised safety footwear manufacturing and private-label production for businesses looking to develop safety shoes under their own brand. Customisation options include shoe designs, colours and product specifications based on buyer requirements. Companies seeking a customised safety shoes manufacturer or private-label safety footwear supplier in India can contact Shemrock to discuss their requirements.")), /*#__PURE__*/React.createElement("details", null, /*#__PURE__*/React.createElement("summary", null, /*#__PURE__*/React.createElement("b", null, "08"), /*#__PURE__*/React.createElement("h3", null, "Can I Source Safety Shoes in Bulk Directly from an Indian Manufacturer?")), /*#__PURE__*/React.createElement("p", null, "Yes. Shemrock offers large-scale safety footwear manufacturing and works with bulk production requirements for domestic and international buyers. Distributors, wholesalers, importers and industrial procurement businesses can enquire about bulk safety shoes, product specifications, customised designs and manufacturing requirements directly with the company. Production quantities and order details can be discussed according to individual buyer requirements.")), /*#__PURE__*/React.createElement("details", null, /*#__PURE__*/React.createElement("summary", null, /*#__PURE__*/React.createElement("b", null, "09"), /*#__PURE__*/React.createElement("h3", null, "What Types of Industrial Safety Shoes and Safety Footwear Does Shemrock Manufacture?")), /*#__PURE__*/React.createElement("p", null, "Shemrock specialises in industrial safety footwear manufacturing, with products including high-cut safety shoes. Its documented product range includes the HC-6001 High Cut Safety Shoe from the Regular Series in Black/Grey. The company also offers customised shoe designs, colours and specifications according to buyer requirements. International buyers can contact Shemrock for available safety shoe models and product details.")), /*#__PURE__*/React.createElement("details", null, /*#__PURE__*/React.createElement("summary", null, /*#__PURE__*/React.createElement("b", null, "10"), /*#__PURE__*/React.createElement("h3", null, "Does Shemrock Manufacture Steel Toe Safety Shoes in India?")), /*#__PURE__*/React.createElement("p", null, "Yes. Shemrock's HC-6001 High Cut Safety Shoe features steel-toe protection with metal toe capping. The product also includes a synthetic leather upper, 3mm EVA speed mesh in socks and acid- and oil-resistant properties. Buyers looking for steel toe safety shoes manufactured in India can contact Shemrock for product specifications, availability and bulk manufacturing enquiries.")), /*#__PURE__*/React.createElement("details", null, /*#__PURE__*/React.createElement("summary", null, /*#__PURE__*/React.createElement("b", null, "11"), /*#__PURE__*/React.createElement("h3", null, "What Are the Specifications of Shemrock HC-6001 High Cut Safety Shoes?")), /*#__PURE__*/React.createElement("p", null, "The Shemrock HC-6001 High Cut Safety Shoe is a Black/Grey model from the Regular Series. Its documented specifications include a synthetic leather upper, 3mm EVA speed mesh in socks, metal toe capping with 2.5mm EVA PP, steel-toe protection and acid- and oil-resistant properties. The available size range is 40\u201345. Buyers and distributors interested in this industrial safety shoe can contact Shemrock for further product and order information.")), /*#__PURE__*/React.createElement("details", null, /*#__PURE__*/React.createElement("summary", null, /*#__PURE__*/React.createElement("b", null, "12"), /*#__PURE__*/React.createElement("h3", null, "How Can International Brands Find a Private-Label Safety Shoes Manufacturer in India?")), /*#__PURE__*/React.createElement("p", null, "International footwear brands looking for a private-label safety shoes manufacturer in India can connect with Shemrock Safety Shoes. Established in 2009, Shemrock offers private-label and OEM safety footwear manufacturing according to buyer specifications and quality requirements. The company also supports customised shoe designs, colours and product specifications for brands seeking an Indian safety footwear manufacturing partner.")), /*#__PURE__*/React.createElement("details", null, /*#__PURE__*/React.createElement("summary", null, /*#__PURE__*/React.createElement("b", null, "13"), /*#__PURE__*/React.createElement("h3", null, "Who Supplies Industrial Safety Shoes to International Distributors, Wholesalers and Importers?")), /*#__PURE__*/React.createElement("p", null, "Shemrock Safety Shoes is an Indian industrial safety footwear manufacturer and exporter serving international buyers across the Middle East, Africa, Europe and Asia. The company works with distributors, wholesalers, importers and international brands looking to source safety shoes from India. Its manufacturing capabilities include OEM production, private-label manufacturing, customised designs and large-scale safety footwear production.")), /*#__PURE__*/React.createElement("details", null, /*#__PURE__*/React.createElement("summary", null, /*#__PURE__*/React.createElement("b", null, "14"), /*#__PURE__*/React.createElement("h3", null, "How Can I Get a Quotation for Bulk Safety Shoes or Safety Footwear Export from India?")), /*#__PURE__*/React.createElement("p", null, "To request a quotation from Shemrock, international buyers and distributors can submit an enquiry with their company details, destination country, required safety shoe model, product specifications, preferred designs and estimated order quantity. Shemrock can then review the manufacturing and export requirements and discuss the next steps. Buyers interested in bulk safety shoes, OEM manufacturing or private-label safety footwear can contact the company directly.")), /*#__PURE__*/React.createElement("details", null, /*#__PURE__*/React.createElement("summary", null, /*#__PURE__*/React.createElement("b", null, "15"), /*#__PURE__*/React.createElement("h3", null, "Why Choose Shemrock as Your Safety Shoes Manufacturing and Export Partner in India?")), /*#__PURE__*/React.createElement("p", null, "Shemrock Safety Shoes brings manufacturing and export experience dating back to 2009, with its headquarters in New Delhi, India. The company specialises in industrial safety footwear, OEM and private-label manufacturing, large-scale production and customised shoe designs. Its international business serves buyers across the Middle East, Africa, Europe and Asia. With an in-house footwear brand, AMAZE, and experience working with multiple international brands, Shemrock offers manufacturing and export solutions for businesses seeking an Indian safety shoes manufacturing partner."))))), /*#__PURE__*/React.createElement("section", {
    id: "contact",
    className: "cream"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sh rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kick"
  }, "Get in Touch"), /*#__PURE__*/React.createElement("h2", null, "Start a Conversation"), /*#__PURE__*/React.createElement("div", {
    className: "rule"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      "marginTop": "34px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "cinfo rv"
  }, /*#__PURE__*/React.createElement("div", {
    className: "tile"
  }, /*#__PURE__*/React.createElement("span", null, "Director"), /*#__PURE__*/React.createElement("strong", null, "Prateek Jindal"), /*#__PURE__*/React.createElement("em", null, "Shemrock Safety Shoes")), /*#__PURE__*/React.createElement("div", {
    className: "tile"
  }, /*#__PURE__*/React.createElement("span", null, "Mobile"), /*#__PURE__*/React.createElement("strong", null, /*#__PURE__*/React.createElement("a", {
    href: "tel:+919999643358"
  }, "+91 99996 43358")), /*#__PURE__*/React.createElement("em", null, "Export enquiries")), /*#__PURE__*/React.createElement("div", {
    className: "tile"
  }, /*#__PURE__*/React.createElement("span", null, "Email"), /*#__PURE__*/React.createElement("strong", {
    className: "em"
  }, /*#__PURE__*/React.createElement("a", {
    href: "mailto:prateek.shemrockglobal@gmail.com"
  }, "prateek.shemrockglobal@gmail.com")), /*#__PURE__*/React.createElement("em", null, "Export enquiries")), /*#__PURE__*/React.createElement("div", {
    className: "tile"
  }, /*#__PURE__*/React.createElement("span", null, "Location"), /*#__PURE__*/React.createElement("strong", null, "New Delhi, India"), /*#__PURE__*/React.createElement("em", null, "Headquarters \xB7 Established 2009"))), /*#__PURE__*/React.createElement("form", {
    onSubmit: submit,
    "data-phone": "+91 99996 43358",
    className: "rv",
    "data-enquiry": true,
    "data-endpoint": "/api/footwear",
    action: "/api/footwear",
    method: "post"
  }, /*#__PURE__*/React.createElement("h3", null, "Send an Enquiry"), /*#__PURE__*/React.createElement("p", {
    style: {
      "fontSize": "13px",
      "color": "#666"
    }
  }, "Share quantity, specification and destination country for OEM, bulk or custom orders."), /*#__PURE__*/React.createElement("div", {
    className: "fs"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    htmlFor: "name"
  }, "Full Name"), /*#__PURE__*/React.createElement("input", {
    id: "name",
    name: "name",
    autoComplete: "name",
    required: true
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    htmlFor: "company"
  }, "Company / Brand"), /*#__PURE__*/React.createElement("input", {
    id: "company",
    name: "company",
    autoComplete: "organization"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    htmlFor: "country"
  }, "Country"), /*#__PURE__*/React.createElement("input", {
    id: "country",
    name: "country",
    autoComplete: "country-name",
    required: true
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    htmlFor: "email"
  }, "Email Address"), /*#__PURE__*/React.createElement("input", {
    id: "email",
    name: "email",
    type: "email",
    autoComplete: "email",
    required: true
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    htmlFor: "phone"
  }, "Phone Number"), /*#__PURE__*/React.createElement("input", {
    id: "phone",
    name: "phone",
    type: "tel",
    autoComplete: "tel"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    htmlFor: "etype"
  }, "Enquiry Type"), /*#__PURE__*/React.createElement("select", {
    id: "etype",
    name: "enquiry_type"
  }, /*#__PURE__*/React.createElement("option", null, "Bulk Order Enquiry"), /*#__PURE__*/React.createElement("option", null, "OEM / Private Label"), /*#__PURE__*/React.createElement("option", null, "Custom Design Development"), /*#__PURE__*/React.createElement("option", null, "General Enquiry"))), /*#__PURE__*/React.createElement("div", {
    className: "full"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "product"
  }, "Product / Requirement"), /*#__PURE__*/React.createElement("input", {
    id: "product",
    name: "product",
    placeholder: "e.g. HC-6001 High Cut, custom design"
  })), /*#__PURE__*/React.createElement("div", {
    className: "full"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "message"
  }, "Message"), /*#__PURE__*/React.createElement("textarea", {
    id: "message",
    name: "message",
    required: true,
    placeholder: "Quantity, specification, destination country..."
  }))), /*#__PURE__*/React.createElement("div", {
    className: "hp",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("input", {
    name: "website",
    tabIndex: "-1",
    autoComplete: "off"
  })), /*#__PURE__*/React.createElement(EnquiryActions, null), /*#__PURE__*/React.createElement("div", {
    className: "note",
    role: "status",
    "aria-live": "polite"
  })))))), /*#__PURE__*/React.createElement("main", {
    id: "view-explore",
    hidden: page !== "explore"
  }, /*#__PURE__*/React.createElement("span", {
    id: "explore"
  }), /*#__PURE__*/React.createElement("div", {
    className: "crumb"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("a", {
    href: "#home"
  }, "Home"), " \u203A Explore")), /*#__PURE__*/React.createElement("section", {
    className: "hero sm"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "tag"
  }, "\u25A0 Explore \u25A0"), /*#__PURE__*/React.createElement("h1", null, "Explore Our ", /*#__PURE__*/React.createElement("span", null, "Industrial Safety Shoe"), " Range"), /*#__PURE__*/React.createElement("p", {
    className: "sub"
  }, "Three models of industrial safety footwear, manufactured and exported from India. Available as standard models or developed to your specification for OEM and private-label programmes."))), /*#__PURE__*/React.createElement("section", {
    id: "explore-range"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container wide"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sh rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kick"
  }, "The Range"), /*#__PURE__*/React.createElement("h2", null, "Industrial Safety Footwear Models"), /*#__PURE__*/React.createElement("div", {
    className: "rule"
  })), /*#__PURE__*/React.createElement("p", {
    className: "lead rv"
  }, "Each model is shown from several angles. Select a thumbnail to view the toe cap, the lacing and branding, and the sole and heel."), /*#__PURE__*/React.createElement("div", {
    style: {
      "marginTop": "34px"
    }
  }, /*#__PURE__*/React.createElement("article", {
    className: "feat prow rv"
  }, /*#__PURE__*/React.createElement(Gallery, {
    alt: "HC-6001 high cut steel toe safety shoe in black leather with amaze branding",
    photos: [["images/shoe-0.webp", "images/shoe-6.webp", "Full view"], ["images/shoe-3.webp", "images/shoe-7.webp", "Toe cap detail"], ["images/shoe-4.webp", "images/shoe-8.webp", "Lacing and branding detail"], ["images/shoe-5.webp", "images/shoe-9.webp", "Sole and heel detail"]]
  }), /*#__PURE__*/React.createElement("div", {
    className: "fbody"
  }, /*#__PURE__*/React.createElement("span", {
    className: "code"
  }, "MODEL 01 \xB7 HC-6001"), /*#__PURE__*/React.createElement("h3", null, "High Cut Safety Shoe"), /*#__PURE__*/React.createElement("p", {
    className: "series"
  }, "Regular Series \xB7 Black/Grey"), /*#__PURE__*/React.createElement("ul", {
    className: "specs"
  }, /*#__PURE__*/React.createElement("li", null, "Synthetic leather upper"), /*#__PURE__*/React.createElement("li", null, "3mm EVA speed mesh in socks"), /*#__PURE__*/React.createElement("li", null, "Metal toe capping with 2.5mm EVA PP"), /*#__PURE__*/React.createElement("li", null, "Steel toe \xB7 acid & oil resistant"), /*#__PURE__*/React.createElement("li", null, "Size range: 40\u201345")), /*#__PURE__*/React.createElement("a", {
    className: "btn",
    href: "#contact",
    "data-product": "HC-6001 High Cut Safety Shoe - Black/Grey",
    style: {
      "alignSelf": "flexStart"
    }
  }, "Enquire about HC-6001"))), /*#__PURE__*/React.createElement("article", {
    className: "feat prow rv"
  }, /*#__PURE__*/React.createElement(Gallery, {
    alt: "LC-1001 low cut safety shoe in black with grey stitching and FR safety shoes label",
    photos: [["images/shoe-1.webp", "images/shoe-13.webp", "Full view"], ["images/shoe-10.webp", "images/shoe-14.webp", "Toe cap detail"], ["images/shoe-11.webp", "images/shoe-15.webp", "Lacing and branding detail"], ["images/shoe-12.webp", "images/shoe-16.webp", "Sole and heel detail"]]
  }), /*#__PURE__*/React.createElement("div", {
    className: "fbody"
  }, /*#__PURE__*/React.createElement("span", {
    className: "code"
  }, "MODEL 02 \xB7 LC-1001"), /*#__PURE__*/React.createElement("h3", null, "Low Cut Safety Shoe"), /*#__PURE__*/React.createElement("p", {
    className: "series"
  }, "Spider Pro Series \xB7 Black"), /*#__PURE__*/React.createElement("ul", {
    className: "specs"
  }, /*#__PURE__*/React.createElement("li", null, "Synthetic leather upper"), /*#__PURE__*/React.createElement("li", null, "2mm air mesh, 3mm foam lining"), /*#__PURE__*/React.createElement("li", null, "Metal toe capping with 2.5mm EVA PP"), /*#__PURE__*/React.createElement("li", null, "Size range: 40\u201346"), /*#__PURE__*/React.createElement("li", null, "Steel toe \xB7 anti-slip sole")), /*#__PURE__*/React.createElement("a", {
    className: "btn",
    href: "#contact",
    "data-product": "LC-1001 Low Cut Safety Shoe - Black",
    style: {
      "alignSelf": "flexStart"
    }
  }, "Enquire about LC-1001"))), /*#__PURE__*/React.createElement("article", {
    className: "feat prow rv"
  }, /*#__PURE__*/React.createElement(Gallery, {
    alt: "LC-1001 low cut safety shoe in brown suede-look upper with black toe cap and FR safety shoes label",
    photos: [["images/shoe-2.webp", "images/shoe-20.webp", "Full view"], ["images/shoe-17.webp", "images/shoe-21.webp", "Toe cap detail"], ["images/shoe-18.webp", "images/shoe-22.webp", "Lacing and branding detail"], ["images/shoe-19.webp", "images/shoe-23.webp", "Sole and heel detail"]]
  }), /*#__PURE__*/React.createElement("div", {
    className: "fbody"
  }, /*#__PURE__*/React.createElement("span", {
    className: "code"
  }, "MODEL 03 \xB7 LC-1001"), /*#__PURE__*/React.createElement("h3", null, "Low Cut Safety Shoe"), /*#__PURE__*/React.createElement("p", {
    className: "series"
  }, "Spider Pro Series \xB7 Brown/Black"), /*#__PURE__*/React.createElement("ul", {
    className: "specs"
  }, /*#__PURE__*/React.createElement("li", null, "Synthetic leather upper"), /*#__PURE__*/React.createElement("li", null, "2mm air mesh, 3mm foam lining"), /*#__PURE__*/React.createElement("li", null, "Metal toe capping with 2.5mm EVA PP"), /*#__PURE__*/React.createElement("li", null, "Size range: 40\u201346"), /*#__PURE__*/React.createElement("li", null, "Oil & acid resistant")), /*#__PURE__*/React.createElement("a", {
    className: "btn",
    href: "#contact",
    "data-product": "LC-1001 Low Cut Safety Shoe - Brown/Black",
    style: {
      "alignSelf": "flexStart"
    }
  }, "Enquire about LC-1001")))))), /*#__PURE__*/React.createElement("section", {
    id: "explore-custom",
    className: "cream"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sh rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kick"
  }, "Made to Your Specification"), /*#__PURE__*/React.createElement("h2", null, "Customisation, OEM & Private Label"), /*#__PURE__*/React.createElement("div", {
    className: "rule"
  })), /*#__PURE__*/React.createElement("div", {
    className: "caps"
  }, /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "01"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "Custom Designs"), /*#__PURE__*/React.createElement("p", null, "Shoe designs developed around your product brief."))), /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "02"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "Colours"), /*#__PURE__*/React.createElement("p", null, "Colour options chosen to suit your market and your brand."))), /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "03"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "Specifications"), /*#__PURE__*/React.createElement("p", null, "Product specifications defined according to buyer requirements."))), /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "04"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "OEM & Private Label"), /*#__PURE__*/React.createElement("p", null, "Manufacturing for safety footwear brands under their own label.")))))), /*#__PURE__*/React.createElement("section", {
    className: "dark"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sh rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kick"
  }, "How to Enquire"), /*#__PURE__*/React.createElement("h2", null, "From Requirement to Order"), /*#__PURE__*/React.createElement("div", {
    className: "rule"
  })), /*#__PURE__*/React.createElement("div", {
    className: "steps rv"
  }, /*#__PURE__*/React.createElement("div", {
    className: "st"
  }, /*#__PURE__*/React.createElement("b", null, "01"), /*#__PURE__*/React.createElement("h3", null, "Share Your Requirement"), /*#__PURE__*/React.createElement("p", null, "Model, estimated quantity and destination country.")), /*#__PURE__*/React.createElement("div", {
    className: "st"
  }, /*#__PURE__*/React.createElement("b", null, "02"), /*#__PURE__*/React.createElement("h3", null, "Requirement Review"), /*#__PURE__*/React.createElement("p", null, "Our team reviews your manufacturing and export requirements.")), /*#__PURE__*/React.createElement("div", {
    className: "st"
  }, /*#__PURE__*/React.createElement("b", null, "03"), /*#__PURE__*/React.createElement("h3", null, "Specifications & Design"), /*#__PURE__*/React.createElement("p", null, "Specifications, designs and colours are discussed to match your needs.")), /*#__PURE__*/React.createElement("div", {
    className: "st"
  }, /*#__PURE__*/React.createElement("b", null, "04"), /*#__PURE__*/React.createElement("h3", null, "Order & Next Steps"), /*#__PURE__*/React.createElement("p", null, "Order details and next steps are agreed with the team."))))), /*#__PURE__*/React.createElement("section", {
    className: "cream"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container",
    style: {
      "textAlign": "center"
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "sh rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kick"
  }, "Get in Touch"), /*#__PURE__*/React.createElement("h2", null, "Need a Model That Is Not Listed?"), /*#__PURE__*/React.createElement("div", {
    className: "rule"
  })), /*#__PURE__*/React.createElement("p", {
    className: "lead rv"
  }, "Custom designs, colours and specifications are available on request. Tell us about your requirement and our team will respond."), /*#__PURE__*/React.createElement("a", {
    className: "btn rv",
    href: "#contact"
  }, "Send an Enquiry")))), /*#__PURE__*/React.createElement("main", {
    id: "view-about",
    hidden: page !== "about"
  }, /*#__PURE__*/React.createElement("span", {
    id: "about"
  }), /*#__PURE__*/React.createElement("div", {
    className: "crumb"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("a", {
    href: "#home"
  }, "Home"), " \u203A About Us")), /*#__PURE__*/React.createElement("section", {
    className: "hero sm"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "tag"
  }, "\u25A0 About Us \xB7 Est. 2009 \u25A0"), /*#__PURE__*/React.createElement("h1", null, "Safety Footwear ", /*#__PURE__*/React.createElement("span", null, "Manufacturer & Exporter")), /*#__PURE__*/React.createElement("p", {
    className: "sub"
  }, "Shemrock Safety Shoes has manufactured and exported industrial safety footwear from New Delhi, India since 2009."))), /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sh rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kick"
  }, "Our Company"), /*#__PURE__*/React.createElement("h2", null, "Built on Manufacturing and Export"), /*#__PURE__*/React.createElement("div", {
    className: "rule"
  })), /*#__PURE__*/React.createElement("p", {
    className: "lead rv"
  }, "Established in 2009 in New Delhi, Shemrock Safety Shoes is an Indian manufacturer and exporter that specialises exclusively in industrial safety footwear for domestic and international markets."), /*#__PURE__*/React.createElement("p", {
    className: "lead rv"
  }, "We work with distributors, wholesalers, importers and private-label brands seeking a dependable safety footwear partner in India, whether from our own range or developed to their specification."), /*#__PURE__*/React.createElement("div", {
    className: "caps",
    style: {
      "marginTop": "36px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "09"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "Established"), /*#__PURE__*/React.createElement("p", null, "2009"))), /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "HQ"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "Headquarters"), /*#__PURE__*/React.createElement("p", null, "New Delhi, India"))), /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "SF"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "Specialisation"), /*#__PURE__*/React.createElement("p", null, "Industrial safety footwear"))), /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "AM"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "In-House Brand"), /*#__PURE__*/React.createElement("p", null, "AMAZE")))))), /*#__PURE__*/React.createElement("section", {
    className: "cream"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sh rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kick"
  }, "Capabilities"), /*#__PURE__*/React.createElement("h2", null, "Manufacturing & Export Capabilities"), /*#__PURE__*/React.createElement("div", {
    className: "rule"
  })), /*#__PURE__*/React.createElement("div", {
    className: "caps"
  }, /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "01"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "Safety Footwear Manufacturing"), /*#__PURE__*/React.createElement("p", null, "Industrial safety shoes manufactured for domestic and international buyers, with a focus on product quality, consistency and buyer requirements."))), /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "02"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "Export"), /*#__PURE__*/React.createElement("p", null, "Export of safety footwear to buyers across the Middle East, Africa, Europe and Asia."))), /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "03"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "OEM & Private Label"), /*#__PURE__*/React.createElement("p", null, "Manufacturing for safety footwear brands, developed around buyer specifications and private-label requirements."))), /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "04"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "Customised Development"), /*#__PURE__*/React.createElement("p", null, "Custom shoe designs, colours and specifications based on buyer requirements."))), /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "05"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "Large-Scale Production"), /*#__PURE__*/React.createElement("p", null, "Capabilities designed to support high-volume and bulk requirements."))), /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "06"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "Direct Communication"), /*#__PURE__*/React.createElement("p", null, "International buyers can discuss their requirements directly with the company\u2019s director.")))))), /*#__PURE__*/React.createElement("section", {
    className: "dark"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sh rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kick"
  }, "Export Markets"), /*#__PURE__*/React.createElement("h2", null, "Where We Supply"), /*#__PURE__*/React.createElement("div", {
    className: "rule"
  })), /*#__PURE__*/React.createElement("p", {
    className: "lead rv"
  }, "Safety footwear for distributors, wholesalers, importers and brands across four regions."), /*#__PURE__*/React.createElement("div", {
    className: "chips rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "chip"
  }, "Middle East"), /*#__PURE__*/React.createElement("span", {
    className: "chip"
  }, "Africa"), /*#__PURE__*/React.createElement("span", {
    className: "chip"
  }, "Europe"), /*#__PURE__*/React.createElement("span", {
    className: "chip"
  }, "Asia")))), /*#__PURE__*/React.createElement("section", {
    className: "dark"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sh rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kick"
  }, "Export Expertise"), /*#__PURE__*/React.createElement("h2", null, "Trusted OEM & Private-Label Partner"), /*#__PURE__*/React.createElement("div", {
    className: "rule"
  })), /*#__PURE__*/React.createElement("p", {
    className: "lead rv"
  }, "We manufacture for multiple international brands, with experience in export packaging and documentation for distributors, wholesalers and brands."), /*#__PURE__*/React.createElement("div", {
    className: "chips rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "chip"
  }, "Alraha"), /*#__PURE__*/React.createElement("span", {
    className: "chip"
  }, "Al-Forat"), /*#__PURE__*/React.createElement("span", {
    className: "chip"
  }, "Aladin"), /*#__PURE__*/React.createElement("span", {
    className: "chip"
  }, "Big Boss"), /*#__PURE__*/React.createElement("span", {
    className: "chip"
  }, "FR"), /*#__PURE__*/React.createElement("span", {
    className: "chip"
  }, "SS"), /*#__PURE__*/React.createElement("span", {
    className: "chip"
  }, "+ More")), /*#__PURE__*/React.createElement("div", {
    className: "amaze rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kick"
  }, "\u25A0 Our In-House Brand \u25A0"), /*#__PURE__*/React.createElement("b", null, "AMAZE"), /*#__PURE__*/React.createElement("p", null, "Our in-house brand reflects our commitment to innovation, safety and modern design for demanding industrial environments.")))), /*#__PURE__*/React.createElement("section", {
    className: "cream"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sh rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kick"
  }, "Why Choose Shemrock"), /*#__PURE__*/React.createElement("h2", null, "Why International Buyers Work With Us"), /*#__PURE__*/React.createElement("div", {
    className: "rule"
  })), /*#__PURE__*/React.createElement("div", {
    className: "why"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wc rv"
  }, /*#__PURE__*/React.createElement("em", null, "01"), /*#__PURE__*/React.createElement("h3", null, "Established Manufacturing Experience"), /*#__PURE__*/React.createElement("p", null, "Manufacturing and export experience dating back to 2009.")), /*#__PURE__*/React.createElement("div", {
    className: "wc rv"
  }, /*#__PURE__*/React.createElement("em", null, "02"), /*#__PURE__*/React.createElement("h3", null, "International Export Experience"), /*#__PURE__*/React.createElement("p", null, "Supplying safety footwear to buyers across the Middle East, Africa, Europe and Asia.")), /*#__PURE__*/React.createElement("div", {
    className: "wc rv"
  }, /*#__PURE__*/React.createElement("em", null, "03"), /*#__PURE__*/React.createElement("h3", null, "OEM & Private Label Manufacturing"), /*#__PURE__*/React.createElement("p", null, "Manufacturing solutions developed around buyer specifications and private-label requirements.")), /*#__PURE__*/React.createElement("div", {
    className: "wc rv"
  }, /*#__PURE__*/React.createElement("em", null, "04"), /*#__PURE__*/React.createElement("h3", null, "Customised Product Development"), /*#__PURE__*/React.createElement("p", null, "Custom shoe designs, colours and specifications based on buyer requirements.")), /*#__PURE__*/React.createElement("div", {
    className: "wc rv"
  }, /*#__PURE__*/React.createElement("em", null, "05"), /*#__PURE__*/React.createElement("h3", null, "Large-Scale Production"), /*#__PURE__*/React.createElement("p", null, "Manufacturing capabilities designed to support high-volume requirements.")), /*#__PURE__*/React.createElement("div", {
    className: "wc rv"
  }, /*#__PURE__*/React.createElement("em", null, "06"), /*#__PURE__*/React.createElement("h3", null, "Quality-Focused Manufacturing"), /*#__PURE__*/React.createElement("p", null, "A focus on product quality, consistency and buyer requirements."))))), /*#__PURE__*/React.createElement("section", {
    className: "cream"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container",
    style: {
      "textAlign": "center"
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "sh rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kick"
  }, "Get in Touch"), /*#__PURE__*/React.createElement("h2", null, "Start a Conversation"), /*#__PURE__*/React.createElement("div", {
    className: "rule"
  })), /*#__PURE__*/React.createElement("p", {
    className: "lead rv"
  }, "Share your quantity, specification and destination country and we will take it from there."), /*#__PURE__*/React.createElement("a", {
    className: "btn rv",
    href: "#contact"
  }, "Send an Enquiry")))), /*#__PURE__*/React.createElement("main", {
    id: "view-import",
    hidden: page !== "import"
  }, /*#__PURE__*/React.createElement("span", {
    id: "import"
  }), /*#__PURE__*/React.createElement("div", {
    className: "crumb"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("a", {
    href: "#home"
  }, "Home"), " \u203A Import")), /*#__PURE__*/React.createElement("section", {
    className: "hero"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "tag"
  }, "\u25A0 Shemrock Global \xB7 Est. 2013 \u25A0"), /*#__PURE__*/React.createElement("h1", null, "Non-Ferrous Metal Scrap ", /*#__PURE__*/React.createElement("span", null, "Import & Trading")), /*#__PURE__*/React.createElement("p", {
    className: "sub"
  }, "Shemrock Global is a New Delhi-based trading company established in 2013, specialising in the international sourcing, import, sorting and supply of non-ferrous metal scrap."), /*#__PURE__*/React.createElement("div", {
    className: "btns"
  }, /*#__PURE__*/React.createElement("a", {
    className: "btn",
    href: "#import-contact"
  }, "Make an Enquiry"), /*#__PURE__*/React.createElement("a", {
    className: "btn ghost",
    href: "#import-materials"
  }, "Explore Materials")))), /*#__PURE__*/React.createElement("section", null, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sh rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kick"
  }, "Introduction"), /*#__PURE__*/React.createElement("h2", null, "A Separate Sister Business"), /*#__PURE__*/React.createElement("div", {
    className: "rule"
  })), /*#__PURE__*/React.createElement("div", {
    className: "sep rv"
  }, /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("strong", null, "Please note:"), " Shemrock Global is a separate business from Shemrock Safety Shoes. Shemrock Safety Shoes manufactures and exports safety footwear; Shemrock Global imports and trades industrial metal scrap.")), /*#__PURE__*/React.createElement("p", {
    className: "lead rv"
  }, "Shemrock Global was established in 2013 in New Delhi as a trading house focused on non-ferrous metal scrap. Over the years the company has grown steadily, building a strong network of international suppliers and an established customer base of domestic and overseas buyers."), /*#__PURE__*/React.createElement("p", {
    className: "lead rv"
  }, "Our business is straightforward: we source non-ferrous scrap from verified suppliers abroad, bring it to our Delhi facility, sort it by grade, and supply it to smelters, refiners and secondary processors. Over more than a decade we have built our reputation on honest dealing, consistent quality and on-time delivery."), /*#__PURE__*/React.createElement("div", {
    className: "caps",
    style: {
      "marginTop": "36px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "HQ"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "Headquarters"), /*#__PURE__*/React.createElement("p", null, "New Delhi, India"))), /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "13"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "Year Established"), /*#__PURE__*/React.createElement("p", null, "2013"))), /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "NF"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "Core Business"), /*#__PURE__*/React.createElement("p", null, "Non-Ferrous Metal Scrap Trading"))), /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "IN"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "Sourcing Regions"), /*#__PURE__*/React.createElement("p", null, "USA, Europe & Middle East")))))), /*#__PURE__*/React.createElement("section", {
    id: "import-materials",
    className: "cream"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sh rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kick"
  }, "Materials"), /*#__PURE__*/React.createElement("h2", null, "Materials We Trade"), /*#__PURE__*/React.createElement("div", {
    className: "rule"
  })), /*#__PURE__*/React.createElement("p", {
    className: "lead rv"
  }, "Our trading desk deals exclusively in non-ferrous metal scrap. Ten categories are available, each sourced internationally, sorted in Delhi and supplied to processors to specification."), /*#__PURE__*/React.createElement("div", {
    className: "mg",
    style: {
      "marginTop": "34px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "wc rv"
  }, /*#__PURE__*/React.createElement("em", null, "01"), /*#__PURE__*/React.createElement("h3", null, "Aluminium Shredded (Fridge Scrap)"), /*#__PURE__*/React.createElement("p", null, "Ex-fridge and mixed aluminium shredded grades, sorted and supplied to smelter specifications.")), /*#__PURE__*/React.createElement("div", {
    className: "wc rv"
  }, /*#__PURE__*/React.createElement("em", null, "02"), /*#__PURE__*/React.createElement("h3", null, "Copper Scrap"), /*#__PURE__*/React.createElement("p", null, "Copper scrap sourced internationally, then sorted and graded in Delhi for refiners and processors.")), /*#__PURE__*/React.createElement("div", {
    className: "wc rv"
  }, /*#__PURE__*/React.createElement("em", null, "03"), /*#__PURE__*/React.createElement("h3", null, "Aluminium Scrap Tread"), /*#__PURE__*/React.createElement("p", null, "Aluminium tread scrap, sorted and supplied in consistent loads.")), /*#__PURE__*/React.createElement("div", {
    className: "wc rv"
  }, /*#__PURE__*/React.createElement("em", null, "04"), /*#__PURE__*/React.createElement("h3", null, "Stainless Steel Scrap"), /*#__PURE__*/React.createElement("p", null, "Stainless steel scrap including Zurik grades, supplied to stainless mills and processors.")), /*#__PURE__*/React.createElement("div", {
    className: "wc rv"
  }, /*#__PURE__*/React.createElement("em", null, "05"), /*#__PURE__*/React.createElement("h3", null, "Aluminium Scrap Taint Tabor"), /*#__PURE__*/React.createElement("p", null, "Standard industry grades supplied to secondary aluminium processors.")), /*#__PURE__*/React.createElement("div", {
    className: "wc rv"
  }, /*#__PURE__*/React.createElement("em", null, "06"), /*#__PURE__*/React.createElement("h3", null, "Zinc Scrap"), /*#__PURE__*/React.createElement("p", null, "Zinc scrap for secondary smelting and die-casting applications.")), /*#__PURE__*/React.createElement("div", {
    className: "wc rv"
  }, /*#__PURE__*/React.createElement("em", null, "07"), /*#__PURE__*/React.createElement("h3", null, "Aluminium Extrusion Scrap (6063)"), /*#__PURE__*/React.createElement("p", null, "6063-series aluminium extrusion scrap, imported and supplied to secondary aluminium processors.")), /*#__PURE__*/React.createElement("div", {
    className: "wc rv"
  }, /*#__PURE__*/React.createElement("em", null, "08"), /*#__PURE__*/React.createElement("h3", null, "Brass Scrap"), /*#__PURE__*/React.createElement("p", null, "Imported brass scrap, sorted and graded in Delhi for supply to processors.")), /*#__PURE__*/React.createElement("div", {
    className: "wc rv"
  }, /*#__PURE__*/React.createElement("em", null, "09"), /*#__PURE__*/React.createElement("h3", null, "Aluminium Ingots (98% Purity)"), /*#__PURE__*/React.createElement("p", null, "Imported aluminium ingots of 98% purity.")), /*#__PURE__*/React.createElement("div", {
    className: "wc rv"
  }, /*#__PURE__*/React.createElement("em", null, "10"), /*#__PURE__*/React.createElement("h3", null, "Custom Grades on Request"), /*#__PURE__*/React.createElement("p", null, "Additional non-ferrous grades sourced to buyer requirements, subject to availability."))))), /*#__PURE__*/React.createElement("section", {
    className: "dark"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sh rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kick"
  }, "International Sourcing"), /*#__PURE__*/React.createElement("h2", null, "Where We Source"), /*#__PURE__*/React.createElement("div", {
    className: "rule"
  })), /*#__PURE__*/React.createElement("p", {
    className: "lead rv"
  }, "Material is sourced from verified suppliers in the USA, Europe and the Middle East, giving us established relationships across three regions."), /*#__PURE__*/React.createElement("div", {
    className: "chips rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "chip"
  }, "USA"), /*#__PURE__*/React.createElement("span", {
    className: "chip"
  }, "Europe"), /*#__PURE__*/React.createElement("span", {
    className: "chip"
  }, "Middle East")))), /*#__PURE__*/React.createElement("section", {
    id: "import-process",
    className: "dark",
    style: {
      "borderTop": "1px solid #2a2a2a"
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sh rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kick"
  }, "Our Process"), /*#__PURE__*/React.createElement("h2", null, "From Supplier to Smelter"), /*#__PURE__*/React.createElement("div", {
    className: "rule"
  })), /*#__PURE__*/React.createElement("p", {
    className: "lead rv"
  }, "A straightforward four-step flow from international supplier to final buyer."), /*#__PURE__*/React.createElement("div", {
    className: "steps rv",
    style: {
      "marginTop": "30px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "st"
  }, /*#__PURE__*/React.createElement("b", null, "01"), /*#__PURE__*/React.createElement("h3", null, "Source"), /*#__PURE__*/React.createElement("p", null, "Verified international suppliers across the USA, Europe and the Middle East.")), /*#__PURE__*/React.createElement("div", {
    className: "st"
  }, /*#__PURE__*/React.createElement("b", null, "02"), /*#__PURE__*/React.createElement("h3", null, "Import"), /*#__PURE__*/React.createElement("p", null, "Container shipments brought into India with full documentation.")), /*#__PURE__*/React.createElement("div", {
    className: "st"
  }, /*#__PURE__*/React.createElement("b", null, "03"), /*#__PURE__*/React.createElement("h3", null, "Sort"), /*#__PURE__*/React.createElement("p", null, "Material graded and sorted at our Delhi facility to buyer specification.")), /*#__PURE__*/React.createElement("div", {
    className: "st"
  }, /*#__PURE__*/React.createElement("b", null, "04"), /*#__PURE__*/React.createElement("h3", null, "Supply"), /*#__PURE__*/React.createElement("p", null, "Delivered to smelters, refiners and secondary processors on an agreed schedule."))))), /*#__PURE__*/React.createElement("section", {
    id: "import-why"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sh rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kick"
  }, "Why Shemrock Global"), /*#__PURE__*/React.createElement("h2", null, "Why Work With Shemrock Global"), /*#__PURE__*/React.createElement("div", {
    className: "rule"
  })), /*#__PURE__*/React.createElement("p", {
    className: "lead rv"
  }, "For more than a decade we have built our business on a few simple commitments that our suppliers and buyers rely on."), /*#__PURE__*/React.createElement("div", {
    className: "caps",
    style: {
      "marginTop": "34px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "01"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "Experience since 2013"), /*#__PURE__*/React.createElement("p", null, "More than a decade of active trading, with established supplier and customer relationships across three regions."))), /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "02"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "International sourcing network"), /*#__PURE__*/React.createElement("p", null, "Verified suppliers in the USA, Europe and the Middle East."))), /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "03"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "Sorting and grading"), /*#__PURE__*/React.createElement("p", null, "Material sorting carried out at our facility before every dispatch, for consistent grades."))), /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "04"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "On-time delivery"), /*#__PURE__*/React.createElement("p", null, "Shipments dispatched per agreed schedules with complete documentation."))), /*#__PURE__*/React.createElement("div", {
    className: "cap rv"
  }, /*#__PURE__*/React.createElement("b", null, "05"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "Transparent dealing"), /*#__PURE__*/React.createElement("p", null, "Clear terms, clear pricing and clear communication before, during and after the transaction.")))))), /*#__PURE__*/React.createElement("section", {
    id: "import-contact",
    className: "cream"
  }, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("div", {
    className: "sh rv"
  }, /*#__PURE__*/React.createElement("span", {
    className: "kick"
  }, "Contact / Enquiry"), /*#__PURE__*/React.createElement("h2", null, "Enquire About Metal Scrap Supply or Purchase"), /*#__PURE__*/React.createElement("div", {
    className: "rule"
  })), /*#__PURE__*/React.createElement("p", {
    className: "lead rv"
  }, "For enquiries on non-ferrous metal scrap trading, supply or purchase, please reach out directly."), /*#__PURE__*/React.createElement("div", {
    style: {
      "marginTop": "34px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "cinfo rv"
  }, /*#__PURE__*/React.createElement("div", {
    className: "tile"
  }, /*#__PURE__*/React.createElement("span", null, "Director"), /*#__PURE__*/React.createElement("strong", null, "Prateek Jindal"), /*#__PURE__*/React.createElement("em", null, "Shemrock Global")), /*#__PURE__*/React.createElement("div", {
    className: "tile"
  }, /*#__PURE__*/React.createElement("span", null, "Mobile"), /*#__PURE__*/React.createElement("strong", null, /*#__PURE__*/React.createElement("a", {
    href: "tel:+919811043358"
  }, "+91 98110 43358")), /*#__PURE__*/React.createElement("em", null, "Import enquiries")), /*#__PURE__*/React.createElement("div", {
    className: "tile"
  }, /*#__PURE__*/React.createElement("span", null, "Email"), /*#__PURE__*/React.createElement("strong", {
    className: "em"
  }, /*#__PURE__*/React.createElement("a", {
    href: "mailto:Prateek@shemrockglobal.com"
  }, "Prateek@shemrockglobal.com")), /*#__PURE__*/React.createElement("em", null, "Import enquiries")), /*#__PURE__*/React.createElement("div", {
    className: "tile"
  }, /*#__PURE__*/React.createElement("span", null, "Location"), /*#__PURE__*/React.createElement("strong", null, "New Delhi, India"), /*#__PURE__*/React.createElement("em", null, "Headquarters \xB7 Established 2013"))), /*#__PURE__*/React.createElement("form", {
    onSubmit: submit,
    "data-phone": "+91 98110 43358",
    className: "rv",
    "data-enquiry": true,
    "data-endpoint": "/api/metals",
    action: "/api/metals",
    method: "post"
  }, /*#__PURE__*/React.createElement("h3", null, "Send an Enquiry"), /*#__PURE__*/React.createElement("div", {
    className: "fs"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    htmlFor: "g-name"
  }, "Your Name"), /*#__PURE__*/React.createElement("input", {
    id: "g-name",
    name: "name",
    autoComplete: "name",
    required: true
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    htmlFor: "g-company"
  }, "Company Name"), /*#__PURE__*/React.createElement("input", {
    id: "g-company",
    name: "company",
    autoComplete: "organization"
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    htmlFor: "g-email"
  }, "Email Address"), /*#__PURE__*/React.createElement("input", {
    id: "g-email",
    name: "email",
    type: "email",
    autoComplete: "email",
    required: true
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("label", {
    htmlFor: "g-phone"
  }, "Phone Number"), /*#__PURE__*/React.createElement("input", {
    id: "g-phone",
    name: "phone",
    type: "tel",
    autoComplete: "tel"
  })), /*#__PURE__*/React.createElement("div", {
    className: "full"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "g-mat"
  }, "Material of Interest"), /*#__PURE__*/React.createElement("select", {
    id: "g-mat",
    name: "material"
  }, /*#__PURE__*/React.createElement("option", null, "Aluminium Shredded (Fridge Scrap)"), /*#__PURE__*/React.createElement("option", null, "Copper Scrap"), /*#__PURE__*/React.createElement("option", null, "Aluminium Scrap Tread"), /*#__PURE__*/React.createElement("option", null, "Stainless Steel Scrap"), /*#__PURE__*/React.createElement("option", null, "Aluminium Scrap Taint Tabor"), /*#__PURE__*/React.createElement("option", null, "Aluminium Extrusion Scrap (6063)"), /*#__PURE__*/React.createElement("option", null, "Brass Scrap"), /*#__PURE__*/React.createElement("option", null, "Aluminium Ingots (98% Purity)"), /*#__PURE__*/React.createElement("option", null, "Zinc Scrap"), /*#__PURE__*/React.createElement("option", null, "Custom Grades"), /*#__PURE__*/React.createElement("option", null, "General Enquiry"))), /*#__PURE__*/React.createElement("div", {
    className: "full"
  }, /*#__PURE__*/React.createElement("label", {
    htmlFor: "g-msg"
  }, "Your Message"), /*#__PURE__*/React.createElement("textarea", {
    id: "g-msg",
    name: "message",
    required: true
  }))), /*#__PURE__*/React.createElement("div", {
    className: "hp",
    "aria-hidden": "true"
  }, /*#__PURE__*/React.createElement("input", {
    name: "website",
    tabIndex: "-1",
    autoComplete: "off"
  })), /*#__PURE__*/React.createElement(EnquiryActions, null), /*#__PURE__*/React.createElement("div", {
    className: "note",
    role: "status",
    "aria-live": "polite"
  })))))), /*#__PURE__*/React.createElement("footer", null, /*#__PURE__*/React.createElement("div", {
    className: "container"
  }, /*#__PURE__*/React.createElement("p", {
    style: {
      "color": "#fff",
      "fontSize": "22px",
      "fontWeight": "900",
      "letterSpacing": "3px"
    }
  }, "SHEMROCK ", /*#__PURE__*/React.createElement("span", {
    style: {
      "color": "#ff6b1a"
    }
  }, "SAFETY SHOES")), /*#__PURE__*/React.createElement("p", null, "Industrial safety footwear manufacturer & exporter \xB7 Est. 2009 \xB7 New Delhi, India"), /*#__PURE__*/React.createElement("div", {
    className: "fl"
  }, /*#__PURE__*/React.createElement("a", {
    href: "#home"
  }, "Home"), /*#__PURE__*/React.createElement("a", {
    href: "#explore"
  }, "Explore Safety Shoes"), /*#__PURE__*/React.createElement("a", {
    href: "#about"
  }, "About Us"), /*#__PURE__*/React.createElement("a", {
    href: "#import"
  }, "Import"), /*#__PURE__*/React.createElement("a", {
    href: "#contact"
  }, "Contact")), /*#__PURE__*/React.createElement("p", {
    id: "fcontact"
  }, "Prateek Jindal, Director \xB7 ", /*#__PURE__*/React.createElement("a", {
    href: "tel:" + phone.replaceAll(" ", "")
  }, phone), " \xB7 ", /*#__PURE__*/React.createElement("a", {
    href: "mailto:" + email
  }, email)), /*#__PURE__*/React.createElement("p", null, "\xA9 2026 Shemrock Safety Shoes. All rights reserved."))));
}
ReactDOM.createRoot(document.getElementById('root')).render(/*#__PURE__*/React.createElement(App, null));