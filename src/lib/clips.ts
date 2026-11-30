// Cortes de vídeos do YouTube incorporados pelo player oficial (modo de
// privacidade youtube-nocookie). Nenhum arquivo é copiado para o projeto: o
// vídeo continua no canal de origem, com o crédito dele. Uso temporário no MVP,
// até o time gravar os próprios vídeos.

// Um corte de vídeo: código do vídeo no YouTube, segundo de início e de fim, canal e título.
export type Clip = { id: string; start: number; end: number; channel: string; title: string };

// Um corte para cada exercício, identificado pelo código do exercício.
export const CLIPS: Record<string, Clip> = {
  "v-bloqueio": { id: "fadS1Cjg58k", start: 9, end: 17, channel: "Elevate Yourself", title: "Blocking Fundamentals for Volleyball Beginners" },
  "v-ataque": { id: "w6IevIgUfxY", start: 7, end: 47, channel: "TORQVB", title: "The Approach" },
  "v-alcance": { id: "ARas7CcMNhU", start: 4, end: 30, channel: "The Female Elite", title: "How to Measure Your Vertical Jump and Jump Reach" },
  "v-deslocamento": { id: "Pb3eZwTJwKw", start: 12, end: 40, channel: "Four Athletes", title: "All of the Blocking Footwork You Need" },
  "v-sprint": { id: "rLAAYYie32U", start: 53, end: 88, channel: "Wave Volleyball Online", title: "First Step Quickness Drill - Volleyball Defense" },
  "v-toque": { id: "sFxs0EPD68Q", start: 77, end: 100, channel: "Olympic Games", title: "How to become a better volleyball setter ft. Rachael Adams" },
  "v-manchete": { id: "siDVtYyRG_M", start: 10, end: 30, channel: "SIKANA English", title: "Forearm pass | Volleyball" },
  "v-saque": { id: "g5sX0LCitgs", start: 3, end: 38, channel: "Get The Pancake", title: "Volleyball Overhand Serving Progressions" },
  "v-agachamento": { id: "dkS9j0GJw5E", start: 2, end: 22, channel: "FitFx Training", title: "Jump Squats Tutorial" },
  "v-saltos": { id: "j0nl5dWuqN4", start: 2, end: 26, channel: "Runna", title: "Pogo Jumps Tutorial" },
  "b-rebote": { id: "9flg84QWaK4", start: 13, end: 24, channel: "Howcast", title: "How to Do a Rebounding Drill" },
  "b-bandeja": { id: "44xA0RNZ7ys", start: 10, end: 40, channel: "Bill Ivey", title: "Basic Layup Footwork" },
  "b-alcance": { id: "xnLVj73NRSg", start: 0, end: 20, channel: "Dre Baldwin", title: "Rim Touches" },
  "b-deslize": { id: "rTsnVx1I6so", start: 13, end: 40, channel: "Paul Easton Basketball", title: "Defensive Drill - Defensive Slides" },
  "b-5105": { id: "XSc-g5o2qhY", start: 0, end: 15, channel: "IYCA", title: "5-10-5 Agility Drill" },
  "b-drible-alternado": { id: "M3yD-gwjoRE", start: 35, end: 60, channel: "SIKANA English", title: "The Crossover Dribble | Basketball" },
  "b-drible-baixo": { id: "YuK1JHuq_aE", start: 15, end: 45, channel: "CoachUp", title: "Pound Dribbling" },
  "b-lance-livre": { id: "iW2VFzBiaQo", start: 20, end: 60, channel: "SIKANA English", title: "The Free Throw | Basketball" },
  "b-arremesso-salto": { id: "qhgs5ZODc4A", start: 37, end: 70, channel: "SIKANA English", title: "The Jump Shot | Basketball" },
  // Nível 1 das trilhas novas (trechos conferidos na varredura /dev/cortes?multi=)
  "v-salto-parado": { id: "YFSbIHiXkRM", start: 0, end: 16, channel: "John Wallace", title: "Vertical jump testing CMJ (vertec)" },
  "v-agachamento-livre": { id: "eWatHIujxPM", start: 56, end: 72, channel: "Over The Hill Athlete", title: "How to Do a Bodyweight Squat (Perfect Form + Common Mistakes)" },
  "v-toque-parede": { id: "Foj6A4WWgCg", start: 46, end: 60, channel: "Sarah Pavan Volleyball", title: "10 Solo Volleyball Drills To Try At Home" },
  "v-manchete-parede": { id: "Foj6A4WWgCg", start: 66, end: 82, channel: "Sarah Pavan Volleyball", title: "10 Solo Volleyball Drills To Try At Home" },
  "v-saque-baixo": { id: "xBNNxQiR2VI", start: 182, end: 200, channel: "Sarah Pavan Volleyball", title: "How to Underhand Serve a Volleyball" },
  "v-ataque-sem-bola": { id: "Kfmdv8Oeves", start: 8, end: 22, channel: "Volleyball Drills TV", title: "Volleyball Hitter Drill: Box Arm Swings" },
  "v-maos-bloqueio": { id: "u-V5R4pDkIE", start: 92, end: 110, channel: "Elevate Yourself", title: "Middle Blocker Hand + Arm Positioning - How to BLOCK a Volleyball" },
  "v-base-defesa": { id: "0WehcUpPcoE", start: 12, end: 26, channel: "Alastair Thomas", title: "Volleyball ready position and forearm pass / digging" },
  "v-prancha": { id: "grUeLYkz-DU", start: 18, end: 34, channel: "TheMidlifeMovementMethod", title: "Forearm Plank - Tutorial || 1 Min" },
  "v-circuito": { id: "C6sNVM8zgQQ", start: 0, end: 18, channel: "YST Exercises", title: "Volleyball Crossover Step Block Jump" },
  "b-salto-parado": { id: "YFSbIHiXkRM", start: 10, end: 26, channel: "John Wallace", title: "Vertical jump testing CMJ (vertec)" },
  "b-agachamento": { id: "eWatHIujxPM", start: 92, end: 108, channel: "Over The Hill Athlete", title: "How to Do a Bodyweight Squat (Perfect Form + Common Mistakes)" },
  "b-drible-forte": { id: "xaOeh5CEc68", start: 18, end: 36, channel: "Pro Skills Basketball", title: "PSB Drills - Pound Dribbles" },
  "b-passe-peito": { id: "68uxXbiHOp4", start: 68, end: 90, channel: "Squatch Sports", title: "Passing Perfection: Master Chest, Bounce, and Overhead Passes" },
  "b-mecanica": { id: "3-IXV3-v3P0", start: 26, end: 44, channel: "Eltham Wildcats Basketball", title: "Shooting Technique - BEEF" },
  "b-box-out": { id: "Gwx3qFRgsQo", start: 58, end: 80, channel: "FIBA Basketball", title: "How to Box Out and Rebound - Robert Bauer" },
  "b-base-def": { id: "4i_DoQcgO0M", start: 22, end: 38, channel: "iSportdotcom", title: "How to Get into a Defensive Stance in Basketball" },
  "b-prancha": { id: "grUeLYkz-DU", start: 34, end: 50, channel: "TheMidlifeMovementMethod", title: "Forearm Plank - Tutorial || 1 Min" },
  "b-suicide": { id: "MPL487ToJt8", start: 92, end: 118, channel: "LIVESTRONG", title: "How to Run Suicide Drills" },
  // Nível 2
  "v-passo-cruzado": { id: "vx7IUAcBSN4", start: 76, end: 96, channel: "Benjamin Taglucop", title: "Volleyball Blocking (Shuffle Step and Cross Step)" },
  "v-saque-cima": { id: "NRV0rMeSOBI", start: 228, end: 250, channel: "Elevate Yourself", title: "FLOAT Serve - How to SERVE a Volleyball Tutorial (part 1/3)" },
  "v-ataque-parede": { id: "Foj6A4WWgCg", start: 172, end: 192, channel: "Sarah Pavan Volleyball", title: "10 Solo Volleyball Drills To Try At Home" },
  "v-bloqueio-tempo": { id: "PKWbvrTuQik", start: 200, end: 222, channel: "Gold Medal Squared", title: "How To Block A Volleyball - Footwork and Arm Techniques" },
  "v-defesa-frente": { id: "GFV98syUZMg", start: 44, end: 64, channel: "Coach Chijo", title: "How to DIG a Spike - Volleyball Defense Tutorial" },
  "v-mobilidade-ombro": { id: "xYomL18JZ3o", start: 0, end: 20, channel: "The Climbing SIG", title: "Standing AROM shoulder flexion (Full range)" },
  "v-sprints-repetidos": { id: "rLAAYYie32U", start: 95, end: 125, channel: "Wave Volleyball Online", title: "First Step Quickness Drill - Volleyball Defense" },
  "b-agachamento-salto": { id: "dkS9j0GJw5E", start: 2, end: 22, channel: "FitFx Training", title: "Jump Squats Tutorial" },
  "b-drible-fraca": { id: "xaOeh5CEc68", start: 56, end: 74, channel: "Pro Skills Basketball", title: "PSB Drills - Pound Dribbles" },
  "b-passe-picado": { id: "68uxXbiHOp4", start: 108, end: 132, channel: "Squatch Sports", title: "Passing Perfection: Master Chest, Bounce, and Overhead Passes" },
  "b-perto": { id: "ttaeUzt2L6M", start: 56, end: 80, channel: "Zach Kuba", title: "One Hand Form Shooting - Basketball Shooting Mechanics Series" },
  "b-bandeja-dir": { id: "uv7COBs24D8", start: 38, end: 60, channel: "AvcssBasketball", title: "The Basic Steps of the Lay Up (Right Side) for Youth Basketball" },
  "b-rebote-tabela": { id: "rjAT8hKlSuw", start: 28, end: 48, channel: "Jr. NBA Jr. WNBA", title: "Toss & Get It Drill" },
  "b-deslize-bracos": { id: "HHFzW6lhjmM", start: 48, end: 70, channel: "Beijing Falcons Basketball", title: "Defensive stance and defensive slides in basketball" },
  "b-tornozelo": { id: "CRgmHELYh3A", start: 0, end: 20, channel: "Alex McBrairty", title: "Knee to Wall Ankle Mobilization" },
  "b-drible-60": { id: "_GL9QJmvTys", start: 4, end: 30, channel: "Billy Clapper Basketball", title: "Pound-Pound/Cross-Cross" },
  // Nível 3
  "v-toque-alto-baixo": { id: "WV_bWjWIaxM", start: 216, end: 240, channel: "Sarah Pavan Volleyball", title: "Solo Volleyball Setting Drills To Try At Home" },
  "v-toque-manchete": { id: "lyhSBEofxgQ", start: 22, end: 42, channel: "The Art of Coaching Volleyball", title: "At Home Drills - Wall Pass-Set (Advanced)" },
  "v-ataque-lancado": { id: "Zu4XNT40wgI", start: 16, end: 36, channel: "Elevate Yourself", title: "3 Hitting Drills With No Net" },
  "v-bloqueio-deslocamento": { id: "EguJRcQMs6g", start: 72, end: 92, channel: "Union Volleyball Academy", title: "Quick Volleyball Tutorial: How to Swing Block (Footwork)" },
  "v-defesa-lateral": { id: "z8ylX1Sn-vk", start: 24, end: 44, channel: "Volleyball Drills TV", title: "Beginner Volleyball Passing Drill: Shuffle Passing" },
  "v-equilibrio": { id: "Z9_ThjKQyOg", start: 22, end: 38, channel: "Children's Hospital Colorado", title: "Exercises with an Athletic Trainer: Single Leg Balance" },
  "v-toque-60": { id: "WV_bWjWIaxM", start: 134, end: 160, channel: "Sarah Pavan Volleyball", title: "Solo Volleyball Setting Drills To Try At Home" },
  "b-t-drill": { id: "f5a8JA-O75s", start: 2, end: 24, channel: "Jeff Dube", title: "T-Drill - Agility Exercise" },
  "b-saltos-continuos": { id: "j0nl5dWuqN4", start: 2, end: 26, channel: "Runna", title: "Pogo Jumps Tutorial" },
  "b-passe-cabeca": { id: "68uxXbiHOp4", start: 185, end: 212, channel: "Squatch Sports", title: "Passing Perfection: Master Chest, Bounce, and Overhead Passes" },
  "b-bandeja-esq": { id: "9I9J1yRpgnA", start: 38, end: 60, channel: "AvcssBasketball", title: "The Basic Steps of Lay Ups (Left Side) for Youth Basketball" },
  "b-rebote-saida": { id: "wYZiZ7zFqds", start: 16, end: 40, channel: "PlaySportsTV", title: "Rebounding and the Outlet Pass: Basketball Rebounding" },
  "b-contestacao": { id: "2TpUQ_ByjTo", start: 46, end: 70, channel: "Matt Hackenberg", title: "Closeout & Contest Drill for High-Intensity Defense" },
  "b-equilibrio": { id: "Z9_ThjKQyOg", start: 58, end: 74, channel: "Children's Hospital Colorado", title: "Exercises with an Athletic Trainer: Single Leg Balance" },
  "b-arremessos-60": { id: "Iz2Cgh61PoU", start: 8, end: 34, channel: "Noah Basketball", title: "Rapid Fire Basketball Shooting Drill" },
  // Nível 4
  "v-ataque-2p": { id: "-qmSO3SyBkA", start: 15, end: 45, channel: "Stork Hsu", title: "2 Steps Spike Approach" },
  "v-deslocamento-m": { id: "MqOQGvTBKYc", start: 18, end: 40, channel: "Front Range Volleyball Club", title: "Penn St Volleyball Defensive Movement Drill" },
  "v-salto-lateral": { id: "S1aRerlNobs", start: 5, end: 22, channel: "Horton Barbell", title: "Line Hops - Side to Side (Exercise Library)" },
  "v-toque-deslocamento": { id: "EXsMFJa-AEM", start: 66, end: 90, channel: "The Art of Coaching Volleyball", title: "Emily Hiza - Volleyball Setter Footwork" },
  "v-manchete-deslocamento": { id: "z8ylX1Sn-vk", start: 50, end: 72, channel: "Volleyball Drills TV", title: "Beginner Volleyball Passing Drill" },
  "v-saque-viagem": { id: "fGSgD2k-NEU", start: 86, end: 104, channel: "Elevate Yourself", title: "Jump Serve Technique Volleyball Tutorial 2.0" },
  "v-ataque-direcao": { id: "kvPpqWZVpKM", start: 16, end: 32, channel: "Mitch Sterkenburg", title: "How To Hit Line and Cross in Volleyball" },
  "v-bloqueio-duplo": { id: "YuBjZeYRLF8", start: 78, end: 104, channel: "International Volleyball Academy", title: "Form a Solid Block (Double and Triple Block)" },
  "v-mergulho": { id: "qdW_fKLPxgM", start: 66, end: 82, channel: "Elevate Yourself", title: "How to Roll (Volleyball Dive)" },
  "v-aterrissagem": { id: "ORF7BS3ewQo", start: 28, end: 44, channel: "FAQ Fitness Podcast", title: "How to land properly during jumping exercises" },
  "b-salto-2p": { id: "dllhCH2pSnc", start: 18, end: 36, channel: "Simple Speed Coach", title: "Quick Step to Approach Jump (Gather Jump)" },
  "b-closeout": { id: "eXgB-4ZKLGI", start: 38, end: 56, channel: "PGC Coaching", title: "Defensive Close Out Basketball Drills" },
  "b-salto-unipodal": { id: "7xuL1e_DkgU", start: 1, end: 10, channel: "Brandon Smitley", title: "Single Leg Hops (In-Place)" },
  "b-passe-drible": { id: "xQFz3xv-tHo", start: 14, end: 30, channel: "DICK'S Sporting Goods", title: "Basketball Fundamentals: Push Pass" },
  "b-media": { id: "-Vkf21gNQpQ", start: 66, end: 82, channel: "THINCPRO Basketball", title: "How to: Shoot A Basketball Perfectly (Mid Range)" },
  "b-reversa": { id: "IGcalXmWUwA", start: 66, end: 84, channel: "iSportdotcom", title: "How to Shoot a Reverse Lay Up" },
  "b-recuperacao": { id: "BOxdd58MGUg", start: 8, end: 28, channel: "STACK Basketball Training", title: "Sprint and Recover Defensive Drill" },
  "b-aterrissagem": { id: "lCxMeAhj8A0", start: 58, end: 76, channel: "Hospital for Special Surgery", title: "ACL Injury Prevention: Jumping and Landing Technique" },
  // Nível 5
  "v-afundo-salto": { id: "BR1A8T9SjIU", start: 0, end: 9, channel: "OPEX Fitness", title: "Jump Lunge - OPEX Exercise Library" },
  "v-ataque-velocidade": { id: "UeeiWw3bGU4", start: 46, end: 60, channel: "Volleyball Tools", title: "How to Spike HARDER in volleyball!" },
  "v-levantamento-alvo": { id: "N5U15WuAcqM", start: 40, end: 56, channel: "Sarah Sponcil", title: "Volleyball Setting Drill For Beginners - Basketball Hoop Game" },
  "v-reacao": { id: "rLAAYYie32U", start: 48, end: 62, channel: "Wave Volleyball Online", title: "First Step Quickness Drill - Volleyball Defense" },
  "v-recepcao-alvo": { id: "iAsH4YZKyLc", start: 50, end: 66, channel: "Coach Chijo", title: "PASSING Drills for a Team Practice" },
  "v-saque-flutuante": { id: "eg0Yx8VI-ek", start: 46, end: 58, channel: "Elevate Yourself", title: "How To Serve A Volleyball | Overhand Float Tutorial" },
  "b-entre-pernas": { id: "h7s31K0kPh4", start: 78, end: 96, channel: "Atlanta Hawks", title: "Stationary Crossover & Between the Legs (Beginner Dribble Moves)" },
  "b-gancho": { id: "uh_Qd2awC9Y", start: 38, end: 52, channel: "SIKANA English", title: "The Hook Shot" },
  "b-passe-alvo": { id: "MEfbnNR6pOk", start: 4, end: 20, channel: "Teach PE", title: "Basketball Drill - Passing - Chest / Wall Pass" },
  "b-reacao": { id: "UCiW3MgP3qc", start: 8, end: 24, channel: "FITLIGHT", title: "Basketball Defensive Slide Progression" },
  "b-rebotes-repetidos": { id: "qtTRAzN9K20", start: 2, end: 14, channel: "Performance Course", title: "Continuous Tuck Jump" },
  "b-salto-lateral": { id: "S1aRerlNobs", start: 5, end: 22, channel: "Horton Barbell", title: "Line Hops - Side to Side (Exercise Library)" },
  // Níveis 6 a 8
  "v-bloqueios-repetidos": { id: "C6sNVM8zgQQ", start: 0, end: 9, channel: "YST Exercises", title: "Volleyball Crossover Step Block Jump" },
  "b-costas": { id: "Ze9QKvjZxYQ", start: 46, end: 62, channel: "ILoveBasketballTV", title: "How to Dribble a Basketball BEHIND YOUR BACK" },
  "b-tres": { id: "Gkofzr8iH2A", start: 12, end: 26, channel: "WSUCougarAthletics", title: "WSU: How to Shoot a Three Pointer" },
  "b-contato": { id: "XdI4JZiXYPs", start: 26, end: 42, channel: "Daily Training Advisor", title: "Contact Layups: Basketball Skill Development" },
  "b-pull-up": { id: "InmnmKYCI2s", start: 48, end: 62, channel: "HoopsKing.com", title: "How to: Pull Up Jump Shot Off the Dribble" },
  "b-zigue-zague": { id: "0EdjJWsDrgs", start: 3, end: 20, channel: "STACK Basketball Training", title: "Crossover Dribbling Drill Zig Zag" },
  "b-combo": { id: "rRw3YNz7UkU", start: 2, end: 30, channel: "Make Yourself", title: "V-Dribble Challenge" },
};

