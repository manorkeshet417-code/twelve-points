// ===== נתונים: מדינות, ערים, מאגרי שמות =====
// פורמט: קוד|שם|אזור|בירה|ערים נוספות (מופרדות בפסיק)
// קוד בן 2 אותיות = דגל מ-flagcdn. קוד ארוך יותר = אין דגל רשמי (מציגים תג)
const COUNTRY_LINES = `
${_t("al|אלבניה|BK|טירנה|דורס,ולורה\nad|אנדורה|IB|אנדורה לה ולה|\nam|ארמניה|CA|ירוואן|גיומרי\nat|אוסטריה|CE|וינה|גראץ,זלצבורג,אינסברוק,לינץ\naz|אזרבייג'ן|CA|באקו|גנג'ה\nby|בלארוס|E|מינסק|גומל\nbe|בלגיה|W|בריסל|אנטוורפן,גנט,ליאז'\nba|בוסניה והרצגובינה|BK|סרייבו|מוסטר,באניה לוקה\nbg|בולגריה|BK|סופיה|פלובדיב,ורנה,בורגס\nhr|קרואטיה|BK|זאגרב|ספליט,ריאקה,דוברובניק\ncy|קפריסין|MED|ניקוסיה|לימסול,לרנקה\ncz|צ'כיה|CE|פראג|ברנו,אוסטרבה\ndk|דנמרק|N|קופנהגן|אורהוס,הרנינג,אודנסה\nee|אסטוניה|B|טאלין|טרטו\nfi|פינלנד|N|הלסינקי|טמפרה,טורקו,אספו\nfr|צרפת|W|פריז|ליון,מרסיי,ניס,ליל\nge|גאורגיה|CA|טביליסי|בטומי\nde|גרמניה|W|ברלין|המבורג,מינכן,קלן,פרנקפורט,דיסלדורף\ngr|יוון|MED|אתונה|סלוניקי\nhu|הונגריה|CE|בודפשט|דברצן\nis|איסלנד|N|רייקיאוויק|\nie|אירלנד|W|דבלין|קורק,גולוויי\nit|איטליה|MED|רומא|מילאנו,טורינו,נאפולי,בולוניה,ורונה\nlv|לטביה|B|ריגה|\nli|ליכטנשטיין|CE|ואדוץ|\nlt|ליטא|B|וילנה|קובנה\nlu|לוקסמבורג|W|לוקסמבורג|\nmt|מלטה|MED|ולטה|\nmd|מולדובה|E|קישינב|\nmc|מונקו|W|מונקו|\nme|מונטנגרו|BK|פודגוריצה|\nnl|הולנד|W|אמסטרדם|רוטרדם,אוטרכט,האג\nmk|מקדוניה הצפונית|BK|סקופיה|\nno|נורווגיה|N|אוסלו|ברגן,טרונדהיים\npl|פולין|CE|ורשה|קרקוב,גדנסק,ורוצלאב\npt|פורטוגל|IB|ליסבון|פורטו\nro|רומניה|BK|בוקרשט|קלוז',טימישוארה\nru|רוסיה|E|מוסקבה|סנקט פטרבורג,קזאן\nsm|סן מרינו|MED|סן מרינו|\nrs|סרביה|BK|בלגרד|נובי סאד,ניש\nsk|סלובקיה|CE|ברטיסלבה|קושיצה\nsi|סלובניה|BK|לובליאנה|מריבור\nes|ספרד|IB|מדריד|ברצלונה,ולנסיה,סביליה,בילבאו\nse|שוודיה|N|סטוקהולם|מאלמו,גטבורג\nch|שווייץ|CE|ברן|ציריך,ז'נבה,באזל,לוזאן\ntr|טורקיה|ME|אנקרה|איסטנבול,איזמיר,אנטליה\nua|אוקראינה|E|קייב|לבוב,אודסה,חרקוב\ngb|הממלכה המאוחדת|W|לונדון|ליברפול,מנצ'סטר,גלאזגו,ברמינגהאם\nva|קריית הוותיקן|MED|קריית הוותיקן|\nxk|קוסובו|BK|פרישטינה|פריזרן\nil|ישראל|ME|ירושלים|תל אביב,חיפה,אילת,באר שבע\nau|אוסטרליה|OC|קנברה|סידני,מלבורן,בריסביין,פרת'\ntw|טייוואן|EA|טאיפיי|קאוסיונג\neh|סהרה המערבית|NA|אל-עיון|\nncy|קפריסין הצפונית|MED|ניקוסיה הצפונית|\nsol|סומלילנד|AF|הרגייסה|\nabk|אבחזיה|CA|סוחומי|\nsos|דרום אוסטיה|CA|צחינוואלי|\npmr|טרנסניסטריה|E|טירספול|\nck|איי קוק|OC|אווארואה|\nnu|ניואה|OC|אלופי|\nlb|לבנון|ME|ביירות|\njo|ירדן|ME|עמאן|עקבה\nsy|סוריה|ME|דמשק|חלב\niq|עיראק|ME|בגדד|ארביל\nir|איראן|ME|טהראן|איספהאן\nsa|ערב הסעודית|ME|ריאד|ג'דה\nae|איחוד האמירויות|ME|אבו דאבי|דובאי\nqa|קטאר|ME|דוחה|\nkw|כווית|ME|כווית|\nbh|בחריין|ME|מנאמה|\nom|עומאן|ME|מוסקט|\nye|תימן|ME|צנעא|\nma|מרוקו|NA|רבאט|קזבלנקה,מרקש\ndz|אלג'יריה|NA|אלג'יר|אוראן\ntn|תוניסיה|NA|תוניס|\nly|לוב|NA|טריפולי|\neg|מצרים|NA|קהיר|אלכסנדריה\nsd|סודן|NA|חרטום|\nmr|מאוריטניה|NA|נואקשוט|\nao|אנגולה|AF|לואנדה|\nbj|בנין|AF|פורטו נובו|\nbw|בוטסואנה|AF|גבורונה|\nbf|בורקינה פאסו|AF|ואגאדוגו|\nbi|בורונדי|AF|גיטגה|\ncm|קמרון|AF|יאונדה|דואלה\ncv|כף ורדה|AF|פראיה|\ncf|הרפובליקה המרכז-אפריקאית|AF|בנגי|\ntd|צ'אד|AF|נג'מנה|\nkm|קומורו|AF|מורוני|\ncg|הרפובליקה של קונגו|AF|ברזוויל|\ncd|הרפובליקה הדמוקרטית של קונגו|AF|קינשאסה|\ndj|ג'יבוטי|AF|ג'יבוטי|\ngq|גינאה המשוונית|AF|מלבו|\ner|אריתריאה|AF|אסמרה|\nsz|אסוואטיני|AF|מבאבנה|\net|אתיופיה|AF|אדיס אבבה|\nga|גבון|AF|ליברוויל|\ngm|גמביה|AF|בנג'ול|\ngh|גאנה|AF|אקרה|קומאסי\ngn|גינאה|AF|קונאקרי|\ngw|גינאה ביסאו|AF|ביסאו|\nci|חוף השנהב|AF|יאמוסוקרו|אביג'אן\nke|קניה|AF|ניירובי|מומבסה\nls|לסוטו|AF|מאסרו|\nlr|ליבריה|AF|מונרוביה|\nmg|מדגסקר|AF|אנטננריבו|\nmw|מלאווי|AF|לילונגווה|\nml|מאלי|AF|במקו|\nmu|מאוריציוס|AF|פורט לואי|\nmz|מוזמביק|AF|מפוטו|\nna|נמיביה|AF|וינדהוק|\nne|ניז'ר|AF|ניאמיי|\nng|ניגריה|AF|אבוג'ה|לאגוס\nrw|רואנדה|AF|קיגלי|\nst|סאו טומה ופרינסיפה|AF|סאו טומה|\nsn|סנגל|AF|דקר|\nsc|סיישל|AF|ויקטוריה|\nsl|סיירה לאון|AF|פריטאון|\nso|סומליה|AF|מוגדישו|\nza|דרום אפריקה|AF|פרטוריה|יוהנסבורג,קייפטאון,דרבן\nss|דרום סודן|AF|ג'ובה|\ntz|טנזניה|AF|דודומה|דאר א-סלאם\ntg|טוגו|AF|לומה|\nug|אוגנדה|AF|קמפלה|\nzm|זמביה|AF|לוסקה|\nzw|זימבבואה|AF|הרארה|\nkz|קזחסטן|CAS|אסטנה|אלמטי\nkg|קירגיזסטן|CAS|בישקק|\ntj|טג'יקיסטן|CAS|דושנבה|\ntm|טורקמניסטן|CAS|אשגבאט|\nuz|אוזבקיסטן|CAS|טשקנט|סמרקנד\naf|אפגניסטן|CAS|קאבול|\nmn|מונגוליה|EA|אולן בטור|\nin|הודו|SA|ניו דלהי|מומבאי,בנגלור\npk|פקיסטן|SA|איסלאמאבאד|קראצ'י,לאהור\nbd|בנגלדש|SA|דאקה|\nlk|סרי לנקה|SA|קולומבו|\nnp|נפאל|SA|קטמנדו|\nbt|בהוטן|SA|תימפו|\nmv|האיים המלדיביים|SA|מאלה|\ncn|סין|EA|בייג'ינג|שנגחאי,גואנגג'ואו\njp|יפן|EA|טוקיו|אוסקה,קיוטו\nkr|דרום קוריאה|EA|סאול|בוסאן\nkp|צפון קוריאה|EA|פיונגיאנג|\nbn|ברוניי|SEA|בנדר סרי בגוואן|\nkh|קמבודיה|SEA|פנום פן|\nid|אינדונזיה|SEA|ג'קרטה|באלי\nla|לאוס|SEA|ויינטיאן|\nmy|מלזיה|SEA|קואלה לומפור|\nmm|מיאנמר|SEA|נאיפידאו|יאנגון\nph|הפיליפינים|SEA|מנילה|\nsg|סינגפור|SEA|סינגפור|\nth|תאילנד|SEA|בנגקוק|פוקט\ntl|מזרח טימור|SEA|דילי|\nvn|וייטנאם|SEA|האנוי|הו צ'י מין סיטי\nnz|ניו זילנד|OC|ולינגטון|אוקלנד\nfj|פיג'י|OC|סובה|\nki|קיריבטי|OC|טאראווה|\nmh|איי מרשל|OC|מאג'ורו|\nfm|מיקרונזיה|OC|פליקיר|\nnr|נאורו|OC|ירן|\npw|פלאו|OC|נגרולמוד|\npg|פפואה גינאה החדשה|OC|פורט מורסבי|\nws|סמואה|OC|אפיה|\nsb|איי שלמה|OC|הוניארה|\nto|טונגה|OC|נוקואלופה|\ntv|טובאלו|OC|פונאפוטי|\nvu|ונואטו|OC|פורט וילה|\nus|ארצות הברית|AMN|וושינגטון|ניו יורק,לוס אנג'לס,לאס וגאס,נאשוויל\nca|קנדה|AMN|אוטווה|טורונטו,מונטריאול,ונקובר\nmx|מקסיקו|AMN|מקסיקו סיטי|גוודלחרה,קנקון\nbz|בליז|CAR|בלמופן|\ncr|קוסטה ריקה|CAR|סן חוסה|\nsv|אל סלבדור|CAR|סן סלבדור|\ngt|גואטמלה|CAR|גואטמלה סיטי|\nhn|הונדורס|CAR|טגוסיגלפה|\nni|ניקרגואה|CAR|מנגואה|\npa|פנמה|CAR|פנמה סיטי|\nag|אנטיגואה וברבודה|CAR|סנט ג'ונס|\nbs|איי בהאמה|CAR|נסאו|\nbb|ברבדוס|CAR|ברידג'טאון|\ncu|קובה|CAR|הוואנה|\ndm|דומיניקה|CAR|רוזו|\ndo|הרפובליקה הדומיניקנית|CAR|סנטו דומינגו|\ngd|גרנדה|CAR|סנט ג'ורג'ס|\nht|האיטי|CAR|פורט-או-פרנס|\njm|ג'מייקה|CAR|קינגסטון|\nkn|סנט קיטס ונוויס|CAR|בסטר|\nlc|סנט לוסיה|CAR|קסטריס|\nvc|סנט וינסנט והגרנדינים|CAR|קינגסטאון|\ntt|טרינידד וטובגו|CAR|פורט אוף ספיין|\nar|ארגנטינה|AMS|בואנוס איירס|קורדובה\nbo|בוליביה|AMS|סוקרה|לה פס\nbr|ברזיל|AMS|ברזיליה|ריו דה ז'ניירו,סאו פאולו\ncl|צ'ילה|AMS|סנטיאגו|\nco|קולומביה|AMS|בוגוטה|מדיין\nec|אקוודור|AMS|קיטו|\ngy|גיאנה|AMS|ג'ורג'טאון|\npy|פרגוואי|AMS|אסונסיון|\npe|פרו|AMS|לימה|\nsr|סורינאם|AMS|פרמריבו|\nuy|אורוגוואי|AMS|מונטווידאו|\nve|ונצואלה|AMS|קראקס|")}
`;

