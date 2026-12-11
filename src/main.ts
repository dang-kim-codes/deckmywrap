declare global { interface Window { [key: string]: any } }
declare const html2canvas: any;
import "./style.css";
export {};
{
/* SETUP — paste your Spotify Client ID below.
   1. Create an app at https://developer.spotify.com/dashboard (select "Web API").
   2. Add this page's exact address as a Redirect URI, e.g. https://dang-kim-codes.github.io/deckmywrap/
   3. Under User Management, add the Spotify email of each person who will sign in
      (development mode: up to 5 users, app owner needs Premium). No client secret is needed. */
const SITE_URL: string = __SITE_URL__ || "https://deckmywrap.vercel.app/";
const SITE_LABEL = SITE_URL.replace(/^https?:\/\//, "").replace(/\/$/, "");
const DEFAULT_CLIENT_ID = "664784924e69409395cf08c5c5d00b1b";
const REDIRECT = location.origin + location.pathname;
const RANGE_LABEL = {short_term:"Last 4 weeks",medium_term:"Last 6 months",long_term:String(new Date().getFullYear()),recent:"Recent plays"};
const YEAR = new Date().getFullYear();

// Pokédex type-tag colours; l = card face tint; i = ink on the tag
const TYPES = {
  fire:    {c:"#fd7d24",l:"#ffe2cf",i:"#fff",p:"M12 2.5c1.2 3.4 4.8 5 4.8 9.6a4.8 4.8 0 0 1-9.6 0c0-2.3 1.1-3.6 1.8-4.6.5 1.7 1.6 2.4 2.3 2.4-.9-2.6-.3-5 .7-7.4z",kw:["metal","punk","rock","grunge","hardcore","reggaeton","latin","cumbia","corrido"]},
  water:   {c:"#4592c4",l:"#d6e8f4",i:"#fff",p:"M12 2.5c3.4 5 5.6 8.2 5.6 11a5.6 5.6 0 0 1-11.2 0c0-2.8 2.2-6 5.6-11z",kw:["lo-fi","lofi","chill","ambient","soul","bossa","reggae","surf","new age","beach","yacht"]},
  grass:   {c:"#9bcc50",l:"#e8f4d6",i:"#212121",p:"M5 19C5 10.5 10.5 5 19 5c0 8.5-5.5 14-14 14zm1.6-1.6l7.6-7.6",kw:["folk","country","americana","bluegrass","singer-songwriter","acoustic","indie","mellow"]},
  electric:{c:"#eed535",l:"#fbf3c6",i:"#212121",p:"M13.5 2 5 13.5h6.2L10 22l9-12.3h-6.3z",kw:["edm","house","techno","electro","dance","dubstep","drum and bass","trance","hyperpop","synth","garage","disco","club"]},
  psychic: {c:"#f366b9",l:"#fddbef",i:"#fff",p:"M2 12s4-6.5 10-6.5S22 12 22 12s-4 6.5-10 6.5S2 12 2 12zm10 3.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z",kw:["psych","dream pop","shoegaze","art pop","experimental","trip hop","bedroom","vapor","avant","neo-soul"]},
  ghost:   {c:"#7b62a3",l:"#e4ddf0",i:"#fff",p:"M5.5 21V10.5a6.5 6.5 0 0 1 13 0V21l-2.2-1.6-2.1 1.6-2.2-1.6-2.2 1.6-2.1-1.6zM9.5 11a1.3 1.3 0 1 0 0 .1zm5 0a1.3 1.3 0 1 0 0 .1z",kw:["emo","goth","darkwave","post-punk","slowcore","sad","witch house","coldwave","midwest"]},
  fighting:{c:"#d56723",l:"#f7dcc9",i:"#fff",p:"M6 9.5a2 2 0 0 1 2-2h8.5a2 2 0 0 1 2 2V15a5 5 0 0 1-5 5h-2.5A5 5 0 0 1 6 15zM6 11h12.5M9.5 7.5v3.5M12.5 7.5v3.5M15.5 7.5v3.5",kw:["hip hop","rap","drill","trap","grime","boom bap","crunk"]},
  dark:    {c:"#707070",l:"#e2e2e2",i:"#fff",p:"M15.5 2.8a9.2 9.2 0 1 0 5.7 14A8 8 0 0 1 15.5 2.8z",kw:["r&b","rnb","phonk","industrial","horrorcore","dark","noise"]},
  fairy:   {c:"#fdb9e9",l:"#fff0fa",i:"#212121",p:"M12 2.5l2.8 6 6.5.7-4.9 4.4 1.4 6.5L12 16.8l-5.8 3.3 1.4-6.5-4.9-4.4 6.5-.7z",kw:["k-pop","kpop","k pop","j-pop","c-pop","pop","bubblegum","idol","girl group","boy group","boy band"]},
  dragon:  {c:"#53a4cf",c2:"#f16e57",l:"#dcebf4",i:"#fff",p:"M12 2l4.5 7L12 22 7.5 9zM12 2v20",kw:["classical","orchestra","soundtrack","score","epic","opera","prog","symphon","video game","anime","choral"]},
  steel:   {c:"#9eb7b8",l:"#e6eeee",i:"#212121",p:"M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4zM12 8.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4z",kw:["jazz","blues","funk","big band","swing","bebop","fusion","motown"]},
  normal:  {c:"#a4acaf",l:"#eaecec",i:"#212121",p:"M12 4.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15z",kw:[]}
};
const ORDER = ["dragon","ghost","psychic","electric","fighting","dark","steel","water","grass","fire","fairy"];
const cap = s => s.charAt(0).toUpperCase()+s.slice(1);
const tagBg = t => TYPES[t].c2 ? `linear-gradient(180deg,${TYPES[t].c} 50%,${TYPES[t].c2} 50%)` : TYPES[t].c;

function typeFromGenres(genres, fallback){
  for(const g of (genres||[])){ const s=g.toLowerCase(); for(const t of ORDER) if(TYPES[t].kw.some(k=>s.includes(k))) return {type:t,genre:g}; }
  const s=(fallback||"").toLowerCase();
  for(const t of ORDER) if(TYPES[t].kw.some(k=>s.includes(k))) return {type:t,genre:null};
  let h=0; for(const ch of s) h=(h*31+ch.charCodeAt(0))>>>0;
  return {type:ORDER[h%ORDER.length],genre:null};
}
function icon(t: string, small?: boolean){
  const T=TYPES[t]||TYPES.normal, thin=["grass","fighting","dragon"].includes(t);
  const fill = T.c2 ? `url(#g-${t})` : T.c;
  return `<svg class="ico${small?" s":""}" viewBox="0 0 24 24" aria-label="${t} type">${T.c2?`<defs><linearGradient id="g-${t}" x2="0" y2="1"><stop offset=".5" stop-color="${T.c}"/><stop offset=".5" stop-color="${T.c2}"/></linearGradient></defs>`:""}<circle cx="12" cy="12" r="11.4" fill="${fill}" stroke="rgba(0,0,0,.3)"/><g transform="translate(12 12) scale(.62) translate(-12 -12)"><path d="${T.p}" fill="${T.i}" fill-rule="evenodd" stroke="${T.i}" stroke-width="${thin?1.6:0}" stroke-linejoin="round"/></g></svg>`;
}

const $ = s => document.querySelector(s);
const esc = v => String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const r10 = n => Math.max(10, Math.round(n/10)*10);
const clamp = (n,a,b)=>Math.min(b,Math.max(a,n));
const svc = () => mode==='lastfm' ? 'Last.fm' : mode==='apple' ? 'Apple Music' : 'Spotify';
const noPins = () => mode==='lastfm' || mode==='apple';
const yr = d => d ? +String(d).slice(0,4) : null;
const mmss = ms => { if(!ms) return ""; const s=Math.round(ms/1000); return `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`; };
const kindName = al => al?.album_type==="ep" ? "EP" : (al?.album_type||"album");
const store = { get:k=>{try{return localStorage.getItem(k)}catch{return null}}, set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}, del:k=>{try{localStorage.removeItem(k)}catch{}} };
const showErr = m => { const e=$("#err"); e.textContent=m; e.style.display=m?"block":"none"; };

// ---------- Spotify sign-in (Authorization Code + PKCE) ----------
const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
async function login(){
  const clientId = DEFAULT_CLIENT_ID;
  if(!clientId){ showErr("Spotify sign-in isn't set up yet: add your Client ID to DEFAULT_CLIENT_ID at the top of the page's script."); return; }
  if(!crypto.subtle){ showErr("Serve this page over https or from http://127.0.0.1 for sign-in to work."); return; }
  store.set("ec_cid", clientId);
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(64)));
  store.set("ec_verifier", verifier);
  const challenge = b64url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
  $("#login").setAttribute("aria-busy","true"); $("#login-label").textContent="Redirecting to Spotify…";
  location.href = "https://accounts.spotify.com/authorize?" + new URLSearchParams({response_type:"code",client_id:clientId,scope:"user-top-read",redirect_uri:REDIRECT,code_challenge_method:"S256",code_challenge:challenge});
}
async function handleCallback(){
  const p = new URLSearchParams(location.search);
  if(p.get("error")){ history.replaceState(null,"",REDIRECT); showErr("Spotify sign-in was cancelled: "+p.get("error")); return null; }
  const code = p.get("code"); if(!code) return null;
  history.replaceState(null,"",REDIRECT);
  const res = await fetch("https://accounts.spotify.com/api/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},
    body:new URLSearchParams({grant_type:"authorization_code",code,redirect_uri:REDIRECT,client_id:store.get("ec_cid")||DEFAULT_CLIENT_ID,code_verifier:store.get("ec_verifier")||""})});
  const j = await res.json();
  if(!res.ok){ showErr("Sign-in failed: "+(j.error_description||j.error||res.status)); return null; }
  store.del("ec_verifier");
  store.set("ec_token", JSON.stringify({t:j.access_token, exp:Date.now()+j.expires_in*1000-60000}));
  return j.access_token;
}
// ---------- Last.fm sign-in ----------
// Last.fm sends the browser back to `cb` with ?token=...; the Vercel function (api/lastfm-session.js)
// swaps it for the username using the secret, so the secret never reaches the browser.
// Last.fm's time ranges differ from Spotify's. Used once Last.fm data is shown:
// Spotify "last 4 weeks" → Last.fm "1month", "last 6 months" → "6month", "all time" → "overall".
const LASTFM_PERIODS = ["overall","12month","6month","3month","1month","7day"];
const LASTFM_LABEL: Record<string,string> = { overall:"All time", "12month":"Last 12 months", "6month":"Last 6 months", "3month":"Last 3 months", "1month":"Last month", "7day":"Last 7 days" };
function lastfmLogin(){
  // The server (api/lastfm-login.js) adds the API key, so nothing secret or key-like is in the page.
  $("#lastfm-login").setAttribute("aria-busy","true"); $("#lastfm-label").textContent="Redirecting to Last.fm…";
  location.href = "/api/lastfm-login";
}
async function handleLastfmCallback(){
  const p = new URLSearchParams(location.search);
  if(p.get("lastfm")!=="1") return null;
  const lfToken = p.get("token");
  history.replaceState(null,"",REDIRECT);
  if(!lfToken){ showErr("Last.fm sign-in was cancelled."); return null; }
  const res = await fetch("/api/lastfm-session?token="+encodeURIComponent(lfToken));
  const j = await res.json().catch(()=>({}));
  if(!res.ok || !j.username){ showErr("Last.fm sign-in failed: "+(j.error||res.status)); return null; }
  store.set("ec_lastfm_user", j.username);
  return j.username;
}
// Spotify sign-in is paused for the public: the button only works on /#debug.
function syncSpotifyButton(){
  $("#login").disabled = false;
  $("#spotify-note").hidden = true;
}
const savedToken = () => { try{ const o=JSON.parse(store.get("ec_token")); return o&&o.exp>Date.now()?o.t:null; }catch{ return null; } };
async function api(token, path){
  const res = await fetch("https://api.spotify.com/v1"+path,{headers:{Authorization:"Bearer "+token}});
  if(res.status===401){ store.del("ec_token"); throw new Error("Your Spotify session expired. Sign in again."); }
  if(res.status===403) throw new Error("Spotify refused access (403). The app owner needs Premium, and your Spotify email must be added under User Management in the developer dashboard.");
  if(res.status===429) throw new Error("Spotify rate limit reached. Wait a minute and try again.");
  if(!res.ok) throw new Error("Spotify API error "+res.status);
  return res.json();
}
function baseTitle(n){ return String(n||"").toLowerCase().replace(/\s*[\(\[][^\)\]]*[\)\]]/g,"").replace(/\s+-\s+.*$/,"").replace(/[^\p{L}\p{N}]+/gu," ").trim(); }
// Genres Spotify doesn't return: community tags from MusicBrainz, then Wikidata's genre field. Both are free and need no key.
async function webGenres(name){
  const log=window.__genreLog=[];
  const get=async(u)=>{ const r=await fetch(u); if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); };
  try{
    const mb=await get("https://musicbrainz.org/ws/2/artist/?query="+encodeURIComponent(`artist:"${name}"`)+"&fmt=json&limit=1");
    const id=mb.artists?.[0]?.id; log.push("musicbrainz search: "+(id?"found":"no match"));
    if(id){ const d=await get(`https://musicbrainz.org/ws/2/artist/${id}?inc=tags&fmt=json`);
      const tags=(d.tags||[]).sort((a,b)=>b.count-a.count).slice(0,5).map(t=>t.name); log.push("musicbrainz tags: "+tags.join(", ")); if(tags.length) return tags; }
  }catch(e){ log.push("musicbrainz error: "+e.message); }
  try{
    const s=await get("https://www.wikidata.org/w/api.php?action=wbsearchentities&format=json&origin=*&language=en&type=item&search="+encodeURIComponent(name));
    const qid=s.search?.[0]?.id; log.push("wikidata search: "+(qid||"no match")); if(!qid) return [];
    const e=await get(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&origin=*&props=claims&ids=${qid}`);
    const gids=(e.entities?.[qid]?.claims?.P136||[]).map(c=>c.mainsnak?.datavalue?.value?.id).filter(Boolean).slice(0,5);
    if(!gids.length) return [];
    const l=await get(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&origin=*&props=labels&languages=en&ids=${gids.join("|")}`);
    const out=gids.map(g=>l.entities?.[g]?.labels?.en?.value).filter(Boolean); log.push("wikidata genres: "+out.join(", ")); return out;
  }catch(e){ log.push("wikidata error: "+e.message); return []; }
}
async function topTracks(token, range){
  const [a,b]=await Promise.all([
    api(token,`/me/top/tracks?limit=50&time_range=${range}`),
    api(token,`/me/top/tracks?limit=50&offset=50&time_range=${range}`).catch(()=>({items:[]}))
  ]);
  const seen=new Set(), out=[];
  for(const t of [...(a.items||[]),...(b.items||[])]) if(t && !seen.has(t.id)){ seen.add(t.id); out.push(t); }
  return out;
}
const W = r => Math.pow(r, -0.5);   // estimated share of plays for the song at rank r (top songs get played far more)
async function loadSpotify(token, range){
  // Spotify's own ranking for the chosen time range is used as it is, with no blending of time ranges.
  const blend = false;
  const [me, A, A2, L, M] = await Promise.all([
    api(token,"/me").catch(()=>({})),
    api(token,`/me/top/artists?limit=50&time_range=${range}`),
    blend ? api(token,`/me/top/artists?limit=50&time_range=medium_term`).catch(()=>({items:[]})) : {items:[]},
    topTracks(token, range),
    blend ? topTracks(token,"medium_term").catch(()=>[]) : []
  ]);

  // Song score = estimated plays in each window, added together.
  // The same song often exists as several Spotify tracks (single, album, deluxe, soundtrack).
  // Wrap counts them together, so merge by lead artist + base title.
  const songKey=t=>(t.artists?.[0]?.id||"")+"|"+baseTitle(t.name);
  const tScore=new Map(), tObj=new Map();
  L.forEach((t,i)=>{ const k=songKey(t); if(!tObj.has(k)) tObj.set(k,t); tScore.set(k,(tScore.get(k)||0)+W(i+1)); });
  M.forEach((t,i)=>{ const k=songKey(t); if(!tObj.has(k)) tObj.set(k,t); tScore.set(k,(tScore.get(k)||0)+0.2*W(i+1)); });   // past year is the main signal; last 6 months a small boost (fitted to real Wrap data)
  const ranked=[...tScore.entries()].sort((x,y)=>y[1]-x[1]).map(([k,sc])=>({t:tObj.get(k),sc}));
  const tracks=ranked.slice(0,50).map(x=>x.t);

  // Artist score = their share of those plays (lead artist full credit, features a quarter),
  // plus a small nudge from Spotify's own top-artists lists.
  const score=new Map(), info=new Map();
  ranked.forEach(({t,sc})=>(t.artists||[]).forEach((a,j)=>{
    score.set(a.id,(score.get(a.id)||0)+sc*(j===0?1:0.25));
    if(!info.has(a.id)) info.set(a.id,{id:a.id,name:a.name,genres:[],images:[]});
  }));
  const aff=[...(A.items||[]),...(A2.items||[])];
  // Spotify's own top-artist lists also count, so artists you play a lot (e.g. BTS, with few top-50 songs) still appear and can be pinned.
  [A.items||[],A2.items||[]].forEach(list=>list.forEach((a,i)=>{ if(!info.has(a.id)) info.set(a.id,a); score.set(a.id,(score.get(a.id)||0)+1.0*W(i+1)); }));
  [A.items||[],A2.items||[]].forEach(list=>list.forEach(a=>{ if(info.has(a.id)) info.set(a.id,a); }));   // full artist objects (photos)
  // Albums: plays of its songs across both windows, plus a boost from Spotify's top-artists lists for its artist.
  // The boost catches albums you play widely (many songs, none individually high), e.g. a new album from a top artist.
  const affScore=new Map(); [A.items||[],A2.items||[]].forEach(list=>list.forEach((a,i)=>affScore.set(a.id,(affScore.get(a.id)||0)+W(i+1))));
  const albumScore: Record<string, number> = {}, albLead: Record<string, string> = {};
  ranked.forEach(({t,sc})=>{ const al=t.album; if(!al) return; const lead=al.artists?.[0]?.id||t.artists?.[0]?.id||""; const k=lead+"|"+baseTitle(al.name);
    albumScore[k]=(albumScore[k]||0)+sc; albLead[k]=lead; });
  const perLead: Record<string, number> = {}; Object.values(albLead).forEach(l=>perLead[l]=(perLead[l]||0)+1);
  Object.keys(albumScore).forEach(k=>{ albumScore[k]+=8*(affScore.get(albLead[k])||0)/perLead[albLead[k]]; });
  const artists=(A.items||[]).slice(0,50);   // Spotify's own top-artist order
  await Promise.all(artists.slice(0,5).map(async (a,i)=>{ if(a.images?.length && a.genres?.length) return; try{ artists[i]=await api(token,"/artists/"+a.id); }catch{} }));

  if(artists[0] && !(artists[0].genres||[]).length){
    let g=await webGenres(artists[0].name);
    // Spotify no longer returns genres, so if MusicBrainz and Wikidata have nothing, use Last.fm's community tags.
    if(!g.length){ try{ const r=await fetch(`/api/lastfm-data?method=artist.gettoptags&artist=${encodeURIComponent(artists[0].name)}`); if(r.ok){ const j=await r.json(); g=(j.toptags?.tag||[]).map((t: any)=>String(t.name).toLowerCase()).filter((n: string)=>!/seen live|favou?rite|albums i own|under 2000|best of/.test(n)).slice(0,5); window.__genreLog.push("lastfm tags: "+g.join(", ")); } }catch{} }
    window.__genreLookup=window.__genreLog; if(g.length) artists[0]={...artists[0], genres:g};
  }
  // Top artist's best-known song and newest release, from Spotify's own artist endpoints.
  if(artists[0]){
    let topName="";
    try{ const tt=await api(token,`/artists/${artists[0].id}/top-tracks?market=from_token`); topName=tt.tracks?.[0]?.name||""; }catch{}
    // If Spotify's artist top tracks are unavailable, fall back to this artist's song from the listener's own top tracks.
    if(!topName){ const own=tracks.find(t=>t.artists?.some((x: any)=>x.id===artists[0].id)); topName=own?.name||""; }
    if(topName) artists[0]={...artists[0], topSong:topName};
    try{ const al=await api(token,`/artists/${artists[0].id}/albums?include_groups=album,single&limit=1`); const L=al.items?.[0]; if(L) artists[0]={...artists[0], latest:{name:L.name, year:yr(L.release_date)}}; }catch{}
  }
  const genreMap=Object.fromEntries(artists.map(a=>[a.id,a.genres||[]]));
  aff.forEach(a=>{ if(!(genreMap[a.id]||[]).length) genreMap[a.id]=a.genres||[]; });
  const lead=tracks[0]?.artists?.[0];
  if(lead && !(genreMap[lead.id]||[]).length){ try{ genreMap[lead.id]=(await api(token,"/artists/"+lead.id)).genres||[]; }catch{} }

  const climber=null;  // no derived climb figures: Spotify's policy bars derived listener metrics
  window.__deckDebug={range, blend, genreLookup:window.__genreLookup,
    songs_past_year:L.map((t,i)=>`${i+1}. ${t.name} — ${(t.artists||[]).map(a=>a.name).join(", ")} [${t.album?.name}]`),
    songs_past_6_months:M.map((t,i)=>`${i+1}. ${t.name} — ${(t.artists||[]).map(a=>a.name).join(", ")} [${t.album?.name}]`),
    spotify_top_artists:(A.items||[]).map((a,i)=>`${i+1}. ${a.name}`),
    spotify_top_artists_6_months:(A2.items||[]).map((a,i)=>`${i+1}. ${a.name}`),
    deck_artists:artists.slice(0,15).map((a,i)=>`${i+1}. ${a.name} (${(score.get(a.id)||0).toFixed(2)})`)};
  const affRank=Object.fromEntries((A.items||[]).map((x,i)=>[x.id,i+1]));
  return {affRank, uid:me.id, user:me.display_name||me.id||"Spotify listener", avatar:me.images?.[0]?.url||"", artists, tracks, top100:ranked.slice(0,100).map(x=>x.t), allTracks:ranked.map(x=>x.t), albumScore, climber, genreMap, range, trackScore:Object.fromEntries(ranked.map(x=>[x.t.id,x.sc])), jokeIdx:nextJoke(ARTIST_JOKES.length)};
}

// ---------- Last.fm data (through api/lastfm-data.js, which holds the key) ----------
const lfm = (params: Record<string,string>) => fetch("/api/lastfm-data?"+new URLSearchParams(params)).then(async r=>{ const j=await r.json().catch(()=>({})); if(r.status===404) throw new Error("Last.fm data needs the live site. This page can’t reach the server that fetches it."); if(!r.ok||j.error) throw new Error(j.error||("Last.fm error "+r.status)); return j; });
const lfmList = (j: any, key: string, inner: string) => { const x=j?.[key]?.[inner]; return Array.isArray(x)?x:(x?[x]:[]); };
// Picks one of the four lines per card, never the same line as the last visit
// Funny one-liners for the top song and top album cards, picked with the same per-visit index as the artist jokes.
const TRACK_JOKES: ((n: string)=>string)[] = [
  n=>`${n} is so catchy, your neighbours have it stuck in their heads too.`,
  n=>`${n} has been on repeat so often, it's basically your ringtone now.`,
  n=>`${n} is the song you swear you only play "for the vibe."`,
  n=>`${n} got more replays than your favourite hoodie.`,
  n=>`${n} is the reason your shuffle button has been quiet all year.`,
  n=>`${n} has been playing so much, your Wi-Fi bill is starting to feel it.`,
];
const ALBUM_JOKES: ((n: string)=>string)[] = [
  n=>`${n} is the album you say you only listen to front to back. You don't.`,
  n=>`${n} got so much play, the cover is starting to feel like family.`,
  n=>`${n} is your go-to album for every mood, including "I should be sleeping."`,
  n=>`${n} has more replays than your favourite comfort show.`,
  n=>`${n} is in heavy rotation, and your friends have heard it through your speakers.`,
  n=>`${n} is in heavy rotation. Your playlist would like a break.`,
];
// Picks a top-artist joke that differs from the one shown on the last visit.
function nextJoke(n: number){
  let prev=-1;
  try{ prev=Number(localStorage.getItem("ec_joke")); }catch{}
  let i=Math.floor(Math.random()*n);
  if(i===prev) i=(i+1+Math.floor(Math.random()*(n-1)))%n;
  try{ localStorage.setItem("ec_joke", String(i)); }catch{}
  return i;
}
function nextQuips(){
  let prev: Record<string,number> = {};
  try{ prev = JSON.parse(localStorage.getItem("ec_quip")||"{}") || {}; }catch{}
  const next: Record<string,number> = {};
  for(const k of ["artist","track","album"]){
    const p=typeof prev[k]==="number" ? prev[k] : -1;
    next[k] = p<0 ? Math.floor(Math.random()*4) : (p + 1 + Math.floor(Math.random()*3)) % 4;
  }
  try{ localStorage.setItem("ec_quip", JSON.stringify(next)); }catch{}
  return next;
}
async function loadLastfm(user: string, range: string){
  // Each Last.fm period is shown as it is, with no blending.
  const period = LASTFM_PERIODS.includes(range) ? range : "overall";
  const blend = false;
  const get = (method: string, p: string) => lfm({method, user, period:p, limit:"50"});
  const [A, A2, L, M, AL] = await Promise.all([
    get("user.gettopartists", period),
    blend ? get("user.gettopartists","6month").catch(()=>null) : null,
    get("user.gettoptracks", period),
    blend ? get("user.gettoptracks","6month").catch(()=>null) : null,
    get("user.gettopalbums", period).catch(()=>null)
  ]);
  const artistL=lfmList(A,"topartists","artist"), artistM=A2?lfmList(A2,"topartists","artist"):[];
  const trackL=lfmList(L,"toptracks","track"), trackM=M?lfmList(M,"toptracks","track"):[];
  const aid=(name: string)=>"lfm:"+String(name).toLowerCase();
  const artistObj=(name: string)=>({id:aid(name), name, genres:[], images:[]});

  // Artists: rank-weighted, from Last.fm's top-artists lists plus the artists behind the top songs.
  const score=new Map<string,number>(), info=new Map<string,any>();
  const addArtists=(list: any[])=>list.forEach((x,i)=>{ const a=artistObj(x.name); if(!info.has(a.id)) info.set(a.id,a); score.set(a.id,(score.get(a.id)||0)+W(i+1)); });
  addArtists(artistL); addArtists(artistM);

  // Songs: Last.fm gives no album links here, so songs are merged by artist + base title.
  const tKey=(t: any)=>"lfm:"+String(t.artist?.name||"").toLowerCase()+"|"+baseTitle(t.name);
  const tScore=new Map<string,number>(), tObj=new Map<string,any>();
  const addTracks=(list: any[], w: number)=>list.forEach((x,i)=>{ const k=tKey(x); if(!tObj.has(k)) tObj.set(k,{id:k,name:x.name,artists:[artistObj(x.artist?.name||"")],album:null,duration_ms:null,explicit:null}); tScore.set(k,(tScore.get(k)||0)+w*W(i+1)); });
  addTracks(trackL,1); addTracks(trackM,0.2);
  const ranked=[...tScore.entries()].sort((x,y)=>y[1]-x[1]).map(([k,sc])=>({t:tObj.get(k),sc}));
  ranked.forEach(({t,sc})=>{ const a=t.artists[0]; if(!info.has(a.id)) info.set(a.id,a); score.set(a.id,(score.get(a.id)||0)+sc); });
  const tracks=ranked.slice(0,50).map(x=>x.t);
  const artists=[...score.entries()].sort((x,y)=>y[1]-x[1]).slice(0,50).map(([id])=>info.get(id));

  // Genres come from Last.fm's community tags. Only the top 30 artists need them (they are the ones that get cards).
  const topArt=artists.slice(0,30);
  for(let i=0;i<topArt.length;i+=5){
    await Promise.all(topArt.slice(i,i+5).map(async a=>{ try{ const j=await lfm({method:"artist.gettoptags", artist:a.name}); a.genres=lfmList(j,"toptags","tag").slice(0,5).map((g: any)=>String(g.name).toLowerCase()); }catch{} }));
  }
  const genreMap=Object.fromEntries(artists.map(a=>[a.id,a.genres||[]]));

  // Albums: Last.fm's top albums, scored by rank. These are added as extra albums on the deck.
  const albumScore: Record<string,number>={}, extraAlbums: any[]=[];
  lfmList(AL,"topalbums","album").forEach((x,i)=>{ const lead=aid(x.artist?.name||""); const k=lead+"|"+baseTitle(x.name);
    albumScore[k]=W(i+1); extraAlbums.push({id:k,name:x.name,artists:[artistObj(x.artist?.name||"")],release_date:null,total_tracks:null,album_type:"album",images:[]}); });

  const affRank=Object.fromEntries(artistL.map((x: any,i: number)=>[aid(x.name), i+1]));
  const lname=(x: any)=>x.artist?.name?`${x.name} — ${x.artist.name}`:x.name;
  window.__lfmDebug={user, period, blend, counts:{artists:artistL.length, artists_6_months:artistM.length, tracks:trackL.length, tracks_6_months:trackM.length, albums:lfmList(AL,"topalbums","album").length},
    top_artists_period:artistL.slice(0,15).map((x: any,i: number)=>`${i+1}. ${x.name} (${x.playcount} plays)`),
    top_tracks_period:trackL.slice(0,15).map((x: any,i: number)=>`${i+1}. ${lname(x)} (${x.playcount} plays)`),
    top_albums_period:lfmList(AL,"topalbums","album").slice(0,15).map((x: any,i: number)=>`${i+1}. ${lname(x)} (${x.playcount} plays)`),
    artist_genres:artists.slice(0,15).map((a: any)=>`${a.name}: ${(a.genres||[]).join(", ")||"no tags"}`),
    deck_artists_top5:artists.slice(0,5).map((a: any)=>a.name)};
  // Play counts from Last.fm, shown on the cards
  const lfmPlays={artist:{} as Record<string,number>, track:{} as Record<string,number>, album:{} as Record<string,number>};
  artistL.forEach((x: any)=>{ lfmPlays.artist[aid(x.name)]=Number(x.playcount)||0; });
  trackL.forEach((x: any)=>{ lfmPlays.track[tKey(x)]=Number(x.playcount)||0; });
  lfmList(AL,"topalbums","album").forEach((x: any)=>{ lfmPlays.album[aid(x.artist?.name||"")+"|"+baseTitle(x.name)]=Number(x.playcount)||0; });
  return {affRank, uid:user, user, avatar:"", artists, tracks, top100:ranked.slice(0,100).map(x=>x.t), allTracks:ranked.map(x=>x.t), albumScore, extraAlbums, climber:null, genreMap, range, lastfm:true, lfmPlays, quipIdx:nextQuips()};
}

