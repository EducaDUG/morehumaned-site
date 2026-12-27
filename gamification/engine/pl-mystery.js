/* The mystery box: after a delivery, tap it, confetti, and something silly spins out in real 3D. over 100 things to collect.
   unbox(G, THREE, then, id)   Each thing is drawn from emoji and built into a chunky 3D toy.
   A drawing is "main" or "main+extra@x,y,size+..." (x, y, size in percent of the toy; y down). */
const ITEMS = `
🐔+🕶️@8,-24,38|A very cool rubber chicken|Un pollo de goma muy chulo|It only says "bok" in slow motion.|Solo dice "coc" a cámara lenta.
🧦+💨@28,-22,44|One extremely smelly sock|Un calcetín apestosísimo|The other one ran away.|El otro salió corriendo.
🌵+🎅@0,-34,50|A cactus dressed as Santa|Un cactus vestido de Papá Noel|Please do not hug him.|Por favor, no lo abraces.
🥔+👑@0,-34,46|His Majesty the Potato|Su Majestad la Patata|Bow before the chips.|Inclínate ante las fritas.
🐸+🎩@0,-36,48|A frog with a top hat|Una rana con sombrero de copa|He is late for a very posh pond.|Llega tarde a un estanque elegante.
🧀+👀@0,-6,52|A cheese that watches you|Un queso que te vigila|Blink first. I dare you.|Parpadea tú primero.
🍌+📞@22,18,36|Banana telephone|Teléfono plátano|Hello? Yes, this is banana.|¿Sí? Aquí plátano.
🎃+👒@0,-34,58+👕@0,38,52|A scarecrow who fears birds|Un espantapájaros que teme a los pájaros|Worst job choice ever.|Peor trabajo imposible.
♟️+👟@0,34,38|A chess piece in trainers|Un peón con zapatillas|Finally moves more than one square.|Por fin avanza más de una casilla.
✂️+💅@20,22,40|Nail clippers for a dinosaur|Cortaúñas para dinosaurios|The dinosaur is waiting. Politely.|El dinosaurio espera. Muy educado.
🎎+🎀@0,-36,38|A puppet with opinions|Una marioneta con opiniones|It thinks you need more vegetables.|Cree que comes poca verdura.
🐟+🎓@2,-30,46|A fish with a diploma|Un pez con diploma|He studied in a school. Obviously.|Estudió en un banco. De peces.
🥒+😎@0,-10,44|Coolest cucumber in town|El pepino más fresco|Literally cool. Literally.|Fresco, fresco, de verdad.
🧻+👑@0,-34,44|The golden emergency roll|El rollo de emergencia real|Guard it with your life.|Guárdalo como un tesoro.
🐧+🩳@0,26,46|A penguin in swimming shorts|Un pingüino en bañador|Still says it is warm.|Dice que hace calor.
🍩+🐛@10,-8,36|A doughnut with a lodger|Un dónut con inquilino|He pays rent in sprinkles.|Paga el alquiler en virutas.
🦖+🎀@14,-32,34|A T-rex in a pink bow|Un T-rex con lazo rosa|Still cannot reach it to fix it.|No llega para arreglárselo.
🥚+👨@0,6,44|A grown-up hatching from an egg|Un señor saliendo de un huevo|Nobody knows. Do not ask.|Nadie sabe nada. No preguntes.
🪠+⭐@22,-26,32|The Champion Plunger|El desatascador campeón|Winner of three blocked sinks.|Campeón de tres lavabos.
🐙+🧦@-28,28,30+🧦@28,28,30|An octopus looking for socks|Un pulpo buscando calcetines|Two down, six to go.|Van dos, faltan seis.
🥦+💪@28,6,42|Broccoli that goes to the gym|Un brócoli que va al gimnasio|He eats his greens. Awkward.|Come verdura. Qué raro.
🐌+🚀@-14,-24,46|Turbo snail|Caracol turbo|Arrives only one week late now.|Ahora llega solo una semana tarde.
🍞+😴@0,0,46|A very sleepy loaf|Un pan muy dormilón|Do not wake it. It gets crusty.|No lo despiertes, se pone duro.
🐮+🩰@0,38,36|Ballerina cow|Vaca bailarina|Moo-vellous pirouette.|Una pirueta mu-nífica.
🛁+🦆@0,-22,44|A bath for one bossy duck|Bañera para un pato mandón|Knock before quacking.|Llama antes de hacer cuac.
🧄+🧛@0,8,42|A vampire's worst birthday present|El peor regalo para un vampiro|He did not say thank you.|No dio ni las gracias.
🐑+💇@26,-24,36|A sheep after a bad haircut|Una oveja recién esquilada mal|Do not mention the fringe.|No menciones el flequillo.
🍕+🎸@18,14,46|Rock star pizza|Pizza estrella del rock|Big in Italy.|Famosa en Italia.
🦔+🎈@16,-34,40|A hedgehog with a balloon|Un erizo con globo|This will end loudly.|Esto va a acabar en PUM.
🥾+🌷@0,-32,46|A boot growing a flower|Una bota con una flor|Smells better than before.|Huele mejor que antes.
🐒+👓@0,-14,40|Professor Monkey's spare brain face|El profesor Mono|He will mark your homework in banana.|Corrige los deberes con plátano.
🧊+🔥@0,-28,44|A very confused ice cube|Un cubito muy confundido|It has ten seconds to decide.|Tiene diez segundos para decidir.
🦷+🎉@22,-22,40|A tooth having a party|Una muela de fiesta|No sweets invited.|Sin caramelos, por favor.
🐘+🛼@-18,36,34+🛼@18,36,34|Elephant on roller skates|Elefante con patines|Please clear the street. Now.|Despejen la calle. Ya.
🥄+👶@0,-28,46|The world's smallest chef|El chef más pequeño del mundo|Today's special: mashed everything.|Plato del día: puré de todo.
🐝+🧥@0,14,50|A bee in a fur coat|Una abeja con abrigo|Winter is coming, buzz.|Zzz, qué frío.
🍉+🕶️@0,-8,52|A watermelon on holiday|Una sandía de vacaciones|No photos, please.|Sin fotos, por favor.
📎+💍@18,-18,38|A paper clip that got married|Un clip que se casó|They stick together.|Siempre van juntitos.
🐊+🪥@20,14,40|A crocodile's toothbrush session|Cocodrilo cepillándose|Only 80 teeth to go.|Solo le faltan 80 dientes.
🎺+🐭@14,-18,36|A mouse who plays trumpet at 3 am|Un ratón trompetista nocturno|The neighbours send their regards.|Los vecinos mandan saludos.
🥕+🕵️@0,-22,46|Detective Carrot|Detective Zanahoria|He has a root for every case.|Llega a la raíz del caso.
🦩+🧦@0,32,34|A flamingo with one warm leg|Un flamenco con una pata calentita|Balance is everything.|El equilibrio es todo.
🍦+⛄@0,-30,42|A snowman trapped in an ice cream|Un muñeco de nieve en un helado|Cosiest home ever.|La casa más a gusto.
🐢+🏎️@0,-30,52|A tortoise with a racing car shell|Tortuga con coche de carreras|Slow legs, fast hat.|Patas lentas, gorro rápido.
🧸+🤧@0,-6,40|A teddy bear with a cold|Un osito resfriado|Bless you, Sir Fluff.|Salud, don Peluche.
🐓+⏰@20,10,40|A rooster with an alarm clock|Un gallo con despertador|He overslept. Again.|Se ha quedado dormido otra vez.
🦄+🥽@0,-12,42|A scuba diving unicorn|Unicornio buceador|Looking for sea horses. Cousins.|Busca a sus primos, los caballitos.
🌭+🐶@0,-20,46|A real hot dog|Un perrito caliente de verdad|He just likes the warm bun.|Le gusta el pan calentito.
🪑+🍰@0,-24,44|A chair that already took a slice|Una silla que ya se sirvió tarta|Sit here at your own risk.|Siéntate bajo tu responsabilidad.
🐼+🎨@26,14,40|Panda who finally found colours|Un panda que descubrió los colores|Black and white is so last year.|El blanco y negro ya pasó.
🍋+😖@0,0,54|A lemon that tasted itself|Un limón que se probó|Sour. Very sour.|Ácido. Muy ácido.
🦆+☂️@0,-34,52|A duck who hates getting wet|Un pato que no quiere mojarse|Career change needed.|Necesita cambiar de oficio.
🧹+🧙@0,-24,48|A second-hand witch broom|Escoba de bruja de segunda mano|Only flies on Tuesdays.|Solo vuela los martes.
🐹+🏋️@0,-28,44|Hamster weightlifter|Hámster levantador de pesas|Lifts a whole sunflower seed.|Levanta una pipa entera.
🍄+🏠@0,14,40|A mushroom flat to rent|Seta en alquiler|One room, very damp.|Una habitación, con humedad.
🦒+🧣@2,6,40|A giraffe with a tiny scarf|Jirafa con bufanda enana|Only 2 metres of neck left cold.|Solo dos metros de cuello con frío.
🥑+👶@0,12,40|An avocado expecting a baby|Un aguacate con sorpresa dentro|It is a stone. Congratulations.|Es un hueso. Enhorabuena.
🐳+⛲@0,-36,44|A whale with a built-in fountain|Ballena con fuente incorporada|Very fancy. Very wet.|Muy elegante. Muy mojada.
🧲+🥄@-20,-26,34+🔑@22,-26,34|A magnet with no self-control|Un imán sin autocontrol|It takes everything home.|Se lo lleva todo a casa.
🐱+📦@0,30,62|A cat. In a box. In your box.|Un gato. En una caja. En tu caja.|He will not be leaving.|No piensa salir.
🤖+🩲@0,30,36|A robot who forgot his trousers|Un robot sin pantalones|Error 404: trousers.|Error 404: pantalones.
👽+🧢@0,-32,48|A tourist from Mars|Un turista de Marte|He only wants a fridge magnet.|Solo quiere un imán de nevera.
👻+🍬@22,18,36|A ghost with a sweet tooth|Un fantasma goloso|Where does the sweet go?|¿Adónde va el caramelo?
🐲+🎂@20,16,42|A dragon lighting birthday candles|Dragón encendiendo velas|The cake is now toast.|La tarta ahora es tostada.
🥨+🧘@0,-6,48|A pretzel doing yoga|Un bretzel haciendo yoga|It cannot get back.|No sabe deshacer la postura.
🐄+🥛@24,14,34|A cow buying milk|Una vaca comprando leche|She ran out. Embarrassing.|Se le acabó. Qué vergüenza.
🌽+🎤@18,4,36|Pop star corn|Maíz cantante|The crowd goes pop!|¡El público hace pop!
🦥+⚡@22,-22,40|The fastest sloth alive|El perezoso más rápido|Still asleep, but faster.|Sigue dormido, pero rápido.
🧽+👔@0,24,40|A sponge with an office job|Una esponja oficinista|Absorbs every meeting.|Absorbe todas las reuniones.
🐍+🧦@0,-10,38|A snake trying on a sock|Serpiente probándose un calcetín|Finally, a sleeping bag.|Por fin, un saco de dormir.
🪣+🐠@0,-22,42|A holiday pool for one fish|Piscina de vacaciones para un pez|Five stars. No slide.|Cinco estrellas, sin tobogán.
🍪+🩹@16,10,42|A biscuit with a plaster|Galleta con tirita|Get well soon, crumbly friend.|Recupérate pronto, amiga.
🐺+👵@0,18,40|A wolf wearing granny's face mask|Un lobo disfrazado de abuela|Very convincing. No.|Muy convincente. No.
🛸+🐄@0,30,40|A cow abduction kit|Kit de abducción de vacas|Cow sold separately.|La vaca se vende aparte.
🥁+🐻@0,-30,48|A drumming bear who knows one beat|Un oso que solo sabe un ritmo|BOOM. BOOM. BOOM.|PUM. PUM. PUM.
🦉+☕@22,22,36|An owl who needs coffee|Un búho que necesita café|Night shift. Very tired.|Turno de noche. Agotado.
🍅+👅@0,14,36|A cheeky tomato|Un tomate descarado|Ketchup your manners.|Qué poca vergüenza.
🐿️+🥜@18,8,38|A squirrel's life savings|Los ahorros de una ardilla|Do not tell the others.|No se lo digas a nadie.
🎩+🐇@0,-30,48|A rabbit who quit magic|Un conejo que dejó la magia|He prefers accounting now.|Ahora prefiere la contabilidad.
🧤+🐥@0,-24,40|A glove with a chick inside|Guante con pollito dentro|Five-star nest.|Nido de cinco estrellas.
🦀+🎻@0,-20,42|A crab who plays very sad songs|Un cangrejo violinista|He is feeling a bit pinched.|Anda algo pellizcado.
🥪+🐜@-22,-16,28+🐜@24,-20,28|A sandwich with two new owners|Un bocadillo con dos nuevos dueños|They brought friends.|Han traído amigos.
🦛+🤸@0,-30,42|Gymnast hippo|Hipopótamo gimnasta|The floor was not ready.|El suelo no estaba preparado.
🪀+🐨@0,-26,40|A koala stuck on a yo-yo|Un koala enganchado a un yoyó|Wheee. Help. Wheee.|Yupi. Socorro. Yupi.
🍓+🎅@0,-28,48|Santa strawberry|Fresa Papá Noel|Ho, ho, jam.|Jo, jo, mermelada.
🐽+🌸@22,-22,34|A nose that wants to smell nice|Una nariz coqueta|Just the nose. Do not ask.|Solo la nariz. No preguntes.
🧅+😭@0,4,48|An onion having a feeling|Una cebolla emocionada|Now everyone is crying.|Ahora lloramos todos.
🐴+🦷@0,14,30|A horse smiling for the dentist|Un caballo en el dentista|Say neigh.|Di iiiih.
🥌+🐧@0,-30,44|A penguin driving a stone|Un pingüino conduciendo una piedra|No brakes. No worries.|Sin frenos. Sin problema.
🚽+🌺@20,-24,38|The fanciest toilet in the world|El váter más elegante del mundo|It plays music. Probably.|Toca música. Seguramente.
🐦+🥸@0,-6,42|A pigeon in disguise|Paloma de incógnito|You have never seen this bird.|Tú no has visto a este pájaro.
🍝+🐩@0,-24,46|A poodle in a spaghetti wig|Caniche con peluca de espaguetis|Fashion, darling.|Alta costura, cariño.
🪐+💍@0,0,30|A planet for your finger|Un planeta para tu dedo|Ring included, obviously.|Anillo incluido, claro.
🦜+💬@24,-26,42|A parrot who repeats your excuses|Un loro que repite tus excusas|"The dog ate it!"|"¡Se lo comió el perro!"
🏆+🥱@0,-12,40|Trophy for World Champion Yawner|Trofeo al mejor bostezo|You earned it. Probably.|Te lo has ganado, seguro.
🐡+🎈@22,-24,32|A fish that thinks it is a balloon|Un pez que se cree globo|Do not tie string to him.|No le ates una cuerda.
🧦+🧦@18,14,50+🎄@0,-30,36|Grandma's surprise present: socks|El regalo sorpresa de la abuela: calcetines|Smile and say thank you.|Sonríe y di gracias.
🐌+🏠@-8,-16,52|A snail who upgraded to a mansion|Un caracol que se ha comprado un chalé|Very heavy mortgage.|La hipoteca pesa mucho.
🥸+🍔@0,28,40|A burger in disguise|Una hamburguesa de incógnito|Nobody will eat Mr. Smith.|Nadie se come al señor López.
🐷+🪶@-30,0,42+🪶@30,0,42|A pig who finally flew|Un cerdo que por fin voló|Now you owe someone a lot.|Ahora debes muchas promesas.
🧃+🕶️@0,-18,36|A juice box with attitude|Un zumo con mucha actitud|Too cool to be squeezed.|Demasiado guay para exprimirlo.
🦷+🧚@22,-22,42|The Tooth Fairy's lost tooth|El diente perdido del Ratoncito Pérez|Who pays her now?|¿Y a él quién le paga?
🐔+🥚@0,30,40+❓@26,-24,36|The chicken AND the egg|La gallina Y el huevo|They are still arguing.|Siguen discutiendo.
🎹+🐈@0,-22,46|A cat who composes at midnight|Un gato compositor de medianoche|Mostly sitting on the keys.|Sobre todo se sienta encima.
🧢+🐟@0,24,44|A cap for a fish with no ears|Gorra para un pez sin orejas|It keeps floating off.|Se la lleva la corriente.
`.trim().split("\n").map((l) => l.split("|"));

