import {icon} from './icons.js?v=r49'
import {visitorPlan} from './visitorplan.js?v=r49'
import {booklet} from './booklet.js?v=r49'
import {photo} from './aqua-photos.js?v=r49'
import {latin,tanksOf,search} from './aqua-species.js?v=r49'
// Stop IDs are stable across floors. 16 and 19 share tanks with 2 and 10.
// The dots are positioned relative to the public exhibition plan, not to scale.
const route=[
 [0,1,'입구',6,738,554,'롯데월드몰 지하 1층에서 출발합니다. 강에서 바다로, 지하 2층을 거쳐 다시 입구와 같은 층으로 돌아오는 코스입니다.'],
 [7,1,'네이처존',14,850,503,'진행 방향 오른쪽에는 철갑상어와 산천어가 헤엄치는 긴 수조가 있습니다. 왼쪽 큰 수조에서 무지개송어의 분홍 띠와 강준치의 위로 향한 입을 찾아보세요.'],
 [8,1,'라이프존',15,868,399,'왼쪽 수초 수조에서 테트라 무리를 찾고 목재 전시창의 엔젤피쉬를 살펴보세요. 오른쪽 큰 수조에는 피라냐와 시클리드가 있습니다.'],
 [21,1,'말레이가비알 악어 수조',14,801,321,'라이프존의 통유리 수조입니다. 나뭇잎 아래 바위턱과 앞쪽 물에서 말레이가비알을 찾아보세요. 2018년 공개 당시 두 마리를 기준으로 재구성했습니다.'],
 [9,1,'열대우림의 강',16,707,357,'유리 너머로 아마존강의 대형 민물고기가 지나갑니다. 바닥의 표시를 따라 걸으며 수면과 모래 바닥을 번갈아 보세요.'],
 [12,1,'작은발톱수달',14,554,460,'담수존의 물가입니다. 물속에서 몸을 비트는 모습과 뭍에서 앞발을 쓰는 모습을 살펴보세요.'],
 [10,1,'바다사자와 물범',14,403,356,'바위와 수면이 만나는 지점입니다. 바다사자의 앞지느러미와 물범의 뒷지느러미가 어떻게 다른지 살펴보세요.'],
 [16,1,'디 오션 상부',13,240,380,'지하 두 층에 걸친 메인수조의 윗부분입니다. 가오리의 등 무늬를 위에서 본 뒤 아래층에서 배 쪽과 비교해 보세요.'],
 [5,1,'벨루가존',15,76,390,'디 오션 옆 흰고래 수조입니다. 둥근 이마를 움직이며 내는 소리와 표정을 살펴보세요. 실제 관람 가능 여부는 현장 안내를 확인해 주세요.'],
 [13,1,'카피바라존',13,160,269,'물가를 걸어 다니는 카피바라의 얼굴을 보세요. 눈과 코, 귀가 머리 위쪽에 모여 있어 물 밖으로 살짝 내놓을 수 있습니다.'],
 [14,1,'플레이오션',12,176,98,'위쪽에는 샛줄멸, 왼쪽에는 돌돔, 오른쪽에는 범돔이 헤엄쳐요. 모래 위에서는 두툽상어와 별불가사리를 찾아보세요. 연안 어류 8종은 디오라마 관찰용으로 추가했어요.'],
 [1,1,'산호초 가든',14,99,190,'얕은 바다의 산호와 바위 사이를 작은 물고기가 누빕니다. 이곳을 지나 지하 2층 플레이존으로 내려갑니다.'],
 [17,2,'플레이존',9,75,197,'계단 아래의 체험 공간입니다. 테이블과 만들기 코너를 지나 해양 갤러리로 이동합니다.'],
 [15,2,'해양 갤러리',12,175,241,'작은 수조가 이어지는 전시실입니다. 가시복과 골든푸퍼, 여러 쥐돔과 나비고기, 엔젤피시, 해마와 쏠배감펭을 찾아보세요. 다음 구간은 해양동물병원 체험 공간을 지나 만나는 물빛정원입니다.'],
 [18,2,'물빛정원',24,347,197,'2026년 7월 16일에 문을 연 아쿠아 갤러리입니다. 둥근 문을 지나 빛나는 원통형 수조와 작은 민물고기, 꽃 장식 사이를 걷습니다.'],
 [2,2,'디 오션',18,411,443,'카페 디오션 앞의 대형 관람창입니다. 가로 25m의 메인수조에서 바위 아치 주변을 맴도는 물고기 떼를 찾아보세요.'],
 [3,2,'오션터널',22,315,548,'메인수조 옆을 지나는 수중터널입니다. 관람 시간을 줄이기 위해 통로를 짧게 만들었습니다. 위를 향하면 가오리의 밝은 배가 보입니다.'],
 [19,2,'바다사자 수중',13,613,530,'위에서 봤던 수조를 물속 눈높이로 다시 봅니다. 물속에서 몸을 뒤집거나 방향을 바꾸는 모습을 따라가 보세요.'],
 [11,2,'바다거북존',14,796,519,'석상 주위를 헤엄치는 바다거북과 물고기를 만나는 곳입니다. 이어지는 층간 통로를 따라 지하 1층으로 올라갑니다.'],
 [6,1,'극지방존',14,309,520,'다시 지하 1층입니다. 바위 위의 둥지와 물속이 한눈에 들어오는 곳에서 훔볼트펭귄을 관찰해 보세요.'],
 [20,1,'포토존과 기프트샵',9,449,570,'펭귄 전시장을 나와 포토존과 아쿠아숍을 지나면 출구입니다. 도시로 돌아가거나 층별 지도를 열어 다시 볼 장소를 고르세요.']
]
const archive=[4,2,'옛 해파리 갤러리',14,0,0,'이전 관람 안내도에 소개된 해파리 전시를 별도로 재구성했습니다. 현재 관람 코스에서는 이 구간의 물빛정원을 둘러봅니다.']
export const itinerary=route.map(r=>r[0])
export const stops=[]
for(const [i,f,title,sec] of [...route,archive])stops[i]=[(i===4?'기록':'B'+f)+' · '+title,'fish',sec]
const notes={
 말레이가비알:'Tomistoma schlegelii · 동남아시아의 민물에 사는 악어예요. 길고 가느다란 주둥이 끝의 콧구멍, 눈 위로 솟은 부분과 꼬리까지 이어지는 단단한 비늘을 살펴보세요.',
 무지개송어:'은빛 옆구리를 따라 분홍빛 띠가 이어지고 등 쪽에는 작은 검은 점이 흩어져 있어요.',
 강준치:'길쭉한 몸에 아래턱이 위로 솟아 있습니다. 수면을 향해 벌어지는 입을 살펴보세요.',
 흑점피라냐:'붉은 배 위로 아가미 바로 뒤에 커다란 검은 반점이 있어요. 붉은배피라냐와 비교해 보세요.',
 체리바브:'작은 몸의 옆줄을 따라 어두운 띠가 이어집니다. 수컷은 번식기에 붉은빛이 짙어져요.',
 플래티:'암컷이 새끼를 낳는 민물고기예요. 꼬리자루에 검은 얼룩이 있는 품종을 표현했습니다.',
 로얄광대칼고기:'몸 아래쪽의 긴 지느러미를 물결처럼 움직여요. 꼬리 쪽의 가는 줄무늬를 광대칼고기의 둥근 점과 비교해 보세요.',
 대왕곰치:'비늘이 없는 긴 몸에 얼룩무늬가 있어요. 입을 벌렸다 닫으며 아가미로 물을 보냅니다.',
 룩다운:'가파른 이마와 은빛 옆구리가 특징입니다. 방향을 틀 때 몸이 얼마나 납작한지 관찰해 보세요.',
 방가이카디널피시:'검은 세로띠와 작은 흰 점을 찾아보세요. 등지느러미가 두 갈래로 나뉘고 꼬리가 깊이 갈라져 있어요.',
 파자마카디널피시:'붉은 눈과 몸 가운데의 검은 띠, 뒤쪽의 붉은 물방울무늬가 특징이에요.',
 혈앵무:'주황빛 몸통이 둥글고 입이 앵무새 부리처럼 오므라져 있어요. 여러 시클리드를 교배해 만든 관상어예요.',
 시베리아철갑상어:'머리 앞쪽이 길게 뻗어 있고 등과 옆구리에는 단단한 뼈판이 줄지어 있어요. 입은 주둥이 아래에 있어요.',
 잉어:'입가에 짧은 수염이 있어요. 바닥을 헤집으며 작은 생물과 식물 조각을 찾아 먹습니다.',
 산천어:'차갑고 맑은 물에 사는 연어과 물고기입니다. 옆구리에 짙고 큰 타원형 무늬가 있어요.',
 붉은배피라냐:'은빛 비늘 아래 붉은 배가 보여요. 남아메리카의 강에서 살며 위아래 이빨이 서로 꼭 맞물립니다.',
 시클리드:'다양한 색과 무늬를 지닌 민물고기 무리입니다. 일부 종은 알을 입 안에 품고 보호해요.',
 전기뱀장어:'몸이 길고 꼬리 쪽에 전기를 만드는 기관이 있습니다. 약한 전기 신호로 물속 주변을 감지해요.',
 카디널테트라:'파란 줄 아래로 선명한 붉은 띠가 길게 이어집니다. 작은 무리가 함께 방향을 바꾸는 모습을 보세요.',
 디스커스:'옆에서 보면 원반처럼 둥글지만 앞에서 보면 납작합니다. 아마존강 유역에 사는 시클리드예요.',
 파쿠:'아마존강 유역의 물고기입니다. 튼튼한 이빨로 물에 떨어진 열매와 씨앗을 부숴 먹습니다.',
 지브라상어:'어릴 때 몸에 있던 줄무늬가 자라면서 검은 점으로 바뀝니다. 몸 뒤로 유난히 긴 꼬리가 이어져요.',
 목탁수구리:'앞은 넓고 납작한 가오리 모양인데 꼬리 쪽은 상어를 닮았습니다. 눈과 어깨 뒤쪽에 돋은 돌기를 살펴보세요.',
 피라루크:'아마존강 유역의 커다란 민물고기예요. 공기를 마시려고 수면 위로 입을 내밀고 꼬리 쪽 비늘에는 붉은빛이 돕니다.',
 붉은꼬리메기:'입 둘레의 긴 수염과 붉은 꼬리지느러미가 특징입니다. 수염으로 주변을 더듬어 먹이를 찾아요.',
 실버아로와나:'입이 위를 향하고 아래턱 끝에는 수염 한 쌍이 있어요. 길고 은빛 나는 몸으로 수면 가까이 헤엄칩니다.',
 모토로담수가오리:'남아메리카의 강에 살아요. 원반처럼 넓은 등 위에 테두리가 짙은 동그라미가 흩어져 있어요.',
 작은발톱수달:'발톱이 짧고 앞발이 섬세해요. 돌 틈을 앞발로 더듬어 게와 조개 같은 먹이를 찾습니다.',
 캘리포니아바다사자:'작은 귓바퀴가 밖으로 보이고 긴 앞지느러미를 저어 나아가요. 뒷지느러미를 앞으로 돌려 땅을 짚을 수도 있어요.',
 참물범:'작은 귀 구멍만 보이고 귓바퀴가 없어요. 물속에서는 뒷지느러미를 좌우로 흔들며 속도를 냅니다.',
 벨루가:'북극해와 주변 바다에 사는 흰고래입니다. 둥근 이마와 등지느러미가 없는 매끄러운 등선을 살펴보세요.',
 카피바라:'남아메리카 물가에 사는 세계에서 가장 큰 설치류입니다. 발가락 사이에 물갈퀴가 있어 헤엄도 잘 쳐요.',
 흰동가리:'주황색 몸을 가로지르는 흰 띠가 보이나요? 말미잘의 촉수 사이에 몸을 숨기며 함께 살아갑니다.',
 블루탱:'푸른 몸에 검은 무늬가 굽어 있고 꼬리는 노란색입니다. 인도양과 태평양의 산호초 근처에 살아요.',
 옐로우탱:'우리말로 노랑양쥐돔이에요. 옆으로 납작한 몸이 레몬처럼 노랗고 입이 앞으로 나와 있어요. 바위에 붙은 조류를 뜯어 먹습니다.',
 흰점얼룩상어:'갈색 몸에 가로띠와 흰 점이 흩어져 있어요. 콧구멍 가까이에 난 짧은 수염으로 먹이를 찾습니다.',
 복어:'천천히 움직이며 작은 지느러미를 재빨리 흔들어요. 위협을 느끼면 물을 삼켜 몸을 부풀리기도 합니다.',
 '소형 담수어':'빛을 받으면 은색으로 반짝이는 작은 민물고기 무리입니다. 전시 사진만으로 종을 구분하기 어려워 한 무리로 표현했습니다.',
 금붕어:'오랜 세월 붕어를 개량해 여러 빛깔과 꼬리 모양이 생겼습니다. 조명에 따라 달라 보이는 비늘 색을 관찰하세요.',
 샌드타이거샤크:'입을 다물어도 날카롭고 긴 이빨이 보입니다. 공기를 삼켜 부력을 조절하는 상어예요.',
 흑가오리:'넓고 어두운 등과 길게 뻗은 꼬리를 찾아보세요. 몸은 넓은 가슴지느러미와 이어져 있어요.',
 카우노즈레이:'머리 앞쪽이 소의 코처럼 두 갈래로 나뉘어요. 양쪽 지느러미를 크게 펄럭이며 무리 지어 헤엄칩니다.',
 얼룩매가오리:'어두운 등에 흰 점들이 별처럼 흩어져 있고 긴 꼬리가 달려 있습니다. 가슴지느러미 끝이 날개처럼 뾰족해요.',
 정어리:'작은 은빛 물고기들이 한꺼번에 방향을 바꿔요. 바닷속을 무리 지어 이동하며 플랑크톤을 먹습니다.',
 매부리바다거북:'부리 끝이 매처럼 아래로 휘었어요. 좁은 산호 틈에 입을 넣어 해면동물 등을 먹습니다.',
 험프헤드레스:'우리말로 큰양놀래기, 나폴레옹피시라고도 해요. 자라면서 튀어나오는 이마와 두툼한 입술이 눈에 띕니다.',
 전갱이:'은빛 옆구리와 깊게 갈라진 꼬리가 특징입니다. 몸 옆줄의 뒤쪽을 따라 단단한 비늘이 나 있어요.',
 훔볼트펭귄:'남아메리카의 페루와 칠레 해안에 살아요. 가슴을 가로지르는 검은 띠 하나와 눈가의 분홍빛 피부를 찾아보세요.',
 보름달물해파리:'우산 안쪽에 말발굽 모양의 생식샘 네 개가 비칩니다. 우산을 오므렸다 펴며 물을 밀어내요.'
}
notes.나비고기='옆으로 납작하고 무늬가 화려해요. 작은 입을 앞으로 내밀어 바위나 산호 틈에서 먹이를 찾습니다.'
notes.해파리='물고기와 달리 뼈가 없고 몸의 대부분이 물로 이루어져 있어요. 우산 아래로 길게 늘어진 촉수를 관찰하세요.'
notes.아프리카시클리드=notes.시클리드;notes.블랙파쿠=notes.파쿠;delete notes.시클리드;delete notes.파쿠
Object.assign(notes,{
 // 네이처존
 황금쏘가리:'쏘가리의 노란 변이 개체로 천연기념물입니다. 바위 틈에 숨어 있다가 큰 입으로 작은 물고기를 덮칩니다.',
 가물치:'뱀처럼 긴 몸에 얼룩무늬가 있어요. 아가미 위의 보조 호흡 기관으로 수면의 공기도 마실 수 있습니다.',
 향어:'잉어를 개량한 품종으로 비늘이 몇 줄만 남아 있어요. 매끈한 옆구리에 드문드문 큰 비늘이 보입니다.',
 은어:'맑은 강에 살며 돌에 붙은 이끼를 긁어 먹어요. 수박 같은 향이 난다고 해서 이름이 붙었다는 이야기도 있어요.',
 차이니즈알지이터:'입이 빨판처럼 생겨 유리나 돌에 붙어 이끼를 먹습니다. 수조 벽에 붙은 모습을 찾아보세요.',
 // 라이프존
 프론토사:'탕가니카호에 사는 시클리드로 이마가 혹처럼 솟아 있어요. 파란 몸에 검은 세로띠가 여섯 줄 안팎 있습니다.',
 엔젤피쉬:'세모꼴 몸에 길게 뻗은 지느러미가 특징이에요. 수초 사이를 천천히 미끄러지듯 움직입니다.',
 러미노즈테트라:'머리가 빨갛고 꼬리에 흑백 줄무늬가 있어요. 무리 지어 같은 방향으로 헤엄칩니다.',
 유리메기:'몸이 투명해 뼈와 내장이 비쳐 보여요. 머리를 위로 약간 든 채 제자리에 떠 있곤 합니다.',
 엑스레이테트라:'몸이 반투명해 뼈대가 비쳐 보여요. 등지느러미와 뒷지느러미의 노랑·검정·흰 무늬를 찾아보세요.',
 레오폴디가오리:'검은 원반에 흰 점이 흩어진 남아메리카 민물가오리예요. 꼬리에 독가시가 있어 바닥에 납작 엎드려 지냅니다.',
 서아프리카폐어:'아가미와 함께 폐로 숨을 쉬어요. 물이 마르면 진흙 속에서 점액 고치를 만들어 견딥니다.',
 폴립테루스:'등에 작은 돛 같은 지느러미가 줄지어 있어요. 오래된 무리의 물고기로 공기를 들이마실 수도 있습니다.',
 나일틸라피아:'아프리카가 고향인 물고기로 꼬리에 세로 줄무늬가 있어요. 암컷이 알과 새끼를 입에 품어 지킵니다.',
 // 열대우림의 강
 자이언트팡가시우스:'메콩강에 사는 큰 메기예요. 어릴 때는 수염이 있지만 다 자라면 거의 사라지고 이빨도 없어집니다.',
 광대칼고기:'칼처럼 납작한 몸 뒤쪽에 검은 테두리 점이 줄지어 있어요. 긴 뒷지느러미를 물결치며 앞뒤로 움직입니다.',
 알비노자이언트구라미:'색소가 적어 몸이 분홍빛을 띠는 대형 구라미예요. 수면의 공기를 마시는 보조 호흡 기관이 있습니다.',
 타이거쇼벨노즈:'삽처럼 납작한 주둥이와 호랑이 같은 줄무늬가 있는 메기예요. 긴 수염으로 바닥의 먹이를 찾습니다.',
 초록점메티니스:'원반처럼 둥근 은빛 몸에 작은 점이 흩어져 있어요. 피라냐와 가까운 무리지만 주로 식물을 먹습니다.',
 실버달러:'은화처럼 둥글고 납작한 몸이 무리 지어 반짝여요. 수초와 열매를 즐겨 먹는 초식성 물고기입니다.',
 크라운로치:'주황 몸에 굵은 검은 띠 세 줄이 있어요. 바닥을 뒤지며 놀라면 짧게 딸깍 소리를 내기도 합니다.',
 비파:'입이 빨판처럼 생긴 갑옷메기예요. 유리나 바위에 붙어 이끼를 긁어 먹고 몸은 단단한 판으로 덮여 있습니다.',
 마이다스시클리드:'주황빛 몸에 이마가 혹처럼 솟아 있어요. 중앙아메리카의 호수에 살며 자기 영역을 지킵니다.',
 // 바다사자 옆 산호 수조
 리본장어:'아주 가느다란 몸에 콧구멍이 꽃잎처럼 펼쳐져 있어요. 어릴 때는 검고 자라며 파랑과 노랑으로 변합니다.',
 주황흰동가리:'주황 몸에 흰 띠 세 줄이 있고 띠 테두리가 검어요. 말미잘 촉수 사이를 오가며 지냅니다.',
 클라키클라운:'검은빛이 도는 몸에 흰 띠 세 줄과 노란 지느러미가 있어요. 여러 종의 말미잘과 함께 살 수 있습니다.',
 금줄얼게비늘:'노란 몸에 가는 금빛 줄이 있는 작은 동갈돔이에요. 수컷이 알을 입에 물어 보호합니다.',
 퍼플고비:'흰 머리에서 보라색 꼬리로 색이 바뀌어요. 위험하면 모래 굴로 재빨리 숨습니다.',
 스톤피쉬:'울퉁불퉁한 몸이 바위와 똑같아 찾기 어려워요. 등가시에 강한 독이 있는 물고기입니다.',
 // 산호초 가든
 청줄청소놀래기:'검은 줄이 있는 작은 놀래기예요. 큰 물고기 몸에 붙은 기생충을 떼어 먹는 청소부입니다.',
 자리돔:'손가락만 한 작은 물고기가 무리 지어 바위 위를 맴돌아요. 제주 바다에서도 흔히 볼 수 있습니다.',
 쥐돔:'꼬리자루에 칼날 같은 검은 골판이 줄지어 있어요. 바위의 해조류를 뜯어 먹습니다.',
 // 디 오션
 백기흉상어:'등지느러미와 꼬리 끝이 하얘요. 낮에는 바닥이나 동굴에서 쉬고 밤에 사냥합니다.',
 흑기흉상어:'지느러미 끝이 검게 물든 상어예요. 얕은 산호초 주변을 빠르게 돌아다닙니다.',
 부채가오리:'원반이 둥글고 등에 노란 점이 흩어져 있어요. 꼬리 쪽에 작은 등지느러미 두 개가 있습니다.',
 범무늬소녀가오리:'등에 표범 같은 고리 무늬가 있는 가오리예요. 채찍처럼 가늘고 긴 꼬리가 달려 있습니다.',
 자이언트그루퍼:'산호초에 사는 가장 큰 물고기 가운데 하나예요. 큰 입을 벌려 먹이를 물과 함께 빨아들입니다.',
 골든트레발리:'노란 몸에 검은 띠가 있는 전갱이 무리예요. 어릴 때는 큰 물고기 곁을 따라다니는 습성이 있습니다.',
 노랑꼬리전갱이:'은빛 몸에 노란 줄과 노란 꼬리가 있어요. 우리 바다의 부시리와 같은 종으로 빠르게 헤엄칩니다.',
 라운드폼파노:'은빛 몸이 둥글고 지느러미가 길게 뻗어 있어요. 모래 바닥 근처에서 조개와 갑각류를 먹습니다.',
 블루마오마오:'선명한 파란 몸으로 물속 중층에서 무리 지어 다녀요. 플랑크톤을 먹는 물고기입니다.',
 황지느러미쥐돔:'짙은 갈색 몸에 가슴지느러미 끝이 노래요. 꼬리자루에 날카로운 가시가 숨어 있습니다.',
 // 바다거북존
 푸른바다거북:'몸속 지방이 초록빛이라 이름이 붙었어요. 다 자라면 주로 해초와 해조류를 먹습니다.',
 빨판상어:'머리 위의 빨판으로 큰 물고기나 거북에 붙어 다녀요. 상어가 아니라 농어 무리의 물고기입니다.',
 벤자리:'어릴 때는 몸에 갈색 세로줄이 뚜렷하고 자라면 흐려져요. 우리 남해안에서도 잡히는 물고기입니다.',
 수염상어:'입 앞의 짧은 수염 한 쌍으로 바닥을 더듬어요. 낮에는 바닥에 엎드려 쉬는 온순한 상어입니다.',
 노랑가오리:'배 쪽 가장자리가 노란빛을 띠어요. 우리 연안 모래 바닥에 사는 가오리입니다.',
 // 플레이오션
 참돔:'분홍빛 몸의 눈 위와 등 쪽에 작은 푸른 점이 흩어져 있어요. 가까이에서 점무늬를 찾아보세요.',
 돌돔:'은회색 몸에 등에서 배까지 검은 띠가 이어져요. 반대편 범돔과 줄무늬 방향을 비교해 보세요.',
 감성돔:'등은 짙은 회색이고 배로 갈수록 은빛이 밝아져요. 참돔 뒤쪽에서 느리게 도는 무리를 찾아보세요.',
 범돔:'노란 몸에 검은 띠가 비스듬히 길게 이어져요. 수조 오른쪽에 모여 헤엄칩니다.',
 숭어:'길쭉한 몸과 두 개로 나뉜 등지느러미가 특징이에요. 샛줄멸 아래쪽에서 은빛 옆구리를 관찰해 보세요.',
 샛줄멸:'아가미 뒤에서 꼬리 방향으로 밝은 은백색 띠가 뻗어 있어요. 수조 위쪽의 작은 무리를 따라가 보세요.',
 용치놀래기:'청록색 등과 황록색 배를 가진 수컷을 표현했어요. 앞쪽에서 방향을 바꿀 때 머리 무늬를 살펴보세요.',
 문절망둑:'눈이 머리 위쪽에 붙어 있는 바닥 물고기예요. 모래 가까이에서 갈색 얼룩무늬를 찾아보세요.',
 두툽상어:'몸에 갈색 얼룩 띠가 있는 작은 상어예요. 덩굴손이 달린 알주머니를 해조류에 감아 낳습니다.',
 별불가사리:'팔이 짧아 오각형 별처럼 보여요. 아래쪽의 관족으로 천천히 기어 다닙니다.',
 거미불가사리:'작은 원반에 가늘고 긴 팔 다섯 개가 붙어 있어요. 팔을 뱀처럼 휘저으며 빠르게 움직입니다.',
 돌기해삼:'등에 뾰족한 돌기가 줄지어 나 있어요. 모래를 삼켜 그 속의 유기물을 걸러 먹습니다.',
 멍게:'울퉁불퉁한 주황빛 껍질에 구멍 두 개가 있어요. 한쪽으로 물을 들이고 다른 쪽으로 내보내며 먹이를 거릅니다.',
 키조개:'삼각형으로 길쭉한 큰 조개예요. 뾰족한 쪽을 모래에 꽂고 넓은 쪽을 위로 내놓고 삽니다.',
 군소:'건드리면 보라색 먹물을 내뿜는 바다 달팽이예요. 머리의 더듬이가 토끼 귀처럼 보입니다.',
 // 해양 갤러리
 가시복:'평소엔 가시가 눕혀져 있다가 몸을 부풀리면 곧게 섭니다. 큰 눈과 단단한 부리 같은 이빨이 보여요.',
 골든푸퍼:'몸 전체가 노란 복어예요. 같은 종 가운데 노랑, 검정, 점박이 등 여러 색이 나타납니다.',
 보라양쥐돔:'짙은 보라색 몸에 꼬리만 노래요. 홍해와 아라비아 바다에 사는 쥐돔입니다.',
 여우독가시치:'뾰족한 주둥이와 노란 몸, 얼굴의 검고 흰 무늬가 여우를 닮았어요. 지느러미 가시에 독이 있습니다.',
 바드스파인풋:'흰 몸에 가는 파란 줄과 굵은 갈색 띠가 있어요. 짝을 지어 다니며 해조류를 먹습니다.',
 토마토흰동가리:'토마토처럼 붉은 몸에 머리 뒤 흰 띠 하나가 있어요. 말미잘 한 곳을 정해 지킵니다.',
 룰나비고기:'노란 몸에 주황빛 비늘 무늬가 촘촘해요. 산호초 사이를 짝지어 다닙니다.',
 피라미드나비고기:'흰 삼각형 무늬가 몸 가운데에 있어요. 무리 지어 물속에 떠서 플랑크톤을 먹습니다.',
 엠퍼러엔젤:'다 자라면 파랑과 노랑 줄무늬가 비스듬히 지나요. 어릴 때는 검은 바탕에 흰 동심원 무늬가 있습니다.',
 블루페이스엔젤:'파란 얼굴에 노란 가면 같은 무늬가 있어요. 몸의 비늘은 노랑 테두리의 그물 무늬입니다.',
 부채제비활치:'몸이 납작하고 지느러미가 위아래로 높이 솟아요. 어릴수록 지느러미가 더 길게 뻗습니다.',
 빅밸리해마:'배가 볼록한 큰 해마예요. 수컷이 배 주머니에 알을 품어 새끼를 낳습니다.',
 쏠배감펭:'부채처럼 펼친 가슴지느러미와 붉은 줄무늬가 화려해요. 등가시에 독이 있습니다.',
 // 물빛정원
 유금:'등이 높이 솟고 꼬리가 넷으로 갈라진 금붕어예요. 짧고 둥근 몸이 특징입니다.',
 진주린:'비늘 하나하나가 진주처럼 볼록 솟아 있어요. 공처럼 둥근 몸으로 천천히 헤엄칩니다.',
 오란다:'머리 위에 혹 같은 육질이 자라는 금붕어예요. 나이가 들수록 혹이 커집니다.',
 코메트:'몸이 길고 꼬리가 혜성처럼 깊게 갈라졌어요. 금붕어 가운데 헤엄이 빠른 편입니다.',
 긴날개비단잉어:'지느러미와 꼬리가 나비 날개처럼 길게 늘어지는 비단잉어예요. 물결에 따라 지느러미가 하늘거립니다.'
})
const $=q=>document.querySelector(q)
export function guide(select,pause,species,follow){
  const panel=$('#guidePanel'),dock=$('#routeDock'),map=$('#floorMap'),book=$('#fieldBook')
  const radar=$('#walkMap'),layers=[null]
  for(const floorNumber of [1,2]){
    const layer=visitorPlan(floorNumber,route,select)
    const {element}=layer
    element.querySelectorAll('button,svg text,svg g[transform]').forEach(e=>e.remove())
    element.removeAttribute('role')
    element.setAttribute('aria-hidden','true');radar.append(element)
    layers.push(layer)
  }
  let lastRoom,lastPart=-1
  function progress(){
    const [room,v]=position()
    if(lastRoom===room&&Math.abs(v-lastPart)<.005)return
    lastRoom=room;lastPart=v
    const n=itinerary.indexOf(room)
    const floorNumber=route[n+(v>.5&&n+1<route.length?1:0)]?.[1]||1
    for(let f=1;f<=2;f++)layers[f].element.hidden=f!==floorNumber
    radar.dataset.floor='B'+floorNumber
    layers[floorNumber].update(room,v)
  }
  radar.onclick=()=>floor(Number(radar.dataset.floor?.slice(1))||1)
  const [prev,next]=[$('#prevStop'),$('#nextStop')]
  let id=0,index=0,position=()=>[id,0]
  const sheet=booklet(()=>floor(index<0?stops[id][0].startsWith('B1')?1:2:route[index][1]))
  function showSheet(fromHost=false){
    pause();hide();sheet.open(fromHost)
  }
  function hide(){
    const visible=!panel.hidden
    panel.hidden=true
    for(const el of [map,book])el.setAttribute('aria-expanded','false')
    return visible
  }
  function head(button,title){
    pause();hide()
    panel.innerHTML='<div class="flyhead"><h2>'+title+'</h2><button aria-label="닫기"></button></div>'
    const x=panel.querySelector('button')
    icon(x,'close');x.onclick=()=>{hide();button.focus({preventScroll:true})}
    button.setAttribute('aria-expanded','true')
    panel.hidden=false
    panel.scrollTop=0
  }
  function opened(i){
    id=i;index=itinerary.indexOf(i)
    hide();prev.disabled=!index;next.disabled=index===route.length-1
    $('#stopNum').textContent=index<0?'별도':String(index+1).padStart(2,'0')+' / '+route.length
    for(const [el,k] of [[prev,-1],[next,1]]){
      const target=route[index<0?itinerary.indexOf(id===4?18:16):index+k]
      el.title=index<0?'관람 길로 돌아가기':target?(k>0?'다음 · ':'이전 · ')+target[2]:''
      el.setAttribute('aria-label',el.title||(k>0?'다음':'이전'))
      if(index<0&&k>0)el.disabled=true
    }
  }
  function row(item){
    const [i,,title]=item,btn=document.createElement('button')
    btn.dataset.room=i;btn.innerHTML='<b>'+(i===4?'옛':itinerary.indexOf(i)+1)+'</b>'+title
    btn.setAttribute('aria-pressed',i===id)
    btn.onclick=()=>select(i)
    return btn
  }
  function floor(f){
    head(map,'층별 관람 지도')
    const items=route.filter(s=>s[1]===f),tabs=document.createElement('div')
    tabs.className='levelTabs'
    for(const n of [1,2]){
      const tab=document.createElement('button')
      tab.textContent='B'+n+'  지하 '+n+'층';tab.setAttribute('aria-pressed',n===f)
      tab.onclick=()=>floor(n);tabs.append(tab)
    }
    panel.append(tabs)
    const plan=visitorPlan(f,route,select)
    const list=document.createElement('div');list.className='routeList'
    for(const item of items)list.append(row(item))
    const paper=document.createElement('button');paper.className='openPaper'
    paper.textContent='공식 관람동선안내 원본';icon(paper,'map')
    paper.onclick=()=>showSheet()
    panel.append(plan.element,paper,list)
    plan.update(...position())
    for(const btn of plan.element.querySelectorAll('button'))btn.setAttribute('aria-pressed',+btn.dataset.waypoint===id)
    const historical=document.createElement('div')
    historical.className='routeList archive'
    if(f===2){historical.append(row(archive));panel.append(historical)}
    panel.insertAdjacentHTML('beforeend','<p class="fine">빨간 점은 걷고 있는 위치입니다. 모형의 관람 순서에 따라 번호를 붙였습니다. 장소를 누르면 바로 이동합니다.</p>')
  }
  // Field-book search across every tank. Picking a result walks to that tank
  // and follows the animal.
  function finder(){
    const box=document.createElement('div'),input=document.createElement('input'),list=document.createElement('div')
    box.className='finder';list.className='routeList found'
    input.type='search';input.placeholder='전체 생물 검색 (예: 상어, 해마, Amphiprion)'
    input.setAttribute('aria-label','생물 검색');input.autocomplete='off'
    input.oninput=()=>{
      list.replaceChildren()
      const hits=search(input.value)
      if(input.value.trim()&&!hits.length)list.textContent='찾는 생물이 없어요.'
      for(const name of hits){
        const rooms=tanksOf(name),room=rooms[0],btn=document.createElement('button')
        const place=route.find(x=>x[0]===room)?.[2]||''
        btn.innerHTML='<b></b><span></span>'
        btn.firstChild.textContent=name
        btn.lastChild.textContent=(latin[name]?latin[name]+' · ':'')+place+(rooms.length>1?' 외 '+(rooms.length-1)+'곳':'')
        btn.onclick=()=>{hide();select(room);follow(name,room)}
        list.append(btn)
      }
    }
    box.append(input,list)
    return box
  }
  function info(highlight,which=id){
    const item=which===4?archive:route[itinerary.indexOf(which)]
    head(book,item[2])
    const names=species(which)
    panel.append(finder())
    panel.insertAdjacentHTML('beforeend','<p class="explain">'+item[6]+'</p>')
    if(!names.length){
      const dest=index===route.length-1?0:index+1
      panel.insertAdjacentHTML('beforeend','<div class="routeList tip"></div>')
      panel.lastChild.append(row(route[dest]))
      return
    }
    const tabs=document.createElement('div'),card=document.createElement('div')
    tabs.className='specimens';card.className='noteCard'
    const zoom=document.createElement('button')
    zoom.id='followAnimal'
    function show(label){
      for(const el of tabs.children)el.setAttribute('aria-pressed',el.textContent===label)
      const where=tanksOf(label).filter(r=>r!==which).map(r=>route.find(x=>x[0]===r)?.[2]).filter(Boolean)
      card.innerHTML='<figure class="specPhoto" hidden></figure><strong>'+label+'</strong>'+(latin[label]?' <i class="sci">'+latin[label]+'</i>':'')+'<p>'+(notes[label]||'')+'</p>'+(where.length?'<p class="also">다른 수조: '+where.join(' · ')+'</p>':'')
      card.dataset.label=label
      zoom.textContent='가까이 보기';icon(zoom,'view')
      zoom.onclick=()=>{hide();follow(label,which)}
      card.append(zoom)
      const frame=card.firstChild
      photo(label).then(p=>{
        if(!p||card.dataset.label!==label||!frame.isConnected)return
        const img=new Image()
        img.alt=label+' 실제 사진';img.decoding='async';img.referrerPolicy='no-referrer'
        img.onload=()=>{frame.hidden=false}
        img.src=p.src
        const cap=document.createElement('figcaption'),a=document.createElement('a')
        a.href=p.page;a.target='_blank';a.rel='noopener noreferrer';a.textContent='사진: 위키백과 · 위키미디어 공용'
        cap.append(a);frame.append(img,cap)
      })
    }
    for(const name of names){
      const b=document.createElement('button')
      b.textContent=name;b.onclick=()=>show(name);tabs.append(b)
    }
    show(highlight||names[0]);panel.append(tabs,card)
    panel.insertAdjacentHTML('beforeend','<p class="fine">관람 자료를 참고한 대표 생물입니다. 작은 생물은 크게 표현했고 수조별 배치와 개체 수는 실제와 다를 수 있습니다.</p>')
  }
  prev.onclick=()=>select(index<0?id===4?18:16:itinerary[index-1])
  next.onclick=()=>select(itinerary[index+1])
  map.onclick=()=>map.getAttribute('aria-expanded')==='true'?hide():floor(index<0?id===4?2:1:route[index][1])
  book.onclick=()=>book.getAttribute('aria-expanded')==='true'?hide():info()
  return {opened,hide,info,showSheet,progress,bind(fn){position=fn},active(value){dock.hidden=!value;hide();sheet.close()}}
}