// ---------- Apple Music (MusicKit JS). Apple only shares recent plays, so this is the "Recent plays" view. ----------
let appleDev: string|null = null;
async function appleDevToken(){
  if(appleDev) return appleDev;
  const r = await fetch("/api/apple-token"); const j = await r.json().catch(()=>({}));
  if(!r.ok||!j.token) throw new Error(j.error||"Apple Music isn't set up yet.");
  appleDev = j.token; return appleDev;
}
function loadMusicKit(): Promise<any>{
  return new Promise((resolve,reject)=>{
    const ready=()=>{ const mk=(window as any).MusicKit; mk ? resolve(mk) : reject(new Error("MusicKit didn't load.")); };
    if((window as any).MusicKit) return ready();
    document.addEventListener("musickitloaded", ready, {once:true});
    const sc=document.createElement("script"); sc.src="https://js-cdn.apple.com/musickit/v3/musickit.js"; sc.async=true;
    sc.onerror=()=>reject(new Error("Couldn't load Apple Music."));
    document.head.appendChild(sc);
  });
}
async function appleLogin(){
  $("#apple-login").setAttribute("aria-busy","true"); $("#apple-label").textContent="Connecting to Apple Music…";
  try{
    const dev = await appleDevToken();
    const MK = await loadMusicKit();
    await MK.configure({developerToken:dev, app:{name:"Deck My Wrap", build:"1.0"}});
    const userToken = await MK.getInstance().authorize();
    store.set("ec_apple_token", userToken);
    appleUser = userToken; mode = "apple"; show(true);
  }catch(err){ showErr("Apple Music sign-in failed: "+(err.message||err)); }
  finally{ $("#apple-login").removeAttribute("aria-busy"); $("#apple-label").textContent="Continue with Apple Music"; }
}
const appleGet = async (path: string, userToken: string) => {
  const r = await fetch("https://api.music.apple.com/v1"+path, {headers:{Authorization:"Bearer "+await appleDevToken(), "Music-User-Token":userToken}});
  if(r.status===401||r.status===403){ store.del("ec_apple_token"); throw new Error("Apple Music sign-in expired. Sign in again."); }
  if(!r.ok) throw new Error("Apple Music error "+r.status);
  return r.json();
};
async function loadApple(userToken: string){
  // Apple returns up to 50 recent plays, 10 per page.
  const plays: any[] = [];
  for(const offset of [0,10,20,30,40]){
    const j = await appleGet(`/me/recent/played/tracks?limit=10&offset=${offset}`, userToken).catch(e=>{ if(!plays.length) throw e; return null; });
    if(!j||!j.data?.length) break;
    plays.push(...j.data);
  }
  if(!plays.length) throw new Error("No recent plays found on Apple Music yet. Play some music, then try again.");

  // Each play counts once, so a song's score is how often it appears in those plays.
  const score=new Map<string,number>(), info=new Map<string,any>(), genres=new Map<string,Set<string>>();
  const tScore=new Map<string,number>(), tObj=new Map<string,any>(), albumScore: Record<string,number>={};
  plays.forEach(p=>{
    const a=p.attributes||{}; const name=a.artistName||"";
    const lead={id:"apple:"+String(name).toLowerCase(), name, genres:[], images:[]};
    const albumName=a.albumName||a.name||"";
    const k=lead.id+"|"+baseTitle(a.name);
    if(!tObj.has(k)){
      const albId=p.relationships?.albums?.data?.[0]?.id||albumName;
      const album={id:albId, name:albumName, artists:[lead], release_date:a.releaseDate||null, total_tracks:null, album_type:"album", images:[]};
      const explicit = a.contentRating==="explicit" ? true : a.contentRating==="clean" ? false : null;
      tObj.set(k,{id:k, name:a.name, artists:[lead], album, duration_ms:a.durationInMillis||null, explicit});
    }
    tScore.set(k,(tScore.get(k)||0)+1);
    if(!info.has(lead.id)) info.set(lead.id, lead);
    score.set(lead.id,(score.get(lead.id)||0)+1);
    if(!genres.has(lead.id)) genres.set(lead.id,new Set());
    (a.genreNames||[]).forEach((g: string)=>genres.get(lead.id)!.add(String(g).toLowerCase()));
    const ak=lead.id+"|"+baseTitle(albumName);
    albumScore[ak]=(albumScore[ak]||0)+1;
  });
  const ranked=[...tScore.entries()].sort((x,y)=>y[1]-x[1]).map(([k,sc])=>({t:tObj.get(k),sc}));
  const tracks=ranked.slice(0,50).map(x=>x.t);
  const artists=[...score.entries()].sort((x,y)=>y[1]-x[1]).slice(0,50).map(([id])=>({...info.get(id), genres:[...(genres.get(id)||[])].slice(0,5)}));
  const genreMap=Object.fromEntries(artists.map(a=>[a.id,a.genres]));
  (window as any).__appleDebug={plays:plays.length, distinct_songs:tScore.size,
    top_artists:artists.slice(0,15).map((a,i)=>`${i+1}. ${a.name} (${score.get(a.id)} plays): ${a.genres.join(", ")||"no genres"}`),
    top_songs:tracks.slice(0,15).map((t,i)=>`${i+1}. ${t.name} — ${t.artists[0].name} (${ranked[i].sc} plays)`)};
  return {affRank:{}, uid:"apple", user:"Apple Music listener", avatar:"", artists, tracks, top100:tracks, allTracks:ranked.map(x=>x.t), albumScore, extraAlbums:[], climber:null, genreMap, range:"recent", apple:true, jokeIdx:nextJoke(ARTIST_JOKES.length)};
}

// ---------- data → cards ----------
// Light-hearted facts for the Top Song card, picked from what the data supports (first two that apply).
function songQuips(tracks, climber){
  if(!tracks.length) return "";
  const N=tracks.length, q=[];
  if(climber) q.push(`${climber.name} climbed from #${climber.from} to #${climber.to} in six months. That's not a climb, that's a jetpack.`);
  const ex=Math.round(100*tracks.filter(t=>t.explicit).length/N);
  if(tracks.every(t=>t.explicit==null)){}
  else if(ex>=60) q.push(`${ex}% of your top ${N} is explicit. Your aux privileges are under review.`);
  else if(ex===0) q.push(`0% explicit. Your playlist could cater a church bake sale.`);
  const crowd=tracks.slice(0,10).find(t=>(t.artists||[]).length>=3);
  if(crowd) q.push(`${crowd.name} needed ${crowd.artists.length} artists to win you over. Group project energy.`);
  const durs=tracks.map(t=>t.duration_ms).filter(Boolean);
  if(durs.length) q.push(`Your average song runs ${mmss(durs.reduce((a,b)=>a+b,0)/durs.length)}. Commitment, but make it bite-sized.`);
  return q.slice(0,2).join(" ");
}
// Light-hearted album facts, from your own top songs (first two that apply).
function albumQuips(tracks, albumList){
  if(!tracks.length || !albumList.length) return "";
  const N=tracks.length, q=[];
  const full=albumList.find(x=>x.al.total_tracks>2 && x.hits.length>=x.al.total_tracks);
  if(full) q.push(`Every single song on ${full.al.name} made your top ${N}. You didn't listen to the album, you moved in.`);
  const most=[...albumList].sort((a,b)=>b.hits.length-a.hits.length)[0];
  if(most && most!==full && most.hits.length>=3) q.push(`${most.al.name} has ${most.hits.length} songs in your top ${N}. That's not an album, that's a subscription.`);
  const dated=albumList.filter(x=>yr(x.al.release_date));
  const oldest=dated.length?dated.reduce((a,b)=>yr(a.al.release_date)<=yr(b.al.release_date)?a:b):null;
  if(oldest && YEAR-yr(oldest.al.release_date)>=10) q.push(`${oldest.al.name} (${yr(oldest.al.release_date)}) is still in rotation. Some albums age like wine; this one has tenure.`);
  const pct=Math.round(100*tracks.filter(t=>yr(t.album?.release_date)===YEAR).length/N);
  if(!tracks.some(t=>t.album?.release_date)){}
  else if(pct>=60) q.push(`${pct}% of your top ${N} dropped in ${YEAR}. You don't follow trends, you refresh them.`);
  else if(pct<=15) q.push(`Only ${pct}% of your top ${N} is from ${YEAR}. New music has to earn it with you.`);
  if(albumList.length>=25) q.push(`Your top ${N} spans ${albumList.length} releases. You treat albums like a tasting menu.`);
  else if(albumList.length<=10) q.push(`Just ${albumList.length} releases in your top ${N}. You don't browse, you commit.`);
  const singles=tracks.filter(t=>t.album?.album_type==="single").length;
  if(singles>=5) q.push(`${singles} of your top ${N} are singles. Why commit to an album when you can speed-date?`);
  return q.slice(0,2).join(" ");
}
// Last.fm cards: plays and genre tags instead of the Spotify-only facts
function lastfmCards(d: any, out: any, tracks: any[], artists: any[], albumList: any[]){
  const P=d.lfmPlays, fmt=(n: number)=>n.toLocaleString("en-US"), uniq=new Set(tracks.flatMap(t=>(t.artists||[]).map((a: any)=>a.id))).size;
  const tags=(id: string)=>(d.genreMap?.[id]||[]).slice(0,2).map((g: string)=>cap(g));
  // Each load picks a line different from the last visit's (kept for this load, so paging doesn't change the text)
  d.quipIdx ??= nextQuips();
  const quip=(k: string, lines: string[])=>lines[d.quipIdx[k]%lines.length];
  if(out.artist && artists[0]){
    const a=artists[0], n=P.artist[a.id]||0, g=tags(a.id);
    out.artist.strip=[g.length?g.join(", "):"No tags", `#1 of ${artists.length} artists`, "All time"].join(" · ");
    out.artist.stats=[["plays", fmt(artists.reduce((s: number,x: any)=>s+(P.artist[x.id]||0),0))], ["genre", g[0]||"–"], ["artists", artists.length]];
    out.artist.flavor=quip("artist", [
      `${a.name} has ${fmt(n)} plays on Last.fm. That's not a phase, that's a whole personality.`,
      `${fmt(n)} plays for ${a.name}. Touching grass was an option, and you said no.`,
      `${fmt(n)} plays and counting. ${a.name} isn't your favorite artist, ${a.name} is your entire mood.`,
      `Your ${fmt(n)} plays on ${a.name} say it all: no thoughts, just vibes, zero regrets.`]);
    out.artist.hp=fmt(n); out.artist.hpLabel="plays";
    out.artist.runners=artists.slice(1,50).map((x: any)=>({id:x.id, main:x.name, sub:`${fmt(P.artist[x.id]||0)} plays · ${tags(x.id)[0]||"no tags"}`}));
  }
  if(out.track && tracks[0]){
    const t=tracks[0], lead=t.artists?.[0]?.name||"", n=P.track[t.id]||0;
    const same=tracks.filter((x: any)=>x.artists?.some((z: any)=>z.name===lead)).length;
    out.track.strip=[lead, "All time"].join(" · ");
    out.track.stats=[["plays", fmt(tracks.reduce((s: number,x: any)=>s+(P.track[x.id]||0),0))], ["rank", `#1/${tracks.length}`], ["artist songs", same]];
    out.track.flavor=quip("track", [
      `You played this song ${fmt(n)} times. Your top 50 songs cover ${uniq} artists, so your taste is all over the place, and that's a good thing.`,
      `${fmt(n)} plays on this one. Your top 50 songs come from ${uniq} artists. Your playlist is a whole situation.`,
      `${fmt(n)} replays. This song on repeat, and honestly it is giving main character.`,
      `Your top 50 songs span ${uniq} artists, and this one got ${fmt(n)} plays. You ate, left no crumbs, and then played it again.`]);
    out.track.hp=fmt(n); out.track.hpLabel="plays";
    out.track.runners=tracks.slice(1,50).map((x: any)=>({id:x.id, main:x.name, sub:`${fmt(P.track[x.id]||0)} plays · ${x.artists?.[0]?.name||""}`}));
  }
  if(out.album && albumList[0]){
    const top=albumList[0], al=top.al, lead=al.artists?.[0]?.name||"", n=P.album[top.key]||0;
    out.album.strip=[lead, "All time"].join(" · ");
    out.album.stats=[["plays", fmt(albumList.reduce((s: number,x: any)=>s+(P.album[x.key]||0),0))], ["rank", `#1/${albumList.length}`], ["albums", albumList.length]];
    out.album.flavor=quip("album", [
      `${fmt(n)} plays on ${al.name}, and not one skip. The skip button is lonely and it's your fault.`,
      `${al.name} has ${fmt(n)} plays. Full album listeners only, no shuffle, no mercy.`,
      `${fmt(n)} plays and still no skips on ${al.name}. Commitment is giving.`,
      `${al.name} has ${fmt(n)} plays. The album is the moodboard and you are the aesthetic.`]);
    out.album.hp=fmt(n); out.album.hpLabel="plays";
    out.album.runners=albumList.slice(1,50).map((x: any)=>({id:x.key, main:x.al.name, sub:`${fmt(P.album[x.key]||0)} plays`}));
  }
}
// Covers picked with "Find cover", by item id (song or album). Kept in memory for this visit.
let imgOverride: Record<string,string>={};
// Funny one-liners for the top artist card. One is picked per artist, so each artist gets the same joke every time.
const ARTIST_JOKES: ((n: string)=>string)[] = [
  n=>`${n} is in your top artists. Your playlist did all the work and didn't even ask for credit.`,
  n=>`${n} is your number one. Your friends are still waiting for you to explain why.`,
  n=>`${n} made the list. Somewhere, a shuffle button is very disappointed.`,
  n=>`${n} is your top artist. Your phone's storage is fine, but your heart is full.`,
  n=>`${n} ranks high on your list. Your mom says it's the only thing you ever play.`,
  n=>`${n} is on top of your list. Your skip button has never been so lonely.`,
];
function buildCards(d){
  const {artists,tracks,genreMap,range,albumPick}=d;
  const top100=d.top100||tracks;
  if(!artists.length && !tracks.length) throw new Error("No top items for this period. Try a longer range.");
  const rangeTxt=d.lastfm?(LASTFM_LABEL[range]||"All time"):RANGE_LABEL[range];
  const years=tracks.map(t=>yr(t.album?.release_date)).filter(Boolean);
  const avgYear=years.length?Math.round(years.reduce((a,b)=>a+b,0)/years.length):null;
  const uniqArtists=new Set(tracks.flatMap(t=>(t.artists||[]).map(a=>a.id))).size;
  const explicitKnown=tracks.some(t=>t.explicit!=null);
  const explicitPct=tracks.length?Math.round(100*tracks.filter(t=>t.explicit).length/tracks.length):0;
  const atkDmg=rank=>String(rank).padStart(2,"0");
  const p2=n=>n==null||n===""?"–":String(n).padStart(2,"0");
  const albums=new Map();
  const srcTracks=d.allTracks||tracks;
  srcTracks.forEach((t,i)=>{ const al=t.album; if(!al) return; const k=(al.artists?.[0]?.id||t.artists?.[0]?.id||"")+"|"+baseTitle(al.name);
    const e=albums.get(k)||{al,key:k,score:0,hits:[]};
    e.score = d.albumScore ? (d.albumScore[k]||0) : e.score+Math.pow(i+1,-0.6);
    const r=tracks.indexOf(t); if(r>=0) e.hits.push({t,rank:r+1});
    albums.set(k,e); });
  albums.forEach(e=>e.hits.sort((a,b)=>a.rank-b.rank));
  let albumList=[...albums.values()].sort((a,b)=>b.score-a.score);
  (d.extraAlbums||[]).forEach(al=>{ const k=(al.artists?.[0]?.id||"")+"|"+baseTitle(al.name); if(!albumList.some(x=>x.key===k)) albumList.push({al,key:k,score:(d.albumScore||{})[k]||0,hits:[]}); });
  albumList.sort((a,b)=>b.score-a.score);
  if(albumPick?.length){ const pinned=albumPick.map(k=>albumList.find(x=>x.key===k)).filter(Boolean); albumList=[...pinned,...albumList.filter(x=>!pinned.includes(x))]; }
  const out: Record<string, any> = {};

  const a=artists[0];
  if(a){
    const {type,genre}=typeFromGenres(a.genres,a.name);
    const theirs=tracks.map((t,i)=>({t,rank:i+1})).filter(x=>x.t.artists?.some(z=>z.id===a.id));
    const albumsOf=new Set(theirs.map(x=>x.t.album?.id)).size;
    const share=genre?artists.filter(x=>(x.genres||[]).some(g=>g.toLowerCase()===genre.toLowerCase())).length:0;
    const feats=theirs.filter(x=>x.t.artists?.[0]?.id!==a.id).length;
    const pct=tracks.length?Math.round(100*theirs.length/tracks.length):0;
    const s_=n=>n===1?"":"s";
    const atks=artists.slice(1,5).map((x,i0)=>{ const i=i0+1; const songs=tracks.map((t,k)=>({t,k})).filter(o=>o.t.artists?.some(z=>z.id===x.id));
      return {name:x.name,dmg:d.lfmPlays?.artist?.[x.id] ? String(d.lfmPlays.artist[x.id]) : p2(i+1),cost:i===1?2:1,
        text: ""}; });
    out.artist={kind:"artist",stage:"Top Artist",name:a.name,url:a.external_urls?.spotify,type,hp:YEAR,img:a.images?.[0]?.url,fit:a.fit,hl:!!a.highlight,
      strip:[genre&&cap(genre),rangeTxt].filter(Boolean).join(" · "),atks,
      stats:[["genre",genre?cap(genre):(a.genres||[])[0]?cap(a.genres[0]):"–"],["top song",a.topSong||"–"],["latest",a.latest?.name||"–"]],
      flavor: ARTIST_JOKES[d.jokeIdx??0](a.name),
      id:a.id,top1:(a.genres||[])[0]||"",runners:artists.slice(1,50).map(x=>({id:x.id,main:x.name,sub:(x.genres||[])[0]||""})),num:1,total:artists.length};
  }
  const t=tracks[0];
  if(t){
    const lead=t.artists?.[0];
    const {type,genre}=typeFromGenres(genreMap[lead?.id],t.name+" "+(t.album?.name||""));
    const y=yr(t.album?.release_date);
    const same=tracks.filter(x=>x.artists?.some(z=>z.id===lead?.id)).length-1;
    const diff=y&&avgYear?y-avgYear:null;
    const ageTxt=diff===null?"":diff<0?`${-diff} year${diff<-1?"s":""} older than`:diff>0?`${diff} year${diff>1?"s":""} newer than`:"right at";
    out.track={kind:"track",stage:"Top Song",name:t.name,url:t.external_urls?.spotify,type,hp:YEAR,img:t.img||t.album?.images?.[0]?.url,
      strip:[(t.artists||[]).map(x=>x.name).join(", "),mmss(t.duration_ms),y].filter(Boolean).join(" · "),hl:!!t.highlight,
      atks:tracks.slice(1,3).map((x,i0)=>({name:x.name,dmg:d.lfmPlays?.track?.[x.id] ? String(d.lfmPlays.track[x.id]) : p2(i0+2),cost:i0===0?2:1,text:[(x.artists||[]).map(a=>a.name).join(", "),x.album?.name].filter(Boolean).join(" · ")})),
      stats:[["NO.",`${String(1).padStart(3,"0")}/${String(tracks.length).padStart(3,"0")}`],["LEN",t.duration_ms?mmss(t.duration_ms):"–"],["RELEASED",y||"–"]],
      flavor:TRACK_JOKES[(d.jokeIdx??0)%TRACK_JOKES.length](t.name),
      id:t.id,top1:t.artists?.[0]?.name||"",runners:tracks.slice(1,50).map(x=>({id:x.id,main:x.name,sub:x.artists?.[0]?.name||""})),num:1,total:tracks.length};
  }
  const top=albumList[0];
  if(top){
    const al=top.al, lead=al.artists?.[0];
    const {type,genre}=typeFromGenres(genreMap[lead?.id],al.name);
    const y=yr(al.release_date), share=al.total_tracks?Math.round(100*top.hits.length/al.total_tracks):null;
    const atks=albumList.slice(1,3).map((x,i0)=>({name:x.al.name,dmg:d.lfmPlays?.album?.[x.key] ? String(d.lfmPlays.album[x.key]) : p2(i0+2),cost:i0===0?2:1,
      text:[(x.al.artists||[]).map(a=>a.name).join(", "),yr(x.al.release_date)].filter(Boolean).join(" · ")}));
    // Album facts from the top-50 songs
    const relCount=albumList.length;
    const thisYear=tracks.filter(t=>yr(t.album?.release_date)===YEAR).length;
    const pctYear=tracks.length?Math.round(100*thisYear/tracks.length):0;
    const most=[...albumList].sort((a,b)=>b.hits.length-a.hits.length)[0];
    const dated=albumList.filter(x=>yr(x.al.release_date));
    const oldest=dated.length?dated.reduce((a,b)=>yr(a.al.release_date)<=yr(b.al.release_date)?a:b):null;
    const singles=tracks.filter(t=>t.album?.album_type==="single").length;
    const facts=[`${al.name} was released in ${y||"an unknown year"}${al.total_tracks?` and has ${al.total_tracks} tracks`:""}.`];
    out.album={kind:"album",stage:"Top Album",name:al.name,url:al.external_urls?.spotify,type,hp:YEAR,img:al.images?.[0]?.url,
      strip:[(al.artists||[]).map(x=>x.name).join(", "),al.album_type==="ep"?"EP":cap(al.album_type||"album"),y].filter(Boolean).join(" · "),atks,hl:!!al.highlight,stats:[["tracks",al.total_tracks??"–"],["released",y||"–"],["type",al.album_type==="ep"?"EP":cap(al.album_type||"album")]],
      flavor:ALBUM_JOKES[(d.jokeIdx??0)%ALBUM_JOKES.length](al.name),
      id:top.key,top1:top.hits.length?`${top.hits.length} track${top.hits.length>1?"s":""}`:"",runners:albumList.slice(1,50).map(x=>({id:x.key,main:x.al.name,sub:x.hits.length?`${x.hits.length} track${x.hits.length>1?"s":""}`:""})),num:1,total:albumList.length};
  }
  if(d.lfmPlays) lastfmCards(d, out, tracks, artists, albumList);
  for(const k of ["artist","track","album"]) if(out[k] && imgOverride[out[k].id]) out[k].img=imgOverride[out[k].id];
  for(const c of Object.values(out)) c.range=rangeTxt;
  return {cards:out, stats:{tracks:tracks.length, artists:artists.length, releases:albumList.length}};
}

