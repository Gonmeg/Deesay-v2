// (2026-12-24) ฉากออฟฟิศของหน้า Deesay Office (office.js) · OfficeScene.mount(กล่อง, { img, night, st, say, tv, cat, talk, go }) · หยุดวาดเองเมื่อออกจากหน้า
(()=>{
const K=.098,SITK=.245,MK=.235;
const DIM={prod:[444,800],tt:[430,846],shop:[420,802],mt:[388,820],"in":[368,768],creator:[562,817],acct:[458,793],chat:[466,801],sales:[442,841],tech:[512,833],wh:[393,769],ads:[506,682]};
const BACK={prod:[170,310,0.4],tt:[172,323,0.4],shop:[173,310,0.43],mt:[170,314,0.406],"in":[161,311,.391],ads:[189,308,.481],wh:[161,311,.388],tech:[170,317,.415],sales:[165,308,.409],chat:[175,311,.443],acct:[161,312,.388],creator:[170,318,.418]};
const FS={prod:[164,316,0.5],tt:[173,329,0.5],shop:[175,315,0.48],mt:[165,320,0.5],"in":[158,301,.449],ads:[188,302,.386],wh:[155,299,.468],tech:[164,308,.436],sales:[159,297,.45],chat:[173,301,.436],acct:[153,301,.474],creator:[168,306,.449]};
const WM={"prod-front":[98,183],"prod-backw":[92,182],"tt-front":[100,183],"tt-backw":[97,182],"shop-front":[105,183],"shop-backw":[99,182],"mt-front":[92,183],"mt-backw":[89,182],"in-front":[103,182],"ads-front":[142,180],"wh-front":[100,182],"tech-front":[119,184],"sales-front":[100,182],"chat-front":[113,180],"acct-front":[113,184],"creator-front":[139,185],"in-backw":[99,181],"ads-backw":[142,179],"wh-backw":[106,181],"tech-backw":[119,185],"sales-backw":[97,180],"chat-backw":[112,174],"acct-backw":[112,184],"creator-backw":[137,185]};
// ท่าทาง: [กว้าง, สูง, คอ x, คอ y] จาก pose.py (ภาพเผื่อขอบซ้ายขวา 30)
const PM={"prod-b":[230,310,106,132],"tt-b":[232,323,106,138],"shop-b":[233,310,110,139],"mt-b":[230,314,106,131],"prod-f":[224,316,114,136],"tt-f":[233,329,114,149],"shop-f":[235,315,114,139],"mt-f":[225,320,114,138],"prod-z":[227,300,116,126],"tt-z":[220,300,113,131],"shop-z":[217,300,100,127],"mt-z":[202,300,90,126],"in-b":[221,311,108,139],"tech-b":[230,317,115,146],"ads-b":[249,308,136,137],"creator-b":[230,318,116,166],"sales-b":[225,308,112,141],"chat-b":[235,311,122,139],"wh-b":[221,311,107,139],"acct-b":[221,312,107,140],"in-f":[218,301,100,137],"tech-f":[224,308,100,149],"ads-f":[248,302,100,139],"creator-f":[228,306,100,146],"sales-f":[219,297,100,135],"chat-f":[233,301,100,139],"wh-f":[215,299,100,134],"acct-f":[213,301,100,137],"in-z":[204,300,94,134],"tech-z":[244,300,121,149],"ads-z":[283,300,138,139],"creator-z":[266,300,143,141],"sales-z":[218,300,98,136],"chat-z":[235,300,107,138],"wh-z":[213,300,104,131],"acct-z":[233,300,122,137],"cat":[291,300,140,152]},PADX=30;
// far = นั่งฝั่งไกลของโต๊ะ หันหน้าออกมา: [จุดบนขอบโต๊ะ x, y, ความชัน, กล่องมือ x0, x1, y1]
const P={
 in:{n:'น้องเข้า',chair:[205,332,0],seat:[552,433,'f',1]},
 tech:{n:'น้องช่าง',chair:[345,272,0],seat:[592,412,'f',1]},
 acct:{n:'น้องบัญชี',chair:[305,290,0],seat:[632,397,'f',1],far:[307,260,.476,276,297,264],lab:[278,298]},
 ads:{n:'น้องแอด',chair:[880,267,0],seat:[712,397,'f',0]},
 creator:{n:'น้องครีเอเตอร์',chair:[1135,332,1],seat:[752,412,'f',0]},
 prod:{n:'น้องสินค้า',chair:[1036,290,1],seat:[792,433,'f',0],far:[1036,259,-.476,1046,1066,264],lab:[1050,283]},
 sales:{n:'น้องขาย',chair:[235,577,0],seat:[562,471,'b',0]},
 tt:{n:'น้องติ๊กต็อก',chair:[129,580,1],seat:[606,491,'b',0]},
 shop:{n:'น้องช้อป',chair:[350,642,0],seat:[650,508,'b',0]},
 chat:{n:'น้องแชท',chair:[1097,582,1],seat:[782,471,'b',1]},
 mt:{n:'น้องห้าง',chair:[998,534,1],seat:[694,508,'b',1],far:[998,503,-.476,1008,1028,508],lab:[996,527]},
 wh:{n:'น้องคลัง',chair:[885,642,0],seat:[738,491,'b',1]}};
// ทางเดินจริงบนพื้น คำนวณจากแผนที่ห้องใน floor.js (อ้อมโต๊ะ ตู้ ผนัง)
const GOP={"in":[[205,332],[250,345.4],[262.7,348.1],[270.8,348.9],[280.2,347.9],[288,344],[300,346],[311.2,351.6],[324,359.2],[335.5,366.2],[466.1,448.3],[479,451.3],[516.1,447.6],[531.4,443.7],[542.2,439.4],[552,433]],"tech":[[345,272],[377.8,389.8],[384.4,401.7],[394.3,412.4],[405.6,420],[470.4,444],[484,447.1],[495.8,448.3],[507.1,447.8],[517.2,445],[526.4,439.5],[532.1,433.8],[534.3,429.4],[542.8,424.3],[592,412]],"acct":[[305,288],[314.3,288],[322.2,292.3],[331.2,302.3],[377.6,393.5],[386,404.4],[397.7,415],[409.5,422.2],[466.5,443.8],[480,447.2],[493.1,448.8],[504.8,448.6],[511.2,447.4],[520.3,444.1],[526.1,440.9],[532.1,434.8],[534.3,429.8],[542.3,422.9],[581.7,403.1],[595,399.5],[632,397]],"ads":[[880,277],[892,288],[908.3,389.3],[907.1,402.8],[902.5,416.2],[895,427.5],[873.2,447.3],[861.1,450.9],[822.9,445.1],[813.6,438.6],[810.4,431.4],[801.7,422.9],[762.3,403.1],[749,399.5],[712,397]],"creator":[[1135,336],[1088,346],[1036,354],[884,440.6],[871,445.4],[856.5,448.3],[842.7,448.4],[822.9,445.2],[813.6,438.6],[808,426],[752,412]],"prod":[[1036,288],[1024.8,288],[1015.4,293.3],[880.6,446.7],[869,451.3],[827.9,447.5],[812.6,443.7],[801.8,439.4],[792,433]],"sales":[[238,579],[289.3,595.8],[302.1,594.6],[332,578],[376,554],[376,550.1],[380.2,545.4],[385.9,541.4],[396.3,535.1],[484,488],[562,471]],"tt":[[129,580],[178.5,548.6],[193.5,538],[204.2,529.8],[216,520],[242.7,514.4],[256.3,510.8],[270.5,506.2],[283.6,501.1],[308,490],[521,484.6],[535,484.7],[552.9,485.5],[566.9,486.6],[606,491]],"shop":[[353,643],[396.8,657.1],[420.3,657.4],[434.1,655.5],[493.3,638],[497.4,629.5],[464.5,547.4],[462,533.9],[462,522.8],[464.4,511.7],[467.6,506.3],[472.5,498.8],[478.4,490.8],[480.6,489.7],[484.5,488.5],[488.3,487.5],[496.2,486],[508,484],[545.3,490.2],[559.1,492.9],[576.6,496.7],[589.8,499.9],[598.2,502.1],[611.5,505],[622.1,506.8],[635.3,508],[650,508]],"chat":[[1096,584],[1072,586],[1054.3,594.9],[1041.3,596.1],[1012,588],[964,556],[906.5,513.6],[895.6,505.9],[883.2,497.6],[872,492],[782,471]],"mt":[[998,532],[984,532],[872,492],[694,508]],"wh":[[888,645],[783.3,576.6],[773.1,567.3],[763,554.4],[756.3,542.3],[738,491]]};
const TRP={"wh":[[888,645],[936,662],[1020,642],[1027.8,637.1],[1033,632.5],[1035.4,629.1],[1038,622.8],[1040,614]],"creator":[[1135,336],[1088,346],[1076,348],[1054.6,340.4],[1044.6,336.7],[1036.8,333.8],[1022.6,329.6],[1009.8,325.9],[945,308]],"sales":[[238,579],[281.5,595.5],[294.7,595.9],[303.7,593.1],[314,589.4],[318.8,587.2],[324.1,583.9],[328,580],[376,556],[376,551.1],[380.2,545.8],[385.9,541.6],[396.3,535.1],[484,488],[508,484],[704,580]],"tech":[[345,272],[367.6,387.4],[373.1,399.9],[382,411.7],[392.4,420.6],[612,534],[640,570]],"acct":[[305,288],[314.3,288],[322.2,290.7],[331.2,297],[343.6,312.5],[341.4,320.2],[270.6,343.8],[262.2,346],[258,346]],"prod":[[1036,288],[1028.2,288],[1021.2,290.9],[1012.8,297.6],[1000.2,314.4],[1002.6,322.3],[1036,334],[1044,338],[1069.6,349.2],[1079,350.8],[1086,348]],"shop":[[353,643],[290,597]],"mt":[[998,532],[984,532],[928,538],[910.3,546.9],[897.9,553.4],[860,574],[848.9,625.5],[851,638.1],[855.9,645.9],[866.4,653.2],[881.6,656.8],[895.4,659.3],[907.9,661],[919.1,662],[924.9,662],[932.8,662],[941.2,662],[944,662]],"chat":[[1096,584],[1072,586],[1050.4,595.2],[1037.6,595.2],[1008,582],[998.2,575.1],[987.4,571.2],[978.6,569.9],[965,569.2],[728,582],[704,580]],"tt":[[129,580],[172,572],[284.9,612.6],[301.9,619.5],[314.3,625.1],[328,632],[328,639.8],[329.1,645.2],[330.5,647.8],[334.1,651.1],[340,654],[449,659],[462.9,658],[479.8,654.9],[493.1,650.8],[600,604],[613.7,596.2],[623.2,589.7],[628,585.7],[634.1,578.8],[640,570]]};
const TOUR=[[672,392],[627,386.8],[613.7,389.1],[534.3,428.9],[528,436.2],[528,446],[545,500],[672,552],[799,500],[816,446],[810.4,432],[801.6,423.1],[736.9,393.6],[723.6,389.6],[709.7,387.5],[695.9,387.7],[672,392]];
// ของที่บังคนเดินด้านหลัง: [รูปร่าง, ชั้น, มุมซ้าย, มุมหน้า, มุมขวาของฐาน]
const OCC=[[[[253,232],[281,245],[281,248],[338,273],[338,311],[330,312],[330,282],[303,294],[303,320],[262,318],[253,300]],320,[180,307],[262,342],[335,311]],[[[1088,232],[1058,245],[1058,249],[1004,274],[1004,314],[1013,314],[1013,282],[1041,295],[1041,320],[1080,320],[1088,300]],320,[1009,313],[1081,337],[1162,305]],[[[1050,476],[1021,489],[1021,492],[970,516],[970,555],[978,555],[978,524],[1003,537],[1003,570],[1045,590],[1050,560]],570,[975,553],[1045,591],[1122,552]],[[[209,513],[232,500],[236,489],[246,488],[252,494],[260,489],[260,480],[264,479],[285,490],[285,474],[313,488],[313,491],[366,517],[366,554],[359,554],[359,521],[333,536],[333,570],[320,572],[296,588],[288,588],[268,577],[268,547],[209,520]],570,[213,550],[291,589],[363,553]],[[[720.4,554.4],[747.3,552.4],[749.3,584.6],[754,576.6],[779.5,577.9],[782.9,591.4],[809.8,608.2],[829.9,612.9],[841.3,635],[840,678.7],[814.5,695.5],[702.9,638.4],[702.9,628.3],[720.4,625]],636,[720,634],[815,680],[839,667]],[[[483.8,489.2],[491.9,481.2],[608.2,537.6],[608.2,584.6],[591.4,601.4],[574.6,594.7],[474.4,545.7],[474.4,514.1],[483.8,514.1]],600,[475,547],[570,597],[610,590]],[[[782.9,517.4],[799.7,498.6],[816.5,517.4],[873.6,487.2],[887,510.7],[885.7,530.9],[816.5,565.8],[809.8,572.5],[786.2,567.8]],572,[790,562],[825,567],[886,538]],[[[323.3,577],[375,549],[375,544],[400,558.3],[400,539.3],[428.3,553.3],[428.3,561.7],[440,566.7],[481.7,581.7],[480.7,610],[475,610],[451.7,610],[451.7,632.7],[445,632.7],[436.7,637.3],[410,653.3],[403.3,653.3],[385,640],[385,613.3],[330,586.7],[330,613.3],[324,613.3]],620,[327,613],[407,653],[477,617]],[[[857,578.3],[890.3,563.3],[890.3,543.3],[902,528.3],[913.7,540],[905.3,546.7],[894.7,546.7],[902,561.7],[911.3,556.7],[911.3,545],[933.7,556.7],[933.7,539.3],[962.7,553.3],[962.7,568.3],[969.7,570.7],[987,561.7],[1003,570],[1003,577.3],[1013.7,583.3],[1013.7,613.3],[1008.7,615],[1007,593.3],[983.7,601.7],[983.7,635],[974.7,638.3],[968.7,638.3],[943.7,655],[938.7,655],[919.3,640],[919.3,617.3],[864.7,590],[864.7,614.3],[858.7,614.3]],618,[861,613],[941,654],[1010,617]],[[[51.7,443.3],[306.7,317.3],[315.7,321.7],[315.7,460],[51.7,460]],390,[52,568],[315,445],[315,445]],[[[309,415],[312.7,403.3],[308.3,400],[310.7,388.3],[323.3,386],[335,388.3],[339.3,396.7],[336.7,418.3],[328.3,418.3],[333.3,430],[331.7,450],[322,457.3],[312.7,450],[311.7,430],[316.7,420]],391,[300,453],[322,453],[345,453]],[[[1028.7,321.7],[1037,318.3],[1292,443.3],[1292,460],[1028.7,460]],390,[1029,445],[1029,445],[1292,568]],[[[995.3,400],[1000.3,388.3],[1018.7,391.7],[1025.3,380],[1045.3,378.3],[1043.7,393.3],[1052,410],[1042,418.3],[1042.7,433.3],[1033.7,435],[1037,450],[1024.7,459.3],[1012.7,450],[1012,435],[1002,430],[1002,416.7],[1008.7,408.3]],391,[1000,457],[1025,457],[1050,457]],[[[828.7,267.3],[833.7,266],[892,296.7],[890.7,329.3],[872,337.7],[871.3,293.3]],305,[830,310],[872,337],[892,328]],[[[938.7,690],[945.3,673.3],[950.3,650],[974.7,641.7],[992,636],[1011.3,646.7],[1011.3,665],[1018,671.7],[1018,685],[1024.3,691.7],[1024.3,696.7],[977,720],[938.7,696.7]],700,[939,693],[977,720],[1024,693]],[[[1011.3,673.3],[1015.3,651.7],[1017,633.3],[1033.7,626.7],[1052,635],[1053.7,613.3],[1072,604],[1092.7,615],[1095.3,646.7],[1101,653.3],[1100.3,658.3],[1036,690],[1018.7,676.7]],670,[1010,677],[1036,690],[1100,655]],[[[470,293],[484,286],[484,434],[470,441]],331,[470,441],[672,347],[672,347],1],[[[874,293],[860,286],[860,434],[874,441]],331,[672,347],[672,347],[874,441],1]];
const lnY=(a,b,x)=>a[0]===b[0]?1e9:a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
const OBX=OCC.map(([q])=>[Math.min(...q.map(p=>p[0]))-22,Math.max(...q.map(p=>p[0]))+22]);
const depth=(x,y)=>{let z=y,m=1e9;OCC.forEach(([,oz,L,F,R],i)=>{if(x<OBX[i][0]||x>OBX[i][1])return;if(y>lnY(L,F,x)||y>lnY(F,R,x))z=Math.max(z,oz+1);else m=Math.min(m,oz-1)});return Math.round(Math.min(z,m))};
const ID=Object.keys(P),SP=60,CSP=36,CYC=25.6,CCYC=11,C={ok:'#2FA978',warn:'#EFA92F',bad:'#E5533F',na:'#9AA3AE'};
const BULB=[[660.9, 222.5], [649.4, 232.4], [637.8, 239.4], [626.2, 243.5], [614.7, 244.7], [600.1, 251.7], [588.6, 261.5], [577.0, 268.5], [565.4, 272.6], [553.9, 273.8], [539.3, 280.8], [527.8, 290.6], [516.2, 297.6], [504.6, 301.7], [493.1, 302.9], [683.1, 222.5], [694.6, 232.4], [706.2, 239.4], [717.8, 243.5], [729.3, 244.7], [743.9, 251.7], [755.4, 261.5], [767.0, 268.5], [778.6, 272.6], [790.1, 273.8], [804.7, 280.8], [816.2, 290.6], [827.8, 297.6], [839.4, 301.7], [850.9, 302.9]];
const LED=[[397,121],[397,131],[397,141],[397,151],[397,161],[403,124],[403,144],[403,164]];
const GLOW=[[246,250,70],[384,198,70],[930,198,70],[1100,256,70],[118,500,60],[276,498,65],[392,562,65],[930,562,65],[1062,502,65],[782,592,50],[672,330,150],[905,142,55],[345,175,45],[210,235,45],[900,540,45],[1130,235,45]];
const WIN=[[[99,200],[196,155],[196,228],[99,270]],[[276,112],[370,66],[370,134],[276,182]],[[531,122],[619,164],[619,219],[531,192]],[[983,72],[1072,113],[1072,180],[983,142]],[[1157,161],[1246,205],[1246,268],[1157,234]],[[99,447],[196,403],[196,470],[99,520]]];
const len=p=>{let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return L};
const along=(p,d)=>{const D0=d;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<=l){const f=l?d/l:0;return{d:D0,x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,dx:b[0]-a[0],dy:b[1]-a[1]}}d-=l}const z=p[p.length-1];return{d:D0,x:z[0],y:z[1],dx:0,dy:0}};
// จังหวะ: ออกตัว / หยุดแบบค่อย ๆ เร่งและผ่อน (ACC วิ) ช่วงกลางเดินความเร็วคงที่
const ACC=.5,eo=x=>{x=Math.max(0,Math.min(1,x));return 1-(1-x)**4},eio=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const dur=(p,v)=>len(p)/v+ACC,go=(p,t,v)=>{const L=len(p),D=L/v+ACC;return along(p,t<=0?0:t>=D?L:t<ACC?v*t*t/2/ACC:t>D-ACC?L-v*(D-t)**2/2/ACC:v*(t-ACC/2))};
// ลบมุมหักของเส้นทาง ให้เลี้ยวเป็นโค้ง
const curve=(p,R)=>{const o=[p[0]];for(let i=1;i<p.length-1;i++){const [a,b,c]=[p[i-1],p[i],p[i+1]],u=Math.hypot(a[0]-b[0],a[1]-b[1]),w=Math.hypot(c[0]-b[0],c[1]-b[1]),k=Math.min(R,u/2,w/2),A=[b[0]+(a[0]-b[0])*k/u,b[1]+(a[1]-b[1])*k/u],B=[b[0]+(c[0]-b[0])*k/w,b[1]+(c[1]-b[1])*k/w];for(let j=0;j<=4;j++){const f=j/4;o.push([(1-f)**2*A[0]+2*f*(1-f)*b[0]+f*f*B[0],(1-f)**2*A[1]+2*f*(1-f)*b[1]+f*f*B[1]])}}o.push(p[p.length-1]);return o.filter((q,i)=>!i||Math.hypot(q[0]-o[i-1][0],q[1]-o[i-1][1])>.01)};
[GOP,TRP].forEach(g=>{for(const k in g)g[k]=curve(g[k],9)});const TOURC=curve(TOUR,9);
// กล่องคำพูด: โผล่ 0.22 วิ หาย 0.14 วิ จากปลายหาง
const pop=(e,a,b)=>{const v=Math.min(eo(a/.22),eio(b/.14));e.style.opacity=v;e.style.transform=`translate(-50%,-100%) scale(${.92+.08*v})`};
// นั่งลง: หย่อนตัวแล้วยุบนิดเดียวก่อนนิ่ง · ก่อนลุก: ย่อตัวสั้น ๆ
const down=x=>x<.24?[-8*(1-eio(x/.24)),1]:x<.62?[0,1-.035*Math.sin((x-.24)/.38*Math.PI)]:[0,1],prep=x=>x>0&&x<.26?1-.04*Math.sin(eio(1-x/.26)*Math.PI/2):1;
const css=`.ofc{position:absolute;left:0;top:0;width:1344px;height:756px;transform-origin:0 0;overflow:hidden;font-family:Sarabun,sans-serif}.ofc>*{position:absolute}.ofc .full{left:0;top:0;width:1344px;height:756px;pointer-events:none}
.ofc .s{image-rendering:pixelated;transform-origin:50% 100%;pointer-events:none}.ofc .g{pointer-events:none}.ofc .g>div{position:absolute;inset:0;background-repeat:no-repeat}.ofc .sh{border-radius:50%;background:rgba(45,30,15,.26);width:30px;height:9px;transform:translate(-50%,-50%)}
.ofc .nm{transform:translateX(-50%);padding:0 8px;border-radius:99px;font-size:13.5px;line-height:20px;font-weight:600;background:rgba(255,255,255,.95);color:#2B2420;box-shadow:0 1px 4px rgba(40,25,15,.25);white-space:nowrap;border:0;cursor:pointer}.ofc .nm i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px}
.ofc .sy{transform-origin:50% calc(100% + 9px);transform:translate(-50%,-100%);background:#fff;color:#241D1A;border:2px solid #3A2C26;border-radius:12px;padding:.25em .7em;font-size:var(--fz);line-height:1.35;font-weight:600;white-space:nowrap;text-align:center;z-index:2000}.ofc .sy::after{content:"";position:absolute;left:50%;bottom:-9px;margin-left:-7px;border:7px solid transparent;border-top-color:#3A2C26;border-bottom:0}.ofc .sy.bad{border-color:#A8201A;background:#FFF1EE}.ofc .sy.warn{border-color:#B06A10;background:#FFF8E8}
.ofc .em{transform:translate(-50%,-100%);font-size:17px;z-index:1500;font-weight:700;color:#3A2C26}`;
function mount(box,o){
 if(!document.getElementById('ofcss')){const s=document.createElement('style');s.id='ofcss';s.textContent=css;document.head.append(s)}
 const im=o.img,R=document.createElement('div');R.className='ofc';box.append(R);
 const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;R.append(e);return e};
 const pic=(u,c)=>{const i=el('img',c);i.src=u;i.alt='';return i};
 pic(im+(o.night?'scene3n.webp':'scene3.webp'),'full');
 // ท้องฟ้าหน้าต่าง + เมฆ / ดาว
 const sky=el('div','full',`<svg viewBox="0 0 1344 756" width="1344" height="756"><defs>${WIN.map((w,i)=>`<clipPath id="wn${i}"><polygon points="${w.map(p=>p.join()).join(' ')}"/></clipPath>`).join('')}</defs>${WIN.map((w,i)=>`<g clip-path="url(#wn${i})">${o.night?`<polygon points="${w.map(p=>p.join()).join(' ')}" fill="#22305E" opacity=".72"/>${[0,1,2,3,4].map(k=>`<circle class="star" cx="${w[0][0]+12+k*19}" cy="${Math.min(w[0][1],w[1][1])+14+(k*23)%46}" r="1.3" fill="#FFF3C4"/>`).join('')}`:`<g class="cl" opacity=".85"><ellipse cx="${w[0][0]}" cy="${(w[0][1]+w[1][1])/2+16}" rx="15" ry="5" fill="#fff"/><ellipse cx="${w[0][0]+8}" cy="${(w[0][1]+w[1][1])/2+12}" rx="9" ry="6" fill="#fff"/></g>`}</g>`).join('')}</svg>`);
 // หน้าต่างห้องซ้ายล่างอยู่บนผนังที่วางทับ (OCC) จึงแยกมาไว้ชั้นหน้าผนัง
 const sky2=sky.cloneNode(true);[...sky2.querySelectorAll('g[clip-path]')].forEach((g,i)=>{if(i!==5)g.remove()});sky.querySelector('g[clip-path="url(#wn5)"]').remove();sky2.style.zIndex=391;sky.after(sky2);
 pic(o.room||im+'room.svg','full');
 const tv=el('div','full',`<svg viewBox="0 0 1344 756" width="1344" height="756"><g transform="matrix(1 -.479 0 1 524.8 ${346+91*.775-118})"><text x="7" y="15" font-size="12" fill="#AFC1D6" font-weight="600">${o.tv[0]}</text><text x="7" y="38" font-size="23" fill="#fff" font-weight="700">${o.tv[1]}</text><text x="7" y="56" font-size="12" fill="#F2C76B" font-weight="600">${o.tv[2]}</text>${[0,1,2,3,4,5].map(k=>`<rect class="tb" x="${59+k*7.3}" width="5" rx="1"/>`).join('')}</g><g class="clk" transform="translate(${672+190*.81} ${346+91*.81-98})"><line class="mh" y2="-9" stroke="#3A2C26" stroke-width="1.5"/><line class="hh" y2="-6" stroke="#3A2C26" stroke-width="2"/></g>${LED.map(p=>`<circle class="led" cx="${p[0]}" cy="${p[1]}" r="1.3"/>`).join('')}${[0,1,2].map(()=>'<path class="stm" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>').join('')}${BULB.map((b,i)=>`<circle class="bl" cx="${b[0]}" cy="${b[1]}" r="2.7" stroke="#6B5344" stroke-width=".6"/>`).join('')}</svg>`);
 const q=(c)=>[...R.querySelectorAll(c)],tb=q('.tb'),led=q('.led'),stm=q('.stm'),bl=q('.bl'),stars=q('.star'),cl=q('.cl'),mh=q('.mh')[0],hh=q('.hh')[0];
 const tab=pic(o.table||im+'table.svg','full');tab.style.zIndex=440;
 // ของที่อยู่ข้างหน้าต้องบังคนที่เดินผ่านด้านหลัง
 OCC.forEach(([q,z,,,,rm])=>{const e=pic(rm?(o.room||im+'room.svg'):im+(o.night?'scene3n.webp':'scene3.webp'),'full');e.style.clipPath=`polygon(${q.map(p=>p[0]+'px '+p[1]+'px').join()})`;e.style.zIndex=z});
 if(o.night){const n=el('div','full');tv.style.zIndex=905;n.style.cssText+='background:#7E84B2;mix-blend-mode:multiply;z-index:900';const g=el('div','full');g.style.cssText+=`mix-blend-mode:soft-light;z-index:901;background:${GLOW.map(([x,y,r])=>`radial-gradient(circle ${r*1.35}px at ${x}px ${y}px,rgba(255,214,140,.95),rgba(255,200,120,0))`).join(',')}`;const g2=el('div','full');g2.style.cssText+=`mix-blend-mode:screen;z-index:902;background:${GLOW.map(([x,y,r])=>`radial-gradient(circle ${r}px at ${x}px ${y}px,rgba(255,190,100,.24),rgba(255,190,100,0))`).join(',')}`}
 const strip=n=>{const e=el('div','s');e.style.backgroundImage=`url(${im}walk-${n}.webp)`;return e};
 // วางเฟรมท่าเดิน: เลือกเฟรมจากระยะทางที่เดินจริง เท้าจึงไม่ลื่น
 const put=(e,k,v)=>{const c=e._c||(e._c={});if(c[k]!==v)e.style[k]=c[k]=v};
 const step=(e,fw,fh,g,sc,x,y,ph,flip,z)=>{const w=fw*sc,h=fh*sc,k=((Math.floor(ph*8)%8)+8)%8;put(e,'width',w+'px');put(e,'height',h+'px');put(e,'left','0');put(e,'top','0');put(e,'backgroundSize',`${w*8}px ${h}px`);put(e,'backgroundPosition',-k*w+'px 0');put(e,'zIndex',z);put(e,'transform',`translate3d(${(x-w/2).toFixed(2)}px,${(y-g*sc).toFixed(2)}px,0)${flip?' scaleX(-1)':''}`)};
 // ตัวละครแบบแยกชิ้น: ตัว (หลายเฟรม) + หัวที่ขยับได้
 const fig=(n,ax,sc,x,y,z,nb,nh)=>{const [w,h,nx,ny]=PM[n],e=el('div','g');e.style.cssText=`width:${w*sc}px;height:${h*sc}px;left:${x-ax*sc}px;top:${y-h*sc}px;z-index:${z};transform-origin:${ax*sc}px 100%`;
  const pt=(k,c)=>{const d=document.createElement('div');d.style.backgroundImage=`url(${im}${n}-${k}.webp)`;d.style.backgroundSize=c*100+'% 100%';e.append(d);return d};
  if(n==='cat'){e.tl=pt('tail',1);e.tl.style.transformOrigin=`${(172+PADX)*sc}px ${278*sc}px`}
  const b=pt('body',nb),hd=pt('head',nh);hd.style.transformOrigin=`${nx*sc}px ${ny*sc}px`;
  e.pose=(bf,hf,ang,dy,fl,ty,sq)=>{put(b,'backgroundPosition',(nb>1?bf/(nb-1)*100:0)+'% 0');put(hd,'backgroundPosition',(nh>1?hf/(nh-1)*100:0)+'% 0');hd.style.transform=`translateY(${dy*sc}px) rotate(${ang}deg)`;e.style.transform=`translateY(${ty||0}px) scale(${fl?-1:1},${sq||1})`};return e};
 const chair=(n,ax,sc,x,y,z,fl)=>{const [w,h]=PM[n],i=pic(`${im}${n}-chair.webp`);i.style.cssText=`width:${w*sc}px;left:${x-ax*sc}px;top:${y-h*sc}px;z-index:${z};transform-origin:${ax*sc}px 100%;transform:scaleX(${fl?-1:1});pointer-events:none`;return i};
 const A={};
 ID.forEach(id=>{const p=P[id],a=A[id]={},[w,h,bx]=BACK[id],[cx,cy,fl]=p.chair;
const ax=w*bx+PADX;if(p.far){const [ex,ey,m,h0,h1,hy]=p.far,[fw,fh,fb]=FS[id],fa=fw*fb+PADX,W=PM[id+'-f'][0]*SITK,H=fh*SITK,L=cx-(fl?W-fa*SITK:fa*SITK),T=cy-H,yl=x=>ey+(x-ex)*m;a.sit=fig(id+'-f',fa,SITK,cx,cy,cy+32,3,3);
   // ตัดส่วนที่โต๊ะบังออก เหลือมือที่วางบนโต๊ะ
   const pg=[[L-9,T-30],[L+W+9,T-30],[L+W+9,yl(L+W+9)],[h1,yl(h1)],[h1,hy],[h0,hy],[h0,yl(h0)],[L-9,yl(L-9)]];a.sit.style.clipPath=`polygon(${pg.map(([x,y])=>`${fl?W-(x-L):x-L}px ${y-T}px`).join()})`}
  else a.sit=fig(id+'-b',ax,SITK,cx,cy,cy,4,1);a.fl=fl;
  a.head=p.far?[cx,cy-FS[id][1]*SITK-6]:[fl?cx-w*SITK*(1-bx)+w*SITK*.55:cx-w*SITK*bx+w*SITK*.45,cy-h*SITK-6];
  const [sx,sy,ty,f2]=p.seat,[w2,h2,b2]=(ty==='f'?FS:BACK)[id];const mk=id+(ty==='f'?'-f':'-b'),ax2=w2*b2+PADX;a.mb=ty==='b';a.ms=fig(mk,ax2,MK,sx,sy,sy,a.mb?4:3,a.mb?1:3);a.mc=chair(mk,ax2,MK,sx,sy,sy-1,f2);
  a.f={};['front','backw'].forEach(k=>{a.f[k]=strip(`${id}-${k}`)});{const H=DIM[id][1]*K*(id==='in'?1.05:1),w0=PM[id+'-z'][0]-PADX*2;a.zs=H/300;a.zx=(w0/2+PADX)*a.zs;a.zh=H;a.std=fig(id+'-z',w0/2+PADX,a.zs,0,0,0,2,3)}
  a.sh=el('div','sh');a.nm=el('button','nm',`<i style="background:${C[o.st[id]]}"></i>${p.n}`);a.nm.style.cssText+=`left:${p.lab?p.lab[0]:cx}px;top:${p.lab?p.lab[1]:cy+2}px;z-index:1100`;a.nm.onclick=()=>o.go&&o.go(id);
  a.sy=el('div','sy '+(o.st[id]==='ok'?'':o.st[id]));a.sy.innerHTML=o.say[id];a.em=el('div','em')});
 const cat=fig('cat',PM.cat[0]/2,49/300,672,394,394,2,3);const cw={front:strip('cat-front'),backw:strip('cat-backw')};const csh=el('div','sh'),csy=el('div','sy');
 // ตารางเหตุการณ์
 const T=[],trip=(id,t,path,stay,face)=>{const d=dur(path,SP);T.push({id,t,path,d,stay,face,e:t+d*2+stay});return t+d};
 const rev=a=>[...a].reverse(),TK=o.talk;
 // บทคุย: [คนเดินไป, คนฟัง, หันหน้า] · ถ้าทั้งคู่เดินไปเจอกันที่มุมกาแฟ ใส่ทิศของคนที่ 2 ด้วย · ประโยคละ TS วิ
 const TS=3.6,RM={in:0,tech:0,acct:0,ads:1,creator:1,prod:1,sales:2,tt:2,shop:2,chat:3,mt:3,wh:3},CV=[];
 const conv=(t,u,v,f1,f2)=>{const L=TK[u],stay=.6+TS*Math.max(...L.map(x=>x.length))+.2,d1=dur(TRP[u],SP),d2=f2?dur(TRP[v],SP):0,at=t+Math.max(d1,d2);trip(u,at-d1,TRP[u],stay,f1);if(f2)trip(v,at-d2,TRP[v],stay,f2);CV.push({s:at+.6,e:at+stay,L,room:f2?-1:RM[v],u,v})};
 conv(4,'wh','chat',1);conv(5.5,'creator','ads',-1);conv(3,'sales','tech',-1,1);
 const M0=Math.max(...T.map(x=>x.e))+4,GO={},BK={};ID.forEach((id,i)=>{const g=GOP[id];GO[id]={p:g,t:M0+(({in:3.2,tech:1.6,acct:0,ads:.2,creator:.6,prod:3.4,sales:3.6,tt:1.2,shop:0,chat:3.4,mt:.2,wh:2})[id]),d:dur(g,SP)}});
 const M1=Math.max(...ID.map(i=>GO[i].t+GO[i].d))+.3,CI=4.2,MS=4.2,MT=CI+MS*6+4.6,M2=M1+MT;ID.forEach((id,i)=>{BK[id]={p:rev(GO[id].p),t:M2+({in:0,tech:1.6,acct:3.4,ads:3.2,creator:1.6,prod:0,sales:.2,tt:1.4,shop:3,chat:0,mt:2.6,wh:1.2})[id],d:GO[id].d}});
 const S2=Math.max(...ID.map(i=>BK[i].t+BK[i].d))+18;conv(S2,'acct','in',-1);conv(S2+1.5,'prod','creator',1);conv(S2+3,'mt','wh',-1);conv(S2+.8,'shop','sales',-1);conv(S2+2,'chat','tt',-1,1);
 const DUR=Math.max(...T.map(x=>x.e))+16;
 // คิวพูดที่โต๊ะ: ครั้งละไม่เกิน 2 คน คนละห้อง ค้าง 5.2 วิ และเริ่มเฉพาะเมื่อนั่งอยู่จนพูดจบ
 const SL=5.8,HOLD=5.2,SAY=id=>[].concat(o.say[id]),Q=['sales','wh','ads','in','chat','tt','creator','tech','mt','prod','acct','shop'],TURN=[],CNT={};
 const free=(id,a,b)=>!(GO[id].t<b&&BK[id].t+BK[id].d+.6>a)&&!T.some(x=>x.id===id&&x.t<b&&x.e+.6>a)&&!CV.some(x=>x.room===RM[id]&&x.s-.6<b&&x.e>a);
 for(let a=.6;a+HOLD<DUR;a+=SL){const got=[];for(const id of[...Q]){if(got.length<2&&!got.some(g=>RM[g]===RM[id])&&free(id,a,a+HOLD))got.push(id)}got.forEach(id=>{Q.push(...Q.splice(Q.indexOf(id),1));TURN.push({id,a,b:a+HOLD,n:CNT[id]=(CNT[id]??-1)+1})})}
 const line=(id,rd,n)=>{const L=SAY(id),st=(CNT[id]??-1)+2;return L[(rd*(st%L.length?st:st+1)+n)%L.length]};
 const show=(e,v)=>{const d=v?'':'none';if(e._d!==d)e.style.display=e._d=d};
 const R0=o.manual?0:Math.floor(Math.random()*60);
 let amb=-1;
 function setT(tt0,clock){const t=((tt0%DUR)+DUR)%DUR,rd=R0+Math.floor(tt0/DUR);
  // ใครกำลังพูดในบทคุย และใครกำลังรายงานในห้องประชุม
  const now=CV.map(c=>{const L=c.L[rd%c.L.length],k=Math.floor((t-c.s)/TS);return k>=0&&k<L.length?{id:L[k][0],h:L[k][1],a:c.s+k*TS,b:c.s+k*TS+TS-.15}:null}).filter(x=>x&&t<x.b);
  const SPK=ID.filter((_,i)=>i%2===rd%2),mt=t-M1-CI,mk=mt>=0&&mt<MS*6?Math.floor(mt/MS):-1;
  ID.forEach((id,i)=>{const p=P[id],a=A[id];let arr=9,lv=9,mode='sit',pos=null,face=0,mv=false;
   const g=GO[id],b=BK[id];
   if(t>=g.t&&t<b.t+b.d){if(t<g.t+g.d){mode='w';pos=go(g.p,t-g.t,SP);mv=true}else if(t<b.t)mode='m';else{mode='w';pos=go(b.p,t-b.t,SP);mv=true}}
   else for(const x of T)if(x.id===id&&t>=x.t&&t<x.e){mode='w';if(t<x.t+x.d){pos=go(x.path,t-x.t,SP);mv=true}else if(t<x.t+x.d+x.stay){const z=x.path[x.path.length-1];pos={x:z[0],y:z[1],dx:0,dy:0};face=x.face;arr=t-x.t-x.d;lv=x.t+x.d+x.stay-t}else{pos=go(rev(x.path),t-x.t-x.d-x.stay,SP);mv=true}}
   show(a.sit,mode==='sit');show(a.ms,mode==='m');show(a.nm,mode==='sit');show(a.sh,mode==='w');
   // กะพริบตา ชะโงกมองรอบตัว และนั่งลงนุ่ม ๆ
   const tk=now.find(x=>x.id===id),blk=(tt0+i*1.37)%3.4<.15,lk=(tt0+i*3.1)%11,look=lk<1.7?Math.sin(Math.min(1,Math.min(lk,1.7-lk)/.3)*Math.PI/2):0;
   show(a.mc,mode!=='m');
   const since=mode==='m'?t-g.t-g.d:t>=b.t+b.d?t-b.t-b.d:Math.min(9,...T.filter(x=>x.id===id&&t>=x.e).map(x=>t-x.e)),[sit,sq0]=down(since),nx=mode==='m'?b.t-t:Math.min(...[g.t,...T.filter(x=>x.id===id).map(x=>x.t)].map(v=>v>=t?v-t:9)),sq=sq0*prep(nx),te=tk?Math.min(eo((t-tk.a)/.3),eio((tk.b-t)/.25)):0,mix=(a,b)=>a+(b-a)*te;
   if(mode==='sit'){const wk=(tt0*.9+i*2.3)%7,typ=wk<5.2&&!tk&&!look;let bf=0;
    if(tk)bf=(t-tk.a)%1.1<.7?(p.far?2:3):0;else if(typ)bf=(p.far?[1,0,1,0,0,1,0,1,0,0]:[1,0,2,1,0,2,0,1,2,0])[Math.floor(tt0*8+i*3)%10];
    const ang=mix(look?-9*look+1.3*Math.sin(tt0*2.1+i)*(1-look):1.3*Math.sin(tt0*2.1+i),-5+3*Math.sin(tt0*7));
    a.sit.pose(bf,p.far?(tk&&Math.floor(tt0*7)%2?2:blk?1:0):0,ang,mix(1.1+Math.sin(tt0*3+i),1.5+1.5*Math.sin(tt0*9)),a.fl,sit,sq)}
   if(mode==='m'){const me=mk>=0&&SPK[mk]===id,lt=mt-mk*MS,up=me&&lt>.3&&lt<MS-.5,me1=me?Math.min(eo(lt/.3),eio((MS-lt)/.3)):0;
    // หันไปทางคนที่กำลังพูด
    const dr=k=>k<0||k>5||SPK[k]===id?0:Math.sign(P[SPK[k]].seat[0]-p.seat[0])*(p.seat[3]?-1:1),q=eio((mk<0?mt-6*MS:lt)/.35),dir=mt<0?0:(mk<0?dr(5):dr(mk-1))*(1-q)+(mk<0?0:dr(mk))*q,ang=((a.mb?3.5:3)*dir+1.2*Math.sin(tt0*1.5+i))*(1-me1)+3*Math.sin(tt0*8)*me1,mo=me&&Math.floor(tt0*7)%2;
    a.ms.pose(a.mb?(up?3:0):(up?2:(tt0+i)%4.4<.5?1:0),a.mb?0:mo?2:blk?1:0,ang,(1.5+1.5*Math.sin(tt0*2.2+i))*(1-me1)+(1.5+1.5*Math.sin(tt0*9))*me1,p.seat[3],sit,sq)}
   let key='';if(mode==='w'){const up=pos.dy<-.3*Math.abs(pos.dx),H=DIM[id][1]*K*(id==='in'?1.05:1);
    if(mv){const kd=up?'backw':'front';key=kd;const [fw,fh]=WM[id+'-'+kd];step(a.f[kd],fw+28,fh+6,fh-2,H*.95/fh,pos.x,pos.y,pos.d/CYC+i*.13,up?pos.dx<-1:pos.dx>1,depth(pos.x,pos.y))}
    else{const e=a.std;e.style.left=pos.x-a.zx+'px';e.style.top=pos.y-a.zh+'px';e.style.zIndex=depth(pos.x,pos.y);
     e.pose(tk&&(t-tk.a)%.9<.5?1:0,tk&&Math.floor(tt0*7)%2?2:blk?1:0,mix(2.4*Math.sin(tt0*2.6+i),3.2*Math.sin(tt0*7)),mix(1.5+1.5*Math.sin(tt0*3+i),1.5+1.5*Math.sin(tt0*9+i)),face>0,0,(arr<.34?1-.03*Math.sin(arr/.34*Math.PI):1)*prep(lv))}
    a.sh.style.left=pos.x+'px';a.sh.style.top=pos.y-1+'px';a.sh.style.zIndex=depth(pos.x,pos.y)-1}
   for(const k in a.f)show(a.f[k],k===key);show(a.std,mode==='w'&&!mv);
   const tn=!tk&&mode==='sit'&&TURN.find(x=>x.id===id&&t>=x.a&&t<x.b),rot=!tk&&mode==='sit'&&(o.all||!!tn),mm=mode==='m'&&mk>=0&&SPK[mk]===id;
   show(a.sy,!!tk||rot||mm);if(tk||rot||mm){const h=tk?tk.h:mm?line(id,rd,(CNT[id]??-1)+1):line(id,o.all?0:rd,tn?tn.n:0);if(a.sy._h!==h)a.sy.innerHTML=a.sy._h=h;
    const [bx,by]=mm?[p.seat[0],p.seat[1]-82]:mode==='w'?[pos.x,pos.y-84]:[a.head[0],a.head[1]-3];a.sy.style.left=Math.max(170,Math.min(1174,bx))+'px';a.sy.style.top=by+'px';
    if(tk)pop(a.sy,t-tk.a,tk.b-t);else if(mm)pop(a.sy,mt-mk*MS,(mk+1)*MS-.12-mt);else if(o.all)pop(a.sy,9,9);else pop(a.sy,t-tn.a,tn.b-t)}
   const e0=!tk&&!rot&&mode==='sit'&&((tt0+i*2.3)%9)<1.6;show(a.em,e0);if(e0){const z=((tt0+i*2.3)%9)/1.6;a.em.textContent=['♪','💡','…','❤','✦','💬','✓','✧'][(i+Math.floor((tt0+i*2.3)/9))%8];a.em.style.left=a.head[0]+'px';a.em.style.top=a.head[1]-eo(z)*9+'px';a.em.style.opacity=Math.min(eo(z*1.6/.2),eio((1-z)*1.6/.3))}
  });
  // แมว: อยู่ในห้อง เดินเล่นรอบโต๊ะ แล้วขึ้นหัวโต๊ะตอนประชุม
  const tour=TOURC,td=dur(tour,CSP),c0=t<M0?Math.max(8,M0-td-6):S2+4;let c={x:672,y:394},cm=false;
  if(t>c0&&t<c0+td){c=go(tour,t-c0,CSP);cm=true}
  const cu=cm&&c.dy<-.3*Math.abs(c.dx),ck=cm?(cu?'backw':'front'):'';if(cm)step(cw[ck],112,88,83,.46,c.x,c.y,c.d/CCYC,cu?c.dx<0:c.dx>0,depth(c.x,c.y));for(const k in cw)show(cw[k],k===ck);show(cat,!cm);
  const meet=t>=M1&&t<M2,talkc=(t>M0-2.6&&t<M0+2.4)||meet;
  cat.style.left=c.x-PM.cat[0]/2*49/300+'px';cat.style.top=c.y-49+'px';cat.style.zIndex=Math.round(c.y);
  {const lk=(tt0+2)%8.5,tw=lk<1.6?Math.sin(lk/1.6*Math.PI):0;cat.pose(talkc&&tt0%1.6<.8?1:0,talkc&&Math.floor(tt0*6)%2?2:(tt0%3.9)<.18||(!talkc&&(tt0%17)>13)?1:0,talkc?3*Math.sin(tt0*5):-8*tw+1.5*Math.sin(tt0*1.3),1.5+1.5*Math.sin(tt0*(talkc?7:2)),0,0);cat.tl.style.transform=`rotate(${(talkc?13:9)*Math.sin(tt0*(talkc?5.2:2.7))}deg)`}
  csh.style.left=c.x+'px';csh.style.top=c.y-1+'px';csh.style.zIndex=Math.round(c.y)-1;
  let cs='',l=0,e=0;const CT=o.cat,ck1=k=>CT[k][rd%CT[k].length];
  if(t>M0-2.6&&t<M0+2.8){cs=ck1('call');l=t-M0+2.6;e=M0+2.8-t}else if(meet&&mt<-.2){cs=ck1('open');l=t-M1;e=-.2-mt}else if(meet&&mt>=MS*6){cs=ck1('end');l=mt-6*MS;e=M2-t}
  show(csy,!!cs);if(cs){if(csy._h!==cs)csy.innerHTML=csy._h=cs;csy.style.left='672px';csy.style.top=meet?'262px':'336px';pop(csy,l,e)}
  const tick=Math.floor(tt0*12);if(tick===amb)return;amb=tick;
  tb.forEach((r,k)=>{const h=7+k*3.2+4*Math.sin(tt0*1.3+k*1.1);r.setAttribute('height',h);r.setAttribute('y',43-h);r.setAttribute('fill',k===5?'#F2C76B':'#6FC3A0')});
  led.forEach((r,k)=>r.setAttribute('fill',Math.sin(tt0*(3+k%3)+k*2)>0?'#7CFFB0':'#2B5A46'));
  stm.forEach((r,k)=>{const z=(tt0*.45+k/3)%1,x=[766,790,819][k],y=[578,604,604][k]-z*20;r.setAttribute('d',`M${x},${y}q4,-4 0,-8q-4,-4 0,-8`);r.setAttribute('opacity',.75*Math.sin(z*Math.PI))});
  bl.forEach((r,k)=>{const on=Math.sin(tt0*2.2+k*2.1)>-.45;r.setAttribute('fill',on?['#FFD766','#FF9C8A','#9BE3C1','#A9C8FF'][k%4]:'#E8DCCB')});
  stars.forEach((r,k)=>r.setAttribute('opacity',.45+.55*Math.sin(tt0*1.8+k*1.9)));cl.forEach((r,k)=>r.setAttribute('transform',`translate(${((tt0*3.2+k*31)%135)-20} ${(k===0||k===1||k===5?-.47:.47)*(((tt0*3.2+k*31)%135)-20)*.55})`));
  const d=clock||new Date(),m=d.getMinutes(),h=d.getHours();mh.setAttribute('transform',`rotate(${m*6})`);hh.setAttribute('transform',`rotate(${h*30+m/2})`);
 }
 const fit=()=>{const z=box.clientWidth/1344;R.style.transform=`scale(${z})`;R.style.setProperty('--fz',Math.min(23,Math.max(15.5,12/z))+'px')};fit();if(window.ResizeObserver)new ResizeObserver(fit).observe(box);
 let raf,off=o.start||0,s=performance.now(),last=0;const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const loop=n=>{if(!R.isConnected)return;if(n-last>14&&!document.hidden&&box.offsetParent){last=n;setT(Math.max(0,n-s)/1000+off)}raf=requestAnimationFrame(loop)};
 if(o.manual||still)setT(off,o.clock);else raf=requestAnimationFrame(loop);
 return{setT,DUR,T,GO,BK,M1,M2,M0,S2,TURN,CV,CNT,stop:()=>cancelAnimationFrame(raf)}}
window.OfficeScene={mount};
})();
