import {useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {BrowserRouter,Routes,Route,Link,Navigate,useParams,useLocation} from 'react-router-dom'
import {motion,MotionConfig} from 'framer-motion'
import {api} from './api'
import './style.css'
const wa=t=>'https://wa.me/917448432553?text='+encodeURIComponent(t)

function Card({p}){return <article><Link to={'/products/'+p.id}>{p.image?<img className="ph" src={'/uploads/'+p.image} alt={p.name} loading="lazy"/>:<div className="ph">Photo coming soon</div>}<h3>{p.name}</h3></Link><p>{p.category}, {p.availability}{p.price!=null&&', ₹'+p.price}</p></article>}

function Catalogue({S}){
  const [q,setQ]=useState(''),[cat,setCat]=useState(''),[sort,setSort]=useState('')
  const list=S.products.filter(p=>p.name.toLowerCase().includes(q.toLowerCase())&&(!cat||p.category_id==cat))
  if(sort) list.sort((a,b)=>sort==='up'?(a.price??1e9)-(b.price??1e9):(b.price??-1)-(a.price??-1))
  return <section><h2>Products</h2><div className="tools">
    <input type="search" aria-label="Search products" placeholder="Search products" value={q} onChange={e=>setQ(e.target.value)}/>
    <select aria-label="Category" value={cat} onChange={e=>setCat(e.target.value)}><option value="">All categories</option>{S.categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
    <select aria-label="Sort" value={sort} onChange={e=>setSort(e.target.value)}><option value="">Newest</option><option value="up">Price: low to high</option><option value="down">Price: high to low</option></select>
  </div><div className="grid">{list.map(p=><Card key={p.id} p={p}/>)}</div>{!list.length&&<p>No products match. <Link to="/custom">Send a custom enquiry.</Link></p>}</section>
}

function Product({S}){
  const {id}=useParams(),p=S.products.find(x=>x.id==id)
  if(!p) return <section><h2>Product not found</h2><Link to="/products">See all products</Link></section>
  return <section className="grid">{p.image?<img className="ph" src={'/uploads/'+p.image} alt={p.name}/>:<div className="ph">Photo coming soon</div>}<div><h2>{p.name}</h2><p>{p.category}, {p.availability}</p>{p.price!=null&&<h3>₹{p.price}</h3>}<p>{p.description}</p><a className="btn" href={wa('I am interested in '+p.name)}>Enquire on WhatsApp</a></div></section>
}

function Enquiry({title,kind}){
  const [msg,setMsg]=useState(''),[busy,setBusy]=useState(false)
  async function send(e){e.preventDefault();const f=e.target;setBusy(true)
    try{const r=await api('/api/enquiries',new FormData(f));f.reset();setMsg(`Enquiry ${r.ref} sent.`)}catch(x){setMsg(x.message)}setBusy(false)}
  return <section><h2>{title}</h2><form onSubmit={send}>
    <input name="name" aria-label="Name" placeholder="Name" required/><input name="phone" aria-label="WhatsApp number" placeholder="WhatsApp number" required/><input name="email" type="email" aria-label="Email" placeholder="Email"/>
    <input name="product" aria-label={kind} placeholder={kind}/><textarea name="message" rows="5" aria-label="Message" placeholder="Message" required/>
    {kind==='Product type'&&<label>Reference image<input name="image" type="file" accept="image/jpeg,image/png,image/webp"/></label>}
    <button disabled={busy}>Send enquiry</button><p role="status">{msg}</p></form></section>
}

const brandIntroduction='Born from a passion for contemporary design, creative expression and innovative materials, ZRAVE STUDIO creates distinctive acrylic, metal and interior décor products. From personalised creations and statement décor to custom-designed objects, we turn creative ideas into products that make spaces stand out.'

function SiteFooter(){
  return <footer className="zrave-footer">
    <div className="zrave-footer__inner">
      <div className="zrave-footer__brand">
        <Link className="zrave-footer__logo-link" to="/" aria-label="ZRAVE STUDIO home"><img src="/logo.jpg" alt="ZRAVE STUDIO"/></Link>
        <p className="zrave-footer__tagline">Objects. Design. Expression.</p>
      </div>
      <section className="zrave-footer__intro" aria-labelledby="zrave-footer-heading">
        <h2 id="zrave-footer-heading">WHO IS ZRAVE?</h2>
        <p>{brandIntroduction}</p>
        <Link className="zrave-footer__story" to="/about-us">Discover Our Story &rarr;</Link>
      </section>
      <nav className="zrave-footer__links" aria-label="Footer navigation">
        <h2>NAVIGATE</h2>
        <Link to="/about-us">About Us</Link>
        <Link to="/contact">Contact</Link>
        <Link to="/terms-and-conditions">Terms &amp; Conditions</Link>
        <Link to="/privacy-policy">Privacy Policy</Link>
      </nav>
      <div className="zrave-footer__connect">
        <h2>CONNECT</h2>
        <a href="mailto:zravestudio.support@gmail.com">zravestudio.support@gmail.com</a>
        <a href="https://www.instagram.com/zrave_/" target="_blank" rel="noopener noreferrer">Instagram <span aria-hidden="true">↗</span></a>
        <a href={wa('Hello ZRAVE STUDIO')} target="_blank" rel="noopener noreferrer">WhatsApp <span aria-hidden="true">↗</span></a>
      </div>
    </div>
    <div className="zrave-footer__bottom"><span>ZRAVE STUDIO</span><span>Objects. Design. Expression.</span></div>
  </footer>
}

function AboutUs(){
  return <section className="zrave-info-page">
    <img className="zrave-info-page__logo" src="/logo.jpg" alt="ZRAVE STUDIO"/>
    <p className="zrave-info-page__eyebrow">Objects. Design. Expression.</p>
    <h1>WHO IS ZRAVE?</h1>
    <p className="zrave-info-page__lead">We're ZRAVE STUDIO.</p>
    <p>A young design-driven brand with a vision to redefine the way we experience our living spaces.</p>
    <p>Rooted in contemporary aesthetics, minimalism and a touch of Y2K futurism, ZRAVE explores the possibilities of acrylic, metal and innovative design to create objects that bring personality into everyday spaces.</p>
    <p>From statement acrylic lamps and printed mirrors to minimal metal organisers, bookshelves, engraved pieces and contemporary furniture, we create products that make ordinary spaces feel a little more extraordinary.</p>
    <p>We believe your space should feel like you. Not just look good, but reflect your personality, creativity and the way you live.</p>
    <h2>MORE THAN JUST DÉCOR.</h2>
    <p>We're interested in the experience of a space.</p>
    <p>The way a mirror transforms a corner, how lighting changes the mood of a room, or how a thoughtfully designed object can bring an entire setup together.</p>
    <p>Our approach combines clean forms, functional design and futuristic aesthetics to create pieces that are as practical as they are expressive.</p>
    <p>Think minimal silhouettes, reflective surfaces, acrylic details, metallic finishes and designs that feel right at home in the future.</p>
    <h2>DESIGNED AROUND YOU.</h2>
    <p>No two spaces are exactly alike. So why should the products be?</p>
    <p>At ZRAVE STUDIO, customisation is at the heart of what we do. We work around individual ideas, preferences, dimensions, finishes and requirements to create products that feel personal.</p>
    <p>Whether it's a custom mirror, a statement lamp, an engraved metal piece or something entirely out of the box, we believe good design should leave room for individuality.</p>
    <p>Every creation begins with an idea and takes shape around the person it's made for.</p>
    <h2>A NEW WAY TO EXPERIENCE YOUR SPACE.</h2>
    <p>We're building ZRAVE with a bigger vision in mind.</p>
    <p>A future where living spaces are more than just rooms filled with furniture and décor. They're personal environments shaped by creativity, functionality and design.</p>
    <p>We're constantly exploring new materials, experimenting with fresh concepts and finding new ways to bring ideas to life.</p>
    <p>We're still growing, still creating and just getting started.</p>
    <p><strong>ZRAVE STUDIO isn't just about decorating spaces. It's about creating an experience, one object at a time.</strong></p>
    <p>Welcome to a different perspective on living.</p>
    <Link className="zrave-info-page__back" to="/">&larr; Back to Home</Link>
  </section>
}

function TermsAndConditions(){
  return <section className="zrave-info-page zrave-info-page--legal">
    <p className="zrave-info-page__eyebrow">ZRAVE STUDIO</p><h1>Terms &amp; Conditions</h1>
    <p><strong>Last Updated: 1 January 2027</strong></p>
    <p>Welcome to ZRAVE STUDIO. By accessing our website or placing an order, you agree to the following Terms &amp; Conditions. Please read them before making a purchase.</p>
    <h2>1. PRODUCTS &amp; SERVICES</h2>
    <p>ZRAVE STUDIO offers contemporary acrylic products, metal creations, furniture, personalised products and living-space décor.</p>
    <p>We make every effort to provide accurate product descriptions, images, dimensions and specifications. Minor variations in colours, finishes and materials may occur due to lighting, display settings and manufacturing processes.</p>
    <h2>2. CUSTOMISED ORDERS</h2>
    <ul>
      <li>Customisations are made according to the requirements provided by the customer.</li>
      <li>Customers must review and approve designs, dimensions, colours and other specifications before production.</li>
      <li>Changes after production begins may not be possible and may involve additional charges.</li>
      <li>Custom-made products are generally non-returnable and non-cancellable once production has started, except in cases of defects or errors attributable to us.</li>
    </ul>
    <h2>3. ORDERS &amp; PAYMENTS</h2>
    <ul>
      <li>Orders are confirmed after the required payment or advance payment is received and acknowledged by ZRAVE STUDIO.</li>
      <li>All prices are listed in Indian Rupees (INR), unless otherwise mentioned.</li>
      <li>Additional charges for customisation, shipping or installation will be communicated before confirmation.</li>
      <li>Online payments and Cash on Delivery (COD) may be available depending on the product and order.</li>
      <li>We reserve the right to decline orders in cases of payment issues, product unavailability or incorrect pricing.</li>
    </ul>
    <h2>4. PRODUCTION &amp; DELIVERY</h2>
    <ul>
      <li>Production and delivery timelines depend on the product, customisation and material availability.</li>
      <li>Estimated timelines will be communicated wherever possible.</li>
      <li>Customers must provide accurate delivery details and contact information.</li>
      <li>Delivery delays caused by courier services, transportation or unforeseen circumstances may occur.</li>
      <li>Separate delivery or installation arrangements may apply to larger products and furniture.</li>
    </ul>
    <h2>5. RETURNS, REFUNDS &amp; EXCHANGES</h2>
    <ul>
      <li>Customers should inspect their products upon delivery.</li>
      <li>Damaged, defective, missing or incorrect items should be reported within 48 hours with supporting photographs or videos.</li>
      <li>Returns, replacements or refunds will be considered based on the nature of the issue.</li>
      <li>Customised products are generally not eligible for returns or refunds once production has started, except where the issue is attributable to ZRAVE STUDIO.</li>
      <li>Approved refunds will be processed through the original payment method or another agreed method.</li>
    </ul>
    <p>Customer rights under applicable Indian consumer protection laws remain unaffected.</p>
    <h2>6. PRODUCT CARE</h2>
    <p>Customers are responsible for handling and maintaining products according to the care instructions provided.</p>
    <p>Acrylic, mirrors, printed surfaces and metal finishes may require specific cleaning methods. Damage caused by misuse, improper handling or unsuitable cleaning products may not qualify for replacement or refund.</p>
    <h2>7. INTELLECTUAL PROPERTY</h2>
    <p>All original ZRAVE STUDIO logos, designs, photographs, graphics, branding and website content belong to their respective rights holders and may not be copied or commercially used without permission.</p>
    <p>Customers are responsible for ensuring that any artwork, images or designs provided for customisation are authorised for use.</p>
    <h2>8. PRIVACY &amp; CUSTOMER INFORMATION</h2>
    <p>Customer information is collected and used for order processing, production, delivery and customer support.</p>
    <p>Information may be shared with payment providers and delivery partners when necessary to complete an order. We do not sell customer personal information.</p>
    <p>For more details, please refer to our <Link to="/privacy-policy">Privacy Policy</Link>.</p>
    <h2>9. GENERAL TERMS</h2>
    <p>ZRAVE STUDIO may update product details, pricing, availability and these Terms &amp; Conditions when necessary.</p>
    <p>These terms are governed by the laws of India. Disputes will be handled in accordance with applicable Indian laws, subject to the jurisdiction of competent courts and consumer authorities.</p>
    <h2>10. CONTACT US</h2>
    <p>For product enquiries, customisation requests, order assistance or other questions, reach us through our official channels.</p>
    <p><strong>ZRAVE STUDIO</strong></p>
    <ul>
      <li><strong>Email:</strong> <a href="mailto:zravestudio@gmail.com">zravestudio@gmail.com</a></li>
      <li><strong>Phone / WhatsApp:</strong> <a href={wa('Hello ZRAVE STUDIO')}>+91 7448432553</a></li>
      <li><strong>Instagram:</strong> <a href="https://www.instagram.com/zrave_/" target="_blank" rel="noopener noreferrer">@zrave_</a></li>
    </ul>
    <p><strong>ZRAVE STUDIO — Spaces, Reimagined.</strong></p>
    <p>Thank you for choosing ZRAVE STUDIO.</p>
    <Link className="zrave-info-page__back" to="/">&larr; Back to Home</Link>
  </section>
}

function PrivacyPolicy(){
  return <section className="zrave-info-page zrave-info-page--legal">
    <p className="zrave-info-page__eyebrow">ZRAVE STUDIO</p><h1>Privacy Policy</h1>
    <p><strong>Last Updated: 1 January 2027</strong></p>
    <p>At ZRAVE STUDIO, your privacy matters to us. We believe in being transparent about how your information is collected, used and protected. This policy explains how we handle your personal information when you visit our website, place an order or get in touch with us.</p>
    <h2>1. INFORMATION WE COLLECT</h2>
    <p>To serve you better, we may collect the following information:</p>
    <ul>
      <li>Your name and contact details.</li>
      <li>Email address and phone number.</li>
      <li>Billing and delivery address.</li>
      <li>Order and payment details.</li>
      <li>Customisation requests, designs, images and other details you share with us.</li>
    </ul>
    <h2>2. HOW WE USE YOUR INFORMATION</h2>
    <p>We use your information to make your shopping experience smooth and convenient. This includes:</p>
    <ul>
      <li>Processing and delivering your orders.</li>
      <li>Understanding and managing customisation requests.</li>
      <li>Sending order confirmations and updates.</li>
      <li>Managing payments and customer enquiries.</li>
      <li>Improving our website, products and services.</li>
      <li>Sharing new products and updates, with your permission.</li>
    </ul>
    <h2>3. KEEPING YOUR INFORMATION SAFE</h2>
    <p>Your trust is important to us, and we take reasonable steps to keep your personal information safe.</p>
    <p>Access to your information is limited to what is needed to manage orders, provide customer support and run our business.</p>
    <p>While we do our best to protect your information, no online platform can guarantee complete security.</p>
    <h2>4. COOKIES &amp; WEBSITE EXPERIENCE</h2>
    <p>Our website may use cookies to remember your preferences, improve your browsing experience and understand how visitors use our website.</p>
    <p>You can manage cookies through your browser settings. Please note that disabling certain cookies may affect some website features.</p>
    <h2>5. SHARING INFORMATION</h2>
    <p>To serve you better, we may share the information needed to process your orders with service providers involved in payments, deliveries and website operations.</p>
    <p>We only share information when it is necessary to provide our services or meet legal requirements.</p>
    <p>We do not sell or rent your personal information.</p>
    <h2>6. PAYMENT SECURITY</h2>
    <p>Your payment security is important to us. We take reasonable steps to protect your payment information during transactions.</p>
    <p>We do not intentionally store complete card or banking details on our servers.</p>
    <h2>7. CUSTOMISED ORDERS</h2>
    <p>We understand that every customised order is personal. You may share photographs, artwork, logos or design ideas to help us create products based on your requirements.</p>
    <p>We use these materials only to work on your order, complete the product and provide the support you need.</p>
    <h2>8. YOUR PRIVACY RIGHTS</h2>
    <p>You can reach out to us if you want to access, correct or request deletion of your personal information, subject to applicable legal requirements.</p>
    <p>You can also ask us to stop sending promotional messages whenever you wish.</p>
    <h2>9. DATA RETENTION</h2>
    <p>We keep your information only for as long as needed to complete orders, provide support and meet legal requirements. Once it is no longer needed, we take reasonable steps to delete it.</p>
    <h2>10. POLICY UPDATES</h2>
    <p>As our business and services grow, we may update this Privacy Policy from time to time. Any changes will be published on this page with the revised date.</p>
    <h2>11. CONTACT US</h2>
    <p>Have a question about your privacy or how we handle your information? We're always happy to help. Feel free to reach us through any of the channels below.</p>
    <p><strong>ZRAVE STUDIO</strong></p>
    <ul>
      <li><strong>Email:</strong> <a href="mailto:zravestudio@gmail.com">zravestudio@gmail.com</a></li>
      <li><strong>Phone / WhatsApp:</strong> <a href={wa('Hello ZRAVE STUDIO')}>+91 7448432553</a></li>
      <li><strong>Instagram:</strong> <a href="https://www.instagram.com/zrave_/" target="_blank" rel="noopener noreferrer">@zrave_</a></li>
    </ul>
    <p><strong>ZRAVE STUDIO — Spaces, Reimagined.</strong></p>
    <p>Thank you for choosing ZRAVE STUDIO and trusting us with your information.</p>
    <Link className="zrave-info-page__back" to="/">&larr; Back to Home</Link>
  </section>
}

function App(){
  const [S,set]=useState(),[err,setErr]=useState(''),{pathname}=useLocation()
  useEffect(()=>{api('/api/site').then(set).catch(e=>setErr(e.message));scrollTo(0,0)},[pathname])
  if(!S) return <section role="status">{err||'Loading'}</section>
  return <><nav><Link to="/"><img src="/logo.jpg" alt="ZRAVE STUDIO home"/></Link><Link to="/products">Products</Link><Link to="/custom">Customise</Link><Link to="/about">About us</Link><Link to="/contact">Contact</Link></nav>
  <motion.main key={pathname} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}}><Routes>
    <Route path="/" element={<><section className="hero"><h1>Designed to stand out.</h1><div className="beam"/><p>Creative acrylic, engraved metal and contemporary decor.</p><div><Link className="btn" to="/products">Explore products</Link> <Link className="btn" to="/contact">Contact us</Link></div></section><section><h2>Latest pieces</h2><div className="grid">{S.products.slice(0,4).map(p=><Card key={p.id} p={p}/>)}</div>{!S.products.length&&<p>Products are coming soon.</p>}</section></>}/>
    <Route path="/products" element={<Catalogue S={S}/>}/><Route path="/products/:id" element={<Product S={S}/>}/>
    <Route path="/custom" element={<Enquiry key="c" title="Make it yours" kind="Product type"/>}/>
    <Route path="/about" element={<Navigate to="/about-us" replace/>}/>
    <Route path="/about-us" element={<AboutUs/>}/><Route path="/terms-and-conditions" element={<TermsAndConditions/>}/><Route path="/privacy-policy" element={<PrivacyPolicy/>}/>
    <Route path="/contact" element={<><Enquiry key="m" title="Contact us" kind="Subject"/><section><a className="btn" href={wa('Hello ZRAVE STUDIO')}>WhatsApp us</a><p><a href="https://www.instagram.com/zrave_/">Instagram</a><br/>zravestudio@gmail.com<br/>zravestudio.support@gmail.com</p></section></>}/>
  </Routes></motion.main><SiteFooter/></>
}
createRoot(document.getElementById('root')).render(<MotionConfig reducedMotion="user"><BrowserRouter><App/></BrowserRouter></MotionConfig>)