// ---------- render ----------
function placeholderArt(c){
  const T=TYPES[c.type], full=shortName(c.name)||"♪", L=[...full].length;
  // The full name, sized to fit the picture: the same design as before, with the whole name spelled out
  const fs=Math.max(22, Math.min(92, Math.floor(250/(L*0.6)))), wide=L*0.6*fs>250;
  const name=`<text x="34" y="150" font-family="Rubik,Arial,sans-serif" font-weight="900" font-style="italic" font-size="${fs}" fill="#fff" opacity=".92"${wide?` textLength="250" lengthAdjust="spacingAndGlyphs"`:""}>${esc(full)}</text>`;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220"><defs><radialGradient id="g" cx=".3" cy=".25" r="1"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${T.l}"/><stop offset="1" stop-color="${T.c}"/></radialGradient></defs><rect width="320" height="220" fill="url(#g)"/>${[0,1,2,3,4].map(i=>`<circle cx="${40+i*62}" cy="${175-i*20}" r="${26+i*8}" fill="#fff" opacity="${.1+i*.04}"/>`).join("")}<g transform="translate(222 22) scale(3.4)" opacity=".55"><path d="${T.p}" fill="#fff" fill-rule="evenodd"/></g>${name}</svg>`;
  return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
}
// Card titles drop extras like "(feat. …)", "[Remastered]" or " - Live" and shrink to fit long names.
function shortName(n){ return String(n||"").trim() || String(n||""); }  // full metadata, as Spotify provides it; long names shrink to fit
function nameSize(n){ const L=[...n].length; return Math.max(4.2, Math.min(6, +(35/(L*0.62)).toFixed(2))); }   // legible minimum; long names wrap onto two lines
// Spotify cards link their artwork back to the album, song or artist on Spotify
function artLink(c, inner){
  return c.url ? `<a class="art-link" href="${esc(c.url)}" target="_blank" rel="noopener" aria-label="Open ${esc(c.name)} on Spotify">${inner}</a>` : inner;
}
function cardHTML(c){
  const T=TYPES[c.type];
  const cost=n=>Array.from({length:n},(_,i)=>icon(i===0?c.type:"normal",true)).join("");
  return `<article class="card" data-k="${c.slot!==undefined?c.slot:c.kind}" style="--t:${T.c};--tl:${T.l}" aria-label="${esc(c.stage)}: ${esc(c.name)}"><div class="face">
    <div class="top"><span class="stage">${esc(c.stage)}</span><h2 class="name" title="${esc(c.name)}" style="font-size:calc(${nameSize(shortName(c.name))}cqw + 2px + var(--fx,0px))">${c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener" class="sp-link">${esc(shortName(c.name))}</a>` : esc(shortName(c.name))}</h2><span class="hp"><small>${esc(c.hpLabel||"HP")}</small>${c.hp}${icon(c.type)}</span></div>
    ${artLink(c, c.img ? `<div class="art art-fill${c.kind!=="artist"?" sq":""}"${mode==="lastfm"?` data-upload="${esc(c.id)}" title="Click to upload your own picture"`:""} role="img" aria-label="${esc(c.name)}" style="--bg:url(&quot;${esc(c.img)}&quot;)"></div>`
      : mode==="lastfm" && pendingCover.has(c.id) ? `<div class="art sq name-art" data-upload="${esc(c.id)}" title="Click to upload your own picture">Loading image...</div>`
      : mode==="lastfm" && c.kind==="album" ? `<div class="art sq name-art" data-upload="${esc(c.id)}" title="Click to upload your own picture" style="font-size:${nameSize(shortName(c.name))}cqw">${esc(shortName(c.name))}</div>`
      : `<div class="art${c.kind!=="artist"?" sq":""}"${mode==="lastfm"?` data-upload="${esc(c.id)}" title="Click to upload your own picture"`:""}><img src="${placeholderArt(c)}" alt="" style="width:100%;height:100%;display:block"></div>`)}
    <div class="strip">${esc(cap(c.type))} type · ${esc(c.strip)}</div>
    ${c.atks.map(a=>`<div class="atk"><span class="cost">${cost(a.cost)}</span><h3 title="${esc(a.name)}">${esc(shortName(a.name))}</h3><span class="dmg">${a.dmg}</span><p>${esc(a.text)}</p></div>`).join("")}
    <div class="stats">${c.stats.map(([k,v])=>`<div><span class="sk">${esc(k)}</span><b>${esc(v)}</b></div>`).join("")}</div>
    ${c.flavor?`<div class="flavor">${c.hl?"<b>★</b> ":""}${esc(c.flavor)}</div>`:""}
    <div class="foot"><span>Deck My Wrap · ${YEAR}</span><span>${esc(SITE_LABEL)}</span></div>
  </div></article>`;
}
let current=null;
function render(built, who){
  const {cards,stats}=built, order=[cards.track,cards.artist,cards.album].filter(Boolean);
  current={order,who};
  const A=cards.artist||order[0], B=cards.album||order[order.length-1], C=cards.track||order[0];
  const owner = who ? `${who}${/s$/i.test(who)?"’":"’s"}` : "Your";
  $("#out").innerHTML = `
  <div class="dstage" id="stage" aria-live="polite"></div>
  ${mode==="demo" || mode==="lastfm" || mode==="spotify" ? "" : `<div class="cover-row"><button type="button" class="btn-line" data-cover="album">Find cover for album</button></div>`}
  ${mode==="demo" || mode==="lastfm" ? "" : mode==="apple" ? `<p class="disclaimer"><b>Disclaimer:</b> Apple Music only shares your recent plays, so these cards are estimated from those plays. They may not match your Wrap exactly.</p>` : ""}
  ${mode==="demo" ? "" : noPins() ? "" : `<p class="note pick-note">Not matching your Wrap? Tap names in order to set your #1, #2 and #3. Tap again to unpin.</p>
  
  <div class="cols">${order.map((c,i)=>`<div class="tile"><h3>${icon(c.type,false).replace('class="ico"','class="ico" style="width:22px;height:22px"')}Top ${KIND[c.kind]}s</h3>
    <ol start="${clampPage(c.kind,c.runners.length+1)*LIST_PAGE+1}">${pageItems(c.kind,[{id:c.id,main:c.name,sub:c.top1||""},...c.runners]).map((r,j)=>`<li><span class="rk">${clampPage(c.kind,c.runners.length+1)*LIST_PAGE+j+1}.</span><div>${noPins() ? `<span>${esc(r.main)}</span>` : `<button type="button" class="pick" data-pk="${c.kind}" data-id="${esc(r.id)}" title="${esc(r.main)}"${(picks[c.kind]||[]).includes(r.id)?` data-pin="${(picks[c.kind]||[]).indexOf(r.id)+1}"`:""}>${esc(r.main)}</button>`}${(picks[c.kind]||[]).includes(r.id)?`<b class="pin">#${(picks[c.kind]||[]).indexOf(r.id)+1}</b>`:""}${r.sub?`<span>· ${esc(r.sub)}</span>`:""}</div></li>`).join("")}</ol>${pager(c.kind,c.runners.length+1)}
    <button class="btn-line" data-card="${i}">Save ${KIND[c.kind]} card</button></div>`).join("")}</div>`}`;
  showLayout(lastKind);
}
// 9:16 Instagram Story arrangements, one per layout. Positions are in story pixels (1080 x 1920).
const LIST_PAGE=10, listPage={};   // lists show 10 at a time; arrows page through them
function clampPage(kind,n){ const pages=Math.max(1,Math.ceil(n/LIST_PAGE)); listPage[kind]=Math.min(Math.max(0,listPage[kind]||0),pages-1); return listPage[kind]; }
function pageItems(kind,items){ const p=clampPage(kind,items.length); return items.slice(p*LIST_PAGE,(p+1)*LIST_PAGE); }
function pager(kind,total){ const pages=Math.ceil(total/LIST_PAGE); if(pages<=1) return ""; const p=clampPage(kind,total);
  return `<div class="pager"><button type="button" class="pg" data-pg="${kind}" data-dir="-1" aria-label="Previous 10" ${p===0?"disabled":""}>‹</button><span>${p*LIST_PAGE+1}–${Math.min(total,(p+1)*LIST_PAGE)} of ${total}</span><button type="button" class="pg" data-pg="${kind}" data-dir="1" aria-label="Next 10" ${p>=pages-1?"disabled":""}>›</button></div>`; }
const STORY={   // [left, top, width, rotation] in story pixels; every card stays ≥40px inside 1080x1920
  portrait:{artist:[300,268,480,0], track:[40,980,480,0], album:[560,980,480,0]},
  even:    {artist:[300,268,480,0], track:[40,980,480,0],  album:[560,980,480,0]},
  strip:   {artist:[360,690,360,0], track:[30,728,320,0], album:[730,728,320,0]},
  fan:     {artist:[335,680,410,0], track:[70,760,330,-12], album:[680,760,330,12]}
};
// The big top card: the artist card, or whichever card sits in slot 1 in Create your own
const isTop=(c: any)=>(c.posKey||c.kind)==="artist";
function buildStory(layout){
  const {order}=current, A=order.find(isTop)||order[0], pos=STORY[layout]||STORY.portrait, T=TYPES[A.type];
  const el=document.createElement("div"); el.className="ig ig-story exporting ig-st-"+layout;
  const cards=[...order].sort((a,b)=>Number(isTop(a))-Number(isTop(b)));   // artist painted last = on top
  el.innerHTML=cards.map(c=>{ const [l,t,w,r]=pos[c.posKey||c.kind]; return cardHTML(c).replace('<article class="card"',`<article class="card" data-s="1" style-pos="${l},${t},${w},${r}"`); }).join("")
  ;
  el.querySelectorAll<HTMLElement>("[style-pos]").forEach((n: any)=>{ const [l,t,w,r]=n.getAttribute("style-pos").split(",").map(Number);
    n.style.left=l+"px"; n.style.top=t+"px"; n.style.width=w+"px"; if(r) n.style.transform=`rotate(${r}deg)`; if(n.querySelector(".stage")?.textContent==="Top Artist") n.style.zIndex=2; n.removeAttribute("style-pos"); });
  return el;
}
function buildExport(kind: string, only?: any){
  if(kind==="story") return buildStory(only||lastKind);
  const {order}=current, el=document.createElement("div"); el.className=`ig ig-${kind} exporting`;
  if(kind==="single") el.innerHTML=cardHTML(only);
  else if(kind!=="portrait") el.innerHTML=order.map(cardHTML).join("");
  else { const A=order.find(isTop), rest=order.filter(c=>c!==A);
    el.innerHTML = A ? `<div class="ig-line ig-top">${cardHTML(A)}</div><div class="ig-line">${rest.map(cardHTML).join("")}</div>` : `<div class="ig-line">${order.map(cardHTML).join("")}</div>`; }
  return el;
}
let bgChoice="auto";
function topTint(){ const A=current.order.find(isTop)||current.order[0]; return TYPES[A.type].l; }
function paintBg(ctx,W,H){
  if(bgChoice==="transparent") return;
  if(bgChoice==="auto"){ const t=topTint(), g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,t); g.addColorStop(.45,"#fff"); g.addColorStop(.6,"#fff"); g.addColorStop(1,t); ctx.fillStyle=g; }
  else ctx.fillStyle=bgChoice;
  ctx.fillRect(0,0,W,H);
}
function isDarkBg(){ if(bgChoice==="auto"||bgChoice==="transparent") return false; const n=parseInt(bgChoice.slice(1),16); return (0.299*(n>>16)+0.587*(n>>8&255)+0.114*(n&255))<140; }
// Multi-word names wrap onto up to two lines. A single long word can't wrap, so its font shrinks until it fits the card.
function fitNames(root: ParentNode){
  root.querySelectorAll<HTMLElement>(".name").forEach(el=>{
    if(/\s/.test((el.textContent||"").trim())) return;
    let fs=parseFloat(getComputedStyle(el).fontSize);
    while(el.scrollWidth>el.clientWidth+1 && fs>8){ fs-=1; el.style.fontSize=fs+"px"; }
  });
}
async function renderExport(kind: string, only?: any){
  if(!current || !window.html2canvas) return null;
  const el=buildExport(kind, only); document.body.appendChild(el); fitNames(el);
  try{
    const isStory=kind==="story", sc=kind==="single"?3:isStory?2.5:1, k=isStory?0.4:1;   // story renders at 2.5x, saved at 1080x1920
    const cv=await html2canvas(el,{useCORS:true,scale:sc,width:el.offsetWidth,height:el.offsetHeight,backgroundColor:null});
    const er=el.getBoundingClientRect(), rs=[...el.querySelectorAll(".card")].map(c=>c.getBoundingClientRect());
    const cTop=(rs.length?Math.min(...rs.map(r=>r.top))-er.top:0)*sc, cBot=(rs.length?Math.max(...rs.map(r=>r.bottom))-er.top:cv.height/sc)*sc;
    const pad=56*sc, top0=Math.max(0,cTop-pad), out=document.createElement("canvas"), oy=isStory?0:top0;
    out.width=Math.round(cv.width*k); out.height=isStory?Math.round(cv.height*k):Math.round((cBot-top0+26*sc+pad)*k);
    const ctx=out.getContext("2d");
    ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality="high";
    paintBg(ctx,out.width,out.height);
    ctx.save(); ctx.shadowColor="rgba(0,0,0,.30)"; ctx.shadowBlur=30*sc*k; ctx.shadowOffsetY=14*sc*k; ctx.drawImage(cv,0,-oy*k,cv.width*k,cv.height*k); ctx.restore();
    return await new Promise(r=>out.toBlob(r,"image/png"));
  } finally { el.remove(); }
}
function saveBlob(blob, name){ const a=document.createElement("a"); a.download=name; a.href=URL.createObjectURL(blob); a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); }
const wait = ms => new Promise(r=>setTimeout(r,ms));
async function runDownload(kind: string, btn: any, only?: any){
  const label=btn.textContent; btn.textContent="Rendering…"; btn.disabled=true;
  try{
    if(!window.html2canvas) throw 0;
    if(SIZES[kind]){ saveBlob(await getBlob("story:"+kind), `deckmywrap-${LAYOUT[kind][1]}.png`); }
    else { const list = only ? [only] : current.order;
      for(const c of list){ saveBlob(await renderExport("single", c), `deckmywrap-${KIND[c.kind]}.png`); await wait(350); } }
    btn.textContent=label;
  }catch{ btn.textContent="Couldn’t render, try again"; setTimeout(()=>btn.textContent=label,2500); }
  finally{ btn.disabled=false; }
}
document.addEventListener("click", e=>{
  const v=(e.target as HTMLElement).closest<HTMLElement>("[data-pv]"); if(v){ showLayout(v.dataset.pv); return; }
  const b=(e.target as HTMLElement).closest("[data-card]"); if(!b) return;
  const i=+(b as HTMLElement).dataset.card!, c=current.order[i];
  if(toPhotos) saveToPhotos("card"+i, `deckmywrap-${KIND[c.kind]}.png`, b, ()=>runDownload("each", b, c));
  else runDownload("each", b, c);
});
const KIND={artist:"artist",track:"song",album:"album"};
const SIZES={portrait:[1080,1350],strip:[1472,880],even:[1520,760],fan:[1454,880],story:[1080,1920]};
const LAYOUT={portrait:["Stacked","stacked"],strip:["Lined up","lined-up"],even:["Same size","same-size"],fan:["Fanned","fanned"]};
let lastKind="strip";
function fitStage(){
  const st=$("#stage"); if(!st || !st.firstElementChild) return;
  const [W,H]=SIZES[lastKind], avail=$("#out").clientWidth;
  const k=Math.min(avail/W, (innerHeight*0.95)/H, 1);
  st.style.width=Math.floor(W*k)+"px"; st.style.height=Math.floor(H*k)+"px"; st.firstElementChild.style.transform=`scale(${k})`;
  st.style.borderRadius="10px";
  st.style.background = mode==="demo" ? "transparent" : bgChoice==="transparent" ? "repeating-conic-gradient(#e6e6e6 0 25%,#fff 0 50%) 0 0/20px 20px"
    : bgChoice==="auto" ? `linear-gradient(180deg,${topTint()},#fff 45%,#fff 60%,${topTint()})` : bgChoice;
}
function setBg(v: string, fromCustom?: boolean){
  bgChoice=v; blobs={};
  document.querySelectorAll<HTMLElement>(".swatches [data-bg]").forEach((b: any)=>b.setAttribute("aria-pressed", String(String(!fromCustom && b.dataset.bg===v))));
  document.querySelector(".swatches .custom").classList.toggle("on", !!fromCustom);
  fitStage(); if(toPhotos){ setTimeout(()=>getBlob("story:"+lastKind).catch(()=>{}),600); }
}
document.querySelectorAll<HTMLElement>(".swatches [data-bg]").forEach((b: any)=>b.addEventListener("click",()=>setBg(b.dataset.bg)));
$("#bg-custom").addEventListener("input", e=>setBg(e.target.value, true));
function showLayout(kind){
  lastKind=kind;
  document.querySelectorAll<HTMLElement>(".lay [data-pv]").forEach(b=>b.setAttribute("aria-pressed", String(b.dataset.pv===kind)));
  const st=$("#stage"); if(!st || !current) return;
  const el=buildExport(kind); el.classList.add("pv"); if(mode==="custom") makeEditable(el); st.replaceChildren(el); fitStage(); fitNames(el);   // preview: just the cards; saved image is the 9:16 Story
  if(toPhotos) setTimeout(()=>getBlob("story:"+kind).catch(()=>{}), 400);
}

// ---------- Find cover: MusicBrainz finds the release, the Cover Art Archive has the picture ----------
const MB="https://musicbrainz.org/ws/2", CAA="https://coverartarchive.org";
const mbGet=(path: string)=>fetch(MB+path+"&fmt=json").then(r=>r.ok?r.json():null).catch(()=>null);
const luceneQ=(s: string)=>String(s).replace(/["\\]/g,"");
// A picture can be checked by loading it, which works across sites; the JSON listing may be blocked in the browser
function probeImg(url: string){
  return new Promise<boolean>(res=>{ const im=new Image(); const t=setTimeout(()=>res(false),6000);
    im.onload=()=>{ clearTimeout(t); res(true); }; im.onerror=()=>{ clearTimeout(t); res(false); }; im.src=url; });
}
async function caaImage(rgid: string){
  const url=`${CAA}/release-group/${rgid}/front-500`;
  return (await probeImg(url)) ? url : null;
}
async function coverChoices(kind: string){
  const c=current?.order?.find((x: any)=>x.kind===kind); if(!c) return null;
  const artist=String(c.strip||"").split(" · ")[0].trim();
  const title=shortName(c.name);
  let rgids: {rgid:string,label:string}[]=[];
  if(kind==="album"){
    const j=await mbGet(`/release-group/?query=${encodeURIComponent(`releasegroup:"${luceneQ(title)}" AND artist:"${luceneQ(artist)}"`)}&limit=5`);
    rgids=(j?.["release-groups"]||[]).map((r: any)=>({rgid:r.id, label:`${r.title} — ${r["artist-credit"]?.[0]?.name||artist}`}));
  } else {
    const j=await mbGet(`/recording/?query=${encodeURIComponent(`recording:"${luceneQ(title)}" AND artist:"${luceneQ(artist)}"`)}&limit=5`);
    const seen=new Set<string>();
    (j?.recordings||[]).forEach((rec: any)=>(rec.releases||[]).forEach((rel: any)=>{ const g=rel["release-group"]; if(g && !seen.has(g.id)){ seen.add(g.id); rgids.push({rgid:g.id, label:`${g.title||rel.title} — ${artist}`}); } }));
  }
  const found: {url:string,label:string}[]=[];
  for(const r of rgids.slice(0,8)){ if(found.length>=4) break; const url=await caaImage(r.rgid); if(url) found.push({url,label:r.label}); }
  return {c, found};
}
async function findCovers(kind: string){ const r=await coverChoices(kind); if(r) showCoverPicker(r.c.id, r.found); }
// Last.fm gives no pictures, so the best match is filled in for the top song and album. Users can change it with Find cover.
const autoCovered=new Set<string>();
// Cards whose picture is still being looked up show "Loading image..."
const pendingCover=new Set<string>();
async function autoCovers(){
  for(const kind of ["album"]){
    const c=current?.order?.find((x: any)=>x.kind===kind); if(!c || imgOverride[c.id] || autoCovered.has(c.id)) continue;
    autoCovered.add(c.id); pendingCover.add(c.id); rerender();
    try{ const r=await coverChoices(kind); if(r && r.found[0] && !imgOverride[r.c.id]){ await pickCover(r.c.id, r.found[0].url); } }catch{}
    pendingCover.delete(c.id); rerender();
  }
}
function showCoverPicker(itemId: string, found: {url:string,label:string}[]){
  document.querySelector(".cover-pop")?.remove();
  const pop=document.createElement("div"); pop.className="type-pop cover-pop";
  pop.innerHTML=`<div class="type-box cover-box"><b>Pick a cover</b>${found.length ? `<div class="cover-grid">${found.map((f,i)=>`<button type="button" class="cover-opt" data-cover-pick="${i}"><img src="${esc(f.url)}" alt=""><span>${esc(f.label)}</span></button>`).join("")}</div>` : `<p>No covers found for this song or album. Try the other button, or keep the card as it is.</p>`}<button type="button" class="btn-line" data-cover-close>Close</button></div>`;
  (pop as any).__found=found; (pop as any).__item=itemId;
  document.body.appendChild(pop);
}
async function pickCover(item: string, url: string){
  // Preferred: through the server proxy, so the picture is kept with the saved photo.
  // Fallback: the picture's own address, which still shows on the card.
  try{
    const r=await fetch("/api/cover-image?url="+encodeURIComponent(url)); if(!r.ok) throw new Error("no proxy");
    const blob=await r.blob();
    imgOverride[item]=await new Promise<string>((res,rej)=>{ const fr=new FileReader(); fr.onload=()=>res(String(fr.result)); fr.onerror=()=>rej(new Error("read")); fr.readAsDataURL(blob); });
  }catch{ imgOverride[item]=url; }
}
// Last.fm decks: click a card picture to upload your own photo (shrunk to 900px, as in Create your own)
let photoTarget: string|null=null;
function photoInput(){
  let inp=document.getElementById("lfm-photo") as HTMLInputElement|null;
  if(!inp){
    inp=document.createElement("input"); inp.type="file"; inp.accept="image/*"; inp.id="lfm-photo"; inp.hidden=true; document.body.appendChild(inp);
    inp.addEventListener("change", ()=>{
      const f=inp.files?.[0]; inp.value=""; const id=photoTarget; if(!f||!id) return;
      const url=URL.createObjectURL(f), im=new Image();
      im.onload=()=>{ const s=Math.min(1, 900/Math.max(im.width,im.height)); const cv=document.createElement("canvas");
        cv.width=Math.round(im.width*s); cv.height=Math.round(im.height*s); cv.getContext("2d")!.drawImage(im,0,0,cv.width,cv.height);
        imgOverride[id]=cv.toDataURL("image/jpeg",0.9); URL.revokeObjectURL(url); rerender(); };
      im.src=url;
    });
  }
  return inp;
}
document.addEventListener("click", async e=>{
  const t=e.target as HTMLElement;
  const up=t.closest<HTMLElement>("[data-upload]");
  if(up && mode==="lastfm"){ photoTarget=up.dataset.upload||null; photoInput().click(); return; }
  const cb=t.closest<HTMLElement>("[data-cover]");
  if(cb){ cb.setAttribute("aria-busy","true"); try{ await findCovers(cb.dataset.cover); }catch{ showErr("Couldn't look up covers right now."); } finally{ cb.removeAttribute("aria-busy"); } return; }
  if(t.closest("[data-cover-close]")){ document.querySelector(".cover-pop")?.remove(); return; }
  const pk=t.closest<HTMLElement>("[data-cover-pick]");
  if(pk){ const pop=document.querySelector(".cover-pop") as any; if(!pop) return; const f=pop.__found[+pk.dataset.coverPick];
    try{ await pickCover(pop.__item, f.url); pop.remove(); rerender(); }catch(err: any){ showErr(err.message||"Couldn't use that cover."); } }
});

// ---------- Create your own: a three-card deck the user fills in ----------
// Keep a direct reference to the layout bar: redrawing a panel can detach it, and a lookup would then find nothing
const BAR=document.getElementById("bar") as HTMLElement, BAR_HOME=BAR.parentElement, BAR_NEXT=BAR.nextElementSibling;
function restoreBar(){ if(BAR.parentElement!==BAR_HOME) BAR_HOME.insertBefore(BAR, BAR_NEXT); }
const CUSTOM_KINDS=["artist","track","album"];
const KIND_LABEL: Record<string,string>={artist:"Artist", track:"Song", album:"Album"};
let customCards: any[]=[];
function blankCard(kind: string){
  const atks=[{name:"First move",dmg:"10",cost:1,text:"Write something here."},{name:"Second move",dmg:"20",cost:2,text:"Write something here."}];
  const base: Record<string,any>={
    artist:{stage:"Top Artist", name:"Artist name", strip:"Genre · 2026", stats:[["top songs","0"],["share","0%"],["best song","#1"]], flavor:"Add a line about your year."},
    track:{stage:"Top Song", name:"Song title", strip:"Genre · 2026", stats:[["rank","#1"],["length","3:00"],["by","Artist"]], flavor:"Add a line about this song."},
    album:{stage:"Top Album", name:"Album title", strip:"Genre · 2026", stats:[["tracks hit","0/10"],["best rank","#1"],["released","2026"]], flavor:"Add a line about this album."}};
  return {kind, type:"normal", img:"", fit:undefined, hl:false, hp:YEAR, id:kind, top1:"", runners:[], num:1, total:1, range:String(YEAR), atks:atks.map(a=>({...a})), ...base[kind], stats:base[kind].stats.map((x: any)=>[...x])};
}
function cardFor(kind: string, slot: number){ return {...blankCard(kind), slot, posKey: CUSTOM_KINDS[slot]}; }
function resetCustom(){ customCards=CUSTOM_KINDS.map((k,i)=>cardFor(k,i)); }
function renderCustom(){
  $("#out").innerHTML = `
  <p class="cs-tap"><b>Tap any dashed text, the type icon or the picture to change it.</b></p>
  <div class="cs-help">
    <b>How to build your deck</b>
    <ol>
      <li>Choose a card type for each slot. Repeats are fine.</li>
      <li>Click or tap any text on a card to edit it. Press Enter to finish.</li>
      <li>Click or tap the type icon in the top right of a card to change its type and colour.</li>
      <li>Click or tap the picture area to add your own image.</li>
      <li>Pick a layout, then save the photo or save a single card. The footer is fixed.</li>
    </ol>
  </div>
  <div class="cs-slots">${[0,1,2].map(i=>`<div class="cs-row"><span class="cs-label">Card ${i+1}</span>${CUSTOM_KINDS.map(k=>`<button type="button" class="cs-opt" data-cs-slot="${i}" data-cs-kind="${k}" aria-pressed="${customCards[i].kind===k}">${KIND_LABEL[k]}</button>`).join("")}</div>`).join("")}</div>
  <div id="cs-bar-slot"></div>
  <div class="dstage" id="stage" aria-live="polite"></div>
  <div class="cs-save">${[0,1,2].map(i=>`<button class="btn-line" data-card="${i}">Save ${KIND_LABEL[customCards[i].kind].toLowerCase()} card</button>`).join("")}</div>`;
  $("#cs-bar-slot").appendChild(BAR);
  rerenderCustom();
}
function rerenderCustom(){ current={order:customCards, who:"You"}; showLayout(lastKind); prepIG(); }
// Turns the preview's text, type icon and image into editable controls (only the preview; saved images are not affected)
function makeEditable(root: HTMLElement){
  root.querySelectorAll<HTMLElement>(".card").forEach(card=>{
    const set=(el: Element|null, f: string, i?: number)=>{ if(!el) return; const h=el as HTMLElement; h.dataset.f=f; if(i!==undefined) h.dataset.i=String(i); h.contentEditable="true"; h.classList.add("ed"); };
    set(card.querySelector(".stage"),"stage");
    set(card.querySelector(".name"),"name");
    set(card.querySelector(".strip"),"strip");
    card.querySelectorAll(".stats > div").forEach((d,i)=>{ set(d.querySelector(".sk"),"stat-k",i); set(d.querySelector("b"),"stat-v",i); });
    card.querySelectorAll(".atk").forEach((a,i)=>{ set(a.querySelector("h3"),"atk-name",i); set(a.querySelector(".dmg"),"atk-dmg",i); set(a.querySelector("p"),"atk-text",i); });
    set(card.querySelector(".flavor"),"flavor");
    const ico=card.querySelector(".hp .ico") as HTMLElement|null; if(ico){ const wrap=document.createElement("span"); wrap.dataset.ed="type"; wrap.className="ed-btn"; ico.replaceWith(wrap); wrap.appendChild(ico); }
    const art=card.querySelector(".art") as HTMLElement|null; if(art){ art.dataset.ed="img"; art.classList.add("ed-btn"); }
  });
}
// Text edits: write the new text back to the card, then redraw the preview
document.addEventListener("focusout", e=>{
  const el=e.target as HTMLElement;
  if(mode!=="custom" || !el.classList || !el.classList.contains("ed") || !el.dataset.f) return;
  const card=el.closest<HTMLElement>(".card"), S=card && customCards[+card.dataset.k]; if(!S) return;
  const v=el.textContent.replace(/\s+/g," ").trim(), i=+(el.dataset.i||0);
  switch(el.dataset.f){
    case "stage": S.stage=v||S.stage; break;
    case "name": S.name=v||S.name; break;
    case "strip": S.strip=v.replace(/^.*? type · /,""); break;
    case "stat-k": S.stats[i][0]=v; break;
    case "stat-v": S.stats[i][1]=v; break;
    case "atk-name": S.atks[i].name=v||S.atks[i].name; break;
    case "atk-dmg": S.atks[i].dmg=v||S.atks[i].dmg; break;
    case "atk-text": S.atks[i].text=v; break;
    case "flavor": S.flavor=v; break;
    default: return;
  }
  rerenderCustom();
});
document.addEventListener("keydown", e=>{ const el=e.target as HTMLElement; if(e.key==="Enter" && el.classList && el.classList.contains("ed")){ e.preventDefault(); el.blur(); } });
// Type picker: a popup of all types; the chosen type recolours the card
function openTypePicker(k: string){
  document.querySelector(".type-pop")?.remove();
  const pop=document.createElement("div"); pop.className="type-pop";
  pop.innerHTML=`<div class="type-box">${Object.keys(TYPES).map(t=>`<button type="button" class="tp" data-type-pick="${t}" data-k="${k}" style="background:${TYPES[t].c};color:${TYPES[t].i}">${cap(t)}</button>`).join("")}</div>`;
  document.body.appendChild(pop);
}
// Image import: a hidden file picker; the photo is shrunk so the saved image stays a sensible size
let imgKind: number|null=null;
function imgInput(){
  let inp=document.getElementById("cs-img") as HTMLInputElement|null;
  if(!inp){
    inp=document.createElement("input"); inp.type="file"; inp.accept="image/*"; inp.id="cs-img"; inp.hidden=true; document.body.appendChild(inp);
    inp.addEventListener("change", ()=>{
      const f=inp.files?.[0]; inp.value=""; if(!f||!imgKind) return;
      const k=imgKind, url=URL.createObjectURL(f), im=new Image();
      im.onload=()=>{ const s=Math.min(1, 900/Math.max(im.width,im.height)); const cv=document.createElement("canvas");
        cv.width=Math.round(im.width*s); cv.height=Math.round(im.height*s); cv.getContext("2d")!.drawImage(im,0,0,cv.width,cv.height);
        customCards[k].img=cv.toDataURL("image/jpeg",0.9); URL.revokeObjectURL(url); rerenderCustom(); };
      im.src=url;
    });
  }
  return inp;
}
document.addEventListener("click", e=>{
  const t=e.target as HTMLElement;
  const s=t.closest<HTMLElement>("[data-cs-slot]");
  if(s){ const i=+s.dataset.csSlot, k=s.dataset.csKind; if(customCards[i].kind!==k) customCards[i]=cardFor(k,i); renderCustom(); return; }
  const pick=t.closest<HTMLElement>("[data-type-pick]");
  if(pick){ customCards[+pick.dataset.k].type=pick.dataset.typePick; document.querySelector(".type-pop")?.remove(); rerenderCustom(); return; }
  if(t.classList.contains("type-pop")){ t.remove(); return; }
  const ty=t.closest<HTMLElement>("[data-ed='type']");
  if(ty && mode==="custom"){ openTypePicker(ty.closest<HTMLElement>(".card")!.dataset.k); return; }
  const im=t.closest<HTMLElement>("[data-ed='img']");
  if(im && mode==="custom"){ imgKind=+im.closest<HTMLElement>(".card")!.dataset.k; imgInput().click(); }
});
addEventListener("resize", fitStage);
// Rendered images are cached per layout so a tap can open the share sheet immediately
// (phones only allow the share sheet right after a tap).
let blobs={};
function getBlob(kind){ const m=/^card(\d)$/.exec(kind), st=/^story:(\w+)$/.exec(kind); return blobs[kind] || (blobs[kind]=(m?renderExport("single", current.order[+m[1]]):st?renderExport("story", st[1]):renderExport(kind)).then(b=>{ if(!b){ delete blobs[kind]; throw 0; } return b; }, e=>{ delete blobs[kind]; throw e; })); }
function warm(kind){ setTimeout(()=>{ getBlob(kind).catch(()=>{}); }, 250); }
function prepIG(){ blobs={}; if(toPhotos) setTimeout(()=>getBlob("story:"+lastKind).catch(()=>{}), 500); if(toPhotos) current.order.forEach((_,i)=>setTimeout(()=>getBlob("card"+i).catch(()=>{}), 900+i*700)); }
let canShareFiles=false;
try{ canShareFiles=!!(navigator.canShare && navigator.canShare({files:[new File([new Blob()],"x.png",{type:"image/png"})]})); }catch{}
const toPhotos = canShareFiles && matchMedia("(pointer:coarse)").matches;   // phones and tablets
$("#open-dl").textContent = "Save photo";
async function saveToPhotos(key, name, btn, fallback){
  const label=btn.textContent;
  try{
    btn.textContent="Preparing…";
    const blob=await getBlob(key);
    btn.textContent=label;
    await navigator.share({files:[new File([blob],name,{type:"image/png"})]});
    return true;
  }catch(err){
    if(err?.name==="AbortError"){ btn.textContent=label; return false; }
    if(err?.name==="NotAllowedError"){ btn.textContent="Ready: tap again to save"; setTimeout(()=>btn.textContent=label,4000); return false; }
    btn.textContent=label; fallback(); return false;   // share not possible: normal download
  }
}
$("#open-dl").addEventListener("click", e=>{
  const btn=e.currentTarget;
  if(!toPhotos){ runDownload(lastKind, btn); return; }
  saveToPhotos("story:"+lastKind, `deckmywrap-${LAYOUT[lastKind][1]}.png`, btn, ()=>runDownload(lastKind, btn));
});
async function downloadStory(btn){
  const label=btn.textContent; btn.textContent="Rendering…"; btn.disabled=true;
  try{ saveBlob(await getBlob("story:"+lastKind), "deckmywrap-story.png"); btn.textContent="Saved: post it from your phone"; }
  catch{ btn.textContent="Couldn’t render, try again"; }
  finally{ btn.disabled=false; setTimeout(()=>btn.textContent=label,3500); }
}


// ---------- BTS example (illustrative ranks; titles, albums and years are real releases) ----------
function btsExample(range){
  const ar=(id,name,genres)=>({id,name,genres,images:[]});
  const BTS={...ar("bts","BTS",["k-pop","k-pop boy group"]),topSong:"Dynamite",latest:{name:"ARIRANG",year:2026},images:[{url:"data:image/jpeg;base64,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"}],fit:"contain",
        highlight:"Reunited for ARIRANG in 2026. Swim became their 7th Billboard Hot 100 No. 1 and their 7th song to pass 1 billion Spotify streams."}, SUGA=ar("agustd","Agust D",["k-rap"]), V=ar("v","V",["k-r&b","k-pop"]),
        JK=ar("jk","Jung Kook",["k-pop"]), JM=ar("jimin","Jimin",["k-pop"]), RM=ar("rm","RM",["k-rap"]);
  const al=(id,name,artist,date,n,type="album")=>({id,name,artists:[artist],release_date:date,total_tracks:n,album_type:type,images:[]});
  const ARIRANG={...al("arirang","ARIRANG",BTS,"2026-03-20",14),images:[{url:"data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBAUEBAYFBQUGBgYHCQ4JCQgICRINDQoOFRIWFhUSFBQXGiEcFxgfGRQUHScdHyIjJSUlFhwpLCgkKyEkJST/2wBDAQYGBgkICREJCREkGBQYJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCT/wAARCAFoAWgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD6pooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKCcDNABRketYfiTxpofhO28/V72ODIykQ+aST/dUcmvJ9d/aJuJHZNB0eONM8TXrZY/8AXp+dRKpGO7PXy7IsdmGuHptru9F97/Q90yPWjNfLt38Y/G92Sf7YEAP8MMCKB+YJqGH4t+OIDka/K+O0kUbD/0GsvrMT6FcAZi1dzhf1f8AkfVGR6iivnrSP2gfEFqwGqWNlqEf8RjBhf8ATI/SvUfCXxa8N+LXS3iuTZXrcfZrrCsx/wBk9G/A59q0jVjLZni5hwzmOBTnVp3iuq1X+a+aO0opA2RnpS1oeCFFFFABRRUN5e2+n273N1NHBDGNzySMFVR7k0DSbdkTZoyPWvJ/E3x/0awd4NEtJdTlXI81j5cP4Hq35AVwGofHLxlesfIns7FD0WCAEj8WzWUq0EfT4Lg/M8Uubk5F/edvw1f4H0vkUZHrXyp/wtfxxu3f8JFc/Ty48f8AoNaun/HPxlZuPtE9nfJ3SaAKT+K4qViInfU4BzGKvGUX83+qPpaivJ/DHx+0a/dINbtJdLlPy+cp8yE+5PVfxH416ja31vfW6XFrNHPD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"}],
        highlight:"The most-streamed album released in 2026 on Spotify: it passed 5 billion streams by Oct. 14, and every one of its 14 tracks has topped 200 million."};
  const DDAY=al("dday","D-DAY",SUGA,"2023-04-21",10), LAYOVER=al("layover","Layover",V,"2023-09-08",6),
        BE=al("be","BE",BTS,"2020-11-20",8), GOLDEN=al("golden","GOLDEN",JK,"2023-11-03",11),
        FACE=al("face","FACE",JM,"2023-03-24",6), INDIGO=al("indigo","Indigo",RM,"2022-12-02",10), BUTTER=al("butter","Butter",BTS,"2021-05-21",2,"single");
  const tr=(name: string, album: any, ms: number, n: number, ex?: any)=>({id:name,name,album,artists:album.artists,duration_ms:ms,track_number:n,explicit:!!ex});
  const SWIM: any={...tr("Swim",ARIRANG,null,7),img:"data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBAUEBAYFBQUGBgYHCQ4JCQgICRINDQoOFRIWFhUSFBQXGiEcFxgfGRQUHScdHyIjJSUlFhwpLCgkKyEkJST/2wBDAQYGBgkICREJCREkGBQYJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCT/wAARCAG/Ab8DASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDwRlZlbZ83PWgIuN/zbm+9XrWnfDnQW1680+aGdo4g2wLMy/N8v/srVsN8JPCq3DYtbhQqc/6S9AHhe1d33f8Avml2xMu3bz/dr2HVvhr4Z02zDJa3Cv5bS/NO3+6v/jzLVzRfhJ4cudNhuLq3neSVNwxcuu3+7/47QB4oiqw2oirSbF3V7fbfCvwrK9xvsrjcj7f+Pl6fd/CvwpbWk0yWV0rpG7f8fT/3aCbniCJuX+H9KPKRWZtu499tdHPo1jH0ib861vCXhXSdShuGurd2ZH2grIyf+g1j9YgdUsO0cN324pd33m/u17JZ/Dfwvc21xLPaT/J/ELl12/8Aj1ZNl4E0L7LNLcWUu5Y5nH79/l27WX+L+61ac5znmYX+E7lpPKVdyivbLb4V+GZIY5X0y4Z3RWLLdP8A/FUifDDwz9vMR0+dVwrfNdP/APFUvaoux4qVXdvC/wCyKXarbV/h9K9sl+FvhSOa2iFlPtbex3XLt8qr/wDs1y3iXwhoWm3gsrG3eB3dU+aZm+bcq/8As3/jtPnuKR54iq2EKbdtII9u7+I54r2h/hl4cV4k+xSscbixuX+ap2+Fvhn7RHB9iuPnDs/+lSfwqv8Atf3mqPaoXIzxPbu3NTxFtWvaofhX4UZd32Sf5XZf+Pp/uqzL/eqx/wAKo8JN/wAuV1t7f6U//wAVR7VFcjPDfLpFVdrLuXbXdeKvCuj6Zqd5b2kLrFFCmB57Ntb5d3zVQ0HQNP1DXrO0nhZo5jsf59rbaI1SpUmcp5St8v3VWlTbj71e2XHwu8KxhG+xXH+sRT/pL/3tv96hfhb4VX/lxuP/AAJetTDmPER9371DMq/8B616/qfw18ORWV/PBZSq8KM6f6S7fdXdVGx8BaFc3bq9vK6YRk/fP93c6t/6ClHMUeZbWkbbt+WmxL8u7+Fa9xh+FfhSf5vsVxuYt/y8v/8AFVnJ8NfDS61c2U9pOyLteNluXX5W/h/76Vqy50VaR5C6ozcLu4/3aT5F/wBn8K9rv/hb4Zis5HhsrjzEG4f6S9LD8LfCk6I/2S4ZWC43XL//ABVamfMeJbVz97mjb97+93r3VfhR4U/58p1/7eXpP+FT+FFkG+0utrHb/wAfT0cozw3arLTQu3+78396vej8IvCTfL9kusf9fT1SuvhT4VtCrC1utjfw/aXqZS5S46nie1e+2nKrMx/u4+9XtP8Awq7wvsVvslx/4FPTR8LfC+D/AKLddP8An5eo9qh8jPGFVWYlGVv4aYVVS2WZdvqfu17Q/wALvDUbNstbhVUf8/L1Um+G3h/ey+Rcbm+X/XtR7VByM8jHy/KP/QqTatemaZ4F0WPWpodUt5Ws3/1ciTsuxv8Aarqn+EnhJX+a0uP/AAJerjJSFKNjwvy/l/8AiaK9w/4VJ4S3bvst1n/r5ehvhN4V/wCfW6/8CXqjPmPEhFuHFNG3d96vbP8AhU3hVVb/AEW6/wDAp6RfhT4VX/l0uv8AwJegOY8Tbbu2o21e9LtXbu+6tex/8Kw8MrdeVcW91scboz57fw/w1M3wr8Kbf+PW6Zf+vp6OUVzxSVeVp38Xt616/D8NvDS3MsT291tb5k/fsKk/4Vd4X/59br/wKeq5Q5zxrc3+yv8A49S/wDcv/As17L/wrDwx/wA+91/3/alPwv8AC7D/AI97r/wJejlDnR4yP880qqv92vZl+F3hX/n1uv8AwJaj/hVfhf8A597r/wACXo5RcyPGnXksKYV3L/d/3a9pX4W+F/8An1uv/Ap6UfCvwv8A8+t0v/by9HKO54vtX5cM1G0f3q9p/wCFV+F/+fe6/wDAl6B8K/C27/j1uv8AwJejlHzHje1f9nb6Uuzjqq17Mnwr8Lr0tbr/AMCXqRvhX4ZfH7m8/wDAp6krmLpjWDxjc/3neJx/usjL/wChKtdHHYvOkuxl+f5V3Vzmtqq+J7Scr8sttu/4EjrXR2mpBYwpTduLt/urUxCRl+IPDl1qbIiTQQRfut7S7vlRd3y/Kv8AE+3/AL5rbhsfLhRA8W1dqDBrHttcTUfEsTeVOkiWe/dFJt+827ay/wAW75a1JbxUR3KfKr7/AL1UIhg0yWJ5m3xMHd23KT/D81RaxYzPol+0O1j9ldwv975Wq0NSaVkd4t3ycjd91W/9mqPUtci02wnuvs7PFCFby/7yr95aJbCj8R5lc/DDVv49S0mLbAk7s7y7VVmZf4U+9Wr4S8D6ha2SOLqynjvZ3SOSIvtXZuX5ty/xbGqF/ipbwb2mstRVmh8rfbTiJ1/es+5G/h+8q1q+FfHcUtojW9pefZ4jKpE8gZ5WZ2dW3f3l3NXLy0ztcqnU0ho039kNFBd2bvqH7iNg7/Lu+Vm+7/DVK58P3aXF7iWLybeRfOTJ/eq8Squ35fu/KtXbPWvsljCgt/Ne2juHTJ+Xcy//AGVPk1+0u9Rlsp9Pl8uVLdC8cgX5lZtu3/vpVraOxzS3LGnz+bYWzFvm8tf/AEGgN/xMnb/pmv8A6E1VNG3NptsobdtTb/3y22rEXzXm4fxRtj/vqo5A5hFbfqE8p+7FCqD/AHm+Zv8A0Fa8+O3U/HNmm5nCSM7t/u/N/wCzV3RlZbG5uArKzyNjd/3yv/oNcp4MtVn1m6vtv3U2j/Z3uv8A7Kq1psSdf5Uv2z5G+Ty1Xa396ryRu1+nmbvkg2/99N/9jSW7brh3P8NWbNfNublv4V2J/wCO/wD2Vcsjo6EFsi/Zl+XczO7fL/vtVjau1Vplt80Mbf7/AP6E1TbeRUiPIvGkAttX1VIV7rwTu3bmTdWb4NuVi8VWH2hWXc+0Mv8Ae21q+Of+Q9q/+zIn/slUfBESS+KrTeu5kDuN3+zV0/iNpx909Wu/9Ru/uujf98stStUN03+jP9Gqd1+au083lKckX2lLm33bfOTb/wB9LtrnNHlXZYy/d+R0K/7yI/8A6ErV1UXy3G4Lu3Irf+PVymn2yQX0yOzsInRk3H7vzyxMv/oFRIuJ2VntVPdayPEO22ubbUNyoqnyHz93a33f/Hl/8eq/A21Ex8zY+6vy07UtIXV7Ka3uPvOjL8v3Vb+Fq5TpJ45FnTeF++NwVqg0mLYk1vu3NbyMv/AfvJ/4623/AIDVfw1O1zp0SyfLLEmyRf7rr8rf+PK1WQv2bWkbbtS7j2Fv9tPmX/x3d/3zXVGV0YSjZmh5fNK0HmJtNSbeaetVzCIom8yJP73eor2DzIW/2anT91M38Qf+L/aqYxMy7f7/AMtTLVDjuYMbfw09/lKt/dO6onVoLhk7qasfK1cR1ETR7Ub/AGqpum7Le9aLfN8tVmj20DMm+tlkTds+atfwnqqMi6VfvufH7iU/xL/d/wB6q86rt296x9UtZWtm8pmWXO4EfLtarjLlI5bndTWwjO2oWjrI8K6vLfWEFpqL/wDEwij5Zv8Alqv95a2mWuqMrnNKNiu6blqF121aKtRHbebKq1ZnIzprN7yN2T5ET5t7n5Vb+9TbNftg2JNE8yfKQNy7m/4EtdA8ETokQ+ZU/gB2/NWJcadLa6lDdW8TKGkVHRf9771PmDlM2/Vo2WXayvEeQf7tTJLuC1c1W2828mf+FztrMs43+eDb86Hj/drSJEkTrJTt1NKMv8NNWmBLmlV6jak3UDJ1enK9VvMp+5qkCbzKXzKr7ttCyUgLaNU25cc1SDVIsnrSlE0Rk69817ok3/PXzU/76T/7Grbyt9gDD7zRpEn+89U/EPyjR5R/yxvdh/3WVlqK81D7DpySyNzbxvL8is3zfcT/ANmpSKJPDLfab/WL0fcafyI/91Vrbvm/0Z1H8Xy/99Vk+E7X+z9KiiKsruPNO7+81aF0+4wIP4pl/wDiv/ZaLEylqWP+Wj/3ay/FTbfDt/n+KPb/AOPLWkrfOze+3/x2sXxtJt8N3Y/vbF/8eWpnsyqXxo8ev/mDJXYeBIFXRFx93zn/APZa468+/XceB1ZdBj+b70j/APoVefE9OtI6y2g/dXb9lgZf+BMrM3/jqrVMK0c1vcFeWjiY/wC95qNV6Jf+JLcLu/4+XdA3+98n/oNV7v5tOSUf3Jf/AB1N3/sldsdjzZSL+ifu9OdP4knmUN/wNv8A7GrLN5U0UvZY5f8Ax3ZVHT5WWbUoh8u28Z0/3XRGX/x5mqzef6+2iT7r74v+A/K3/srVYijrdz9h021ty3zP/Cf4V2/M3/Ad1VPBFs/9lW90ybHuHX5f7qqv/wBjVXxnff6RKw+YQx7E/wB5vmb/ANCSt/S7b+z7Kxtx923tlX/gXy//AGVZy2HHobFojKGyV+Y7qNLb5Jn3K26d/wDx35f/AGWobadfLffuZVG4qtS6NG7aZC7/ACswZyP97c1ch0ElnG8dvE/+xub+8tSK3mruo8xVgQDd8qKpb/gNR28TLJw33v71ERHlHjtvM1rV2/vTqoqL4bx7/Ezt/cgdqd4y/wCQvqjf9Pm0VP8AC+P/AIm96/8AEsO3/wAeq6fxG1TSDPRJ1/0eZR97y2/9BqVeifSkk+aNl/iZGWhPmVG/vBa7TzxNv75PTYy/+PVzF+rWl7fsP+WX2hgP721YZl/9mrqZflkh/wCBL/47/wDY1i6hFv1t4ivE3kr/ALyuksTf+gpSkUb1sqp+6/gR2Uf7v8NWx+9Tf/DWLpc7XOnW8pZvMlgiY/7zJtb/AMeVq3IY9tvGv/Aa457m0djBs1ax8SXMIX93cDzx/wAC+Vv/AB7/ANCq9qkbLY/aEXc9sUnH+0qt83/ju6oPE7JYpbaq7bfs8myQ/wB6J/vL/wB9bW/4DV222yxKzbmDp93+9u/+xrelImZeTbIAUbcG+YNUwWsjQpGjs/srn57R2iOf7q/d/wDHdta0W52rQzEki3ptTr94f71Wbb/SY1cL94U+ODcams4vs1y0R+6/zp/vfxLU3Gc94gs2iuIptv3/AJarRIz/AHPm3df9mun12KKezMT9VO4Gubef+CNdo/z81c0kbxkKYtq/O61HLGv95fyanzKztFj+HrTjGXb5F/4FUbjKLxr92q0sXz7e1acypEjfMrt6JVZliZV+R1b61QGM8G7a0bsk0J3Ruv8AC1dt4e1CHWrYJOixXsQ/eR/+zL/s/wDoNc2bXe/7ht7L8xT+Kqz/AGi1lF3ZM6zw/OGX7zf3lpxkKUT0L+z4lb5lqGaJEmWKNeWqh4Q8VReKtN+0FVguE3LJD/c21ft5PNu9x/h+b5q3jIylEe1oq1C8W07h97tVo7pKRItx5o5g5Tlo4Ps12+nybtz/ADwO38a/3f8AgNUtRtns75Jh8ob5HrrdV0j7Zbb422Twt5sL/wB1lqq9tD4g0v7myRm2SL/Ej1UZmcoXObO/dtLUuKmtrWWeNsr+9iOx/wDZZaHRoOq10cxlysquv8VJ5bY3bWxU0LLLcxo+3DNzWvqt1DHCtvHtVmK4UUXCKMbyqRY6fvprKzdKADbSNHVuK2+WpltlYUiuUz1pN201els0jBbdVby1oJM3xIvmaa/8PlXKPu/4FWDN5tyskJdWNxeLAmPm3InzN/489b+v+bHp97s/1jQsw/4DXP8AhuJpdYiQy+b9ijWU5+8rOu5t3/AqzZqvhOxh2xyMg/hC4qOX5rmBf7pZqerf6Tu77F/9Cph+a63f3BVxRBMrbmP+/WL45b/inJv9p0/9CrYX+L61z/jttugv/tSJSq/AzWh8aPKLr726u28G3KwaFz/BvauIufvstbnhu6f7C8P9+ZYt393dt/8AZd1cEYnoV5Hpv+rsLCL2Vjx/Ft3VDcRefpttFuaI+fsJH+1uX/2arE6+ZdxQj+CPn/gTbf8A0FP/AB6i52rDc/8ATK6icf8AfaV2nnFbSliS9f5nb7RbW85JO75l3K3/ALLV64bff2qbePmYt/d+Xj/0FqgsP3UtsoZW2rKm7H+18v8A6DUepv5UEsw3KzSeQm3/AGlZf/Qmp9Cepztxu1XVoE+8txPvO7+4rbv/AGZf++a7T5mlfH3dm3/d+auT8ORfa9XW427Uih3Bf7u77v8A6E//AHzXYWkuy5lQxb9/zZ/u1nVlaBrH4kWJmSOyl2bVdo9n+8zfLV+2bdacdFDYqvcxfLCrxIu6ZNv/AKF/7LVuDb9gDbf+Wf8A7LXHE3kRTKqwxKemF/4F8tO/1bFtu7aN2FqF/vp9Kc0nz8elUSeMeJp2ury8ldGid7pmeJj8yN83ytWp8LlaO9v2+98i/wDoVZfi6NW1G7bbz9qf5qv/AAykukv7tAivE4be5/g+X5f/AB6rp7l1Ze6elN/FTIG3QxN7U3c23mmW7fukX2ruOAlm/g+Xcd9ZHiFXW9t7gSssX2aVn2/ebY6Mvzfw/eatSRtqbv7pX/0KqOt23nvaRDcvmyPAT/voy1MikT6XElti1j+5FNLAMn+HduT/AMdrpPvKrfd9q47QLlrm3WU7mfFvOf8AgSbW/wDQWrsF/wBUtcdXc2hsQX9nDqFnNazorRSoyENWR4bnlls1in/11vugf/eVttbzLxXPsy6Z4k2u2yK+Td/ss6/K3/ju2iGjHKN0Xo1+y68m/wC5ex/+Pp/9h/6DW5botZGsK32L7VGN0lo6zj/gP3v/AB3dWzAyNCrhvvfNXSZllfl6Uy6Z5It6N+9iO9KejbqY0nlnn1rNgRSOtzcQbvmRlZttYc8HkXLr/Cp4rR+eK5ESL8y/NH/u/wAS1Ffqslwrj7rVFWN0XCVmVYY2bcxp8sit8kfyhf8Ax6pLj92qKPlqCJf4f7tZvRWNFrqRMvylaikXbtWrEqM2cfepm1pNzbWdfvCoGZ9zugkSVGZWXptqa9j2rDcRrt3/ADFV/vVNfRKqq0jqv91V+ZqbdSeVa23lrsLBm5+ZquImR2WmyrrEd1G/lcMxVPvMu37u3+7XV2Ko0j79mcdGP3axNERmheY/M33BWVrtzdW2q/bbWXZJCNg/uuv8St/s1rsid2d9vShZFrC0nWV1e186NWRl+SRCv3HqybxVbaetHLzE7Gr5vzcNxWNqTLpF6upJ/wAe03yXSj+Fv4XqZJ3ZWwy1XmlW5DW8m1g42lf71HKFyteN9j1USgr5N2Pnx/fX7rf981Xu23fw1HqfkxW8WmxttmWPfGrHdt2/71PsGbU0Rh8q4+f/AHq1iZS1MmeJu38qSGJpP4ttad9BDA7RIzOV+9VCGBvMLl9qL1re5i0K0DL0+apreLn5mq9DaJJbPOi7dnvUSReWN5Xn0/vVNy+Uf90UJuqZolaEOF2n+7SIu1fu/N6VBoQSqzLVcwbutatxEq4wtVJPloiKUTnfEkitAiOjOtwWiKD7zLt3f+y1d8D6dpjaC+qv5ryTOyvL833Vb5fl/wDHax/EU+2bcG2/Z02/7rP8v/oP/oVdP4AtIl8CwQ3DvEiu+95fvL89HUqOxNqtjb2kttcW+7ynDLsb/gLVZsbTSb7zDHDLuT5TuLLS6/8AKmnKnz27BlD/AO1tqPwmnmRXTbt275v/AB5q0IK0y2U9xFFaqyBjtbP+9VjU/D2hans0e6ilZpQzjDsvzLWTDJ5cyuv8J3Vo63pi+LbNX03U57DUUHBR9rf7rbfm2/N/DSlsFP4jwDxNa/2Rr1/pse6Vbedog5+Vm210Xha0ijtrNT828tKf++dv/s1c3rcV3bajcRX277XFIyyZO5t+75vmrs/DSstjbr8qhYFUt/vbq4eY9KaOxsW8+8eX/b2j/dRVX/0LdSX+1U1RHbYr2qvv/u7d3/xNGhfNbK7/ACtsX/x75m/9Cp9781193ckts67f73zfd/8AHq647XPOluVkureKSL5tmy6fI/2WVvmb+796q+vzypZ2Nqm3dNJ5sn+yv3d3/fTr/wB80kywxaPeMIto8y3uAqfe+ZE/+IaofFDLPdy5l2IHRM/3UXbu/wC+mlX/AL5oGWfCsX+jXMuzbvm+7/e2r/7Luat2xZmuWV32Rfezj7zf3VrP8ORNBo9oz/fcee4/2n+atqxtkVI2f+5u/wCBNWVb4CqXxlu4bz7m3SNXVER33n/d2/8As1Pj3rYcr/yz/wDZaiZv9Km9Irb/ANC+b/2Wrb/LYP8A3VT/ANlrmNiii7rjj1qx5e1+V5pLaRldl+WrH8fy/NTA8P8AFO1r6f5v+XqWtX4afevcfMKw/ES7r2Vt23dPK3/j1dB8Mk2i8+bd/wDtf/Y06XxGlb4Dt6SBl8pKfUMf+r299zV6B55NL80T/Sq2sP5dtFcfwwzxPu/4EtTbt3y1T1dWl0K8VOqwM4/3lXd/7LQESlpn+h3l3b9tkyr/ALWyXcv/AI69dzbbWjWvOZv3WqNcB/kYsqqPu7ZYf/ilrv7OVEt42LKrY/irjqnREtbfnrn/ABlFtsBdn79pIs6f+gt/461b3m8bofmDfxNVaa0WVH8xmYujKW/u7v7tZGgtlOl1aIp2srDadv8Ad20zQZfLtnspGbzrKZoDn+JV+ZG/4EjLWL4VV9Ohk0otuNpIyb2/iX7y/wDjrLV5JPI11f7t7Ht/4Gn/ANj/AOg11R1RlLRnRLPUUktVFl4pGloJHXW5wHj+WVDuFCSrcsGHyqx/iqJpahgl+zXgQ/cf5gW/vfxVQiWaRvOdQiNs+Xcxpg2IBlFUt7tSX1ttuZJzNtXO4D+9Ubbtm7cu/wC8P9muOT1Z0xjoTHdn5V2iqlz9of8A1L7at7m2Bn+83Wjbt+Y/xVO5WxShgd0VZ2Xco+dqivHaeZGH3FG1F/urVqb94OPlVf4an0ux8+480ruSL5v95qqnG+hMu5dt4l0+xVT91BWCkD3ThDu3ylvm/u1peIrlo0W3jb+Lcf8A4mrGk2yQWj3UnRuhb+Fa1ersQtipfyf2DpaWtiqNO27y1b+Jv4maodIvl1cbUVkmQ7ZIj95GqnqUst9cs4Xcf4P92uhsbNNMs2u50TznRfMP97+6u6rjLUmURl/craRrDH99hyag06UPK+5lXaKo2s/9uGVwuy4Q7ZIf4kb/AOJqz9jeBREFVy/38/3f7taxsZ6lHU4pdTcS2q7Z4j+7z/D/ALLVrrFb6LZcbd7FmX/aapNL0x1dXkdVRB8ip8u3/arl/FuoXTanbyx7ngX5Eij/AIW/+y/+JqoxAuLuuZWZ2+ZvmLf3f9qjb9pnWKFePuoP9n/aqGefyFaGNlbb/rHH3Wb/AOxre0LT/sdq93P8hYfxfwJTehjHUW78qxskU/Kv3f8AeqrbK95Mqj8azb6+l1G7aX7sX3USuisLZdOsfOuPlZhuP+z/ALNEolxlqJPsj2qNv/2NQ20TTyM38K9T/eqn9qe7nVP+Wsp2itidk0qyH8Tt8oX+9UcpXMZ+pXO248ofwVR8/caGR53LH5U/jehI92WcfgKv3RHE6pK1y+3bvMsnzr/dX7qtXonhXTGl8Ky2ULrveeXDH/f3VxVpatPrGyNd0S/Jt/3F2r/6E3/fNWLdV86/Vv4JInxmoj7w5HZeKv8AQdK06HerSoecf7jUng9f3Fyp+XZGtc3er5Sq3/TTb/7LUqr8/wCFa8plzE1kyLdRtJ9zeua6v+xWXXbfVUe3itoYXXaPl3bl+9/drjVVVVv+BVyfxCVPslqu1fvt2/2airpG5pQ1nY4vxtdwX3inVbq3l82CW6fY/wDeXdXV+H1/4pwzR/edNo/4Cuxf/Hq89ufvfdrvfCz+b4fs/wDZPzL/ALn/ANkq1wRPTmuh2mm7o7NB93hf8/8AjtPm2/2hZMemWT/vpf8A7Gltl/0WFT/cqK8dlWGX/nlOjf8AAa9Dl908r7RRMby2kyjbsbT9u7/aRn2/+hLXOzz/ANoW0TPuUXLr2+ZdzLt3f9/f/Ha1rtrjf9lSJ0+0edZRsSFT5mX5v++dzf8AAayNGX+03tnEqy7Y2nJX7qqqfL/6H/47Umh3TN5cW0fLxtA/urWpZq+12P8ACdoH92stPnlT0Z//AGatuzk8wv8AIy7n/i/irHEDo/zDUX/kIy7f9gf8BT/7KreofuNOlx97G0VWhfdp0rj/AJal3/76Zv8A2Wn6w+6EKf4itc5uMto9v8VWT8p4aoIm+bdt3bqbfPcJazPap5twqM0af3m2/LQB4b4hl23Tf78rf+P10vwyXfFdsG/gX/0Jq5PWJd9wM/f2Nv8A97e26uu+GX3LvH8Uaf8Aob06XxGlb4DtdrUyNflP+y7VZ27vmqvErfP/AL7V6B54D5WohVZI/KP3X3JS7fmpsX8S+7YamBxtwzLpcLbmaVdOilK/7du+1v8Ax1mr07SY4pLOCXYjbkVg2P8AZWuAljVprZHTcq3t3Zn/AHZV3L/7LXc+G9zaJZ5/hgRD/wABWuWubwL7szvt/hpj/MpXdxUjLtXikZa5yzA1LbZ65BKG2LfJ5Wf9tPmX/vpd3/fNJrCt9gW4h+/bFbhf91fvr/3zuqXxNYveabJs+WSIrPGR97cvzf8AxVMgnS5tonDbklTd/wABb+GtqMvskz2LnnrIqsjbgw3Bqaz7qytJnaO2e0f79pI0X/AfvL/461XfNrp5TFk3mfN96orht8X3uV+YNUbSc1H5v8R+7T5QuattIuqwK5X9/ENmzP3qi3bm5G3+EVnQu0EjP/C3ylf9r+9WhFdebl7pN69m+61cFXRnVDYsfM0m09Fptw21WanRX1pLJsVZ1P4Urz2qy7BC8uz5yXfaq/7NRGIwgsZbnaqfKrdS1Xrm7h0yEQwfeT+H/a/vVWe+mkTam2KP+7FWfL8x2/3vmrXmtsKxXu97b3fq3U1uai+2wtreH5klRf8AgS7axpd2xqfbXM0Vt5KSsqL0X+7UxlYJRDyE09lcruuc7cf88v8Aab/aq14pn+e2skRtrhXCqN27+7Wfcfe3f980y4vLpYViEz7F+XGf4afMHKZ2ry3WgW731kqS6lEm35j8qL/tf3m/9BrqfDGr2/iWwW4h+S5UfvIX++rf7tc1t2gr27UyyWW2vBLay/Z7tN3lv/Cy/wB1qOYfKj0Xy1jjVSvHeuc1zT1tPNeFdzyoy7lH3F/i2/7Vauj6+mrwsjqsV1F/roT95P8Ad/vLVtokuTsdVxWkZmUoHDeCdGeeQ286s1vZHh8fK6t91a6DxPO0i/YYX+VfmkYf+g1meM9Bu7S2j1Oxdv8ARJN7wZba6N96pdK0h9Ss0u4bhfLl+YfxVvzpmMqTRL4c0bz7j7U6s0MRbAYfean+Jr5p5/sse5oojuJX+JqBpl1EUST5kX5ev3a047ZPLClFodVDjS0MfwxGsuq8rudI2YL/AHqdPLLqF9K/8C/KP7qLU13bLBcLNDuRk6EUrSvcqqu7NRzhGFiCTc22JG+RfmLf3qBGoqR4/LqEz7agoyPCdt++luH++qKp/wB9vmb/ANCrNv4pV17VLWFlQPBv+UfNw26ug8M71hmaT/ls6y7cfd3VUng2eOoVI+S7sW/76WnHQqWoy+l3C3Ur/rZE61Mq/OKLpYpdPsF+66JuLf7Ssq1NFE0jn/gNbxkYSiQeXw3+f4q474hL/o9j/tb67pYP3Qbc2Frzz4l6e0T2bpNKjSo2VV/lrKvL3DXDx/eI89vG25+ba3avQ/D1s9np9pbnb8o3n/aZm3V5xNbKrr824tXqmkfM7/Mu1Aqj/vlf/sq4onbUk7nTQt/oyOP4kXFRXS/6DL/s7f8A0KrcKf6NAo/uLUd4v+hzL3dNg5/vfLXpfZPM+0cxqM80jw2+353nl+f/AJ4rKqqrf+Pt/wB803wptnfVbiO0+yqybI1x95GZn/8AQWSormfz76ZYNsTvNbo7v/Ei/ul2/wCzuZ/++a0vCsaLYuY4tsLzytGq/wDPJ13J/wCOqtQtypbG9C3meSwXbwrbf+A1rwSIls825V2Izbf4qzNGj80Qseqw/wDoVaM0bRacYvlZmOz/AL6bbXNXlqb0PhLCKsGmrEPmZI0X/wBBqLUn3S7f7uz/ANCWrlyqLAW27drr/wChVQuW3SMxXdukX/0KsTQsw7t4x8u4U6RvLRlP3sVH5vzcUrbmVm9m/wDQaBnhGsRJc3Nwx+9hVDL/AA/erp/hkt1He3FuId9s1sjPN/cf5tv/AH1urmtS+W4uM/w7P/Qa7f4Yt8upfSH/ANBanSlqaVV7h1zxt23VBCrs8in/AJ6N/wCgrWou3C1BFAv2i4x6r/6Ctd3McFiDyN1QBOZF/u7W/wC+q09u2mbUa5dtv3o14/4E3/xVHMFji9ZaVGvkjR0aK5trjzVx8n3VZtv/AAFq7Lwx8uiQRbtxUsu5vvfKzVkatY+ZPf25+b7XpzOP96Jv/s60vB0vm6RE3u//AKE1c1U1gbm3bSPSn3pH6fLWJZXePc2a5XTfNtrzUdMdGUW777bP8UTfN/4625f+A11e1tv+7WHrkHkXllqCfIrbrWQ/733f/Hvl/wCBU4O0h7qxnO3kaqjn/V3qbPl/vp93/wAd3Ve3fM1VtVgZrN5oW+e3Kzpt/wBn73/ju6rkapPEkqdHG4V6BzcpGfu01mqZoKjaKgkajfOFrVi+ZFzWUybdzVpJJ+7RvauTEROijInC7Q3+1TUgWJCqbssdzUu7cu6laVV/irnidA7/AJZGq821U3VKjct/tUyZdxRf4aCCNl3J83pTbdfvo/8AEKsyJuRsVXRdrbv4aoQk0X3tzVWlXcit7VcuF3R7v4lqsi+ZF+NAyr5e4N833jtqpcr5flMnytn71X1jXaW/u1Wv0+TigIlRrq4WRJUl8q4i+5Mg/wDHW/vLXT6F4oi1N/Jm2RXo6x5+9/tLXOeWrbMfwiqVzpDNeW2p29w9vc2/8UY+ZqfMWewFYp7YxTfMGHIxXIaTdf8ACOXs1o//AB6PJs6/6p/4W/4FU+leJ2lf7JdbYrnHH92X/aWqWteVLcK7/wCpmHlSY/8AHWqoxuRJnRTS+lMSSuc0zUJW32Vw7Nc2/wApb++v96tWGfd/wGq5bEcxbuUVotx21leeqHaFrSLb05rOuYlVzsoiEiN2eX+Lik8j/apFqQttHvV8xmLpq+W0ibdqqFX/AMdrP8Qt5HiHQLqNPnaR4P8Avpf/ALGtpFVW3e9YHjXdAmmXG35Uvov/AB75aocRlsks4uUn2Ztyy/J91fnZv/ia2IkRHdQv91aqRKu/WFC8tIrf+OLVyH5i+7/Py04yJkR7dtmze26vPfin8rWC/wASxtXo7f8AHiq/7C15t8WW/wCJnbp/dh/9mqK3wG+F+M82aNZboKfl+6v/AI9Xp+jxummo/wAu5vmJx/e+avNrOLz9S49W/wDQa9U0uRPszRf3elc8ToqHUWkDPDb4/hjX/P8A48tV71VgUSzfciR53/3VWtbS122SM4+bYq/+O/5/75rL1v8AeSmEsu15oon/AOuS/vZf/HV2/wDAq7YyPPlE831KC4aG4hd2RFs9gYfeaVG3/wDodwv/AHxXawwfY7l4t+6JYbdkGNu1VZl/+JrntOtpdX1lE+ZUmkZJI2/3fNZv++mVf+A11cVs86abn5XmtXif/fVUb/4qiMhOJZ0ZljiiUszHC/8AjtbNwu2aGL+9cr8v+6rN/wCy1i6Eyzxoy/dTcpP/AAKtfz1n1KBhu+WB3/4EzKv/AMVXHPVnTCNoFq++W33H+Iqo/wC+qqyxtlPm+9MtLqjtEtsjfNukVv8A0KpZNu2Bh/z0X/0FqQDli9Vpkq7YJPo1SSNubau6m3O1LSZj18tv/QaAPn/V5G+03Ke6/N/wFa7r4YttTU294V/8cauE1VW+03Df9NGru/hrHtj1X/rtEv8A45Tobmtb4DvA/wB2iCRftUy+yN/6FVTcaiEm25f/AGkT/wBCauxo4LmpK27pVVmaO5iY/dYMtME7fd3VFNIzeX/v0coXC5l26xpbP9x/OtSf95Ny/wDoFSeC18vR0Q/eQsp/3lZlaqWrM/k206KrGG6if/vptv8A7NWn4ejMCTJ8u5p5X+X7vzMzVlVNYGwW3fKFpCvzKv8AeqVI9u5vaq7ypuXG6R/7qCsCwHzK+F77aztetlvNLmtP+WrJ8ir/AAsvzK3/AH0tXvKlkTaf3S+inczUrRLGGwvzN13UgMPSXTU7FJSioXHzr/tfxL/6FUWkWzxJNZOy7rJ2iH+595P/AB1qks1/s/XLmydl2Tfv4f8A2b/x7/0KpplWz1uFw3yXcflH/eX5l/8AZq6IS0JlHUmNpLu+7UMsDp1WtRJdx2v/AA1YESydV3Uc9hctznWRu61NC3lrz8y1tTRRKhytY9wrNtA2qrdW/wBmpnLmQ46MkRm2fdpIk8x+Pm5qC4l3R/I+6Ps1W7VlQcelcx0DVj/fuxbdU21WuA38Kj7tQSSeWWX+8ang2srvTExz/wAVV9n8NWXWmbSrqu3duNUQMmj421Tj+WPb78f7taVyu7dVBl2oXoGVx8suzarVCV3Rc+u2rKfN8/fNRtH8rfWgImXGzo7Ifm/2qsIrOjoP4fmzSbNsqnt2pV3KnHVflagsF8m8ia3ndkdPmR1+8jf3lp6XMsn/ABL9RbbK4/czfwy//ZVQuNrbcfeY/wANZmpLqEdsyC6neBj0+9t/3auM7EShc6ORZnjS7RWW7ttyyf7S/wAValpcrcwpNG25XG7Ncr4Y169Rz/ay+VDL8qT4++6/3q24pU0282b91pcndHt+6r/3avcy2Njz227ahmdmpGkXvR97+KjlCUiJXp53ORRtFSJsqiTWSCLHNYHj6Jf+EcllT70MkUq/8BatNrvisvxJL5+gXy/e/ds2P71ABaN573MwZsXFt56f7u7/AOyWrifddh6f+y1maY7LZ6aobdvs2g3f3vlVv/Za1LTa1uzf3un/AHzVIRE7NHDEv+7XmfxOn83Whn+GGvUpFTyYc/j/AN81478S5XbUmaMb98fHO3b83y1NfY1wt+c57Ro/9I3u3CfM3/AV3/8Asq13GgXLyWMLleXRWG6uIsGeO0dXRV3Rtnn+86r/AOy13ekKrJs27NtYHRUkei20vlW0Kt/CNzVzmpStOXxu+YeVvz91pm2/L/uotbV6220+ReWTZn/ab5a5O7neVEWH/l5kd4/9nftt4v8Ax1mb/gNdnKcHMJocEsev292d6jYyohPyr5u59q/8B2f99V0EUqQJZKflEN68Q/3W3r/7MtZLy+RLBdQor7rxGRCdvytuT/0FVq2qSzvcts2yQ3SypF/dztb73/fVTy2TK5rs2tItopZtsa8Z54+Wr9vFtv5WP8GyLbn/AGWb/wBmWmaSjRxhIP3S5b/0KodKjad3vQz7JizhT/d+6v8A46tch0DtS3S3Sf3d+0VK/WBf9v8A9kamTLvmj+rf+g1N8vnW6lu7MP8Avn/7KgQ9G3SbdjVDqMbfY7n5v+WL/wDoNWF3t0aquqMy2V1/swvn/vmgDwPUvmlmX/po3/oVeg/DCNWttXY/8/Kf+g159cyfvjn+J/8A2au4+FF0zXmq2hhZkYrLvx91v7tFLc1rfAd40Sf3vvfLVXyP9Jb/AK5/+zVolFaq7R+XdxqPusj/APstdvMcPKReVtqK4TbFu/ulWrSKq1QzxboXUfxBqOYVjK12Jl0a8x95I942/wAO35v/AGWtvSonly4lbDDcDj71VpYFubaSL+GaPb/30tWPCUvn6JZu/wB4xov/AAJV+asq5rA0hAv8bM/+/wDdokX7qj5f9mpGXnimIqtKzVgWG35qSVV71ItMdaAOZ8VWvkGDWo9yy2km18/dZG+Vv/iv+A1Lqu680n7RB80kJWeP/eX5v/Qdy1r39ql5YXFrJ9yVGQ1heH5PP0vyZGbzIi0EwX+Fl+VqqMg0NSN0uYUmj+UONwq3byNjlmrC0HdBbPYyN81lJsDf3k+8taavt/j/AOA1qRsW7x/3fFZD7pE2mrTz+tVXVmY0dA5tSFV37f8AZq590bhVRflfmrCyVyWOi5E7bpVzWjGvlRBfaqQ/1wq6vzdKYMB81TQt+9/3aYfljLdlp8UflR7j95+pqiCvcbmQsPvLVPazQ7X+6wq9NGzL7vVc/M7L/ClAyCJPLGz/AIEKY3zD/e3VNKv7t3H8IpHXYqbPSpAznj+b7v3aGxjj+KpWg3fL70149vRdpqizPdV8z7q1J5HmfMPl20+4iDOuPmfvT1Zo2Tem5e9SBl3emTXMLpHLKxQ70QfdWteN7fVdKS1kXZMyL83+1/eqG4leJFljbZg87f4qpW2pRfaXhdWR3+dCtEZWFKN0alhdPIDbz/8AHxF8r/8AxVXa8u1PXNYn15ZrR7hl37OMKrLXqNuj3MCTuy7mG47a6ou6MHGw7dQG/wB6p0tfl+9R9mb/AHakOVlIStuqLVZHbS7lY2+dkZRSbqbN+8CJ94Mfmrp5TGMipot0kmj2D7tpSfZ/6EtbNtLtsB64auT8OL/xKLmJ/me3n3L/ALNdJY/8eC59G/8AQmqeUsnuJW27f9hq8o+IP/IVtodvPkI2f/Hq9XeNZFdT93CpXl3jxf8AirfK/gihi+X/AIDurnrnRhNzntu51i/vzpF/3z/9lur0O1iVU8oqvX5T/wACrzy0fdf6ej/xTK5/4E3/AO1XpsKr5aY6s6r/AOPVETWrojb16VlsWSFv3r/JGP8Abb5V/wDHmWufuWWC8dw67LYMqL/eWJNi/wDAt7t/3zWlqF8v2+FztxbRvcFm+78v+VrNsIPtLp9rXc6yIu3+623zn/8AHmWu3yOHQs6sqwWUWGX9z5Tf98Ov/wBlWnab/wC0rpf4WRJf+BfMv/stVNdiWexmRVbLxuv/AALb/wDs1a0lmu7hb7Y8Qa22lX+Vm3MrLRN2izOF+ZGw0bLp8rpK26UbEb/e+Wru1YIXRG+VXVQP9nbVd/8AX2sI6ZZyv+7/APZMtLJJumdd33W/9lWuA7WOeP8AfQ/8CpW2rPbrtVtodv8A0GoXl/0mJR/CG/8AZam+9cx/7KP/AOhLQIcjMwbFUtcW6XR7toERn8tvvnb8v8VaaKq/LWfrbbdJv8fwwv8A+g0BE8Bf7QxjYrEm6RV243fxf3mr0T4T7v7L1R93zNe/+y1wS/vJLdTu+Z1brXd/Cpv+JPf/AO1dbv8AxyrobmmIVonfeYtRzP8Av4W3L0df/QartJ8zVG8n76H/AIFXVyHDGRc8ylWT16VW3bqcrbarlC5JbNthRS33flqx4bi+zWHknqhb5f7u5maqcLfKy/3S1amlxssLMerGuaqawLtNRdu6l5pfurWRQbed1DLTqVqsCtJ8ormfs39neJJVDfutRTzR/tSqvzf+O7a6qRf4axPFUTRWEd9DC8s1pIs6Kg/h/i/8d3UvtAY/iO6i0HVrPU5GZLe522c+Pu7t3yM3/j1bjp/Fu+WqPi/SIvEvhO6twyq0sPmxuv8ACy/MrVmeBmvYNE+w6jcLPcWj7BJz86Mu5W3fxVuTI3qjZqmaoS22gkidEkZd/wAvvTVb52Xd3qOaT51ZaVvmlV+1cc9GdENi2m1n3Bu1W4fmQ/wlulU0XgVcWRYxvPpxQUwum+RYUb5227qsP8wC1BZKu55ZvmdqR5G+7/FmgXKG5mmOP4aY8exGVP4zTrZWUO79WpHZVXd/dG0ZoEViu1wm5vm602ZlZmUN92pVj+fzj92qqr87yjd83/oVA4jBu3p8zfMabt8zOP4acytvC/xJTrfasXz9fvUDZX8rd0XcaURxKGaTczL6VbRfm3bu1VfN2bsfeb5fm/ioBFe7Xdbbdu3+KspdIe+i86NW/dHcSP7tbbwSy7YgvLVr20CWsKxIqr61UY6gxsOg6evh9GjiTY/3F/u1zc1tNoepQ/ZppWgl6KTuX/drVSX7Ck1vIzM0R3pn+7T7n7PqNsjx/P8AOv8AvK1bGJp2371N1SutVLae3W6eGBvuD5+at7t1IuMrnMrJS7y1yir/AHN1RbV706KTbK7/AC/3a7DjMjQY5ftmtWp6sWYVt6TO0+jwyuvLI2awraeWPxFeKNqqyNhq0NFllXTdkn34pJUP/AWalYtysbqt87rt77f++a8s8bSeb4n1eX+GLZAv/AVXd/6C9en2b7iZT91NzV5P4tXbe3SH77un/fTbWP8A7NXFV1Z2YcwoN39rw+sIT/vr/LV6lZtuFv8A7Tr/AOhbq8wtV817lxKqsz7B/n/gX/jtelCVbOzF0ekMbPj/AHVop7lV9iAqL43Mrquy4uVtxn/nkjbnb/0P/vmr2l75DDK67d8bTn/elbdt/wC+aoC2Zra10+M7pfI2Fl/heZ9n/wAdatu2iXMzhdq+Yyj/AHVXav8A6DXfHc82WxI7fNF6b1/8erQ8M23/ABLLZT1+Vf8Avn5azZG2wbSv3Srf+PVuaQq2oiUt8iM3zf73zVliJGlCJftrbzbyZy3yptgH/oR/9C/8dqgjefNM/wB3c7YX/ZqzBPtsN4Xa8pZz/wAC+aq1qv7p2/vFq4jqJUVWnT/ZDf8AstTq3+krjd9xvlx/tLVYxO0wx12c/wC7uqzAjeby239391f4fmoESR72Y5WqXiNli8P6j8u79w3NaW1lSsTxVK0XhfUn3bh5LL/318tARPD0/wBZAwbtu2/8BrvPhb8uiXX/AF9f+yLXBIrK3P8ADG3y/wDAGru/hp8uh3X+1df+yrV4f4jbFfCdl/FUUv34T/t/+y01m5prsqsre9dx5ZZZvSnLuao1cU+OSgoI9ytKvvW/YfNb81hB/wB+ze1dFbJstkUelc1U1gSbaRG3yMvZaO1LCmxAv8TfNWETUcq0UMyr8pZd392k3r90Iz7qsQm1Waqt7t8vynVnZvl2rVzY+3+FF9qrvEibtu75vWgDD0BnjtrjT5P9baSbOf7jfMv/AI7WVZQLpt/MwdmWKRbd0P3fKb5om/76bbWlqStY63bXSNtS7j8h/wDeX5l/8d3VX1Flj1KJpPmivY2t3H+195f/AGatICZouy7agb5qp2d00sLRSfNLCdhP97+63/fNWd1aEFa6bYu7a3XbxUkS/u9h+8tMu13Q0lpK3mGL+Fh1rjrR1OilsXYZPl4p+7zZNg/1SfMaprJ5Cbk6/dqxHtiiWI/fb5nrO5oXXlXbtT+GoYGae4NVvP3ssKN8u6rQ22wDD72elEZEsnl+YhE+4vVqquxlff8AwLUu7zPl7U2RkjXaF3FflFUSNPyx8/dbpUSLtiLP91Tu2/3mpz4x5p+VhSTfLDtP8VBZFG3mtvH8VHy52lafbRLEjYT5VqTTYFnv0WfcqAc0CuV57u3gUedKkS/dCsaYtoJXVgyy7qsarp8N9cy74k29jTNOtpbSN4U+ZFP3qvlI5izEvl/7zVMse7+7Uasi/NM8VuF+Yu7bflrM13x54f8ADEJ8u6W/ueyROrKtaRiTzlfxpqFrpz2CzzLAZZODIdqMv+1W15FtBEjWipsfaxdP42/vV4br3iXU/FGrNcO8DDO1FSP5UX/ZavQfDPiWHTbCC0vptwUbQ5P3aZLu0ddHEvnI6NtLdcfxVfSOsxLy3kx9lmilZugR1atJJMc7tpNEggciqyt0X5aYjNy237xqXzdvSo1lVUX+Ku45GY7ts8QL/toy/wDoLf8AsrVpWrbXniH3vO3f99KrVm6u23UoXHquf+BKy/8As1XNNV/7WnUfdcxOGNEth7nRun2bTHRfvS/J/wB9fLXlnj3ZL4mvG2rsSR2/74T/AOKr1S8Zlltk+9ufef8AgK7v/QtteVeLVWXxLfxD7qv5R/4E25q8uW56VCJzsMqaQlm21d2/cQ33f87mavRNN1OHWrCyiEX+uk2umf7nzt/wHcq/99V5vqMhbUlRF37QqY/vf3q7HRIl0++uJk81YtPsdrKU+87fN/6DsWtaUdRV9jdWVJbl7qT5VYy3BI/uRLsX/gP3607DdbWcMRXaqxrWTBE372I/34rMf7qLuf8A8eZq3ktpZT9373zGu+J5cr7DH/fpsH8VbEny2DKjfNM6xf7u5tv/AMVVZVhgRV27ix20+Tf5lvEW3LhpcD/Z+Vf/AEKuPETuzsw8LI07x2l8tI12Iu7O2mWUDbCu5m+d/wD0JqdEsrOi7VULVmz2vDyv3i3/AKFXObcw5F/0hvl/5ZrSp8sp27flRf8A2amrtjndl/uKv/oVKF/fO3sn/s1Ah0zfutv97vXO+MF/4pjUfvKiQ8f7TV0j/N9K57xyrr4N1Z3ZlTy1X5v95aBx+I8Wdl2ytu+ZY3yP4vu//ZV23w43Lotzj5v9Jb/0Fa4hrZvIml3Lv8naGH3l+7XZfDGe4/s2/ie3XYkiuJVB+ZmX7v8A46v/AH1V0Jal4r4bHXszVHN9wfWlLO7fcpk3yonyt1Wu3mPP5SXzKejtVJZ93/Aacs//AHzVElvzW84L/eFdXC8ywqph2/jXK6ayy6jDjd97nFdeu5Yxn5q46u50w2I2WX++iN7Dc1SJF/fldqaPnl4/u1MnzNxWUSx8cSJ8wVaeqt/eoVaeq1oIiPy1A61a27qgmZI0Z5GVEUbiT/Cv96gDE8QafLfaeUg2+cn71M/3l/8A2a5a/vEu9HSYyqhXbOjMdvzr/DXTXlzdX25rFmgtu1y6fM/+4v8A7NXNeHLaHT3vLTUUSedJGlEz/wAaNRCVmPkuhEvreSaO7glRkdFSTB/753f7tays1YcNnbyx3dpu8iSF2VJUP3kb5l3L/FViw1jys218jJJCfK87+B2/9lrbmMuXlNOZFlt3U+lVbaRVRsfcqw9yrIyfLljWVHI0SLEFZtvy/wC022uetE3pGh5rK+4/Mq/c/wB6hnZl3FX3t/dqNG+VVIb5hx/s1PbyeU/zvz/dX+KuY2JoVSDa77vmq2F83Lu23+L5qak6sN2zft/vUl5LNIpC7FVvl+X5qBEjTr82xtq+tPiVpFz8zbelZ6O/lLECqbP4zUlxqEMa7d7OdvYVtGLZnzJFkR/Ptdl253bac9s8syfM2O9ZB1dugTaf9r5qY148o2l/yq40mxSqmzNcxKFXf93ov96o/tP8Q+WshpfKXduXZ93d/tVl6r4xsdGdobh9jqN370Mu7/d/vVfJYnmudIl55X+sZuvNY+ufFDQtDtmigb7Zc527V+6v/Aq5a48Xar4hRotCtfstu3yveXPzM3+6tZo8PaPpWZb1f7Run6+b8qbv92gmxk3kuq+Krx9Q2ypE3WRztVf92qtvoqWs5eSXz/Xd92te+1Xeqq/3F6D+7VeztJdZDv8AaIoIF+Uu3zN/uqv8VUUJLfQ2Lfwqze1ZyajdaheJFBEryudiJ/ear2seHrWzh+1zXUsSN8scb/M8zf8Asq13fw08J/2ZaJqt3815Nu8ldv8Aqk/+Ko5QN3wd4Vi8MaftfbLeTHfNNj7v+yv+zW+8u2q7Stn71MLbv4qkDKvbGa2hd3RlXFVRE+0Nt2rW/q18s9t5SRMu8rWY8vl/K3SuiFVmFWkuhgasn71GH8Q/9BZWrc0a2Vbn7RtbcoVB/wB9f/Y1Q1tU+xq6Nt2n73/AWrodIg3WdvL93zSjn/vmlVnoOnCxJLtkv+f+WUK/+PNub/x1K8fvXa5vr27LL+9mlf8A3f8AK16xeyMttfzI3LHyk/8AQf8A2Vq8n8QwLZ/a0C/8tGTn+L5q4JHoUNzF0fZc61F5zbU+Zy3+6rVu+EpLm6vLm4uppZUlkSeRn/i2t5rf+gotc9p1yiv9ie3+0R3D7SoIR/u/wvt+Va7yxi8uzitIdyjCQDcd23zW3Ov/AHwtdFCJhipGhZszS2sR++sL3En+87fL/wCzVtQz+UGbd8uKybDa+o6lOPu+YkA/2VRf/imq6W3LXeeazRhuVeYInyt94cVqxwL5lxP8yliqDd/dX/7JmqjosSQR/aiu0/MwZv4V/wArWrZp5FtEsnzSyje/+83zV5tX4z0aXwE0K7sMdy/7tS2ce6AY3fl/tVE23eihG+U1LY7vsdv95fkWoAb5bLM7H7vy/wDoNPhTdLLn/ZoRf3txjc33f/QVp0PzXMzf7v8A6DQBJL8vy1zfxIk2+Dr9P72xf/H1ro5fvhq5P4lybvCVwD8vzxf+hLRIdP4jyK4/1My/3UVf/Hlru/hq/l6DcMf+flv/AEFa4G4Z/scqzLuZdtdl8PW/4kL7V/5eX/8AQVp0viNcRsd4k6Y+7VTUJZVTaEXblf8A0Kqwk20y6nZoXX2rqOMjfb+vSoz8oqWWTc34Um3du/vLWtzHlNDw4u643/3XX/P/AI9XW+Z/CKwNDXbZu4/vr/6FW1D+9eV/4M7RXJVldnRCOhOi7mq0q7VWooY9rVYC+lShjlprs3ai4nSzheWZ1iC92NUt13fZ2brO2x98r++f/d/u/wC997/dqiB9zqCWr/Z0Rri7b/lmn/oTN/CtUmsXkP2jUXWd0+YQr/qom/3f4m/2mrQhtIbRNkESordf4m/4E38VQXDebKU/hX+KkWUrtuHY7q4/xDYywXcF6jf9MitdbO3mTf7MQrK1W232r/NwvzCpZcDkpZGS8Eo+bzflK5pZ7lYpkc7fLlXypBj8v8/7VUtSnRElmQs6w/MVz8y1XstRh1O2LhWXd8ro42sv+9XZTic89jX8ya0DPafOq/N5B+7/AMBb+Gq+kXzajJK7pPEiOy7WH+1/eqraXbNGVdtzr8pqHSJHi+15b707tj/ZpTpcwoVbHRLdurspt93o3mf+y1PHc/JtfarN/Fmsb7XSLc1P1VIr6wzoU1B0TajLt+m6o5NSmbrK34Vh/a+aPtNafV4k+1ZrmVpTu3fdpN22sv7T6/LWbq/iNbNPJhl3Tv8AKiYZ2b/gK0csYh8R0Lt/EduP7zVkar4nt9HaNJFZlf8AiX73/fNZmpW3ib7B9pvlt9GRxwsz/vn/AN1P4a5Wzg1VdW+0WTtLNbncLmT+Jv8AgS1nKZpGB0l94x1h326bZS24Yf8AHzcou9f9pU/h/wCBVLo+lQ+cdQ1J5dRuX2t51yd7U9tsSebcOryt8x/3v4qyr/XGZ/Khb8vmrIv4TY1XWlXeiNXMXOpzOSsMTyv/ALA3U7+yr2RhNqIeCybrIp+b/vmus09rG2iFlYJ5CuPufdml/wB5v4VqoxJlIzdF0jTYAs13cQX92yq3lKd0ULf7X95v9mm69p+mQTec8TfbnH7uOE7Nq/332/dX/Zo1izsvtMVlZWvm6lKeFidlSH+83y1XtdI+2XjaTaTM7r82oXjfNv8A9hf9mr5SSz4P0Z9avl1O9mlltbY/uy5/1rL/AOy16ct1urCt4Fto0t4U2wxDaiirUTbaOUfMaH2nmk+0rn726qo20mxf71LlQcw2Wd5NiN/DuYf7NP27kbNJ5W6R/wDZVakeJkTmpNStNbefEiJtzvXr/vV067YlRd21E/iP91VrH0+Lc28/wlVrR1WTyrCRiu0/dH+0zfKv/oVTORPKZiSrOlrEG5abfJu/76/+KryHxJefbNUusNuVZn+avYBHEtzKu3b5SM3/AKCn/s7V4zrrrJfXMo2qjOzBf7tc7OuiR+GLNbvUy0j7QvyD/e//AGa9E06DbFBcFdu0S3r5/h+bYi/98LXD+HI2VIU/5a3O7y/72522r/47Xoz2afZtVWRtyOjRBP7q7Nv/AKE1dFKVjnqxuQ6PA/8AZsMrxMvm7pz/AMCZmq38q/wtWnabUgSI9ECrTfNiaaNAitzW/tTndDqXdsS2MdvuVd7pF8393+L/AMd3VqhWZ2Y7f9msQJ5mopE/zeSN3/Am3bf/AB1Wrbh+4tcX2jfZEwRflanWa/6HbL/0zX/0Go9zKOn3QzU+23LbR/N92NP/AEGgAT/lsw/56f8Asq0tt8002G2hn4/75ptorbpfTzHzWR4h8Sr4atDKLSW9nmmZY4Y2VWbavzMzN/DQBrT+zbfrXFfEp1/4RmTfub99F96tLwr4vtfFqXHlwy29zbttmtpGG5f+BL/DWL8UY2l8PPEH2ebMq7v7v+d1BcLpnkdxrVpOssPnNlnVRx8tegeAmaPRJFO3/j5f7v8AurXDahoejwWELwS3DO0e7Lv8u7/drvfhx82hu52/LcuuP+ArVwsnoVWTtqaet6jNpmkXV7DbtLNEn7tVG7czfdrzNPGnijT7tGvZXnWU7XhmjVFX/d+WvXLySFbeZ52iihUcyOdqrXllzq9vH4h82/bzdO8zdvQbtzfwt/u1vdmEYKx6VuXhvyzXG+JG1a5kvZYZr2BFKxWqw3PlL8v3m27vmrpNP1Oy1WPfY3UVxtHzgHayf7y1zPjnU7W0e3i+1ot227KL8zKv/Afu/wDAqc720JpW5tTvfhxrN3qfgovfIzXMUjQBm/5a7f4q7u2j8sKteSfD34jeHI9JttHu5Wsrne2xnRtjM33WZv4fvV6295DbImdzzONyQxDc7f8A2P8AtVzyi7lFsL8vv6VWOpea3k2MS3E2dpdvlii/3m/9lWmfZbrUP+Qi3kQt832aF/vf77/xf7q1djjWIBI4lSNOioNqrTJ2KsGnp532q7drq47OR/qv9xf4ast/F6U9v++f96mSusX8Sq3+9TJGPu+7/eqrPJt+QffapDKrfKm5n9cVGd8at8nzt/FQWZGtwM2lXCRttdkb5l+9/DQm17YPIv8ABytXHimkDfKkW71G6oDbSs3zys3+78tQzSJ4zqlncRa7NF9nlieWRkMrH5WT5ttSaTBcW0sy3V1574TH97bt213PizTWkVmG5VX5vlrkHRfPSU+m2u2hK6OaruLJJ5UyS7dob5SKSJvLlmUetK6+YNp/iqvZszTzRPu3oVU//FVs5GPKXPMo8xtu6q9zOlpt8zd83oV2r/vNWbc+JYoEn8tGlKdHiPyf99UpTQRgzYe7hib99Kif7xqhc+ILWK4+z26y3U5O3Zbjdtauajvr7xHfw2JRWNw6oi/dVmb/ANCr3fw94J0/wZoqr+6bUsf8fChW2t/wKsJVTWMEcDpfgTVbuCTVfEmpS6DpX3iJJN0sv+ytMn1zRdIPk+CNBZJh8v8Aa94N0rf7SLWrqct7dXbNqN1LKqPwHO5f++ax77ULSzQtGq1hqzeMStaWNws76hqV1LcXL/8ALaR9zt/8TTNU1iGDb5f5LVB7y91d3S3+4vUk7VWi109NPuN16v2x+2wfKv8AvVUYXJlOxXt1u9emKQuqIvXJ21sWOlf2VcM1rEmolupl+RIv/iqsSxW9yE85FZfvBIfl3f8AAqdI0tsGlnbdAv8AywT+H/4qtYwIc7kqalFK7NI7bk6zSD5F/wByqV/Jazv9nsbdJ7m4/wCWjj5m/wBpm/hWi81KW5CW9vFud/mSBv4F/vP/APE08yw+GrEzFmlu5v4v4nb+FV/2auxPMVpov7FRNJ05nl1a9H7yZf4V/wDZa6PRNOi0WzFvH87/AHpJP4nasvw5pjWqPe3bNLe3HzEv95F/u1tbtqqv935aIxFKRbWWpPNWqiLuO3dtqV4mj/2qUrFallH+WnDdVJZNv96p45VqRIlS5Vmf5u9ZFx470ldS/s8vOsq9f3fyt/wKr0K/u1YVxdvYxar8TNRheJJUhs9xVvu/dX/4qplGxrGbZ6xYWzR2al/vO6tt/u0az+9msIT95p95/wB1VZqvvHtEahl3b1+WqOor/p4YffW2ZF/33ZV/9lrllI0iZF3BcahbzWtu+y5uIXYt/d+83/sy15ZYWyyTzTXUG+K2RmdM/fZvlVf++vm/4DXtOjwbrjUb2RW2/NEm3+6rf/YrXmF/Aun6CiIv77U7nzXC/K6orMq//FVDOilKwnhn7JHqkEzRMm1/Khz83zKjN/CtdNYSyz6bA07bnuZPNC/3FZt3/oNZen2P9nz21pt/fLZ+aWI3bXmb/wCIWta/vrTTfKmupore3hTcXf7q/wAK1vTOerI0VlqezjW5nf8AusGb/gK1hWmtafqts9xp11FdIh2lk/hb+HctYmq6xqUer22k2N1eWsKw+fPNahWbb8yqrM33V3K1aS2M4Xbsem2cSeYjj5hLIzf8BVdq1fToK4X4ZeIb3XIrqy1Ld9s047d5G1nib7rMv/fS13qxeW5H92uZmzMzV9XstGt2e9u/I3jbGv3mZv8AdrS026tdSsI7q0mWe3YL84/75rz/AOIivbal9oeV1i8lVT5Ayr97c1aXwftbr/hGZribc0U1y7Q7v4lX5d3/AI7R1KcVa52cKqyP975nf7v+9XHfEa28rQZb6OJXaGRlbeN3ytt+7XZQL+7bHzHe3y/8CavEfib4/utQ1W70e1ZktrKd8bR80sv3WZv9lV3bauMGzOMrO50vwgsYZbTVdX3Is0siweSv8Cr8y0vxg1CHStDTzn+eWRVjT+991q8Z0bxLrHh68a60q+eB2PIzuR/9ll+61df8TPF3/CWeHvDc2xEnlEssir/Cyts/9lq+QmVV3ucHdancagiq7bUU7vl+9838NdF4N8bXeiyx2MiLPbTTL/ssjN8tcsV2/wAP+9T4PlmjYq331bd/u1vGKIlOUjr/AIi311c63LCX3QxRoyIThVZv9muUlllaLc8quWO3H3mVf/Za6X4hRp/wkO7ZuLWqN8v8P3vvVyszf7Krx6/5+anoTqW9B1e60rUXmtXbe6OpX+Fty1Wi+Z/nZE3HlvvVLpzPFeRuIfNdfmEbfx1DHGyh8LEu35X3Ffl/3f4qTAR5XllDTfebrtr6n+Gdp5HgbRZSu+5mtVd5nbc7r/Dub/dr5YCrG5wvHr/FX1J8J5/tfw90Vv7kLIf95Was5lROrLNJ/EqL7fNUm1tvL0fdo3fLu+X/AHqyKDy4oxudt341EE3HcEVaa9zEjcuru3/Aqy/EPiG30HTZtSv2l8lNmUhHzNubav8A6FQBrfLH8pbbVeWVP9p2/wBla5/w34qfxPFdvb2TWcVtN5B88jdurh9V+JWp6f4judPu7uweG3uUQxW6OzzIy/Ntb+9T5WB6ReXYRNxt/wDx+ub1TxGtp8sdrePL2VPmWsy7+JFlbbXksfssLfMr3j7Wb/gP3v8Ax2ua1X4xO0+7TYmbjbsijVUb/vpd1TyNlxsjak8S3F1fpb3VjcJbv8u5v/Qq5m71mGKV0kt3giV9okmdU3f8B3bqydT8f6nq6tF/Z6tcOPklcvvX/dX7tZqeEtVvP31xNBBv+YrK+5/++Vq4Jw3CfKzcvvFEUFo0sKrtY7BuG7d/u1nv4jW8dPLmii2lcy3J+X/vmki8D7Pv3rN9B/8AFVbh8J6ejq8iyzlfV9v/AKDWnMZcpSvtc09Y2+23cusz54i2GKGL/gP8VYjz3GofwNjPCQw7V/75Wu5g0qxi+5aQL/tbNzV0miaQsv8ApFwy29qnV3wq0c47Hmmhz3HhzxDpeoXdvKi79w3p/D/er1rVfF8M8O9H+VvmBWqeveIdNuVW30rTbe4mRGi+0yx7mVW+9s/+Krll8NSxWDuJbiIN9yLfu3f99VNyuUW81q41K58m13PKx+7UC6YyzI13uumY/di+6v8AvVa0XwrFYyfatUmZ3Yf6re21a27CXbE9ra2rJEhbDyfd/wCA1UdAMv8As9VfzUdYEb5TEo+VqsW+6dGWNHg5+8w+ZqtQWcUDyiRmnlb5g7/w/wCyq0y5juJX/wBAmVZF++7Dclbc5hKJUe2WxjH2RN8znlGO5nqCeeaSX7Paost397P3kt1/vN/tValjmuZntdL+Z02/abs/wN/dX/aq9Z6fb6ZCYo12q3zO7n7zf3qLhylCO1tdFsZZnl3NtZ5Jn+87VQ0jT7jXLv8Ati+RlRvltoW/9CodX8Xal5QXbplo+533f65662FVRAg2qq/KMfdpSkVGJHHau3VqkW055apfN+UU/wA1az5mVyomhtkjXmnypEy7Q3zVX83d81CSc81ErmkbbCmJV6bm/CkCPUrS0on21VxWiVk3Lsx92ub8ARfbPHfiq6PzbY/KRv8AgX/2NdcJ+n3flrmPg0qXV34nu93zS3Kr/wAB3M1OctDOG56eZd0Ns4XcW2sf++ayrnU0a7klddot3d/++E/+KrTgVFhh8z7qBs/7qq1cw/zabDC6/vL7avzfe/evvb/x2uSUjeMTodEVv+Efjeb5BLDv2n/aWvLrmVPEPjCG3t932NHWBFUfKqKvzf8Aju6uz+IXidNFitNCt7pbeaZGeaV/uwwovO3/AHvlWvIdL1fxB5V5e6MvkW1lCzTPKFZnVvvbd38X3qcY3KjKx2+j+I9M1DVdVWDz/tcs2/c6fL5MXyrtb/x6orn/AIqXTor50aBEdZRs2srKu7b97/Z2t/wKsyXxHo8r3N8lvcT2dpYw2SJF8r7n+V2/8dpvifxGvhixtNM061W3mlhWUM+X8lG+Vdq/xNtVv++a3hH3DCUvfuP8KWNlaX149o74Y/OHO7+Jv7v+9XQ+JrRVt7FbXZ9vW2d50/6Y/wALP/s7vu/8CrxiK+vdNk+1pd3SySllDqNu/wC7n/x5vu//ABVaUV9fazFr+oXFxK8zQRSzH7qttdVX5aqMdLMOb37o7P4b/EHRNBvtSfVJpUe5MWy4WHcrIvy7f722vbvtMKWr3byr9nRPNMn8O3bu3V8fN83+yV9q+nfhxPFqvw80tJGXEts1vIM/Nt+Zdv8A3zUyhYJSPMPGHxUtfFE0lrHFs023RmttyKzyy/wszfwrt/hrn/CvxN8ReE2iitb1rizzue1mxs/+KWuWmiaAmIo37oshJ/j2ttqNWRtjbdu41UYIXN0PrfQdVfVdHsbvyti3MCThQd23eu7/ANmr5w8fSeZ42119vC3Uq43/AHfm/wA/LXv3w1kV/h5oU0nzbLNVd93yrs3f+g7a+b/EOow6hrupXcMqtHcTyuhQbVZWZqIR1GzN7/Oy9f4uKs3DebaWaBv9UJc8/wC3u/8AZqp72/3v96nQq0vyxqzH2FWQK67U/iarOm2r3l/Z2qMqmWRF+Y7VX5qrpbfOEL/NlV2Kc7d396rc0VxoOoKr7GlhdXBQ71+9/eoiFje8W3Onf8JhO0jefAsKq7DPyvt2/wDAv4a5m5dPNKwoqxfwKf4at+ItQtdT166vbVf3Uz70X7tZrssis3t92iUdblXNC1igeG4vri7RUQLEkfLPKzf3f9lap7Uwfl2s3Qg/dX+7WvcaNp9t4es74Xq/2hLIyvbeYnyp/C2371ZcUTNu2M0u3+FAzNQSFvB58ypu2s52j+7X1b4M0pfDXhu10mN9/wBmG15MfM7feb/d+9Xzx4c8JeJZbuG7svDj3G07h9vh2w/7zb9u6vQG8PfELVT/AMTjxQlhC53FLf8AhX/gO1ahlHrc+p29qhee6ggRerSyKi1ymq/EvwlbMyT62tw6/wDLK2Qutea3fgqyud7G71vVJF3fO42qzL/s/erR0fwdpsCIw0m1ifu9wGlf/vlm21noWbNz8a9NXcmlaLf3jN0Pyorf987q5vWvFni7xrbGxg0qDTbKU/vAx+dv+BNXY2ulW9onyruZjyW2qq/8BWm3N9Y6Uh+1zQQBvuKT8zf7q/xUBynBW3gnUmZmutQlbzj+8RXKK3+9/erQfwnb6fCWE3kbRyyAKy/7W5q1rjV76+OLCwaKFv8AlteDZ/3yn3qjHh9Z283Urp7987tjfLEv/AFo5g5Tmv7P0lpttrZPq1yv8bFnVW/2narMOh3Uis08qWaN/wAsbQbf++mrrVjWBEijiRUXsg2rUckHG6jmAwYdNt7NNsESpu+Ysv3mpyxfN/F/wKr7xc0zy9tAEDR01Yt1W9ny0Ku2kURRWa71/u1NcwTaioVpmeNPlRF+VV/4DTokZ8KF+Zq6K1tLfQbCS91FlQMn3aAKVrodppyLNqLLAijdz8tc5e6mvifVWh0u4e1s7T5t6Bfnb+7WR4t8WXfiO5eKNvKtl2qiJ/7NU2jSr4Vmt7e+/wBXfR78427H/utVxiZs3LfTLdLpplV2kQbN7HdU/mLGZmfaqLtzuqwGVUCIvmzP821f4f8Ae/u0z+z7e2klvbp1zjc7O3yJtrQkp3Np/aC75Ee3hT5hztdv/iarq9xqr/ZbD91ZL8r3P8T/AOyv/wAVT1WXxCed8Gl9/wCF7j/7GtyC2VRFDCm3+FFH3VpgVLW1SziSGBdiL0VawNb1C41Kf+xLBl8x/wDj5f8A55LWz4tvJvDwitI9r6ldD9zEh3bf9qk0HRU0izO9t9zcHfNK3zMzUALZWMVjaRW8G1UQfw1Z+apvKWmGP5qBDWo+btTljp6rQBHudaXc1P8AlVd1DMq0gEVnpQ1CstJQBatvJ811kbbtjZv/AB2uU+Am1k15e/mQ8f7PzV2VhbeZaS3SRIzOj/M/3vu1x3wIiXy9eZN2fMhXj/gVYOXNc15bHd+NtV/sXwxcPGyLPcmW1h8x9iqzbm3bv91WrmfDq3ej3/hbRdSl+0TbPtk+/d+5VvuJu/2flrqvEsCXL2WmTRealxdMz7/4UVdzf+yr/wACp+mWrajqty+790gi8sY27V3bv/QVWsjWJS8W6Yvioa3bzpF5VjAnksw/5a7WZ/m/u7dq15xolrceIUuvDsLRWtlZWzXVzII23fKu7Y3+zu2rXtNnaJfWlz8uwXcjqf8AaX7u7/vla4LxZfLZ6D4i1WBVU6hMunQH+Jool2s3/oVBUDn/AAD4YhuvDGoancM3/H5FBbBT8rMu5m/9lrj/AIjzt/wltyo3sIkig6/7H/2TV6tolr/ZXhHw/pisvneW97MP9qVvl/8AHa8W8Z3b3nirVJW/hm2fL/Cqqq/+y10Utjmq7mLcO33k+Ydjj7q/xV2/hiOxT4X+LbieaJLyZ7eBB/EyK2/5f8/w1wxwrKgbb975lq9q9l/Zj2kUNx5ourSG6fZ91GbPyf7y/wDs1akFNG8zCbNu0/er6N+BkdxP4GtfMVUjSeXD/wB5d1fO1pfS2fmukUT702YkTdu/3a9I0fxZcQaPZ6UiXCNEiqLe3Pytt/2VrKehcVc4bxPB9l17UYdyfJdXCtuHq7bay13Lt+VW2n0qa/uftdzNL8uWdm/8eqOCBru5gty6oJXVS393d/FWsRPQ7+w8WXVt4PtNNfU5ViSF0Fuh+797+7XDW0D3jpDH8x+92r1W/Tw54V0RrWG4sFu1j2b4sPK+5WVmbbXCaVBdz/6PoWnXl1N90yxxmVn/APHfl/4FUR0G9TLubFbF9s6M7t0A+Vf++v4q1NY0h7Hw9omoRuyi+SVpEQ/KrK3y/wDjtdDp/wAHfF2tOk11aJZKzctezBnX/gK7q7Sy+B/mW8Kaxr15OkX3ILYbUT/d3bqLknhyxyr8+1VXszVdttM1DWpv9Htbi9dvl2wQs/8A6DX0bpvw08M6MqeRpEErr/y0uP3rf+PV0KQLAmyNVRP7qDav/fNFwPnnTfhN4mvtjPpqWqL/AM/cgXb/AMBWupsPgQVw2o62qbv4LaH/ANmavYo1/g/vU25VURpTtVFHzOfuqtS5McTiNL+DvhSx+Z7WW9lU/fu5N3/jvyrXT2Gg6fpkWyysreAf7EYWpNO1K01OETWN1BcRN0eF9y1fRNybsVBRA3yjbVSZfMbirrpu+YVSuXVYd0DLLK38GTtX/gVAyhLp6fMwRV/iNYd5rGnwTPa2u+/uVP8AqrQb/m/2m+6v/fVWptDuL759b1Ke8X/n1hHlQ/8AAl+83/Amq5bWMNnDst0SBF/5ZxjatAGCsGu6n80kyaTD3ij/AHszL/tP91als9DsdOuC8KebMvW4k+Z2b+9ura8pWfeX2MtNdP8ALUAU1jWo/KXstWztxwtVHk2kqKAI5F2r/u1BK+5doqZlZt2/pUawM3RG/KmBVMe5qY0FaiWMv9xVX/a+Wg2yKW3yxfgd22kBl+Q22mNBWl5Vu3WZ2/3Eq1p2mJfXaIN+xfmfdQULoukbIJb+dfliDMm/7v8AvV59418Tza5eNF5yywJ0wNq7q634k+JfskSaJYtt2j98wP8A3yteXyyskT525HzVcYmdzU0SOxW9ie7uooIoR5pB+8/+ytdLfQXHiqB7eOF7K1b/AJeZhtZv7uxa82sdZuNN1G31ONW+Q8bvusv93/dr1F/G2mPZxXEcvmzTDbHbofn3f3f9mtCDM0HxBDp1rJp+o/uJrLdveX5fN/u/71aENtca0UutRRoLT70Nqf4/9p//AImsF9HfxH4qK65MqLDAkohh+6q7vu7v4v8AeqaPWrXwvqV3p9q897FKiPa26Pvbe33l3UwOtubmHT7d5riZYokHLsdq7a59vFl3JbT6klp9n05PljuDlZXb/YWnQ6LNqL/2r4mlVRCN6Wefki/3qjsoG8W3q310nlabbHbBD/DK397bQBL4d0q6nmfXdUeV7yYfu1l/gSujVdtS7BTTHtWgBvyrScUM22mN0+835UgHrtp3yY27uag8tuzUhR1+b5aAJXVW/ipm2mtu/wD2aFagBdu2nLTGo3N2oA5i2+I1wti9vbqzzLGzF8Dci7fmauf+G3ja48IpqSW6RP5zo+6UfN8v92vR7iC3W2mX7PF9xl+4v3dtcD8LLa3uotUae3il2umzem7b96s4wsrGsqt2d1L8QZbrS7a9e3t/Ped8DlV27Nu5f++q2YPGa/2rqWn+Uuy3td7y7z8m1FXbt/3mrKkl0qKSJvKt1htEViQF2r8/zf8AstYviqK6imt721tVWO4m23ky/wDLVW/gb/vrd/wGo9kVznZab44hn8M6ldpbrFDZQLEjeZ952+Vf4f8AerzbxN4mtNT0rS9Nsm3xWiMrq4275dzbmX/gTV0mkeFWu4LNLxooLO7jdTapuRWfd/rW/h+6vy1yFhoem6Zrc+q3qu2lWU7QWqyhf3su5tqt/u/+PVPshxq2Ok8MeI28QTX+oPD9nWKOKBI9+7YqrXmHjTSn0zxJdRebvaUrPnG37/zbf+A16H4StGj1fW4fsv2eJ73zVTG1dv3lX/vrbXGfE1ZZPGEyojNsgiXcv3fu10R91GMpczOTii3PGp+8zrmtnxXFLFrLrMixP5KNsH8K7flqPQdMvbnU7Oayspb14ZklMMYZ921lbb8tejt8JvFfi/UhfX9ra6MjRogFxIWZVX7vyLRzEnkoXc6KFZkY/wAI/h/ir13VvFXh+xh/s/TpkaXK7Etk3M22up0T4B6LZhW1K+uL91O75E8lP++fvV3+ieFdF8OKyaVplva/w70Qbv8Avr71K4HzVonwp8Ta4Flh0yeKLG3zbk+VuX/gXzV32kfs9bfn1nXViXvHZQruX/ed/wD4mvbNu7qu6sXxB9ilvLO11K4RLSUM7w/N/pDrt2qyr95fmZtv8VTzAcno3hXwDpDPb2Kpfvn53+e53Mv97b8tdfpV1p8u+HTZYmEPyvHEm3Y392szXvEH+g/2fo0y+a+1P3Py+VubYiKv8LM3/fKq1O026tdN0K0htGSJfOaKMz/8vG3czt8v8TbWapGb+3/ZpGWuUm8drZ6VFN9lW9vJfNY2yHYsSq+wLu+bc25lX/ab+7WfdeP9WW//AHNrAtnCZcovzNMqLsb5v7vnMqL8tA+U7ll+Xdt+WomWuc8EPfXlzqt7d3st0izLbgs+5HlRf3rIv8K7m2f8Arp3WgkqvuUbk+9WBfx6teTeTdTJ9ldNkkaJ99f4lauk2/NTHXd97bQVzGB4P8J2PhXTmtLR53R33/vD93/Zq9rM97sSKCJPKU7soWV60ooH+8EbH0pzxbVZnZF/GkO5yG2+1MSfa2lV2RkGw7dqtVTwl4Yu/DUNzFNdJceaV2bEZdv+1/vNXYGO37ys3+6lNeRN3CM1AXKGzj+LdUHlsx4/StGZmUfOiIv3tzCsTUfF2iab811rFnFt/hWTc3/fK0DLnkS452qv+3TDB/FJKmK5DUvi74asz+7a6um/upHt/wDQqzG+Lt3fKf7L8NXEv91nLN/6CtOwz0Nootn8X/ARtqP5IzxErf73zV59/bPxF1Vd1rpMFlE/dwF/9CqCbwh461XH9o66sCZ4EZb5f++dtFgO6vLlYm3TPBBt/vYX/wBCrIvPF2iWit52rRMf7qPu/wDQa5+L4SW7uzahqc90/fj71aVt8NPD9p832RpT/tndQBl6h8TdFiz5cU9wV+X5Rt3Vnnx7qt9uWw8Ovt7M5dl/9BrvrbwvZWgX7Lp8EXv5a/8AoVW105IuuxP900XEedCfxxqY/dwwWq+uK7Lwra6t4R0HU9Y1/Umnlcfu4/4Vrcs7O3kmRd7MWPYVznxUvFu0XRY3/doNzqP738NG4HB3l4+p3D3zvvaUsxqvDbPO21F3PNItvH/vt/F/wFaoaTK0Qmt3+Z0O1RXoXh/w89nbW0t1NvZP3qRMn3Hb/a/i+WtiZGd4i8L29zDZ6LZIqzQwNLDL/e2/eVl/2q4DSbGW+1cWT3CWczOyl5R8qsv8NeqarfW+laxBfXdwkECW0uWz/tL92uA8WxPqrPrwtFsraUqkayn57j/a20ySrcaNqU9/JFY3D6l5KN5ksO5f+A7q6TwZ4JvkuYdVvt9qIn3RwgfM/wDvVkaP46utMktIUt7eKyTakkUSff8A9rd/ert/EOqzStDpWlqzXl2Fbep/1UX97/eoAqanO/ii9Ok2rqthCytdSD+Nv7tdPCkMEKQxpsiToo+WqmmaZDo1klpBtbb8zv8A32/2qtbju3bf1pAP83bR5tRfdHH3aAx7LQBNv/2aGb/Zpgk9VqXz9vy7KAI1Vqc0X+9R9p20faqAGFdtN/4FTzP6qtIjr/srQAm2ozuX+GrQZNm6ojL/AJxQBkWWv6bc6annaharPLDtKF9u1ttYHwq81rrUrKaX99lFLsPlXbupmmXNlHY6i+pa9bwRRJ5VnZxpu81/4mZdvyrWXBpup6vbNDp2mX8sj/8ALaGNkX/x7/gNTcrlOxm/smx0ctIz3SXMjeSo/wCWrNLv/h/uqrVhaj4xup7B5ZrVGiaZ9mH2sybvl/4F8v8A481XLP4TeK9TS2SfyLK2tx+7W4nL7W/2VX7tdRp/wRsfkbVdVurxlG0JGNiL/sr/ALNTIR5/L4xuI9Hs5tRma/uUmaWHL7WhXbtXdT47zxT4xNslrp91e20UiylPL3ROy/3navbtK8AeGdIQLa6PZs/9+VFd/wDvpq3BGq/utq4XtUj5jyWz+G/i7UpZZb7VbXRoZjveO2G966PSvhF4ctMPdRXGrTL8xe7mZl/75X5a7nafvfxU6NW3/P8AfWq5iSLTtOt9PgW3sreK3hX+CFNi1eSPaGz91qSOPmrO35aAI3Xp/s0qru+apdnFMC7Q31qQK2oXi6VYXF86s4hRn2L95v7q/wDfVUtN09dDsnvr+VHv3Rpby5/u/wAW1f7qr/DWjqlo95YXEMbqjsPkL/dVv9qsnUorjWlS3vrdbWzyrTQpJva42/wfL8qp/wChf7NAHJpaXep6pHqUjOk9xBNqJjJ+5EvyQr/vbGb/AIE1UPD+larqCMRDKjNa7kmYbYl3tvdV/wC+UT/dVq9IXY1ysot9smzZv/i2/wB2rCs0m/Kt8tBVzzmx+HOrOkPmXVrZRqYWRMM7/Ju+9/tb2Z/7u5v9mr2q+E9H0bRUe4W4upYbaK1hh37ftEquzI397dvZm/8AHq6rV57JY0+0X0Vg8XzpN5iqyt/wL71cdeePfBukXiXWpa//AGjc2+7y1hj3LEzfeZVX5d3+1uoHc6jw/pCeHtDtdMC/8e8fzv8A33b5mb/vpmq1838X8VcBN8Z7fUNy6J4Z1e//AIQ7oqK3/fO6q0niX4l6uP8AQPDlrpyY+/cuPloFY9H+Xfx0Wqt9qMWnpvuLmK3X/po4Rv8Ax6vOn8I/ELWWX+1vGH2dP+eNnn/2XbUlj8FtHzv1G9v7+buZZNu6gRtah8RvDWnufP1lJSv8MO56525+Nejs/laXpt7fyeg+X/4pq6az+G3hSx+5o9u7L3mG/wD9Crbhsbe1TZb28UCekSKtAHm//CcePdV+XTfC6QJ/emDf+zbaR9I+Jurjbcaxb6cG/gT+H/vla9MHy7lpwXb92gDy9Pg3d6h8+s+Jry4/iIQFvm/4FurUs/g74Xtv9dDcXTd/Omb/ANBWu8203aqmgsw7TwnommJ/oWk2cT/3vLVmq+Iti8Kq/hVx+tQ/wmkBWkiVV+6vzVE1WnXclVZtsUbvI21EDMS38KrQAzyFxvO1QtQXd99jtbi6uJdkMKM5x/dWvMde+M1w0zRaPYIkKfKJrj7zVymo/EbxFqtvLb3F0nlyoyOixr8ytT5RXNfU/i9rV5dl7TyLe3U7UEqbm/4FW/4O+Iza1cDTdURYLmU/u5k+4/8AssteUbRGN79H/i/vVa0+eKxvoLoKy+U6v8ny1pKKEj6b0dUtopbt/kRR/F/49Xh+seL4rzWL6WdvkeZvLYfNuXdXpOveL7T/AIQaW+spVYXCfIqj5v8AarwB/lG3au5utTCJRqzakv8Aa4u4E2BT91/m3V6Bpvi/WrmwR/7BlvGf/VzRnav/AAKvLYWWNwzruC9V/vLXu+nT2radbPbKsULxqwT7u35a1MzmoNFutR1y0vfEWyd2DvDbD5khro9Z0Wy16w+z3art7Mn3k/3asK0Pmq5271+UNUd1qdrp9tLdTyokcQ3O2fmpE8x5trngNdAjW4/tJJ9zqscHlsrStu+7XceGNDfTYTd3e1tQuV3SMD91f7q1Q0KP+2tQbxBfsm1dyWsJ+8if3q6M3MX/AD1VaCiXauKY1J9pi7Orf8CqI3KZ++v50+UnmJqMVD58WOGX86PtMXdl/OjlGS7aaV/ixTPPVv4l/OjzV/vr/wB9UcoxzR1HtpPNX+/+tN81f7y0gJdtNZaZ5qt/Ev50eYv95f8AvqmBJ8yjbS5b/apNyf31/Om+Yv8AfX86QHc6b4J8OaQv+g6LZQN/E/lqzf8AfVbAiWP7iqg/uhdtPRaeq1mAzbup3l0u3mnqu5aAGKqrR8qtuqXy6bJFuRvl+XFSETyTxB8eYrG5lstP0eVpIpGRnun2r8rbfurXpfhjUH1nRLLUH277mBJTs+78y18s+Kkf/hJtUUp832l2+Ufw17r4R+InhnRfBGipfaqkVylmivAgZnVl/wBlaoZ6UsfllVPytU3yqK81/wCFyQ3j+VofhrWdRfs/k7F3U59a+J2sJustE0vSIm/jvJtzL/wH5qkdj0f+LaPvVTvNa0/TdzXt9a24X/npIq1wD+A/FutD/ieeNrrY3/LOyDIv/fVSWvwW8MxOr3f2y9fv505+agLGrqfxb8G6fu36sk7r2gQvWI3xdivm26N4V1bUd3R3TYtdTpvgzw5pH/HlothEy/xiFWb/AL6atX5UXYiqqf3QKBHnv9ufE3WM/YtE0vS4m6NcvuZf+A//AGNRHwF411lf+Jx42lgVvvxWabf/AImvRabQO5wVn8FvDsbrLqN3qWqS9zPOdrf8BWuh07wL4Z0ra1rotkrL0Jj3N/301bbNTFb5itBIscEMSbY4kVey4pWX1o3UzdQAMitTNu1af9flqF5Ytv8ArVX60ANLfNxQ3zLUbXcX8CSu3+ylNM8rdIVX/eegY9Y6O/8AeqHfcN/y1RV/2EpPK8xf3ju/40ATG5hTqyr9TUT3dv8AeDbv9laaIkjbcETd/exSNSLGPebvuW77f9o0xpLpunlJ/wB9NUv+fmprUAQFZmPMzf8AABVd7ZZNyyb3X0c7lq43WhV3UAcZrXw08O6vM032RrKbu1t8qs3+792ucm+EmiwPtkvdRlf+6iLXqMyqq7vavMfEPxWisbya007T2n8ospkmOxWb/ZWnG4Ginh7StI0pdPTTJZ4d7P8AvwjNurzTxrpUOmagkscP2eO4TeIx/DWnc/FbVZQV+yWe3+6Qaq+KfGNv4m0yNJLHyLyE/K6EbF/vfeqle4mYKaxdLpD6aHbyGk3jn7rVW27ulB+V2X+Jm+7W/pvhBrvYs9w0DOm/aBu21rGJHNylLw7pDaveBn/49oTuk/2m/u16H/aSKqodi7Bt25+VapWFpFpVmlpAqNs+Yv8A32/iapBu2/OsTf7w21vGByyqltNSiZT86qFG75TXM3N1N4jv2Ubv7Pt353H5ZWpNYuX1Gf8Asmy2fN/rpAPlRf8AercsYLKzhjtU8rYg27VWnyBz2HSaw8CKpVPl9KZ/wkEKr8y7WqSZrSAfd+90piTwY3bWX/eo5Cfajv8AhIIlH+p3+9K2uIw3fZZV/CmtLE/Rom/3gtN2ps3blf8AGj2Qe1Qwa8neJ/ypG15F+5E27/a3Uo2ydUX/AICA1O3Q7Nzr8v8AuUeyD2qEh1xd3zxNu7bal+3P/wA8eG61Xjni3Njb+TLUiyvv/eRMyeuTRyB7UnF8qdd1OfVUVfmi/wC+jVdUVzt8l1/3qJrSJ9uURV96OQPajxq6s+wJB/u5+arIuVYf6pf/AEKqQs7ddrhYFZf7tP8Av/6tl3Ucge1Lbzt/s7fpSfaUzjaufpVN4pWH7uaJD/ubqgVrpcpLNE3vsajkD2p9Ep8v+zUVxqdlaD/SL21iX/bkC1yd34JudXbdf63ep6pA7IrUW3wp8NK2+4t57xvWect/7NXAduhpX3xE8Kad8smtQO/92H52rKf4t6fOdmlaTq1+/wDsQMq/+PV0Nl4Q8P6aB9l0mzi9/LG6tWOCKAbY0VR/sjbVBocM3irx1qf/ACDvDMFgn9++k+Zf+ArUM3hn4gawpW/8VpZI/WOzjC7f+BV6E0dMaOpA89sfgjonnedqt3e38v8AEXm27m/4DXT6X4C8M6Rtay0SzR/77Jub/vpq3l+VaVWb/eoEIkSRDbHEiD0Ubaduoaq8r7aAJvMX7v8Adppk+aqgn+b7+2lM69ld2/2UoAss1MZWkbbULSz/APPuq/7xo3XEg3b0VvYUAP2uuf4qY0qKu4uq/wC8ajaLd99pW/Gontolf7i/8CoAf9rh3ffVvplqb9pbfuSJ2Vv+A1JH/qqb91qBjWkuuyIq/XdSN5zDaZtn0FS+ZUTt6UAQm2Vvvu7/AO8aFjRW4VV+lO3NRtXuzZoAXzNtJupNq/71M/ioAKT5qeqrTWoLEb5etMfbninyryKTy6RA3dTW+X5qds+amUFjN6sOOuKcnTdS4p4X5aAI33f7tc5rXg7R9aU/bdPic4++Nyt/30tdIVZnVRu9+KSZV+7QB5rc/CvQvvIl0g/67NVzSvAmm6ZZXOyFXjxubzfn/wDQq7hoFkG3Zt21FrezTfDc8pTduGz5afMKx8+6VpBvNeuHmVfJhdmO0f8AfK110EbNLNK8O9c7Qv8Au0/yobONkhXYrnc+P4qckqMg8vdtUba7KEb6nJip8vuiMsUbbtjL/s1ka5qXlIlpaqzXkxVY1/u/7VXtV1WLSrQ3DvuXG0Jj5mb+7WfoNjM27U735ryb7oZfuL/s10cpyw095lnRtI/sq12OGeZ/mkfn5mq1N5udwhT/AIEKtIq4Lu33v/HagTazs6Ozf7OarlJ57u5GsVxtXzEidPoy7akWSJNzCLdx0ApySTRSs2HdW/ipssSSfNtbHrmjlJ5inNcyr80NovX/AJaClWeWNd0lui7j67al8tlO1GZm7bl+X/vqkVrhfkMUTN7HdRyl85IjNs3bNqt3U0BZV+46L7laYyKrbiqqW/8AHqcse77+zb/dzRYXMVLm+eJ9pukz/sR7qZDqMsu5d8rL67FrRVbdusS/L6U9Ut933KOUOdFNLmbhU81k77gKmMr7eEb86kZrf+822l/cqNwR2VfejlJ5zOMsscjL5TbW/wBjdRudn2xp83+1HVzz4ZDuDbG/u4o+8d3nbf8AZFHKVzFdWulVW2/XcKkjlkwcDyx3wN2aUxbsL5qfRhUEkExbh1/CjlDmPompF21Dvdm+4i1IFdv4lX/dFeSeoTZo3L3quY27ytSGJGXlWZv9o1QFjzYl/jX8Dupv2lO25v8AdFQhUj+4irT1qQHNOzfcRm/3qiLzM3G1ae7UxWoAGWWTrK//AAD5aEgi+8U3H/banq3FFABsRei7aaVVqN1KtADGWmrT2qNm9KAJEZVbmmMy5aodzdl3U1moK5SVmplRb6ZK7bdwoESs1Mb7tIG3LS7l+7SLE3UodGXhaZ3pWXnjpQA5tvamBVanbdw5qNNqhU3fdoAkVVoVVpdvFH3aZAxlpFbbQ7Uz/gVIBv8AF81HlrQq7jTkjduit/3zQWN+7Qu7d97bUoj2t87ov+8aXbF/fZv90UAMZnQBwnmtnbtzt+Wm/O0j71TZhdn97d/FUol2t8if990Mztlfl+b+6KABYG+7t+9WV4/l+y6FHEjbfNbbWrGrbl+dm2+9cn8TbnymtLcS7AqMxFAHEFWkuNoZG8r5vm/vUy5lS0ieWeVERerVQXUV2uqRMz5+/narVztzfXPiW8+yR7Vtk+aTB27q9OnHkR5U/fl7xd02L/hIbx9TuFVLaJ9sEX97/aroV+bdiVtrf3h81YMOlPAAwuJYlT+HzPlokia+P/H1E0S9a0joRLXY2Jrm1jX99Mq/73y1n3OuabbLujZpfXZ93/vqq/8AZ9up/wBczf7q/eprQQ+d8yy4xtxs+WiVwjYVvE7PIvkxNs+vzUs+vP8AeFuzbv7703yIldVT/wBApZvtcXSJWT1xUxuXeJINZunddiQbMdH3US648fSGBv8AdLVDDBcSHcYWXnnDVYn01ZUG+V1Hp/dqrSJ0Kja/dsvyMkS/3im6n/2hdSoW+2xfN/dG2mHRllTaJdzfWnx6HtPMv4VPKyuaBSSdYpN6XTM/q2dtaEevPGu+e4t5dv8AdRlamPpDqFyitUMunrE4XeiFv4Wos0F0zSt9YSdF8uJP+/lMbV5ftLqIfl93FVRZsoX5l6beDSpEqfw+b/wGqJ0Ln9qpJ1t/qyuGo/tW3ZtpZ1f/AGl/+JqnLFFINv2VmDfeKn7tQ/2Zb8siup7LmjUXKjSbULVflMyIfV6YdT0+L5fOD/7nSs1bNPunev8Assu2oZdPZfubj7UalcsD6q3N/ep6NUW3mgyba8jmPU5SxuqPd8tR+Z8tJ5lMOUloZqjWSmtJQHKS7t1G2oFlqRZPu1PMOxNt4oVaY8u2kWejmCwp+WkDUM25ai3baOYLD3aoakLfLUNMYzzGVvvU15N1OK7jUb/LQMUN8tIslRbqTd6fd/vUAPLLmnBqrs38NODVNwLKtuPC/NSfLVePzd/yRM3NSFtv3mVP9lmp8wD922kVlzzUXmK38TN/uCnCXd9yHn1Y0rgTfI3yjrShHkRmCsq5/i+WoPtcv/LP5W9vlqN081l8z59p7tVASlovNdXdV2/8Co82JfmRHb6/LULfK9SqiSfMaAD7U/8AAiJ/ujdTHd2/1jv+dOZEX+KopKBDh/sbVb+9S8qy5amp8y02VlUUDHySqjhi3Df3qnjk8z+H/vmmQsnyuV3VOkq/e/hoEVdSvG0z7OwRXeU7djf7tcD4r1WHWvEccUivEiIqyZ+VW3fN8tdnqer29tqtrazRSs/zOjLjb/d/76ry/wAU6rax3V7NOr/aWn2QRY+Z9v8ACtOl8ZNXSBh+NVhivBaaErtNlVdFfcqt/s/7VZ1nB9hhREXa6hVben3mqGx1C40XUpMvFezP8xP8KbvmZa0W1eG5+d9is3zfL92vUp/3jzJ3WiIS0U+fMg2N7VVf7FAzZeVW9qnlurGf5SN4/v5pkaWkqbEd1WtGKOg+2vLdYvkmlXn+OnSag+7dHdRbfRkpiaPb53IzfnTzbI0iqjqvqufmqbSDmQLdXzLw0CL/AHoqkt766j+V1glHvUqWyqqsG3/7opwtm+ZgrVVguH25v+eK7vpTkuUlb7yo1MVpbY7jFu/3RTfPZm+eJl/AVRBMySt9xkz/ALdRv9o+75KY9Val3pKf3it/u4NA323+rafb/c4ZaAM+a2dn/duyn/vql/0rbsmRZVbuorRa7TvE6t9KQ3MX3vmXb/sVNh85UWJNm3yn2/7tG5I12pvX/ZrRbYy7d33qgeBP7v8AwJaCblZF/iE0q5/vVJ5bMOHdj/e2bqk8tfvD5vwpkj7fmCv/AMAO2qKBYrhfmL+bt9aR1fsv5U1Lncm4xN+dRNPCnK7+etSTuQDUdYtrn7PHd3Sy9v3z/NW3p9549ba1vLq2zG7c0n/xTV7Gmm2s9z9ovbWBpk3LHmP7tUJr6K+uW02D5nUbnYH7tePp9k9v2r6nDabqHxQliZ0Z1Rfl/wBIeNd1b9pffE1kT5NJuHY7djfK3/fVdlFYtIip5qIVX5Bj7tacUVlaSozsnnN8oGfvUtSec861nxd478I2D32q6Fp0trEyqZoZm/i/i/3f4ayYPj9Cv/H7ok6epinX/wBmr1e7u5Z3eEW7Sxd842t/wGuXg+FeiJqz6mWbfMzP5WwfLuprUUp2Miz+MmhXjrFJp+rwM392HfWynxD0FYklMt6iudoMlm6q3/jtbX/CJ6bbZdEZnX5lyd23/dqWbw/pTWQtJLVZbdjvKP8AxM1VyIn2pkJ8QfCr9ddslK/wyHZt/wC+q0rbxDpV5t+z6nZS7v7k6f8AxVcnrHw0hltn+wM0UjSL5cWzcqrWRefBhbtNguLdyw+dZYP4v96jkDnPUPtkW3d5qfL6Gpfmbd8rfLXlGnfBuKDUpEu7V0toQrI8EhVm/wCBLtrYu/AqWe+K01jVLXb0c3Tt/wCO0chXOjvtzMvFRLIteP6ouvaKm+18V3kqKN339zf+PVz9x468ZWjLnW519FkjG7/0Gp5JBzI99Mm3r8tMKyt8w6V4bH8S/H0UDTJ+9ix982q1Cnxg8WrtWRbOfjd88Pzf+OtS5GPmR7pt/vuq/wC9UZeFRy+4/wCwteJJ8adbUqr6ZYM33uA6/wDs1db4b8ceItehluP+Ect0gi/5aec67v8Ad+WjlZXNE9B82HZuCO31ao0vGZ/kVU+grlLnxrNZ2/nXum2VqrD/AJ/Wdm/4Dsrnb/4yWlpLtOiaiqfeDMVTcv8As7lo9kw5onp7Tu7nzHZvxqB9u7ha84X416L/AB6ZqKHH8Wz/AOKqT/hcmgsebXUl/wB6Mf8AxVTyso9DErqu35VXFTCVa88h+MHhzeFEWo726KsI3N/49Wp/wsvRNib1v4t39+GjlZJ1jSsx4/iqTzflC1xo+I2iySpsu59vzZHk/wDfNRzfE/RVbdHFdTt/uBaYHZrIrN95fzqbNeYzfFK6lbZaabBAF7yuW/8AQazpviV4gb5o4oIlX+6m6lYD2BW52011Zui14o/xG8TSFmN26KnzbURfm/8AHasaV8Tda5a9ZryJvm8pH8pl/wB1qfKwPXmZIk82R1T/AHztqL7dDKn7m4Rx/s/NXBS+PfC+ozW019aSwOqbd1xHv/8AHq2ofHnhn7DH5eoIsK/IP3bKtL3gOkSdlziJ/qSKktrt5XVN6IW+6qru3Vy6eOPDTIV/tWJf97NFn4u0n7WVj1ayaPsd9KRRsWupaLeeImhKtPdomzJH/At1eZaNvvvG2qyzrK8dpIzRhSzLv3V0Mcum6VqN/raaku9QzCI/KvzfNt2153pGs6rZ6i8ttdKj3r+aQ4+R2b+9WtCOpnX+DlO+1/w1pmrw+a8KRSY3CVfl/wCAtXnuseFbjTXRhuYP/EK7NfF0Kyva30LQSMnaTerNWZKy325YLiV4f7p+avRieXeaON+wzJ80c3zN/DU22XYyyRMrL/Gm3/0Gt9rFV+YJ/wCzUn9nuu75fujccj5q0sHOZVs9xGFbcrr9drVY+1PI20LtarqQIo+7/wB8imSQNt2oqsP9qqsxcyK375t2yVWb/apsX2iMNvf/AL5PzVaWzXG7dtb0HzUfZGVt25uvagkbDfN/z13Mv9/71W4rxn/gZvcVRmtFY7nVmqNbNFbdudNv96gNDUSX5to+Zv7rfw1G8jq/3P8Avg1W8r5OW+Yfx4203ylYf65mb/YNOIiaVJZE+R2/PbUEttcZ5bcjej/NT0W6jcKJflq0FZgFkTv96mK5S+xyrjLPu7NndS7tq7Wd99Wt0UAbErp+FIlzb7d5nRtvtU2CLKTvcRfMGZV/2D/8VT4bzd9/5mzUl3qFkvzblbd97+7UC3Ni/wA5Xa3sPu0FFlru3+6dy7valdreUDHlN/Oo/LtJdrH5v92pBaxf8s1X8aog7+b4kpJGyyabP5bfN0VWaqWneONJn1KJp7SWw2nh2P3v++a46fU7j+O4gXd/CTt2/wDfNQvHdxwln+yvv/izueuH2UTs5j3sa5pUm24n1C1WFhuHzisuXxD4fk1A6kdWsmMMe2P5/lrxLcls5W4VX/iCqW/9C3U5tT0pYOIWt7jsy/OtR7JF8x6m/wAWdPiY74X8pXZVkR1ZmX+FttMi+MVk0ixW2m3EsSfemlcK3/fNeVRXkLo251dO7GM/+O0qXMMcuwNEyMf9YwK0/ZIOdnsafEm0ngaUWtwj+nytVvTfG1rcsy3DpEyn7rH5mrzGG70+KBoYL1FduuJtrU1NNafc9vfXuG+8ok27v/HqfskTznq1x4u+9KkM7wp9zp81Zf8Awsi9kVUj0p0LDcFkkG5f95VrzubTpVR/J1O83L/B9pK0myygh/0i6neRuq+e3y/8Cp8iDnOu1j4ja+j74bSCBfu75HVl/wC+d1Ux491ae13TXdgtz2by/wD2WsBLOGSBmtbWJ/R5t77v/Hamt9KulhXzLpVlxwIYwm3/AL6o5EFy9B421OLdm40293Hcd1qvy1BrHiq+1/yZZ7G1lSL7h8uqsK28Em55XeVerl923/gPy0y617zNqx2r7/umVNiK3/jzUcsQ5maVt4jWOIwXVk3kP2QfKv8Au1uRT+DfskP2i383d0TZt2/7TVxtpdrK379nX2Q7W/8Aiaku55Vh2iFmVT1kejkiVzHUSar4P+wyul9FZbflRUhVnX/gP8VaunaDoXifTUeDULq4gXqPuL/3z/DXlbancWz7fsvy/wCyTTf7VlVtyNLFt/hBdankA9i/4Vp4fWE+XFE7/dyQGarGseArTUtHjtJLKzlS3TbCuz5ol/i215Hpnii+0+XzrSa4X+8koV66+w+MmpIPKuLRGX1yybqiUGPmN60+HOnrYNp5tYFibdtOzcq7v4vm/i/2q568+BUSyp9ll/d55X7v/j1adv8AFmKX5nsZ4v8AaVwy1PL8W7ZekV4n+8m7/wBmqeWZUZk+k/CjRNKuxdxwyqUHCZ3Ktc58RPC93d3ltDaWssr/AHdwT5a6OL4t6Eq7plvPMb5SPL3LUD/GXSY8skLtg7cH5aXKyozMW08F3VisNrNp7b3HzvgMrN/vVI/w9ig1Dyp/lVhu3BP/AB2r1z8YtEvNmftEC55/c7v/AGarEHxW8O7dguJWLfN+9Taq1MqTL5zG1bwrDp8SpBD5szr8n+z/AL1c39kla5eI267E+Vz/ALVd9cePPDM7xvNdxOYhwGRttZk3jjwxE801vE29/vhY/vURpC9qchcaRcNOsQR4kccf3WqRNPXTra5Y2UToqcs6bWb/AGazfEHjq7nuQ2nQrZ269UUfe/2qyv8AhLLuUS+c775T87Z+/wD99VvGCM5SkzeSDRYrD7bdRPdIm1Tbbf4qy75YdTmVEtfIjb5kS3SqreKpp7cW8yRIGO5pBH81R3morBbbLWXY+doIf71XyxC8guNKlVGcurPF8xRPlbbWbM/lkK6bd3zU+z1q7tGZQ7bsN9+iTUobwK92rrMn3Hj2/e/2qzlFM1jNrc0tT8QLqtjDZeTtOV3Sb927au2hm+RG/wCeRrPvLz+0Lu2d0SJIvl3J/H/FUkU6W14yTbmTP3qqlCyIrTuzS1TbfSwzxptZRtc/3av6DutL/dI3GNuxqktHt5U/gZcq2M1Lcy284jbdEsqfMjZ+b/gVa8n2jm9rpY302NMqhfo1GoRTKY3h27lO0/3mpLbUrTEfmMqv90tWgWt51+dlww9dtWZlN9Hll3ujbZfvbP4WrKvLOWJts67d33a6mJoUwm9s/wAGTVa98mOF3nVnRT2q4yMZRORS2hUspZlb/fqSNEztR2pmpT2O/wA2C4f5ugxVeNpW+aGXf/ssa0F7xdaDd/G1K0XmLtNU1kut+2RFU+u+pw0qtyzt+C1QCizRR95kpRZr2lVqXczf/ZGnbX7bd3tQSRPGsWGeVV/CgSo3zBlYfSmTed/dVv8AeFQj7QnzbV20FF10ib+43tVY6fbqxbb96om+0N/y7/8AfJpjeb91rfaf9mkA42MStwitUa6eq/cdV/2akRbjdyrfjtqdlb7rov8AvLTsHMytHaL5hTa67f4lXbU6wIw+Tzfzp/lqq8MtHmM3/wCzignmFVX1BREZoG29VONtPvopYkVbeGynKjjd95ayn1cR/NDaRJu/hBaqy65cIGUfLurnvE7bSLb6dd3LFZ0i2f7RH/oVVE0d5ZtsKMzr1XNV31OaQ/cRqktdVZG2GFflO6s9CtTattD8h1We3XP+w9X7nwvM33PK+Xs5Zvl/2qzB4sfyVT7Orp/dcfNUsXiVp4linRYk77Ru3VZNpEM+jNBMiTPZovfaH/8AiavJoqrCXtfsrTL0dJvvVXi1PSU+Zri9ZvRN21f/AB6p4vFlpu8p1vNingna1K4crIBfeItMVmeyR1/3FaoF8S6xdS7BDKjf9MfkrVPjPTYBthhnY+p2/wDxVC+OLFQf3M7H/aVNtRzFWfYof2fqcvzzPP8AN/fkC/8As1KmmXGGX7Uq7vScP/47upreMd8zMbG3eI9mjWlfxeiy77XSLOLaP4hu/wDQaOYOVkL6KzEZmilOP4jT00FLkbUliT3Qr/7LWfeanfalL5siovoEQIq1NZ6rqFmNqfP6tQVqWk8MXe0xCZ3/ANnYy/8Aj1WU8HXFttle6aD/AHjVabxVqciMgWCJf+BbqqvrVxL8s163/j1AuVmzHp8yN5Xm27/QUx7O4VtrvA6/3fu1kLPLnf8Aa2ZezfeqF7u4b/l43n1ZKYrG7/ZjsVZbKJmX+6VX/wAep76YrD94ux/QHdXMS31wsm4TSr9PlqJtQuJN2+Z93+9S5iuRnSPZwxL/AK3/AL6O6nfJJFwvmn3T7tcsb64YDL8U5L6XHzu3/ATRzD5GdCJbJH/eblK+1QzXmmyFlCNt/wBysX7ZM33Hb/vqmmdv7qr/ALxqeYOQ10vLFiN8TY/2/lX/ANCq8LXT7mNfLRPpurlt7N9/awoDqvRnVvY0cwcp0p0qFm2iLj/Z+Wqk+i/N+7dv+Bfw1lJqUyfKJpVqyNcu1x+9X8fmo0DlZLPpGxlaadf97J+Wq8mlbmVIfn3dGzUw8S3y/wAcW3/rmGpsniW7cNlIPwjo0K98pNo91n7sTbfeopdKu16QbvoavRXSXf32iil/2Btq5bLdqeYl2diBRyphzNHNyWdxEv7yJ/8AgQqF4/l4+X6120kbyLxvb/cAqjMkKdV3P/tR7WqbFRmc+LrdatCFXazqx/8Aiaa+7zR8rL/vVpzWaIWYxct0oS23lWMH3h/faiIpFOHers+/v/DVvamNzttZv4qkT7JEds1u6tUsN3pTPtKzp+G6t42OeXoRxsrKipdP8p4XNa9nqVxEgQyq2z5gHFV0sbe5+a3X/vv5f/HaLmO6tvk2xL/tMhZqoUtdjRgvLq2feU3/AMX+sq0uuNK7I9q+zupfctc+/wBtZVb764+8n3aru+oRfMEf/dFHOl0FyX6mlfWi3UvmwRbFYL8q1V+wyxlcPt9eaE1Fk2JNFKuf4gfmrShtklUMjM3+/VaMjlaM+OxeOXd9/wCpq3tmX+NlFXHsV2LlVb/ZU7aQ2sLNsDMvt/dq4oh6lOVZVP8ArVzUwadY+XVWofT0YcO1NaxdPmErqPT71AFhGmVOW/FajMsqtu3M/wDstTPKmj/5aq31qKVrhum3/gDbafMTykzSPnhGqRWl2/c21ShZ4n+4u5f7ztVxLnzOqt+FHMEoh87dVX86hktlY/e/Wp/l/u0Ff7i7WpkRIVVV+SnH5R991+lN+dQd6K/+1/doRlzyu2gvlMmVXVfublWoGXzP+WVaA8lvubvz3VMLTcm7Fc1jsuZixqval8pf9n8auNaKvVGU0G2VR95f+A0WC5W8uLO5lb/gJ20zfDv5T5fb5akeLyxz83/oVRqiL8sibT6mlYLjNrKd0bKq+9RXG6RuW3N/sirCyNE2A6un91qgLPvZtvP+9SlEqMiLaF6rSFVXqtK/Xn5aei/xblb61BrcYPk/i27qUSbzt3bmpxilwrFNytT1j4/1LL/tKPu1RnzAJdvy/d/Fqm8uJtuWZt3ZTUQsWb5klVqsKibeXl3+iJ/8VQBIkUSKfORm9P8AZqGVkX5gkTf7IqRLZ5PlRpW/9lqaGxiXO/c340C5ii8/8SQqjf7NNXf/AL3+zjdWp+5gVdkW7/ezTV1CJf8Aliy/9c//ANmgfMVdrbfli/Smm0Vvm/jx0xVrzPMf9xLcfiN1OaK6l6Ouf++Wo5QM/wCy7l2r/Kj+zZcc/L/vVeaK+6fIv+1mol0+b71wzY/vKd22jlDmKb2rp8ppn2VvvFf1rSaDavyS719JE2035l+Uwp+D1PKHMZoifsKdtbvv/OtFZYV+U/Kf7tJ5VrI3z7V/76o5Sucz/mXqjMv+1SbWUbhFu/Ctb7MkS7grNTm+z7eVdaOUnnME72/5ZMtL5bMvzKy/hWq0FvI25JW/3aj/ALPeRv71HKVzmav7r+JVqeO+dPuM6n/ZNacOnRL8pVd30qUaYincPm+go5Q50UYdS1L7wlncf3T92i41m4bqi7/YVsQxJAy72df90U65jR0Zo7dn/wBpjVcpHOuxgJq8qo29F+b0qv5rSfMjNn/ZrVuJ3UbUit02+1VFdlbcWRfwqeUvmKzLKzbX3N/tE1PDJcQfcm2DstOCpKWfei/hSPE7fMEicdthosFy9b6vcZC3Uq/L3CVdmvIblQ3nSqfT5VrHtrm6jO2SLei/w7BV+V4JBuLbNv8AfQ/LWsTnnFFpJV73Tqn+0Vp3l6Y7bpHgZv7zVQeWFWGV3jH8IK1FM1u5VUtXyf7paqZPLc2R9li6SqyfUfL/AMCpsuoLArbIt6f3lPzVTtraJrf/AI90+b++KPse3/VxKv0NXdhYsreJcofll2+jCqyX0NrnektSos0Z3b3b2wtOdtw5i/OgmyI/taT/ADxy/L/DUyXaL13N9FqBNsblQu1f7rJS+Uu/es238KIk6F5J4ZF/hb8KR92C0PlfiKgVl2/fVjTDv/vMq/3gaoRZZHZNrRQN+NU3kmibbDbr+DVIsUv/AD1b86eUdU3ebU8ocxB9pm+7JafN/e305pW8r7yoy+lPHZnl3H/aNPK7l3eVu3Uahcoy73+YNv8Awqq8Td0ZR7Vom2Rv4WqNoIEP3efrUyRfOYM3iNJMKLdt/wDEQBUaeI7hn3Iz7V/hNZEL5HEfbd1oaRf7tcvOzu5Eb3/CUTbuEb5af/wlG5d09qr/AO0vytXOMxQ7RQkjfP8ASjnYciOjfxHZSf8ALK4RvrULeIIW+U27Ov8AeNYaYB+brnj/AL5oYpuyKOdhyI2f7ctd20WU+f8AZNH9rxSfMIn+X+GsRn5461M2VXcOtHOw5Ean9qwt0Rm+oWmPqNq3WJ2as1SB1pD96p52O0S+mppEv3WX8aemqxSs7Or/ACj+GszdtWiLaw44p80g5YmrBq9kp3/6Qv8AsqFrUtvFVrAQ2y82/wDAa5cKG6dfmpyccGi8hciOvXxnZfwWtx7/AHaRvGdo3W1uP/Ha5Pyj6H86Xd60udhyI6xPF9kvzfYp1/2sCmHxfZSNuNpLj/gPzVyzttoyFG/0qudh7JHSP4lsfNDR2kvvux/8VUU2vWkvWK6X02kVgr8/UUwn5GbFHOw9kjdTXNjfu5ZWH+0Kk/4SX+6rt/vBawVQlQzf71Sou5two52HIjb/AOElZuqN9P71RvrVpL8slvKrL/EKxHIVstyM/N705V+Zj2xuo52HIjU/tPT2+Z7e6b8qG1XT1+dIrpf9k7WrK8s8/L096JFGM0ucfIbC69Yr1W9/4CVWpE1zTJN2be8+Uf3xWAzYbd14oH3j8oX6UcwuRHQLrWmqOLW8/wC+1p48Q2SJ+7sXb8a51v7tOYKvQU+cORG+viW1+8Ld/wDd+Wnv4ot/K4t5c/7Nc62F6fjSsvajnYciN1fEyq/+pl+b3qZfEdvt2/YVf3Y1zYXtQNpThc7T3pc8g5EdA/iG3/58V/4Cfu1Um1VJW/490WqDsfJGR98cUBxvK5P3t1HNIcYouRXiq+0fIrD2pi6j/niqmFX5STztqRwWY8Ci8g5YlxNVaL5fm/8AQqVdT2ru27W/vVm9uPXbTWbnbRzSDkibKeI5Yx5RRGX/AGvlqGXV4mlVnhbH+/WUrbjTtu0nvT9qxeyRsxa5axj/AFU7f8Dqyvii3Vdpt5WX61z2zaGambQN3faPzqvasn2MDom8T2rf8usv+78tOXxPa7f+PaVfxrmed6qKU/KhzR7aYvq8Dof+Eotdv/HvOv4ik/4Sm3/55XH5iueZf4v+BUqptWj2rD6vA6JfEtqwObeVh/wGmnxPFt/4993/AAJa54Lnp0ztNKy0e1YfV4G8viiHtasv1K0qeJk7wS/gVrnSny0bfk3Gj2rH7CB0b+I7dSuYZ8++2hvEqN8oif8ASsDb8obPUUjrtPHWj2rD2EDf/wCEli/55T/99ig+JolH+qdv++awlXnHemEAHOcUe1YvYQP/2Q==",
        highlight:"Ranked No. 5 on Spotify's 2026 global list of most-streamed songs and became the first song released in 2026 to cross 1 billion streams on the platform."};
  const tracks=[SWIM,tr("Haegeum",DDAY,171000,2),tr("Dynamite",BE,199000,8),tr("Slow Dancing",LAYOVER,188000,4),
    tr("Seven (feat. Latto)",GOLDEN,184000,3),tr("Like Crazy",FACE,212000,4),tr("Wild Flower (with youjeen)",INDIGO,273000,2),tr("Butter",BUTTER,164000,1)];
  const artists=[BTS,V,SUGA,JK,JM,RM];
  return {user:"BTS", avatar:"", artists, tracks, genreMap:Object.fromEntries(artists.map(a=>[a.id,a.genres])), range};
}

// ---------- app flow ----------
let token=null, mode=null, range="long_term", lfmUser: string|null=null, appleUser: string|null=null;
let lastData=null, picks={};
function rerender(){ render(buildCards(applyPicks(lastData)), mode==="demo" ? "BTS" : lastData.user); prepIG(); }

document.addEventListener("click", e=>{
  const pg=(e.target as HTMLElement).closest<HTMLElement>(".pg"); if(pg && lastData){ listPage[pg.dataset.pg]=(listPage[pg.dataset.pg]||0)+Number(pg.dataset.dir); rerender(); return; }
  const b=(e.target as HTMLElement).closest<HTMLElement>(".pick"); if(!b || !lastData || !b.dataset.pk) return;
  const k=b.dataset.pk, id=b.dataset.id, list=picks[k]||(picks[k]=[]), at=list.indexOf(id);
  if(at>=0) list.splice(at,1); else { if(list.length>=3) list.pop(); list.push(id); }
  rerender();
});
// Pins: tap names in order to set your #1, #2, #3 for songs, artists and albums.
// Your real Wrap top 3. Applies only to the Spotify account whose id is set in uid, and only until you pin something yourself.
const MY_WRAP={uid:"",artist:["BTS","Don Toliver","SAILORR"],track:["Good Flirts","Trunks","E85"],album:["OCTANE","ARIRANG","Finally Over It"]};
function presetPicks(d){
  const out={artist:[],track:[],album:[]};
  if(!MY_WRAP.uid || d.uid!==MY_WRAP.uid) return out;
  const all=d.allTracks||d.tracks||[];
  out.artist=MY_WRAP.artist.map(n=>d.artists.find(a=>baseTitle(a.name)===baseTitle(n))?.id).filter(Boolean);
  out.track=MY_WRAP.track.map(n=>all.find(t=>baseTitle(t.name)===baseTitle(n))?.id).filter(Boolean);
  out.album=MY_WRAP.album.map(n=>{ const t=all.find(x=>x.album && baseTitle(x.album.name)===baseTitle(n)); return t?(t.album.artists?.[0]?.id||t.artists?.[0]?.id||"")+"|"+baseTitle(t.album.name):null; }).filter(Boolean);
  return out;
}
function applyPicks(d){
  const ex=d.extra||{}, pre=presetPicks(d), P=k=>(picks[k]&&picks[k].length)?picks[k]:pre[k];
  const pin=(arr: any[], ids: any[]=[], extra: any[]=[], keepLen?: boolean)=>{ const p=ids.map(id=>arr.find(x=>x.id===id)||extra.find(x=>x.id===id)).filter(Boolean);
    const out=[...p,...arr.filter(x=>!p.includes(x))]; return keepLen?out.slice(0,arr.length):out; };
  return {...d, artists:pin(d.artists,P("artist"),ex.artist), tracks:pin(d.tracks,P("track"),[...(ex.track||[]),...(d.allTracks||[])],true), albumPick:P("album")||[], extraAlbums:[...(ex.album||[]),...(d.extraAlbums||[])]};
}

function showDebug(){
  const old=$("#debug"); if(old) old.remove();
  if(location.hash!=="#debug") return;
  const info:any={site:SITE_URL, redirectUri:REDIRECT, mode, signedIn:!!(token||lfmUser||appleUser), range, pageVersion:"vercel"};
  if(window.__lfmDebug && mode==="lastfm") info.lastfm=window.__lfmDebug;
  if((window as any).__appleDebug && mode==="apple") info.apple=(window as any).__appleDebug;
  if(window.__deckDebug && mode==="spotify") info.spotify=window.__deckDebug;
  const txt=JSON.stringify(info,null,2);
  const box=document.createElement("section"); box.id="debug";
  box.innerHTML=`<h2>Debug</h2><p class="note">Copy this and paste it to whoever is tuning the site. It has no passwords or tokens.</p>
    <button type="button" class="btn-orange" id="dbg-copy">Copy</button><pre style="max-height:360px;overflow:auto;background:var(--tile);padding:12px;border-radius:8px;font-size:13px"></pre>`;
  box.querySelector("pre").textContent=txt;
  $("#deck").after(box);
  $("#dbg-copy").addEventListener("click",async e=>{ try{ await navigator.clipboard.writeText(txt); e.target.textContent="Copied"; }catch{ e.target.textContent="Select the text and copy it"; } });
}
addEventListener("hashchange", ()=>{ showDebug(); syncSpotifyButton(); });
// Spotify decks: the disclaimer sits under the title divider
function setSpotifyDisclaimer(){
  const el=$("#disclaimer");
  const txt = mode==="spotify" ? `<b>Disclaimer:</b> Spotify’s API doesn’t provide additional info used in Wrap data, so these cards are estimated from your top songs and artists over rolling time windows. They may not match your Spotify Wrap exactly.` : "";
  el.innerHTML=txt; el.hidden=!txt;
}
const SP_NOTE=`<p class="note sp-note">Music data from <img class="sp-logo-inline" src="./spotify-logo-black.svg" alt="Spotify" width="73" height="20">. To disconnect, click Sign out here, then remove Deck My Wrap at <a href="https://www.spotify.com/account/apps/" target="_blank" rel="noopener">spotify.com/account/apps</a>.</p>`;
async function show(scroll=true){
  showErr("");
  if(mode==="custom"){
    $("#range-row").hidden=true; $("#lfm-range-row").hidden=true; $("#cover-note").hidden=true; $("#disclaimer").hidden=true;
    BAR.hidden=false; BAR.classList.remove("demo"); $("#signin").classList.add("in"); $("#signin").classList.add("custom");
    $("#acct").hidden=false; $("#acct-src").textContent="Your own deck"; $("#who").textContent=""; $("#example-line").hidden=true;
    $("#logout").hidden=false; $("#logout").textContent="Back";
    renderCustom(); return;
  }
  $("#logout").textContent="Sign out"; restoreBar();
  if(mode==="lastfm" && !LASTFM_PERIODS.includes(range)) range="overall";
  if(mode!=="lastfm" && LASTFM_PERIODS.includes(range) && !["short_term","medium_term","long_term"].includes(range)) range="long_term";
  BAR.hidden=false; BAR.classList.toggle("demo", mode==="demo"); $("#signin").classList.toggle("in", mode==="spotify"||mode==="lastfm"||mode==="apple"); $("#signin").classList.toggle("custom", mode==="custom");
  document.querySelectorAll<HTMLElement>("#bar [data-r]").forEach(b=>b.setAttribute("aria-pressed", String(b.dataset.r===range)));
  // Set the time range rows before loading, so they don't blink out on each click
  $("#range-row").hidden = mode==="apple" || mode==="lastfm";
  $("#lfm-range-row").hidden = mode!=="lastfm";
  setSpotifyDisclaimer();
  $("#out").innerHTML=`<div class="loading">Opening your deck…</div>`;
  try{
    const d = mode==="demo" ? btsExample(range) : mode==="lastfm" ? await loadLastfm(lfmUser, range) : mode==="apple" ? await loadApple(appleUser) : await loadSpotify(token, range);
    lastData=d; picks={};
    render(buildCards(applyPicks(d)), mode==="demo" ? "BTS" : d.user);
    $("#cover-note").hidden = mode!=="lastfm";
    prepIG();
    if(mode==="lastfm") autoCovers();
    showDebug();
    // Signed-in decks show the account under the title; the example deck shows its name above the time range instead
    $("#acct").hidden = mode==="demo";
    $("#sp-top").hidden = mode!=="spotify"; $("#sp-top").innerHTML = SP_NOTE; $("#who").textContent=d.user;
    $("#example-line").hidden = mode!=="demo"; $("#example-who").textContent=d.user;
    $("#acct-src").textContent = mode==="demo" ? "Example deck:" : "Signed in as";
    $("#types-note").textContent = mode==="apple" ? "The first genre Apple Music lists for the #1 item’s artist is matched against these keywords. If Apple Music returns no genre, the name decides." : mode==="lastfm" ? "The first tag Last.fm lists for the #1 item’s artist is matched against these keywords. If Last.fm returns no tags, the name decides." : "The first genre Spotify lists for the #1 item’s artist is matched against these keywords. If Spotify returns no genre, the name decides.";
    $("#logout").hidden = mode==="demo";
    const av=$("#av"); av.textContent=""; av.hidden=!d.avatar; av.style.backgroundImage=d.avatar?`url("${encodeURI(d.avatar)}")`:"";
    if(scroll) $("#deck").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
  }catch(err){ $("#out").innerHTML=""; showErr(err.message); }
}
$("#legend").innerHTML = ORDER.concat("normal").map(t=>`<li><span class="tag" style="background:${tagBg(t)};color:${TYPES[t].i}">${cap(t)}</span><span class="k">${TYPES[t].kw.slice(0,6).join(", ")||"anything unmatched"}</span></li>`).join("");
$("#login").addEventListener("click", login);
$("#lastfm-login").addEventListener("click", lastfmLogin);
$("#apple-login").addEventListener("click", appleLogin);
$("#create-own").addEventListener("click", ()=>{ mode="custom"; resetCustom(); show(true); });
syncSpotifyButton();
$("#logout").addEventListener("click", ()=>{ store.del("ec_token"); store.del("ec_lastfm_user"); store.del("ec_apple_token"); token=null; lfmUser=null; appleUser=null; mode="demo"; show(false); });
document.querySelectorAll<HTMLElement>("#bar [data-r]").forEach((b: any)=>b.addEventListener("click",()=>{ range=b.dataset.r; store.set("ec_range",range); show(); }));
window.addEventListener("pageshow",()=>{ $("#login").removeAttribute("aria-busy"); $("#login-label").textContent="Continue with"; $("#lastfm-login").removeAttribute("aria-busy"); $("#lastfm-label").textContent="Continue with Last.fm"; });
(async()=>{
  try{ token = await handleCallback() || savedToken(); }catch(err){ showErr("Sign-in failed: "+err.message); }
  try{ lfmUser = await handleLastfmCallback() || store.get("ec_lastfm_user"); }catch(err){ showErr("Last.fm sign-in failed: "+err.message); }
  appleUser = store.get("ec_apple_token");
  mode = lfmUser ? "lastfm" : appleUser ? "apple" : token ? "spotify" : "demo";
  show(!!(token||lfmUser||appleUser));
})();
}
