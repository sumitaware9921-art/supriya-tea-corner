import './style.css';
import { db, auth } from './firebase.js';
import { collection, getDocs, addDoc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
const app=document.querySelector('#app');
let mode='customer', products=[], cart=[], currentUser=null;
const starter=[{name:'चहा',price:10,category:'Tea',available:true},{name:'कॉफी',price:15,category:'Coffee',available:true}];
const money=n=>'₹'+Number(n||0).toFixed(0);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function loadProducts(){
 try{const snap=await getDocs(collection(db,'Products'));const list=snap.docs.map(d=>{const x=d.data();return{id:d.id,name:x.name??x.Name??'वस्तू',price:Number(x.price??x.Price??0),category:x.category??x.Category??'',available:(x.available??x.Available??true)===true};}).filter(p=>p.available);products=list.length?list:starter;}
 catch(e){products=starter;console.warn(e);} render();
}
function customer(){
 const total=cart.reduce((s,p)=>s+p.price*p.qty,0);
 return `<main><section class="welcome"><h1>नमस्कार! 👋</h1><p>तुमचा आवडता चहा आणि नाश्ता ऑर्डर करा.</p></section><h2>मेन्यू</h2><div class="products">${products.map((p,i)=>`<article><span class="emoji">☕</span><div class="prod"><b>${esc(p.name)}</b><small>${esc(p.category)}</small></div><strong>${money(p.price)}</strong><button data-add="${i}">+</button></article>`).join('')}</div><section class="cart"><h2>तुमची Cart (${cart.reduce((s,p)=>s+p.qty,0)})</h2>${cart.length?cart.map(p=>`<p>${esc(p.name)} × ${p.qty}<b>${money(p.price*p.qty)}</b></p>`).join(''):'<p class="muted">अजून वस्तू निवडलेल्या नाहीत.</p>'}<div class="total">एकूण <b>${money(total)}</b></div><input id="custName" placeholder="तुमचे नाव" maxlength="60"><input id="custPhone" placeholder="10 अंकी मोबाईल नंबर" inputmode="tel" maxlength="10"><input id="custNote" placeholder="सूचना (ऐच्छिक)"><label>ऑर्डर पद्धत<select id="fulfil"><option value="pickup">दुकानातून घेणार</option><option value="dinein">दुकानात बसून</option></select></label><label>पेमेंट<select id="payment"><option value="cash">Cash</option><option value="upi">UPI (दुकानातील QR)</option></select></label><button class="primary" id="placeOrder" ${cart.length?'':'disabled'}>ऑर्डर पाठवा</button><p class="muted tiny">UPI पेमेंट गेटवे जोडलेला नाही; QR द्वारे दुकानात पेमेंट करा.</p></section></main>`;
}
function owner(){
 if(!currentUser)return `<main><section class="panel"><h1>दुकान मालक Login</h1><form id="ownerLogin"><input name="email" type="email" placeholder="Admin Email" required><input name="password" type="password" placeholder="Password" required><button class="primary">Login</button></form><p class="muted tiny">Firebase Authentication मध्ये अधिकृत Admin खाते तयार करणे आवश्यक आहे.</p></section></main>`;
 return `<main><section class="panel"><h1>Admin Dashboard</h1><p>${esc(currentUser.email)}</p><button id="refreshOrders">ऑर्डर Refresh</button> <button id="logout">Logout</button><div id="orders">ऑर्डर लोड होत आहेत...</div></section></main>`;
}
function render(){
 app.innerHTML=`<header><div class="brand">☕ सुप्रिया टी कॉर्नर</div><small>अँड पान शॉप · पेनूर</small></header><nav><button id="ct" class="${mode==='customer'?'active':''}">ग्राहक</button><button id="ot" class="${mode==='owner'?'active':''}">दुकान मालक</button></nav>${mode==='customer'?customer():owner()}<footer>Supriya Tea Corner</footer>`;
 document.querySelector('#ct').onclick=()=>{mode='customer';render();};document.querySelector('#ot').onclick=()=>{mode='owner';render();};
 document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{const p=products[Number(b.dataset.add)];const found=cart.find(x=>x.key===(p.id||p.name));if(found)found.qty++;else cart.push({...p,key:p.id||p.name,qty:1});render();});
 const order=document.querySelector('#placeOrder');if(order)order.onclick=placeOrder;
 const form=document.querySelector('#ownerLogin');if(form)form.onsubmit=ownerLogin;
 const out=document.querySelector('#logout');if(out)out.onclick=()=>signOut(auth);
 const refresh=document.querySelector('#refreshOrders');if(refresh)refresh.onclick=loadOrders;
 if(mode==='owner'&&currentUser)loadOrders();
}
async function placeOrder(){
 const name=document.querySelector('#custName').value.trim(),phone=document.querySelector('#custPhone').value.trim();
 if(!name||!/^\d{10}$/.test(phone)){alert('नाव आणि 10 अंकी मोबाईल नंबर भरा.');return;}
 const total=cart.reduce((s,p)=>s+p.price*p.qty,0);
 const order={customerName:name,customerPhone:phone,items:cart.map(p=>({name:p.name,price:p.price,quantity:p.qty})),total,fulfilment:document.querySelector('#fulfil').value,paymentMethod:document.querySelector('#payment').value,note:document.querySelector('#custNote').value.trim(),status:'नवीन',createdAt:serverTimestamp()};
 try{await addDoc(collection(db,'orders'),order);alert('ऑर्डर दुकानाकडे पाठवली!');cart=[];render();}catch(e){alert('ऑर्डर पाठवता आली नाही. Firebase Rules/Auth सेटिंग तपासा.');console.error(e);}
}
async function ownerLogin(e){e.preventDefault();const f=new FormData(e.target);try{await signInWithEmailAndPassword(auth,f.get('email'),f.get('password'));}catch(err){alert('Login अयशस्वी. Firebase Email/Password Authentication सक्षम आहे का तपासा.');}}
async function loadOrders(){
 const box=document.querySelector('#orders');if(!box)return;
 try{const snap=await getDocs(query(collection(db,'orders'),orderBy('createdAt','desc')));box.innerHTML=snap.empty?'<p>अजून ऑर्डर नाहीत.</p>':snap.docs.map(d=>{const o=d.data();return `<article class="order"><b>${esc(o.customerName)} · ${money(o.total)}</b><small>${esc(o.customerPhone)} · ${esc(o.status)}</small><small>${(o.items||[]).map(i=>esc(i.name)+' × '+i.quantity).join(', ')}</small></article>`}).join('');}catch(e){box.textContent='ऑर्डर दिसत नाहीत. Firestore Rules तपासा.';}
}
onAuthStateChanged(auth,u=>{currentUser=u;if(mode==='owner')render();});
loadProducts();