const COUNTRIES = COUNTRY_LINES.trim().split('\n').map(line => {
  const [c, n, r, cap, extra] = line.split('|');
  return { c, n, r, cap, cities: [cap, ...(extra ? extra.split(',') : [])] };
});
const CMAP = Object.fromEntries(COUNTRIES.map(x => [x.c, x]));

// מדינות "ליבה" – משתתפות ותיקות עם סיכוי השתתפות גבוה
const CORE = new Set(['al','ad','am','at','az','by','be','ba','bg','hr','cy','cz','dk','ee','fi','fr','ge','de','gr','hu','is','ie','it','lv','lt','lu','mt','md','mc','me','nl','mk','no','pl','pt','ro','ru','sm','rs','sk','si','es','se','ch','tr','ua','gb','il','au']);
// מדינות קטנות מאוד בליבה – סיכוי נמוך יותר
const CORE_SMALL = new Set(['ad','mc','lu','li','va','sm']);

// כוח בסיסי של מדינה (משפיע על איכות השירים של הבוטים)
const STRENGTH = { se:.95, it:.9, ua:.88, no:.65, is:.6, fi:.7, il:.75, nl:.7, ch:.72, fr:.72, es:.6, gr:.65, cy:.6, au:.7, ee:.55, lt:.55, ru:.75, az:.55, am:.6, md:.6, rs:.6, hr:.6, pt:.55, pl:.55, gb:.6, de:.45, at:.6, be:.6, dk:.6, ie:.5, ro:.55, bg:.6, al:.55, ge:.45, mt:.55 };

