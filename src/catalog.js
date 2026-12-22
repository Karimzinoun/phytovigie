// Catalogue des problèmes. Une ligne par problème :
// clé | catégorie | cultures (* = toutes) | symptômes (schémas) | organes | drapeau R = organisme réglementé
// puis trois lignes « nom :: signes » en français, anglais, arabe.
export const CROPS = ['tomate', 'poivron', 'aubergine', 'concombre', 'courgette', 'melon', 'pasteque', 'haricot', 'fraise', 'framboise', 'myrtille', 'agrumes', 'banane', 'pdt', 'laitue', 'autre'];
export const ORGANS = ['feuille_jeune', 'feuille_agee', 'tige', 'fleur', 'fruit', 'racine', 'apex', 'plante'];
export const CATS = ['maladie', 'ravageur', 'virus', 'carence', 'exces', 'anomalie'];

const RAW = `
mildiou|maladie|tomate,pdt,poivron,aubergine|spots,mold|feuille_agee,tige,fruit|
Mildiou (Phytophthora infestans) :: Grandes taches brunes huileuses, duvet blanc dessous par temps humide. Tiges et fruits brunissent.
Late blight (Phytophthora infestans) :: Large oily brown patches, white down underneath in humid weather. Stems and fruit turn brown.
اللفحة المتأخرة (ميلديو) :: بقع بنية زيتية كبيرة مع زغب أبيض أسفل الورقة في الجو الرطب. اسمرار الساق والثمار.
mildiou_cuc|maladie|concombre,courgette,melon,pasteque|spots,mold|feuille_agee|
Mildiou des cucurbitacées (Pseudoperonospora) :: Taches jaunes anguleuses limitées par les nervures, duvet gris-violet dessous.
Cucurbit downy mildew (Pseudoperonospora) :: Angular yellow spots bounded by veins, grey-purple down underneath.
البياض الزغبي للقرعيات :: بقع صفراء مضلعة تحدها العروق، مع زغب رمادي بنفسجي أسفل الورقة.
oidium|maladie|*|powder|feuille_agee,feuille_jeune,tige|
Oïdium :: Feutrage blanc poudreux sur les feuilles, puis jaunissement et dessèchement.
Powdery mildew :: White powdery coating on leaves, followed by yellowing and drying.
البياض الدقيقي :: طبقة بيضاء مسحوقية على الأوراق ثم اصفرار وجفاف.
botrytis|maladie|*|mold,fruit|tige,fleur,fruit,feuille_agee|
Pourriture grise (Botrytis cinerea) :: Moisissure grise sur plaies de taille, fleurs et fruits. Favorisée par l'humidité élevée.
Grey mould (Botrytis cinerea) :: Grey mould on pruning wounds, flowers and fruit. Favoured by high humidity.
العفن الرمادي (بوتريتيس) :: عفن رمادي على جروح التقليم والأزهار والثمار. تشجعه الرطوبة العالية.
alternariose|maladie|tomate,pdt,poivron,aubergine|spots|feuille_agee,tige,fruit|
Alternariose :: Taches brunes à cercles concentriques, entourées d'un halo jaune, d'abord sur les feuilles du bas.
Early blight (Alternaria) :: Brown spots with concentric rings and a yellow halo, starting on lower leaves.
اللفحة المبكرة (ألترناريا) :: بقع بنية بحلقات متداخلة وهالة صفراء، تبدأ من الأوراق السفلى.
cladosporiose|maladie|tomate|spots,mold|feuille_agee|
Cladosporiose (Passalora fulva) :: Taches jaune pâle dessus, velours brun-olive dessous. Serres humides.
Leaf mould (Passalora fulva) :: Pale yellow patches above, olive-brown velvet underneath. Humid greenhouses.
عفن الأوراق (كلادوسبوريوم) :: بقع صفراء باهتة على السطح العلوي ومخمل بني زيتوني أسفل الورقة في البيوت الرطبة.
fusariose|maladie|tomate,melon,pasteque,concombre,banane,fraise,haricot|wilt,yellow|plante,tige,racine|
Fusariose vasculaire :: Jaunissement souvent d'un seul côté, flétrissement, vaisseaux bruns quand on coupe la tige.
Fusarium wilt :: Yellowing often on one side, wilting, brown vessels when the stem is cut.
الذبول الفيوزاريومي :: اصفرار غالبا في جهة واحدة، ذبول، واسمرار الأوعية عند قطع الساق.
verticilliose|maladie|tomate,aubergine,pdt,fraise,poivron|wilt,yellow|feuille_agee,plante,tige|
Verticilliose :: Jaunissement en V sur les feuilles du bas, flétrissement aux heures chaudes, vaisseaux brun clair.
Verticillium wilt :: V-shaped yellowing on lower leaves, wilting in hot hours, light brown vessels.
ذبول الفرتيسيليوم :: اصفرار على شكل V في الأوراق السفلى، ذبول في ساعات الحر، أوعية بنية فاتحة.
pythium|maladie|*|wilt|racine,tige,plante|
Fonte des semis et pourriture racinaire (Pythium) :: Racines brunes et molles, collet pincé, plants couchés. Substrat trop humide.
Damping-off and root rot (Pythium) :: Brown soft roots, pinched collar, collapsed seedlings. Overly wet substrate.
سقوط البادرات وتعفن الجذور (بيثيوم) :: جذور بنية رخوة، اختناق عند قاعدة الساق، سقوط الشتلات. وسط زراعة شديد الرطوبة.
phytophthora|maladie|poivron,courgette,fraise,framboise,agrumes,aubergine|wilt,fruit|racine,tige,plante|
Pourriture du collet (Phytophthora) :: Lésion sombre au collet, flétrissement rapide, plantes mortes le long du rang ou dans les zones humides.
Crown rot (Phytophthora) :: Dark lesion at the collar, rapid wilting, dead plants along the row or in wet areas.
تعفن العنق (فيتوفتورا) :: تقرح داكن عند العنق، ذبول سريع، موت النباتات على طول الخط أو في المناطق الرطبة.
anthracnose|maladie|fraise,haricot,poivron,concombre,melon,pasteque,agrumes,banane|spots,fruit|fruit,feuille_agee,tige|
Anthracnose (Colletotrichum) :: Taches rondes creuses et sombres sur fruits, parfois masses orangées de spores.
Anthracnose (Colletotrichum) :: Round, sunken dark spots on fruit, sometimes with orange spore masses.
الأنثراكنوز :: بقع دائرية غائرة وداكنة على الثمار، أحيانا مع كتل برتقالية من الأبواغ.
rouille|maladie|haricot,framboise|spots|feuille_agee|
Rouille :: Petites pustules orange à brunes, surtout sous les feuilles.
Rust :: Small orange to brown pustules, mostly on the underside of leaves.
الصدأ :: بثور صغيرة برتقالية إلى بنية، خاصة أسفل الأوراق.
clavibacter|maladie|tomate|wilt,margin,fruit|plante,tige,fruit,feuille_agee|R
Chancre bactérien (Clavibacter michiganensis) :: Bords de feuilles brûlés, flétrissement d'un côté, chancres sur tige, taches « œil d'oiseau » sur fruit.
Bacterial canker (Clavibacter michiganensis) :: Scorched leaf margins, one-sided wilt, stem cankers, "bird's-eye" fruit spots.
التقرح البكتيري (كلافيباكتر) :: احتراق حواف الأوراق، ذبول من جهة واحدة، تقرحات على الساق، بقع "عين الطائر" على الثمار.
pseudomonas|maladie|tomate|spots|feuille_agee,feuille_jeune,fruit|
Moucheture bactérienne (Pseudomonas syringae) :: Très petits points noirs avec halo jaune sur feuilles et fruits.
Bacterial speck (Pseudomonas syringae) :: Tiny black specks with a yellow halo on leaves and fruit.
التنقيط البكتيري (بسودوموناس) :: نقط سوداء صغيرة جدا بهالة صفراء على الأوراق والثمار.
xanthomonas|maladie|tomate,poivron,fraise|spots|feuille_agee,feuille_jeune,fruit|R
Gale bactérienne (Xanthomonas) :: Taches brunes d'aspect graisseux, croûtes rugueuses sur les fruits.
Bacterial spot (Xanthomonas) :: Greasy-looking brown spots, rough scabs on fruit.
التبقع البكتيري (زانثوموناس) :: بقع بنية ذات مظهر دهني وقشور خشنة على الثمار.
ralstonia|maladie|tomate,pdt,aubergine,poivron,banane|wilt|plante,tige|R
Flétrissement bactérien (Ralstonia solanacearum) :: Flétrissement brutal sans jaunissement. Filet laiteux quand la tige coupée est plongée dans l'eau.
Bacterial wilt (Ralstonia solanacearum) :: Sudden wilt without yellowing. Milky streaming when the cut stem is dipped in water.
الذبول البكتيري (رالستونيا) :: ذبول مفاجئ دون اصفرار. خيط حليبي عند غمر الساق المقطوعة في الماء.
tuta|ravageur|tomate,aubergine,pdt|mines,fruit|feuille_jeune,feuille_agee,tige,fruit|
Mineuse de la tomate (Tuta absoluta) :: Galeries larges et transparentes avec déjections noires, trous sur fruits et tiges.
Tomato leafminer (Tuta absoluta) :: Wide transparent blotch mines with black droppings, holes in fruit and stems.
حافرة الطماطم (توتا أبسلوتا) :: أنفاق عريضة شفافة مع فضلات سوداء، وثقوب في الثمار والسيقان.
liriomyza|ravageur|*|mines|feuille_agee,feuille_jeune|
Mouche mineuse (Liriomyza) :: Galeries fines et sinueuses, petits points blancs de piqûre.
Leafminer fly (Liriomyza) :: Thin winding mines, small white feeding dots.
ذبابة حافرة الأنفاق (ليريوميزا) :: أنفاق رفيعة متعرجة ونقط بيضاء صغيرة.
aleurode|ravageur|*|insects,yellow|feuille_jeune,feuille_agee|
Aleurodes (Bemisia tabaci, Trialeurodes) :: Petits insectes blancs qui s'envolent, larves sous les feuilles, miellat et fumagine. Vecteurs de virus.
Whiteflies (Bemisia tabaci, Trialeurodes) :: Tiny white insects flying off when disturbed, nymphs under leaves, honeydew and sooty mould. Virus vectors.
الذبابة البيضاء :: حشرات بيضاء صغيرة تطير عند اللمس، يرقات أسفل الأوراق، ندوة عسلية وعفن أسود. ناقلة للفيروسات.
thrips|ravageur|*|web,curl|fleur,feuille_jeune,fruit|
Thrips (Frankliniella occidentalis) :: Plages argentées avec points noirs, fleurs abîmées, fruits marqués. Vecteur du TSWV.
Thrips (Frankliniella occidentalis) :: Silvery patches with black specks, damaged flowers, scarred fruit. TSWV vector.
التربس :: مساحات فضية مع نقط سوداء، تضرر الأزهار وندوب على الثمار. ناقل لفيروس TSWV.
acarien|ravageur|*|web,yellow|feuille_agee,feuille_jeune|
Acariens tisserands (Tetranychus) :: Fines ponctuations jaunes, toiles, feuilles bronzées. Favorisés par la chaleur sèche.
Spider mites (Tetranychus) :: Fine yellow stippling, webbing, bronzed leaves. Favoured by hot dry air.
العنكبوت الأحمر (الأكاروس) :: نقط صفراء دقيقة، خيوط عنكبوتية، تبرنز الأوراق. يشجعه الجو الحار الجاف.
aculops|ravageur|tomate|web,margin|tige,feuille_agee,fruit|
Acariose bronzée (Aculops lycopersici) :: Tige et feuilles du bas bronzées puis sèches, progression du bas vers le haut. Invisible à l'œil nu.
Tomato russet mite (Aculops lycopersici) :: Bronzed then dry stem and lower leaves, moving upwards. Not visible to the naked eye.
الحلم الصدئي للطماطم :: تبرنز ثم جفاف الساق والأوراق السفلى مع التقدم نحو الأعلى. لا يرى بالعين المجردة.
tarsoneme|ravageur|poivron,aubergine,fraise,haricot,concombre|curl|apex,feuille_jeune,fruit|
Tarsonèmes :: Jeunes feuilles étroites, crispées et bronzées dessous, apex bloqué.
Broad and cyclamen mites :: Young leaves narrow, distorted and bronzed underneath, stunted tip.
الأكاروس الشفاف (تارسونيم) :: أوراق فتية ضيقة ومشوهة ومتبرنزة من الأسفل، وتوقف القمة النامية.
puceron|ravageur|*|insects,curl|apex,feuille_jeune,fleur|
Pucerons :: Colonies sur les jeunes pousses, feuilles enroulées, miellat collant. Vecteurs de virus.
Aphids :: Colonies on young shoots, curled leaves, sticky honeydew. Virus vectors.
المن :: مستعمرات على النموات الحديثة، التفاف الأوراق، ندوة عسلية لزجة. ناقل للفيروسات.
cochenille|ravageur|agrumes,banane,poivron,tomate,aubergine,myrtille|insects|tige,feuille_agee,fruit|
Cochenilles :: Amas cireux blancs ou boucliers bruns sur tiges et nervures, miellat, fumagine.
Mealybugs and scale insects :: White waxy clusters or brown shields on stems and veins, honeydew, sooty mould.
الحشرات القشرية والبق الدقيقي :: تجمعات شمعية بيضاء أو دروع بنية على السيقان والعروق، ندوة عسلية وعفن أسود.
noctuelle|ravageur|*|holes,fruit|fruit,feuille_agee,feuille_jeune|
Noctuelles (Helicoverpa, Spodoptera) :: Feuilles trouées, fruits percés, chenilles et déjections.
Caterpillars (Helicoverpa, Spodoptera) :: Holes in leaves, bored fruit, caterpillars and droppings.
ديدان الأوراق والثمار (هيليكوفيربا، سبودوبترا) :: أوراق مثقوبة، ثمار محفورة، يرقات وفضلات.
nematode|ravageur|*|wilt,yellow|racine,plante|
Nématodes à galles (Meloidogyne) :: Galles sur les racines, plantes chétives par taches, flétrissement à midi.
Root-knot nematodes (Meloidogyne) :: Galls on roots, stunted plants in patches, midday wilting.
نيماتودا تعقد الجذور :: عقد على الجذور، نباتات ضعيفة في بقع، ذبول عند الظهيرة.
drosophile|ravageur|fraise,framboise,myrtille|fruit|fruit|
Drosophile à ailes tachetées (Drosophila suzukii) :: Fruits mûrs mous, petites larves blanches dans la chair.
Spotted wing drosophila (Drosophila suzukii) :: Soft ripe fruit, small white larvae in the flesh.
ذبابة الفاكهة ذات الأجنحة المبقعة (سوزوكي) :: ثمار ناضجة رخوة مع يرقات بيضاء صغيرة داخل اللب.
ceratite|ravageur|agrumes,poivron|fruit|fruit|
Cératite (Ceratitis capitata) :: Piqûre sur fruit entourée d'un halo, chair pourrie avec asticots, chute des fruits.
Mediterranean fruit fly (Ceratitis capitata) :: Sting mark with a halo on fruit, rotten flesh with maggots, fruit drop.
ذبابة الفواكه المتوسطية :: أثر وخز محاط بهالة، تعفن اللب مع يرقات وتساقط الثمار.
tobrfv|virus|tomate,poivron|mosaic,curl,fruit|feuille_jeune,fruit,plante|R
Virus du fruit rugueux brun (ToBRFV) :: Mosaïque et feuilles étroites, fruits tachés de jaune ou de brun et rugueux. Très contagieux par contact.
Tomato brown rugose fruit virus (ToBRFV) :: Mosaic and narrow leaves, yellow or brown rough patches on fruit. Spreads easily by contact.
فيروس التجعد البني لثمار الطماطم (ToBRFV) :: فسيفساء وأوراق ضيقة، بقع صفراء أو بنية خشنة على الثمار. شديد العدوى باللمس.
tylcv|virus|tomate,haricot,poivron|curl,yellow|apex,feuille_jeune,plante|R
Feuilles jaunes en cuillère (TYLCV) :: Jeunes feuilles petites, jaunes sur les bords et enroulées vers le haut, plante naine. Transmis par Bemisia.
Tomato yellow leaf curl virus (TYLCV) :: Small young leaves, yellow margins curled upward, stunted plant. Spread by Bemisia.
فيروس تجعد واصفرار أوراق الطماطم (TYLCV) :: أوراق فتية صغيرة صفراء الحواف وملتفة نحو الأعلى، تقزم النبات. تنقله الذبابة البيضاء.
tswv|virus|tomate,poivron,laitue,aubergine|spots,mosaic,fruit|feuille_jeune,fruit,apex|R
Maladie bronzée (TSWV) :: Jeunes feuilles bronzées, anneaux sur les fruits, nécroses de l'apex. Transmis par les thrips.
Tomato spotted wilt virus (TSWV) :: Bronzed young leaves, rings on fruit, tip necrosis. Spread by thrips.
فيروس الذبول المتبقع (TSWV) :: تبرنز الأوراق الفتية، حلقات على الثمار، نخر القمة. ينقله التربس.
tocv|virus|tomate,poivron|interveinal|feuille_agee|
Chlorose de la tomate (ToCV) :: Jaunissement entre les nervures des feuilles du bas, cassantes. Facile à confondre avec une carence en magnésium.
Tomato chlorosis virus (ToCV) :: Interveinal yellowing on brittle lower leaves. Easily mistaken for magnesium deficiency.
فيروس اصفرار الطماطم (ToCV) :: اصفرار بين عروق الأوراق السفلى مع هشاشتها. يسهل الخلط بينه وبين نقص المغنيزيوم.
pepmv|virus|tomate|mosaic,fruit|feuille_jeune,fruit|
Mosaïque du pépino (PepMV) :: Mosaïque légère, taches jaunes vives, fruits marbrés à maturité.
Pepino mosaic virus (PepMV) :: Mild mosaic, bright yellow spots, marbled ripe fruit.
فيروس موزاييك البيبينو (PepMV) :: فسيفساء خفيفة، بقع صفراء زاهية، ثمار مرخمة عند النضج.
cmv|virus|*|mosaic,curl|feuille_jeune,apex,fruit|
Mosaïque du concombre (CMV) :: Mosaïque, feuilles filiformes ou déformées, plante naine. Transmis par les pucerons.
Cucumber mosaic virus (CMV) :: Mosaic, thread-like or distorted leaves, stunting. Spread by aphids.
فيروس موزاييك الخيار (CMV) :: فسيفساء، أوراق خيطية أو مشوهة، تقزم. ينقله المن.
zymv|virus|courgette,concombre,melon,pasteque|mosaic,curl,fruit|feuille_jeune,fruit|
Mosaïque jaune de la courgette (ZYMV) :: Mosaïque forte, feuilles cloquées et découpées, fruits bosselés.
Zucchini yellow mosaic virus (ZYMV) :: Severe mosaic, blistered and cut leaves, knobbly fruit.
فيروس الموزاييك الأصفر للكوسة (ZYMV) :: فسيفساء شديدة، أوراق منتفخة ومفصصة، ثمار مشوهة.
tolcndv|virus|courgette,melon,concombre,pasteque|curl,yellow,mosaic|apex,feuille_jeune,fruit|R
Virus New Delhi (ToLCNDV) :: Jeunes feuilles jaunes, enroulées et crispées, peau des fruits rugueuse. Transmis par Bemisia.
Tomato leaf curl New Delhi virus (ToLCNDV) :: Young leaves yellow, curled and crinkled, rough fruit skin. Spread by Bemisia.
فيروس نيودلهي (ToLCNDV) :: أوراق فتية صفراء ملتفة ومجعدة، قشرة ثمار خشنة. تنقله الذبابة البيضاء.
k_n|carence|*|yellow|feuille_agee,plante|
Carence en azote (N) :: Jaunissement uniforme qui commence par les feuilles du bas, plante chétive.
Nitrogen deficiency (N) :: Uniform yellowing starting on lower leaves, weak growth.
نقص الآزوت (N) :: اصفرار متجانس يبدأ من الأوراق السفلى مع ضعف النمو.
k_p|carence|*|purple|feuille_agee,racine|
Carence en phosphore (P) :: Feuilles vert foncé avec teinte violette, surtout dessous. Fréquent en substrat froid.
Phosphorus deficiency (P) :: Dark green leaves with a purple tint, mostly underneath. Common in cold substrate.
نقص الفوسفور (P) :: أوراق خضراء داكنة بلون بنفسجي خاصة من الأسفل. شائع في التربة الباردة.
k_k|carence|*|margin|feuille_agee,fruit|
Carence en potassium (K) :: Bords des feuilles du bas jaunes puis brûlés, fruits mal colorés.
Potassium deficiency (K) :: Lower leaf margins yellow then scorched, poorly coloured fruit.
نقص البوتاسيوم (K) :: اصفرار ثم احتراق حواف الأوراق السفلى، تلون سيئ للثمار.
k_mg|carence|*|interveinal|feuille_agee|
Carence en magnésium (Mg) :: Jaunissement entre les nervures des feuilles du bas, nervures encore vertes.
Magnesium deficiency (Mg) :: Yellowing between the veins of lower leaves, veins stay green.
نقص المغنيزيوم (Mg) :: اصفرار بين عروق الأوراق السفلى مع بقاء العروق خضراء.
k_ca|carence|*|fruit,margin|fruit,apex,feuille_jeune|
Carence en calcium (Ca) :: Nécrose apicale (« cul noir ») des fruits, bords brûlés des jeunes feuilles. Souvent lié à l'irrigation irrégulière.
Calcium deficiency (Ca) :: Blossom-end rot on fruit, scorched margins of young leaves. Often linked to uneven irrigation.
نقص الكالسيوم (Ca) :: تعفن الطرف الزهري للثمار، احتراق حواف الأوراق الفتية. غالبا بسبب عدم انتظام الري.
k_fe|carence|*|interveinal|feuille_jeune,apex|
Carence en fer (Fe) :: Jeunes feuilles jaunes à presque blanches, fines nervures vertes. Souvent pH élevé.
Iron deficiency (Fe) :: Young leaves yellow to almost white with fine green veins. Often due to high pH.
نقص الحديد (Fe) :: أوراق فتية صفراء إلى شبه بيضاء مع عروق رفيعة خضراء. غالبا بسبب ارتفاع pH.
k_mn|carence|*|interveinal,spots|feuille_jeune|
Carence en manganèse (Mn) :: Jaunissement marbré entre les nervures des feuilles jeunes à moyennes, petites taches brunes.
Manganese deficiency (Mn) :: Mottled interveinal yellowing on young to middle leaves, small brown spots.
نقص المنغنيز (Mn) :: اصفرار مرقط بين عروق الأوراق الفتية والوسطى مع بقع بنية صغيرة.
k_zn|carence|*|interveinal,curl|feuille_jeune,apex|
Carence en zinc (Zn) :: Petites feuilles étroites, entre-nœuds courts (rosette), marbrures jaunes.
Zinc deficiency (Zn) :: Small narrow leaves, short internodes (rosetting), yellow mottling.
نقص الزنك (Zn) :: أوراق صغيرة ضيقة، سلاميات قصيرة (تورد)، ترقط أصفر.
k_b|carence|*|curl,fruit|apex,fleur,fruit|
Carence en bore (B) :: Apex mort, feuilles épaisses et cassantes, coulure des fleurs, fruits liégeux ou fendus.
Boron deficiency (B) :: Dead growing tip, thick brittle leaves, flower drop, corky or cracked fruit.
نقص البور (B) :: موت القمة النامية، أوراق سميكة وهشة، تساقط الأزهار، ثمار فلينية أو متشققة.
k_s|carence|*|yellow|feuille_jeune|
Carence en soufre (S) :: Jaunissement uniforme des jeunes feuilles, les vieilles restent vertes.
Sulphur deficiency (S) :: Uniform yellowing of young leaves while old ones stay green.
نقص الكبريت (S) :: اصفرار متجانس للأوراق الفتية مع بقاء القديمة خضراء.
k_cu|carence|*|curl,wilt|feuille_jeune,apex|
Carence en cuivre (Cu) :: Jeunes feuilles molles, enroulées, vert bleuté, extrémités qui sèchent.
Copper deficiency (Cu) :: Young leaves limp, curled and bluish green, with drying tips.
نقص النحاس (Cu) :: أوراق فتية رخوة ملتفة بلون أخضر مزرق مع جفاف الأطراف.
k_mo|carence|melon,concombre,courgette,pasteque,laitue,tomate,haricot|margin,yellow|feuille_agee|
Carence en molybdène (Mo) :: Feuilles pâles, bords brûlés et relevés. Plutôt en sol acide.
Molybdenum deficiency (Mo) :: Pale leaves with scorched, upturned margins. Mostly in acid soils.
نقص الموليبدينوم (Mo) :: أوراق شاحبة بحواف محترقة ومرفوعة. غالبا في الترب الحامضية.
x_n|exces|*|curl|plante,fleur,apex|
Excès d'azote (N) :: Végétation très vigoureuse vert foncé, feuilles enroulées, peu de fleurs, fruits retardés.
Excess nitrogen (N) :: Very vigorous dark green growth, curled leaves, few flowers, late fruit.
زيادة الآزوت (N) :: نمو خضري قوي أخضر داكن، التفاف الأوراق، قلة الأزهار وتأخر الثمار.
x_nh4|exces|*|curl,margin,wilt|feuille_agee,racine|
Excès d'ammonium (NH₄) :: Feuilles enroulées vers le bas, bords nécrosés, racines brunes. Vérifier la solution nutritive.
Ammonium toxicity (NH₄) :: Leaves curled downward, necrotic margins, brown roots. Check the nutrient solution.
سمية الأمونيوم (NH₄) :: التفاف الأوراق نحو الأسفل، نخر الحواف، جذور بنية. افحص محلول التسميد.
x_sel|exces|*|margin,wilt|feuille_agee,plante,racine|
Salinité (EC élevée, Na, Cl) :: Pointes et bords brûlés, petites feuilles vert foncé, flétrissement malgré l'eau. Mesurer l'EC du drainage.
Salinity (high EC, Na, Cl) :: Burnt tips and margins, small dark leaves, wilting despite water. Measure drainage EC.
الملوحة (EC مرتفعة، Na، Cl) :: احتراق الأطراف والحواف، أوراق صغيرة داكنة، ذبول رغم وجود الماء. قس EC ماء الصرف.
x_b|exces|*|margin,spots|feuille_agee|
Excès de bore (B) :: Bords des vieilles feuilles jaunes puis brun sec, petites taches le long du bord. Analyser l'eau d'irrigation.
Boron toxicity (B) :: Margins of old leaves yellow then dry brown, small spots along the edge. Test irrigation water.
سمية البور (B) :: اصفرار ثم جفاف بني لحواف الأوراق القديمة مع بقع صغيرة على الحافة. حلل ماء الري.
x_mn|exces|*|spots|feuille_agee,tige|
Excès de manganèse (Mn) :: Petites taches brun-noir le long des nervures des vieilles feuilles. Souvent pH trop bas.
Manganese toxicity (Mn) :: Small brown-black spots along veins of old leaves. Often due to low pH.
سمية المنغنيز (Mn) :: بقع صغيرة بنية سوداء على طول عروق الأوراق القديمة. غالبا بسبب انخفاض pH.
x_k|exces|*|interveinal|feuille_agee,fruit|
Excès de potassium (K) :: Provoque des carences en magnésium et en calcium : vérifier l'équilibre K/Ca/Mg.
Excess potassium (K) :: Induces magnesium and calcium deficiency: check the K/Ca/Mg balance.
زيادة البوتاسيوم (K) :: تسبب نقص المغنيزيوم والكالسيوم: تحقق من توازن K/Ca/Mg.
x_p|exces|*|interveinal|feuille_jeune|
Excès de phosphore (P) :: Bloque le zinc et le fer : jeunes feuilles jaunes entre les nervures.
Excess phosphorus (P) :: Locks up zinc and iron: interveinal yellowing on young leaves.
زيادة الفوسفور (P) :: تعيق امتصاص الزنك والحديد: اصفرار بين عروق الأوراق الفتية.
a_froid|anomalie|*|purple,wilt|feuille_jeune,fleur,plante|
Coup de froid ou gel :: Tissus vitreux puis noirs, teinte violette, mauvaise nouaison après une nuit froide.
Cold or frost damage :: Glassy then black tissue, purple tint, poor fruit set after a cold night.
أضرار البرد أو الصقيع :: أنسجة زجاجية ثم سوداء، لون بنفسجي، ضعف العقد بعد ليلة باردة.
a_chaleur|anomalie|*|margin,fruit,wilt|fruit,feuille_jeune,fleur|
Coup de soleil ou de chaleur :: Plages blanches papyracées sur fruits exposés, feuilles brûlées, chute de fleurs.
Sunscald or heat stress :: White papery patches on exposed fruit, burnt leaves, flower drop.
لفحة الشمس أو الحرارة :: مساحات بيضاء ورقية على الثمار المعرضة، احتراق الأوراق، تساقط الأزهار.
a_phyto|anomalie|*|spots,curl,margin|feuille_jeune,feuille_agee,plante|
Phytotoxicité de traitement :: Brûlures ou déformations régulières apparues après un traitement ou une dérive d'herbicide.
Spray phytotoxicity :: Regular burns or distortion appearing after a treatment or herbicide drift.
سمية المعالجة الكيميائية :: حروق أو تشوهات منتظمة تظهر بعد معالجة أو انجراف مبيد أعشاب.
a_asphyxie|anomalie|*|wilt,yellow|racine,plante|
Asphyxie racinaire :: Flétrissement en sol gorgé d'eau, racines brunes, odeur de fermentation.
Root suffocation :: Wilting in waterlogged soil, brown roots, fermented smell.
اختناق الجذور :: ذبول في تربة مشبعة بالماء، جذور بنية ورائحة تخمر.
a_seche|anomalie|*|wilt|plante|
Manque d'eau ou goutteur bouché :: Plantes isolées ou bout de rang flétris, substrat sec. Contrôler les goutteurs.
Water shortage or clogged dripper :: Single plants or row ends wilted, dry substrate. Check the drippers.
نقص الماء أو انسداد النقاط :: ذبول نباتات منفردة أو نهاية الخط، وسط جاف. افحص النقاطات.
a_eclatement|anomalie|tomate,melon,pasteque,agrumes|fruit|fruit|
Éclatement des fruits :: Fentes radiales ou circulaires après un à-coup d'arrosage ou une forte variation de température.
Fruit cracking :: Radial or circular cracks after a surge in watering or a sharp temperature change.
تشقق الثمار :: تشققات شعاعية أو دائرية بعد ري مفاجئ أو تغير حاد في الحرارة.
a_nouaison|anomalie|*|fruit|fleur,fruit|
Mauvaise nouaison ou fruits déformés :: Coulure des fleurs, fruits creux ou difformes. Contrôler pollinisation, température et humidité.
Poor fruit set or misshapen fruit :: Flower drop, hollow or deformed fruit. Check pollination, temperature and humidity.
ضعف العقد أو تشوه الثمار :: تساقط الأزهار، ثمار مجوفة أو مشوهة. افحص التلقيح والحرارة والرطوبة.
`.trim().split('\n');

export const CATALOG = [];
for (let i = 0; i < RAW.length; i += 4) {
  const [key, cat, crops, pat, organs, flag] = RAW[i].split('|');
  const tr = RAW.slice(i + 1, i + 4).map(l => l.split(' :: '));
  CATALOG.push({ key, cat, crops: crops.split(','), pat: pat.split(','), organs: organs.split(','), regulated: flag === 'R',
    name: { fr: tr[0][0], en: tr[1][0], ar: tr[2][0] }, signs: { fr: tr[0][1], en: tr[1][1], ar: tr[2][1] } });
}
export const byKey = Object.fromEntries(CATALOG.map(c => [c.key, c]));
export const PATTERNS = ['yellow', 'interveinal', 'margin', 'purple', 'mosaic', 'spots', 'powder', 'mold', 'curl', 'wilt', 'mines', 'web', 'insects', 'holes', 'fruit'];
