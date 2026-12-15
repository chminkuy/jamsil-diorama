// Species label -> English Wikipedia article. The photo and its link are read at
// runtime from the public page summary API, so nothing is copied into this site.
const titles={
 "말레이가비알":"False gharial",
 "참돔":"Pagrus major","감성돔":"Acanthopagrus schlegelii","돌돔":"Oplegnathus fasciatus","범돔":"Microcanthus strigatus",
 "숭어":"Mugil cephalus","샛줄멸":"Spratelloides gracilis","용치놀래기":"Parajulis","문절망둑":"Acanthogobius flavimanus",
 "무지개송어":"Rainbow trout","강준치":"Chanodichthys erythropterus","흑점피라냐":"Pygocentrus cariba",
 "체리바브":"Cherry barb","플래티":"Southern platyfish","로얄광대칼고기":"Chitala blanci",
 "대왕곰치":"Giant moray","룩다운":"Lookdown","방가이카디널피시":"Banggai cardinalfish","파자마카디널피시":"Pajama cardinalfish",
 "흰동가리":"Ocellaris clownfish","블루탱":"Paracanthurus","나비고기":"Threadfin butterflyfish",
 "옐로우탱":"Yellow tang","정어리":"Sardinops","전갱이":"Japanese jack mackerel",
 "샌드타이거샤크":"Sand tiger shark","얼룩매가오리":"Spotted eagle ray","카우노즈레이":"Cownose ray",
 "흑가오리":"Broad stingray","해파리":"Jellyfish","보름달물해파리":"Aurelia aurita",
 "벨루가":"Beluga whale","훔볼트펭귄":"Humboldt penguin","매부리바다거북":"Hawksbill sea turtle",
 "산천어":"Oncorhynchus masou","잉어":"Common carp","시베리아철갑상어":"Siberian sturgeon",
 "혈앵무":"Blood parrot cichlid","붉은배피라냐":"Red-bellied piranha","디스커스":"Discus (fish)",
 "카디널테트라":"Cardinal tetra","전기뱀장어":"Electric eel","아프리카시클리드":"Pseudotropheus",
 "피라루크":"Arapaima gigas","붉은꼬리메기":"Redtail catfish","실버아로와나":"Silver arowana",
 "모토로담수가오리":"Ocellate river stingray","참물범":"Spotted seal","캘리포니아바다사자":"California sea lion",
 "험프헤드레스":"Humphead wrasse","흰점얼룩상어":"Whitespotted bamboo shark","복어":"Takifugu rubripes",
 "블랙파쿠":"Tambaqui","지브라상어":"Zebra shark","목탁수구리":"Rhina ancylostomus",
 "작은발톱수달":"Asian small-clawed otter","카피바라":"Capybara","금붕어":"Goldfish",
 "청줄청소놀래기":"Bluestreak cleaner wrasse","자리돔":"Chromis notata","백기흉상어":"Whitetip reef shark",
 "흑기흉상어":"Blacktip reef shark","부채가오리":"Yellow-spotted fanray","범무늬소녀가오리":"Leopard whipray",
 "자이언트그루퍼":"Giant grouper","골든트레발리":"Golden trevally","노랑꼬리전갱이":"Yellowtail amberjack",
 "라운드폼파노":"Trachinotus blochii","블루마오마오":"Blue maomao","황지느러미쥐돔":"Acanthurus xanthopterus",
 "황금쏘가리":"Golden mandarin fish","가물치":"Northern snakehead","향어":"Mirror carp",
 "차이니즈알지이터":"Gyrinocheilus aymonieri","프론토사":"Cyphotilapia frontosa","엔젤피쉬":"Pterophyllum scalare",
 "러미노즈테트라":"Rummy-nose tetra","유리메기":"Kryptopterus vitreolus","엑스레이테트라":"Pristella maxillaris",
 "레오폴디가오리":"Xingu River ray","서아프리카폐어":"West African lungfish","폴립테루스":"Polypterus",
 "나일틸라피아":"Nile tilapia","자이언트팡가시우스":"Giant pangasius","광대칼고기":"Clown featherback",
 "알비노자이언트구라미":"Giant gourami","타이거쇼벨노즈":"Pseudoplatystoma tigrinum","초록점메티니스":"Metynnis lippincottianus",
 "실버달러":"Metynnis argenteus","크라운로치":"Clown loach","비파":"Pterygoplichthys pardalis",
 "마이다스시클리드":"Amphilophus citrinellus","리본장어":"Ribbon eel","주황흰동가리":"Orange clownfish",
 "클라키클라운":"Clark's anemonefish","금줄얼게비늘":"Ostorhinchus cyanosoma","퍼플고비":"Elegant firefish",
 "스톤피쉬":"Synanceia verrucosa","푸른바다거북":"Green sea turtle","빨판상어":"Live sharksucker",
 "쥐돔":"Prionurus scalprum","은어":"File:Sweetfish, Plecoglossus altivelis.jpg",
 "벤자리":"Parapristipoma","수염상어":"Nurse shark","노랑가오리":"Red stingray",
 "두툽상어":"Cloudy catshark","별불가사리":"Patiria pectinifera","거미불가사리":"Brittle star",
 "돌기해삼":"Apostichopus japonicus","멍게":"Sea pineapple","키조개":"Atrina pectinata",
 "군소":"Aplysia kurodai","가시복":"Long-spine porcupinefish","골든푸퍼":"Arothron meleagris",
 "보라양쥐돔":"Zebrasoma xanthurum","여우독가시치":"Foxface rabbitfish","바드스파인풋":"Siganus doliatus",
 "토마토흰동가리":"Tomato clownfish","룰나비고기":"Sunburst butterflyfish","피라미드나비고기":"Pyramid butterflyfish",
 "엠퍼러엔젤":"Emperor angelfish","블루페이스엔젤":"Pomacanthus xanthometopon","부채제비활치":"Platax teira",
 "빅밸리해마":"Big-belly seahorse","쏠배감펭":"Luna lionfish","유금":"Ryukin",
 "진주린":"Pearlscale","오란다":"Oranda","코메트":"Comet (goldfish)",
 "긴날개비단잉어":"Butterfly koi",
}
const cache=new Map()
export function photo(label){
  const title=titles[label]
  if(!title)return Promise.resolve(null)
  // A few articles have no lead image; those name a Wikimedia Commons file instead.
  if(title.startsWith('File:')){
    const file=encodeURIComponent(title.slice(5).replace(/ /g,'_'))
    return Promise.resolve({src:'https://commons.wikimedia.org/wiki/Special:FilePath/'+file+'?width=330',page:'https://commons.wikimedia.org/wiki/File:'+file})
  }
  if(!cache.has(title))cache.set(title,fetch('https://en.wikipedia.org/api/rest_v1/page/summary/'+encodeURIComponent(title.replace(/ /g,'_')))
    .then(r=>r.ok?r.json():null)
    .then(d=>d&&d.thumbnail?{src:d.thumbnail.source,page:d.content_urls?.desktop?.page||'https://en.wikipedia.org/wiki/'+encodeURIComponent(title)}:null)
    .catch(()=>{cache.delete(title);return null}))
  return cache.get(title)
}