// אזורים וקבוצות "שכנות" – משפיעים על הצבעות
const REGION_NAMES = { W:_t("מערב אירופה"), N:_t("המדינות הנורדיות"), B:_t("המדינות הבלטיות"), BK:_t("הבלקן"), E:_t("מזרח אירופה"), CA:_t("הקווקז"), IB:_t("חצי האי האיברי"), MED:_t("הים התיכון"), CE:_t("מרכז אירופה"), ME:_t("המזרח התיכון"), NA:_t("צפון אפריקה"), AF:_t("אפריקה"), CAS:_t("מרכז אסיה"), SA:_t("דרום אסיה"), EA:_t("מזרח אסיה"), SEA:_t("דרום-מזרח אסיה"), OC:_t("אוקיאניה"), AMN:_t("צפון אמריקה"), CAR:_t("מרכז אמריקה והקריביים"), AMS:_t("דרום אמריקה") };
const FRIEND_GROUPS = [
  ['cy','gr','ncy'], ['ro','md','pmr'], ['az','tr'], ['ru','by','am','abk','sos'], ['ua','pl','ge','lt'],
  ['it','mt','sm','al','va'], ['es','pt','ad'], ['at','de','ch','li'], ['nl','be','lu'], ['ie','gb','au','nz'],
  ['se','no','dk','fi','is'], ['ee','lv','lt','fi'], ['rs','me','ba','mk','hr','si'], ['al','xk','mk'],
  ['us','ca','mx'], ['ar','br','uy','py','cl'], ['ma','dz','tn','eh'], ['il','cy'], ['il','us'], ['il','cz'], ['il','ca'], ['fr','be','ch','mc','lu'],
  ['kz','kg','uz','tj','tm'], ['cn','tw','kr','jp'], ['in','pk','bd','np','lk']
];

