// Species by tank, used by the field book search. Tank ids match aqua-guide.js
// (16, 19 and 3 show the same animals as 2 and 10, so they are not repeated).
export const roomSpecies={
  7:['무지개송어','강준치','산천어','잉어','디스커스','황금쏘가리','가물치','향어','은어','차이니즈알지이터','시베리아철갑상어'],
  8:['흑점피라냐','체리바브','플래티','붉은배피라냐','아프리카시클리드','카디널테트라','혈앵무','전기뱀장어','프론토사','엔젤피쉬','러미노즈테트라','유리메기','엑스레이테트라','레오폴디가오리','서아프리카폐어','폴립테루스','나일틸라피아','실버아로와나'],
  21:['말레이가비알'],
  9:['로얄광대칼고기','피라루크','붉은꼬리메기','실버아로와나','모토로담수가오리','블랙파쿠','자이언트팡가시우스','광대칼고기','알비노자이언트구라미','타이거쇼벨노즈','나일틸라피아','초록점메티니스','실버달러','크라운로치','비파','마이다스시클리드'],
  12:['작은발톱수달'],
  10:['캘리포니아바다사자','참물범','리본장어','주황흰동가리','클라키클라운','금줄얼게비늘','퍼플고비','스톤피쉬'],
  5:['벨루가'],
  13:['카피바라','잉어'],
  14:['흰점얼룩상어','두툽상어','샛줄멸','숭어','참돔','감성돔','돌돔','범돔','용치놀래기','문절망둑','별불가사리','거미불가사리','돌기해삼','멍게','키조개','군소'],
  1:['대왕곰치','룩다운','방가이카디널피시','파자마카디널피시','흰동가리','블루탱','옐로우탱','나비고기','정어리','자리돔','청줄청소놀래기','쥐돔'],
  15:['블루탱','가시복','골든푸퍼','보라양쥐돔','여우독가시치','바드스파인풋','토마토흰동가리','룰나비고기','피라미드나비고기','엠퍼러엔젤','블루페이스엔젤','옐로우탱','부채제비활치','쏠배감펭','빅밸리해마'],
  18:['금붕어','유금','진주린','오란다','코메트','긴날개비단잉어','소형 담수어'],
  2:['샌드타이거샤크','얼룩매가오리','카우노즈레이','흑가오리','전갱이','정어리','지브라상어','목탁수구리','백기흉상어','흑기흉상어','부채가오리','범무늬소녀가오리','자이언트그루퍼','골든트레발리','노랑꼬리전갱이','라운드폼파노','블루마오마오','황지느러미쥐돔','험프헤드레스'],
  11:['매부리바다거북','푸른바다거북','수염상어','노랑가오리','빨판상어','벤자리','험프헤드레스','전갱이'],
  6:['훔볼트펭귄'],
  4:['해파리','보름달물해파리']
}
// Scientific names, only where the identification is certain.
export const latin={
  말레이가비알:'Tomistoma schlegelii',벨루가:'Delphinapterus leucas',훔볼트펭귄:'Spheniscus humboldti',
  캘리포니아바다사자:'Zalophus californianus',참물범:'Phoca vitulina',작은발톱수달:'Aonyx cinereus',
  카피바라:'Hydrochoerus hydrochaeris',푸른바다거북:'Chelonia mydas',매부리바다거북:'Eretmochelys imbricata',
  샌드타이거샤크:'Carcharias taurus',지브라상어:'Stegostoma tigrinum',얼룩매가오리:'Aetobatus narinari',
  카우노즈레이:'Rhinoptera bonasus',시베리아철갑상어:'Acipenser baerii',잉어:'Cyprinus carpio',
  산천어:'Oncorhynchus masou masou',무지개송어:'Oncorhynchus mykiss',디스커스:'Symphysodon spp.',
  붉은배피라냐:'Pygocentrus nattereri',체리바브:'Puntius titteya',플래티:'Xiphophorus maculatus',
  카디널테트라:'Paracheirodon axelrodi',엔젤피쉬:'Pterophyllum scalare',전기뱀장어:'Electrophorus electricus',
  실버아로와나:'Osteoglossum bicirrhosum',피라루크:'Arapaima gigas',블랙파쿠:'Colossoma macropomum',
  알비노자이언트구라미:'Osphronemus goramy',서아프리카폐어:'Protopterus annectens',
  나일틸라피아:'Oreochromis niloticus',유리메기:'Kryptopterus vitreolus',금붕어:'Carassius auratus',
  흰동가리:'Amphiprion ocellaris',블루탱:'Paracanthurus hepatus',옐로우탱:'Zebrasoma flavescens',
  가시복:'Diodon holocanthus',쏠배감펭:'Pterois volitans',빅밸리해마:'Hippocampus abdominalis',
  엠퍼러엔젤:'Pomacanthus imperator',대왕곰치:'Gymnothorax javanicus',두툽상어:'Scyliorhinus torazame',
  참돔:'Pagrus major',감성돔:'Acanthopagrus schlegelii',돌돔:'Oplegnathus fasciatus',범돔:'Oplegnathus punctatus',
  숭어:'Mugil cephalus',보름달물해파리:'Aurelia aurita',스톤피쉬:'Synanceia verrucosa',가물치:'Channa argus',
  은어:'Plecoglossus altivelis',빨판상어:'Echeneis naucrates',정어리:'Sardinops melanostictus',
  샛줄멸:'Spratelloides gracilis',용치놀래기:'Halichoeres poecilopterus',문절망둑:'Acanthogobius flavimanus',
  별불가사리:'Asterias amurensis',멍게:'Halocynthia roretzi',군소:'Aplysia kurodai',키조개:'Atrina pectinata',
  골든트레발리:'Gnathanodon speciosus',리본장어:'Rhinomuraena quaesita',클라키클라운:'Amphiprion clarkii',
  토마토흰동가리:'Amphiprion frenatus',파자마카디널피시:'Sphaeramia nematoptera',방가이카디널피시:'Pterapogon kauderni',
  레오폴디가오리:'Potamotrygon leopoldi',모토로담수가오리:'Potamotrygon motoro',광대칼고기:'Chitala ornata',
  붉은꼬리메기:'Phractocephalus hemioliopterus',크라운로치:'Chromobotia macracanthus',
  타이거쇼벨노즈:'Pseudoplatystoma fasciatum',엑스레이테트라:'Pristella maxillaris',러미노즈테트라:'Hemigrammus bleheri',
  자리돔:'Chromis notata',청줄청소놀래기:'Labroides dimidiatus'
}
const where={}
for(const [room,names] of Object.entries(roomSpecies))for(const name of names)(where[name]??=[]).push(+room)
export const tanksOf=name=>where[name]??[]
export const allSpecies=Object.keys(where).sort((a,b)=>a.localeCompare(b,'ko'))
export function search(query){
  const q=query.trim().toLowerCase()
  if(!q)return []
  return allSpecies.filter(n=>n.includes(q)||latin[n]?.toLowerCase().includes(q)).slice(0,24)
}