const KEY = "pl-box-v1";
const found = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const css = document.createElement("style"); css.textContent = `
.pl-box{position:absolute;inset:0;z-index:60;display:flex;flex-direction:column;background:radial-gradient(circle at 50% 42%,#5b2a86,#170b33 75%);color:#fff;font-family:system-ui;text-align:center;touch-action:none;cursor:pointer}
.pl-box canvas{flex:1 1 0;min-height:0;width:100%;display:block}
.pl-box .w{flex:0 0 200px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 14px 10px}
.pl-box h2{margin:0;font:900 clamp(20px,6.4vw,30px)/1.15 system-ui;text-shadow:0 3px 12px #000}
.pl-box p{margin:6px 0 0;font:800 16px/1.3 system-ui;color:#ffd23f}
.pl-box small{margin-top:6px;font:700 12px system-ui;opacity:.8}
.pl-box button{margin-top:10px;min-height:50px;border:0;border-radius:26px;padding:0 30px;font:900 18px system-ui;background:#ffd23f;color:#190c33;cursor:pointer}`;
document.head.append(css);

/* draw the emoji, then turn every coloured dot into a little block; thicker in the middle so it looks puffy */
function toy(THREE, spec) {
  const N = 60, c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d", { willReadFrequently: true }); x.textAlign = "center"; x.textBaseline = "middle";
  spec.split("+").forEach((part) => { const [e, at] = part.split("@"), [dx, dy, size] = at ? at.split(",").map(Number) : [0, 0, 74]; x.font = `${(N * size) / 100}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`; x.fillText(e, N / 2 + (dx * N) / 100, N / 2 + (dy * N) / 100 + 2); });
  const d = x.getImageData(0, 0, N, N).data, solid = (i, j) => i >= 0 && j >= 0 && i < N && j < N && d[(j * N + i) * 4 + 3] > 110, depth = new Float32Array(N * N); let count = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (solid(i, j)) { let k = 1; while (k < 7 && solid(i - k, j) && solid(i + k, j) && solid(i, j - k) && solid(i, j + k)) k++; depth[j * N + i] = 1.2 + Math.sqrt(k) * 2.2; count++; }
  const s = 5 / N, m = new THREE.InstancedMesh(new THREE.BoxGeometry(s * 1.06, s * 1.06, s), new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.05 }), count), o = new THREE.Object3D(), col = new THREE.Color(); let n = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const t = depth[j * N + i]; if (!t) continue; const q = (j * N + i) * 4; o.position.set((i - N / 2) * s, (N / 2 - j) * s, 0); o.scale.set(1, 1, t); o.updateMatrix(); m.setMatrixAt(n, o.matrix); m.setColorAt(n, col.setRGB(d[q] / 255, d[q + 1] / 255, d[q + 2] / 255)); n++; }
  m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; return m;
}