// ===== סגנונות, ז'אנרים, שפות =====
const GENRES = [
  { id:'pop', n:_t("פופ"), j:0, t:4 },
  { id:'ballad', n:_t("בלדה"), j:7, t:-1 },
  { id:'rock', n:_t("רוק"), j:-2, t:3 },
  { id:'edm', n:_t("אלקטרוני / דאנס"), j:-3, t:5 },
  { id:'ethno', n:_t("אתנו-פולק"), j:2, t:4 },
  { id:'rap', n:_t("ראפ / היפ-הופ"), j:-5, t:3 },
  { id:'metal', n:_t("מטאל"), j:-4, t:5 },
  { id:'schlager', n:_t("שלאגר"), j:-3, t:2 },
  { id:'rnb', n:_t("R&B / סול"), j:5, t:0 },
  { id:'indie', n:_t("אינדי"), j:4, t:-2 },
  { id:'opera', n:_t("פופרה"), j:6, t:1 },
  { id:'disco', n:_t("דיסקו"), j:-1, t:4 },
];
const GMAP = Object.fromEntries(GENRES.map(g => [g.id, g]));
const LANGS = [
  { id:'en', n:_t("אנגלית"), j:0, t:3 },
  { id:'native', n:_t("שפת המדינה"), j:4, t:0 },
  { id:'mixed', n:_t("מעורב"), j:2, t:2 },
];
const LMAP = Object.fromEntries(LANGS.map(l => [l.id, l]));
const STAGINGS = [
  { id:'minimal', n:_t("מינימליסטי"), s:58, j:4, t:-2 },
  { id:'pyro', n:_t("פירוטכניקה ואש"), s:70, j:-1, t:4 },
  { id:'dancers', n:_t("רקדנים וכוריאוגרפיה"), s:68, j:0, t:3 },
  { id:'led', n:_t("מסכי LED ענקיים"), s:72, j:1, t:2 },
  { id:'props', n:_t("אביזרים מטורפים"), s:64, j:-3, t:6 },
  { id:'light', n:_t("תאורה דרמטית"), s:66, j:3, t:1 },
];
const SMAP = Object.fromEntries(STAGINGS.map(s => [s.id, s]));

