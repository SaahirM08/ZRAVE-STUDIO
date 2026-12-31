import {useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {BrowserRouter,Routes,Route,NavLink} from 'react-router-dom'
import {api} from './api'
import './style.css'

function App(){
  const [S,setS]=useState(),[E,setE]=useState([]),[msg,setMsg]=useState(''),[edit,setEdit]=useState(null)
  async function load(){const s=await api('/api/site');setS(s);if(s.admin)setE(await api('/api/admin/enquiries'))}
  const run=(p)=>p.then(()=>{setMsg('Saved.');return load()}).catch(x=>setMsg(x.message))
  useEffect(()=>{load().catch(x=>setMsg(x.message))},[])
  const submit=(url,method)=>e=>{e.preventDefault();const f=e.target;run(api(url,new FormData(f),method).then(()=>{f.reset();setEdit(null)}))}
  const data=o=>{const f=new FormData();for(const k in o)f.set(k,o[k]);return f}
  const del=(kind,x)=>confirm(`Delete ${x.name}?`)&&run(api(`/api/admin/${kind}/${x.id}`,null,'DELETE'))
  if(!S) return <section role="status">{msg||'Loading'}</section>
  if(!S.admin) return <section><h2>Studio admin</h2><form onSubmit={submit('/api/login')}><input name="user" aria-label="Username" placeholder="Username" required/><input name="password" type="password" aria-label="Password" placeholder="Password" required/><button>Sign in</button><p role="alert">{msg}</p></form></section>
  return <><nav><b>ZRAVE Admin</b><NavLink to="/" end>Overview</NavLink><NavLink to="/products">Products</NavLink><NavLink to="/categories">Categories</NavLink><NavLink to="/enquiries">Enquiries</NavLink><NavLink to="/settings">Settings</NavLink><button onClick={()=>run(api('/api/logout',new FormData()))}>Sign out</button></nav>
  <section><p role="status">{msg}</p><Routes>
    <Route path="/" element={<><h2>Overview</h2><p>{S.products.length} products</p><p>{S.categories.length} categories</p><p>{E.length} enquiries, {E.filter(q=>q.status==='New').length} new</p></>}/>
    <Route path="/categories" element={<><h2>Categories</h2><form onSubmit={submit('/api/admin/category')}><input name="name" aria-label="Category name" placeholder="Category name" required/><button>Add category</button></form>{S.categories.map(c=><p key={c.id}>{c.name} <button onClick={()=>del('category',c)}>Delete</button></p>)}</>}/>
    <Route path="/products" element={<><h2>{edit?'Edit product':'Add product'}</h2><form key={edit?.id||'new'} onSubmit={submit(edit?'/api/admin/product/'+edit.id:'/api/admin/product',edit?'PUT':'POST')}>
      <input name="name" aria-label="Product name" placeholder="Product name" defaultValue={edit?.name} required/>
      <select name="category_id" aria-label="Category" defaultValue={edit?.category_id}>{S.categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select>
      <select name="availability" aria-label="Availability" defaultValue={edit?.availability}>{S.availability.map(a=><option key={a}>{a}</option>)}</select>
      <input name="price" type="number" min="0" step="0.01" aria-label="Price" placeholder="Price in INR (optional)" defaultValue={edit?.price??''}/>
      <textarea name="description" aria-label="Description" placeholder="Description" defaultValue={edit?.description}/><input name="image" type="file" aria-label="Product image"/>
      <button>{edit?'Save changes':'Add product'}</button></form>{S.products.map(p=><p key={p.id}>{p.name} <button onClick={()=>{setEdit(p);scrollTo(0,0)}}>Edit</button> <button onClick={()=>del('product',p)}>Delete</button></p>)}</>}/>
    <Route path="/enquiries" element={<><h2>Enquiries</h2><a className="btn" href="/api/admin/export">Export to Excel</a>{!E.length&&<p>No enquiries yet.</p>}{E.map(q=><article key={q.id}><h3>{q.ref} {q.name}</h3><p>{q.phone} {q.email} {q.product}</p><p>{q.message}</p>{q.image&&<a href={'/uploads/'+q.image}>Reference image</a>}<select aria-label="Status" value={q.status} onChange={e=>run(api('/api/admin/enquiry/'+q.id,data({status:e.target.value})))}>{S.statuses.map(s=><option key={s}>{s}</option>)}</select></article>)}</>}/>
    <Route path="/settings" element={<><h2>Purchasing</h2><p>{S.purchasing?'Enabled':'Paused'}. Checkout is not built yet.</p><button onClick={()=>run(api('/api/admin/purchasing',data({on:S.purchasing?0:1})))}>{S.purchasing?'Pause purchasing':'Enable purchasing'}</button></>}/>
  </Routes></section></>
}
createRoot(document.getElementById('root')).render(<BrowserRouter basename={import.meta.env.BASE_URL}><App/></BrowserRouter>)
