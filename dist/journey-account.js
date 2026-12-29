(() => {
  'use strict';
  // Set the public web app configuration only after Google Auth and owner-only rules are live.
  const config = null;
  const button = document.querySelector('#google-login');
  const panel = document.querySelector('#modes');
  const status = document.querySelector('#sync-status');
  const say = message => { if (status) status.textContent = message; };
  if (panel) {
    for (const link of panel.closest('nav').querySelectorAll(':scope > a')) {
      const copy = link.cloneNode(true);
      copy.onclick = () => panel.previousElementSibling.click();
      panel.append(copy);
    }
  }
  const allowed = /^indigenous:(guide(0[1-9]|[12][0-9]|30):(progress|journey)|journey|last-guide|highlights:v1|theme)$/;
  const keys = () => Object.keys(localStorage).filter(k => allowed.test(k));
  let prefix = '', switching = false, synced = false, send;
  const key = k => prefix + k;
  const pending = k => prefix + 'pending:' + k;
  const queue = () => Object.keys(localStorage).filter(k => k.startsWith(pending(''))).map(k => k.slice(pending('').length));
  function setItem(k, value) {
    if (switching || !allowed.test(k)) return;
    try {
      if (localStorage.getItem(key(k)) === value) return;
      if (prefix) localStorage.setItem(pending(k), '1');
      localStorage.setItem(key(k), value);
      if (prefix && synced) send(k);
    } catch (error) {
      say('Could not save changes. Check your browser storage.');
      throw error;
    }
  }
  function reload() {
    switching = true;
    location.reload();
  }
  async function start() {
    if (!config) {
      if (button) button.onclick = () => say('Google sign-in isn’t available yet. Progress and answers save in this browser only.');
      return;
    }
    const base = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-';
    const [app, authLib, fs] = await Promise.all(['app','auth','firestore'].map(n => import(base+n+'.js')));
    const site = app.initializeApp(config);
    const auth = authLib.getAuth(site);
    await auth.authStateReady();
    const uid = auth.currentUser?.uid;
    authLib.onAuthStateChanged(auth, user => {
      if (uid && user?.uid !== uid) reload();
    });
    if (!uid) {
      say('Log in to sync lesson answers, reflections, highlights and progress across devices.');
      if (button) button.onclick = async () => {
        button.disabled = true;
        try {
          const {user} = await authLib.signInWithPopup(auth, new authLib.GoogleAuthProvider());
          if (keys().length && confirm('Include this browser’s existing lesson work in your account? Saved account entries take priority. Only include work that belongs to you.')) {
            localStorage.setItem('import:'+user.uid,'yes');
          }
          reload();
        } catch {
          say('Sign-in didn’t finish. Your work stays in this browser.');
          button.disabled = false;
        }
      };
      return;
    }
    prefix = 'reader:'+uid+':';
    const records = fs.collection(fs.getFirestore(site),'indigenousReaders',uid,'study');
    const label = auth.currentUser.email || 'Signed in';
    const updated = () => say(label+' · '+(queue().length?'Saving changes…':'Progress synced'));
    if (button) {
      button.textContent = 'Sign out';
      button.onclick = async () => {
        if (queue().length && !confirm('Some changes are still on this device. Sign out and sync them next time?')) return;
        try { await authLib.signOut(auth); } catch { say('Could not sign out. Please try again.'); }
      };
    }
    send = async k => {
      const value = localStorage.getItem(key(k));
      if (value === null || switching || !allowed.test(k)) return;
      updated();
      try {
        await fs.setDoc(fs.doc(records,k), {value});
        if (localStorage.getItem(key(k)) === value) localStorage.removeItem(pending(k));
        updated();
      } catch { say('Saved on this device. Cloud sync will retry.'); }
    };
    const retry = () => { if (synced) queue().forEach(send); else reload(); };
    window.addEventListener('online', retry);
    try {
      const snapshot = await Promise.race([
        fs.getDocsFromServer(records),
        new Promise((_,reject)=>setTimeout(reject,6000))
      ]);
      snapshot.forEach(doc => {
        if (allowed.test(doc.id) && !localStorage.getItem(pending(doc.id)) && typeof doc.data().value==='string')
          localStorage.setItem(key(doc.id),doc.data().value);
      });
      if (localStorage.getItem('import:'+uid)) {
        for (const k of keys()) {
          const value = localStorage.getItem(k);
          if (localStorage.getItem(key(k)) === null) setItem(k,value);
          if (localStorage.getItem(key(k)) === value) localStorage.removeItem(k);
        }
        localStorage.removeItem('import:'+uid);
      }
      synced = true;
      updated();
      retry();
      setInterval(()=>{if (navigator.onLine && queue().length) retry()},60000);
    } catch {
      say(label+' · Sync unavailable. Changes save on this device. Reload to retry.');
    }
  }
  window.lessonStore = {key, getItem:k=>localStorage.getItem(key(k)), setItem,
    ready:start().catch(()=>{
      say('Account unavailable. Using this browser only.');
      if(button){button.textContent='Retry sign-in';button.onclick=reload}
    })};
})();