// ===== מאגרי שמות =====
const NAME_POOLS = {
  west: { f:['Lena','Mila','Elias','Noah','Freya','Oscar','Ava','Liam','Isla','Felix','Nora','Jonas','Clara','Leo','Ida','Max','Sofie','Theo','Maja','Emil','Elin','Hugo'],
          l:['Berg','Holm','Lind','Carter','Hayes','Wolf','Moreau','Laurent','Becker','Klein','Dahl','Strand','Quinn','Fox','Vale','Roswell','Arden','Blake','Meyer','Janssen','Sorel','Nyberg'] },
  latin:{ f:['Lucía','Mateo','Valentina','Marco','Giulia','Diego','Inês','Rafael','Chiara','Pablo','Bianca','Tiago','Alma','Lorenzo','Carla','Nico'],
          l:['Moreno','Rossi','Ferreira','Vidal','Romano','Santos','Ortega','Bellini','Costa','Marín','Esposito','Duarte','Cruz','Galli','Serra'] },
  slav: { f:['Ana','Luka','Milena','Nikola','Daria','Marko','Teodora','Ivan','Sara','Petar','Alina','Andrei','Mira','Bogdan','Elena','Viktor','Nino','Arsen','Lusine','Zara'],
          l:['Petrova','Ilić','Novak','Kovač','Horvat','Lazar','Marin','Volkov','Popescu','Jovanović','Babić','Sokolova','Kral','Dimitrov','Beridze','Hakobyan','Aliyeva','Tamm'] },
  mideast:{ f:['Yara','Omar','Lina','Karim','Noa','Amir','Shira','Tamar','Rami','Leila','Idan','Maya','Ziv','Nour','Adam','Eden'],
          l:['Haddad','Levi','Mansour','Cohen','Nasser','Shalev','Aziz','Barak','Khoury','Amar','Peretz','Saleh','Mizrahi','Doğan','Yılmaz'] },
  asia: { f:['Hana','Kenji','Mei','Jun','Aiko','Ravi','Priya','Min','Sora','Arjun','Lan','Tae','Anh','Bayar','Aruzhan','Timur'],
          l:['Tanaka','Kim','Chen','Park','Sato','Lee','Wang','Nguyen','Sharma','Patel','Lim','Wong','Yamada','Nurlan','Karimov'] },
  africa:{ f:['Amara','Kofi','Zuri','Jabari','Nia','Tendai','Ayo','Femi','Imani','Kwame','Thandi','Sekou','Adaeze','Malik'],
          l:['Mensah','Okafor','Ndlovu','Diallo','Kamau','Banda','Traoré','Mwangi','Adeyemi','Moyo','Keita','Boateng'] },
};
const REGION_POOL = { W:'west', N:'west', B:'slav', BK:'slav', E:'slav', CA:'slav', IB:'latin', MED:'latin', CE:'west', ME:'mideast', NA:'mideast', AF:'africa', CAS:'asia', SA:'asia', EA:'asia', SEA:'asia', OC:'west', AMN:'west', CAR:'latin', AMS:'latin' };
const STAGE_NAMES = ['NOVA','LUNA','ZEPHYR','KAIA','AURORA','VOLTA','ECHO','MIRAGE','SOLÈNE','NEON','ORION','VESNA','KIRA','ATLAS','IRIS','VEGA','SAGE','RAVEN','LYRA','BLAZE','ONYX','ZAIRA','MOON KID','SAINT ELLA','JUNO','ELARA','KAI','SÖL','NYX','VIOLET'];
const BAND_ADJ = ['Electric','Velvet','Midnight','Silver','Neon','Crystal','Golden','Wild','Paper','Northern','Atomic','Lucky'];
const BAND_NOUN = ['Comets','Wolves','Echoes','Sparks','Tides','Shadows','Lanterns','Ravens','Pilots','Saints','Foxes','Satellites'];