export function unbox(G, THREE, then) {
  const es = G.lang === "es", still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let renderer; try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { then?.(); return; }
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
  const el = document.createElement("div"); el.className = "pl-box"; el.setAttribute("role", "dialog"); el.append(renderer.domElement); const w = document.createElement("div"); w.className = "w"; el.append(w); G.stage.append(el);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100); camera.position.set(0, 2.2, 13); camera.lookAt(0, 0.4, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x554488, 1)); const sun = new THREE.DirectionalLight(0xffffff, 0.6); sun.position.set(-4, 8, 9); scene.add(sun);
  const mat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.45 }), block = (bw, bh, bd, c, x, y, z, p) => { const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat(c)); m.position.set(x, y, z); p.add(m); return m; };
  const box = new THREE.Group(); scene.add(box); block(3.4, 2.6, 3.4, 0xff4f7b, 0, -0.6, 0, box); block(0.6, 2.62, 3.42, 0xffd23f, 0, -0.6, 0, box); block(3.42, 2.62, 0.6, 0xffd23f, 0, -0.6, 0, box);
  const lid = new THREE.Group(); box.add(lid); block(3.8, 0.7, 3.8, 0xff7a9c, 0, 1, 0, lid); block(0.65, 0.72, 3.82, 0xffd23f, 0, 1, 0, lid); block(3.82, 0.72, 0.65, 0xffd23f, 0, 1, 0, lid);
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.2, 10, 24), mat(0xffd23f)); b.position.set(s * 0.55, 1.75, 0); b.rotation.z = s * 0.5; lid.add(b); }
  const bits = [], bitGeo = new THREE.PlaneGeometry(0.16, 0.28), mats = [0xff4f7b, 0xffd23f, 0x3fd0ff, 0x6fe06f, 0xb98cff].map((c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
  const speak = (t) => { if (!G.sfx.isOn?.() || typeof speechSynthesis === "undefined") return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = es ? "es-ES" : "en-GB"; speechSynthesis.speak(u); };
  let thing = null, opened = 0, raf = 0, t0 = performance.now(), last = t0, done = false;
  w.innerHTML = `<h2>${es ? "¡Abre la caja misteriosa!" : "Unpack the mystery box!"}</h2><p>${es ? "Tócala" : "Tap it"} \u{1F446}</p>`; speak(es ? "Abre la caja misteriosa" : "Unpack the mystery box");
  function open() {
    if (opened) return; opened = performance.now();
    const have = found(), left = ITEMS.map((_, i) => i).filter((i) => !have.includes(i)), pool = left.length ? left : ITEMS.map((_, i) => i), pick = pool[Math.floor(Math.random() * pool.length)];
    if (!have.includes(pick)) have.push(pick); try { localStorage.setItem(KEY, JSON.stringify(have)); } catch {}
    const [spec, en, sp, lineEn, lineEs] = ITEMS[pick]; thing = toy(THREE, spec); thing.scale.setScalar(0.01); scene.add(thing);
    for (let i = 0; i < (still ? 20 : 150); i++) { const m = new THREE.Mesh(bitGeo, mats[i % 5]); m.position.set(0, 0.6, 0); m.userData = { vx: (Math.random() - 0.5) * 7, vy: 4 + Math.random() * 7, vz: (Math.random() - 0.5) * 5, s: Math.random() * 8 }; scene.add(m); bits.push(m); }
    G.sfx.play("win"); const name = es ? sp : en, line = es ? lineEs : lineEn;
    w.innerHTML = `<h2>${name}</h2><p>${line}</p><small>${es ? "Colección" : "Collection"}: ${have.length} / ${ITEMS.length}</small><button type="button">${es ? "¡Me la quedo!" : "Keep it!"}</button>`;
    w.querySelector("button").onclick = (e) => { e.stopPropagation(); close(); G.sfx.play("click"); then?.(); };
    setTimeout(() => !done && speak(`${name}. ${line}`), 500);
  }
  el.addEventListener("click", open); const key = (e) => { if ((e.key === "Enter" || e.key === " ") && !opened) { e.preventDefault(); open(); } }; addEventListener("keydown", key);
  function frame(now) {
    if (done) return; if (!el.isConnected) return close(); raf = requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000), t = (now - t0) / 1000; last = now;
    const cw = renderer.domElement.clientWidth, ch = renderer.domElement.clientHeight; if (cw && ch && Math.abs(cw / ch - camera.aspect) > 0.001) { renderer.setSize(cw, ch, false); camera.aspect = cw / ch; camera.fov = cw < ch ? 48 : 40; camera.updateProjectionMatrix(); }
    if (!opened) { box.rotation.y = t * 0.7; const hop = still ? 0 : Math.max(0, Math.sin(t * 4)); box.position.y = hop * 0.35; box.rotation.z = hop * Math.sin(t * 24) * 0.04; }
    else { const k = (now - opened) / 1000; lid.position.set(k * 4, k * 9 - k * k * 2, -k * 3); lid.rotation.set(k * 5, 0, -k * 4); box.position.y = -Math.min(2.2, k * 3); box.rotation.z = 0;
      const g = Math.min(1, k * 1.4), pop = 1 + Math.sin(g * Math.PI) * 0.25; thing.scale.setScalar(g * pop); thing.position.y = -0.8 + g * 2.2; thing.rotation.y = still ? Math.sin(k * 0.6) * 0.5 : k * 1.8; }
    for (const m of bits) { const u = m.userData; u.vy -= 9 * dt; u.vx *= 1 - dt * 0.8; if (u.vy < -2.2) u.vy = -2.2; m.position.x += u.vx * dt; m.position.y += u.vy * dt; m.position.z += u.vz * dt; m.rotation.set(now / 300 + u.s, u.s, now / 500); }
    renderer.render(scene, camera);
  }
  function close() { if (done) return; done = true; cancelAnimationFrame(raf); removeEventListener("keydown", key); if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel(); el.remove(); renderer.dispose(); renderer.forceContextLoss?.(); }
  raf = requestAnimationFrame(frame); window.__box = { open, items: ITEMS.length };
}