/** Exercício que representa cada trilha nos cards (trilhas sem vídeo usam o personagem 2D). */
// Qual corte representa cada trilha na capa, escolhido entre os cortes dos seus exercícios.
export const GROUP_CLIP: Record<string, string> = {
  "v-impulsao": "v-bloqueio", "v-agilidade": "v-deslocamento", "v-explosao": "v-agachamento",
  "v-toque": "v-toque", "v-manchete": "v-manchete", "v-saque": "v-saque",
  "b-impulsao": "b-alcance", "b-agilidade": "b-deslize", "b-drible": "b-drible-alternado", "b-arremesso": "b-lance-livre",
  "b-finalizacao": "b-bandeja",
};

// Imagem de capa do vídeo, gerada pelo próprio YouTube.
export const thumb = (c: Clip) => `https://i.ytimg.com/vi/${c.id}/hqdefault.jpg`;
/** Quadro real do meio do vídeo (gerado pelo YouTube), sem os letreiros da capa. */
export const frame = (c: Clip) => `https://i.ytimg.com/vi/${c.id}/hq2.jpg`;
/** Vídeo de demonstração do exercício; undefined quando ainda não há corte. */
export const clipFor = (exerciseId: string): Clip | undefined => CLIPS[exerciseId];
// Corte que representa uma trilha, ou nada se ela não tiver um.
export const groupClip = (groupId: string): Clip | undefined => CLIPS[GROUP_CLIP[groupId]];
// Endereço para assistir ao vídeo completo no YouTube, já no trecho usado pelo exercício.
export const watchUrl = (c: Clip) => `https://www.youtube.com/watch?v=${c.id}&t=${c.start}s`;