const SONG_ADJ = ['Electric','Golden','Broken','Wild','Burning','Silent','Crazy','Endless','Midnight','Neon','Fearless','Sweet','Dark','Higher','Frozen','Holy','Dangerous','Lonely','Brave','Shiny'];
const SONG_NOUN = ['Heart','Fire','Sky','Love','Dream','Storm','River','Paradise','Thunder','Mirror','Ocean','Rhythm','Goddess','Hurricane','Diamond','Shadow','Freedom','Kingdom','Gravity','Flame','Butterfly','Volcano','Siren','Rocket','Lullaby','Wonderland','Satellite'];
const SONG_VERB = ['Hold','Save','Love','Kiss','Take','Call','Wake','Free','Lift','Find','Teach','Dance With'];
const NATIVE_WORDS = {
  latin:['Corazón','Fuego','Amore','Luce','Noche','Libertad','Sol','Mar','Vento','Saudade','Bella','Cielo'],
  slav:['Zora','Nebo','Ljubav','Dusha','Vesna','Sunce','Svitlo','Mama','Zvezda','Noć','Iarna','Dor'],
  mideast:['Habibi','Ahava','Yalla','Shalom','Nour','Layla','Hayati','Shir','Or','Ruach'],
  west:['Kärlek','Himmel','Sommer','Liebe','Lumière','Hjerte','Ännu','Rêve','Valo','Ljós'],
  asia:['Hanabi','Sarang','Yume','Tian','Dil','Sakura','Aruu','Bulan'],
  africa:['Uhuru','Jambo','Ife','Pamoja','Moyo','Ubuntu','Nala'],
};

// שמות קיימים לגמרים ארציים (תבניות)
const NF_PRE = ['Melodi', 'Super', 'Star', 'Sound', 'Vision', 'Song', 'Hit', 'Golden', 'Euro', 'Dream', 'Neon', 'Grand', 'Spark', 'Crystal', 'Voice'];
const NF_POST = ['Fest', 'Stage', 'Star', 'Search', 'Grand Prix', 'Nova', 'Selection', 'Final', 'Show', 'Contest', 'Live', 'Night'];
const NF_PATTERNS = [
  (c, y) => `${pick(NF_PRE)} ${pick(NF_POST)} ${y}`, () => `${pick(NF_PRE)}${pick(['fest', 'vision', 'stage', 'star'])}`, (c, y) => `Supernova ${y}`,
  () => 'The Road to Twelve Points', () => 'Ticket to the Stage', (c, y) => `Song for Europe ${y}`, () => 'The Big Home Final', () => 'Night of Songs',
  () => `${pick(['The Next', 'Your', 'One'])} ${pick(['Star', 'Voice', 'Song', 'Legend'])}`, (c, y) => `National Selection ${y}`, () => `${pick(NF_PRE)} ${pick(NF_POST)}`,
];
const SLOGANS = ['United By Light','Come Together','Feel the Beat','Open Up','Dare to Dream','Celebrate Diversity','Hearts in Harmony','Building Bridges','All Aboard','Light Up the Night'];
const VENUE_SUFFIX = [_t("ארנה"),_t("היכל הספורט"),_t("מתחם הכנסים"),_t("ארנה הלאומית"),_t("הדום"),_t("אולם המופעים")];
