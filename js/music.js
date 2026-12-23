'use strict';
// Music and ambience: one quiet WebAudio loop per zone, no sound files. Off unless turned on in Settings.
// It shares the sound effects' AudioContext (actx) and follows their mute button and volume slider.
// root = Hz, scale = semitones above the root, step = seconds per note, tune = 16 steps of scale degrees (null = rest),
// air = background noise [filter type, Hz, loudness], extra = 'drip' or 'beat'.
const SONGS=[ // one per handcrafted zone; endless zones reuse them in order, like the scenery
  {root:220,scale:[0,3,5,7,10],step:.55,wave:'triangle',air:['lowpass',380,.05],tune:[0,null,2,null,3,null,2,null,1,null,null,4,null,null,null,null]},
  {root:294,scale:[0,2,4,7,9],step:.48,wave:'sine',air:['lowpass',600,.025],extra:'drip',tune:[0,2,null,4,null,null,3,null,2,null,5,null,4,null,null,null]},
  {root:165,scale:[0,1,5,7,8],step:.6,wave:'triangle',air:['lowpass',160,.14],tune:[0,null,null,1,0,null,null,null,3,null,2,null,1,null,null,null]},
  {root:196,scale:[0,2,4,6,8,10],step:.7,wave:'sine',air:['bandpass',520,.05],tune:[0,null,null,3,null,null,5,null,null,2,null,null,4,null,null,null]},
  {root:392,scale:[0,2,4,6,7,9,11],step:.42,wave:'sine',air:['highpass',5000,.008],tune:[0,4,2,6,null,null,4,null,7,null,6,4,null,null,null,null]},
  {root:175,scale:[0,2,3,7,8],step:.5,wave:'triangle',air:['lowpass',300,.05],extra:'beat',tune:[0,null,null,2,null,null,3,null,4,null,null,3,null,2,null,null]}
];
(()=>{
  const AHEAD=1; // seconds of notes scheduled in advance
  let song=null,noise=null;
  const want=()=>SET.music&&!muted&&SET.volume>0&&!document.hidden;
  function voice(out,f,t,dur,type,vol,rise=.02,to){
    const o=actx.createOscillator(),g=actx.createGain();
    o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+rise);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.05);
  }
  const pitch=(s,n)=>s.root*2**((s.scale[n%s.scale.length]+12*Math.floor(n/s.scale.length))/12);
  function start(z){
    const s=SONGS[z],t=actx.currentTime,out=actx.createGain();
    out.gain.setValueAtTime(0,t);out.connect(actx.destination);
    if(!noise){ // two seconds of white noise, looped and filtered for the background air
      noise=actx.createBuffer(1,actx.sampleRate*2,actx.sampleRate);
      const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    }
    const src=actx.createBufferSource(),f=actx.createBiquadFilter(),g=actx.createGain();
    src.buffer=noise;src.loop=true;f.type=s.air[0];f.frequency.value=s.air[1];g.gain.value=s.air[2];
    src.connect(f);f.connect(g);g.connect(out);src.start(t);
    song={z,s,out,src,i:0,next:t+.1,level:-1};
  }
  function stop(){
    if(!song)return;
    const {out,src}=song,t=actx.currentTime;song=null;
    out.gain.setTargetAtTime(0,t,.25);src.stop(t+1.5);setTimeout(()=>out.disconnect(),1600);
  }
  function note(){
    const {s,out,next:t}=song,i=song.i%16,n=s.tune[i];
    if(i===0)[s.root/2,s.root*.75].forEach(f=>voice(out,f,t,s.step*16,'sine',.025,s.step*5)); // slow pad under the bar
    if(n!==null)voice(out,pitch(s,n),t,s.step*2.4,s.wave,.03);
    if(s.extra==='drip'&&Math.random()<.12)voice(out,1500+Math.random()*700,t+s.step*.5,.12,'sine',.02,.005,700);
    if(s.extra==='beat'&&i%4===0)[0,.22].forEach(d=>voice(out,110,t+d,.2,'sine',d?.035:.055,.01,45));
  }
  function update(){
    if(!actx||actx.state!=='running')return;
    const z=zone()%SONGS.length;
    if(song&&(!want()||song.z!==z))stop();
    if(!want())return;
    if(!song)start(z);
    const level=SET.volume/70;
    if(level!==song.level){song.level=level;song.out.gain.setTargetAtTime(level,actx.currentTime,.4)}
    if(song.next<actx.currentTime)song.next=actx.currentTime+.05; // after a stall, skip rather than pile up
    while(song.next<actx.currentTime+AHEAD){note();song.next+=song.s.step;song.i++}
  }
  // Browsers only let sound start from a tap or key press, so wake the audio there.
  function wake(){
    if(AC&&want()){actx=actx||new AC();if(actx.state!=='running')actx.resume().then(update).catch(()=>{})}
    update();
  }
  for(const type of ['pointerup','click','keydown','input'])addEventListener(type,wake);
  document.addEventListener('visibilitychange',update);
  setInterval(update,200);
})();
