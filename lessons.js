/* A1 İngilizce müfredatı.
   words : [İngilizce, yaklaşık okunuş, Türkçe]
   quiz  : [tip ('w' kelime | 's' cümle), soru, doğru, yanlış1, yanlış2, yanlış3, konu, açıklama]
   practice / exam : [Türkçe, İngilizce, konu, [diğer doğru cevaplar], [çeldirici kelimeler]] */
const LESSONS = [
{
  id: 1, icon: '👋', title: 'Selamlaşma & Tanışma', desc: 'Merhaba demek, kendini tanıtmak',
  notes: [
    { h: 'Selam verme', p: '<b>Hello</b> her yerde kullanılır. <b>Hi</b> daha samimidir. <b>Good morning / afternoon / evening</b> günün saatine göre söylenir. <b>Good night</b> ise selam değil, ayrılırken veya yatarken söylenen “iyi geceler”dir.' },
    { h: 'Adını söyleme', p: 'İki yol var: <b>My name is Ali.</b> (Benim adım Ali.) veya <b>I am Ali.</b> (Ben Ali’yim.) Konuşurken <b>I am</b> çoğunlukla <b>I’m</b> diye kısalır.' },
    { h: 'Hal hatır', p: '<b>How are you?</b> sorusuna <b>I’m fine, thank you. And you?</b> diye cevap verebilirsin.' }
  ],
  words: [
    ['Hello','helóv','Merhaba'], ['Hi','hay','Selam'], ['Good morning','gud morning','Günaydın'],
    ['Good afternoon','gud aaftırnuun','İyi günler (öğleden sonra)'], ['Good evening','gud iivning','İyi akşamlar'],
    ['Good night','gud nayt','İyi geceler'], ['Goodbye','gudbay','Hoşça kal'], ['See you','sii yuu','Görüşürüz'],
    ['Thank you','tenk yuu','Teşekkür ederim'], ['Please','pliiz','Lütfen'], ['Sorry','sori','Özür dilerim'],
    ['Yes','yes','Evet'], ['No','nov','Hayır'], ['name','neym','isim'], ['friend','frend','arkadaş'],
    ['How are you?','hau aar yuu','Nasılsın?'], ['I am fine','ay em fayn','İyiyim'],
    ['What is your name?','vat iz yor neym','Adın ne?'], ['Nice to meet you','nays tu miit yuu','Tanıştığıma memnun oldum']
  ],
  dialog: [
    ['Anna','Hello! My name is Anna.','Merhaba! Benim adım Anna.'],
    ['Ali','Hi, Anna. I am Ali.','Selam Anna. Ben Ali.'],
    ['Anna','How are you, Ali?','Nasılsın Ali?'],
    ['Ali','I am fine, thank you. And you?','İyiyim, teşekkür ederim. Ya sen?'],
    ['Anna','I am good. Nice to meet you.','Ben de iyiyim. Tanıştığıma memnun oldum.'],
    ['Ali','Nice to meet you too. Goodbye!','Ben de memnun oldum. Hoşça kal!'],
    ['Anna','See you!','Görüşürüz!']
  ],
  practice: [
    ['Benim adım Ali.','My name is Ali','Kendini tanıtma',['I am Ali'],['your','are']],
    ['Nasılsın?','How are you','Hal hatır',[],['is','what']],
    ['Adın ne?','What is your name','Kendini tanıtma',[],['my','how']],
    ['İyiyim, teşekkür ederim.','I am fine thank you','Hal hatır',[],['is','please']],
    ['Tanıştığıma memnun oldum.','Nice to meet you','Tanışma',[],['night','see']]
  ],
  exam: [
    ['Ben Ayşe’yim.','I am Ayşe','Kendini tanıtma',[],['is','my']],
    ['Senin adın Tom mu?','Is your name Tom','Kendini tanıtma',[],['are','my']],
    ['Günaydın, nasılsın?','Good morning how are you','Selamlaşma',[],['night','is']],
    ['Arkadaşımın adı Can.','My friend’s name is Can','Kendini tanıtma',[],['friend','are']]
  ],
  quiz: [
    ['s','Sabah birine nasıl selam verirsin?','Good morning','Good night','Goodbye','Good evening','Selamlaşma','Sabah: Good morning.'],
    ['s','Yatmaya giderken ne dersin?','Good night','Good evening','Good morning','Hello','Selamlaşma','Good night veda / yatma sözüdür.'],
    ['s','“How are you?” sorusunun cevabı hangisi?','I am fine, thank you.','My name is Ali.','Goodbye.','Yes, please.','Hal hatır','Hal hatır sorusuna durumunu söylersin.'],
    ['s','“What is your name?” sorusunun cevabı hangisi?','My name is Ece.','I am fine.','Good morning.','See you.','Kendini tanıtma','İsim sorulunca My name is ... denir.'],
    ['s','Boşluğu doldur: My name ___ Mehmet.','is','am','are','be','Kendini tanıtma','My name = o (it), bu yüzden is.'],
    ['s','Boşluğu doldur: How ___ you?','are','is','am','do','Hal hatır','you ile are kullanılır.'],
    ['s','Boşluğu doldur: I ___ Ali.','am','is','are','my','Kendini tanıtma','I ile yalnızca am kullanılır.'],
    ['s','“Tanıştığıma memnun oldum” hangisi?','Nice to meet you.','How are you?','See you tomorrow.','Thank you.','Tanışma','Nice to meet you.'],
    ['w','Birinden bir şey rica ederken hangisini eklersin?','Please','Sorry','Goodbye','No','Nezaket','Please = lütfen.'],
    ['w','Birine yanlışlıkla çarptın. Ne dersin?','Sorry','Hello','Thank you','Yes','Nezaket','Sorry = özür dilerim.'],
    ['s','“Thank you” diyen birine hangi karşılık uygundur?','You are welcome.','Good night.','My name is Ali.','No, sorry.','Nezaket','You are welcome = rica ederim.']
  ]
},
{
  id: 2, icon: '🔢', title: 'Sayılar, Yaş & Nereli', desc: '1–20, yaşını ve ülkeni söylemek',
  notes: [
    { h: 'Sayıların mantığı', p: '1–12 ayrı kelimelerdir, ezberlenir. 13–19 çoğunlukla <b>-teen</b> ile biter: four → four<b>teen</b>. Dikkat: <b>thirteen</b> ve <b>fifteen</b> biraz değişir. 20 = <b>twenty</b>.' },
    { h: 'Yaş söyleme', p: 'İngilizcede yaş “sahip olunmaz”, <em>olunur</em>: <b>I am 20 years old.</b> “I have 20 years” demek yanlıştır. Soru: <b>How old are you?</b>' },
    { h: 'Nerelisin?', p: '<b>Where are you from?</b> → <b>I am from Turkey.</b> Ülke adları büyük harfle yazılır. Milliyet için: <b>I am Turkish.</b>' }
  ],
  words: [
    ['one','van','bir (1)'], ['two','tuu','iki (2)'], ['three','trii','üç (3)'], ['four','foor','dört (4)'], ['five','fayv','beş (5)'],
    ['six','siks','altı (6)'], ['seven','sevın','yedi (7)'], ['eight','eyt','sekiz (8)'], ['nine','nayn','dokuz (9)'], ['ten','ten','on (10)'],
    ['eleven','ilevın','on bir (11)'], ['twelve','tvelv','on iki (12)'], ['thirteen','törtiin','on üç (13)'], ['fourteen','fortiin','on dört (14)'],
    ['fifteen','fiftiin','on beş (15)'], ['sixteen','sikstiin','on altı (16)'], ['seventeen','sevıntiin','on yedi (17)'],
    ['eighteen','eytiin','on sekiz (18)'], ['nineteen','nayntiin','on dokuz (19)'], ['twenty','tventi','yirmi (20)'],
    ['How old are you?','hau old aar yuu','Kaç yaşındasın?'], ['years old','yiırz old','yaşında'],
    ['Where are you from?','ver aar yuu from','Nerelisin?'], ['Turkey','törki','Türkiye'],
    ['England','ingılınd','İngiltere'], ['Germany','cörmıni','Almanya']
  ],
  dialog: [
    ['Tom','Hi! Where are you from?','Selam! Nerelisin?'],
    ['Elif','I am from Turkey. And you?','Türkiyeliyim. Ya sen?'],
    ['Tom','I am from England. How old are you?','İngiltereliyim. Kaç yaşındasın?'],
    ['Elif','I am nineteen years old.','On dokuz yaşındayım.'],
    ['Tom','I am twenty. Are you from Ankara?','Ben yirmi yaşındayım. Ankaralı mısın?'],
    ['Elif','No, I am from İzmir.','Hayır, İzmirliyim.']
  ],
  practice: [
    ['Türkiyeliyim.','I am from Turkey','Nerelisin',[],['is','in']],
    ['Kaç yaşındasın?','How old are you','Yaş',[],['is','where']],
    ['On beş yaşındayım.','I am fifteen years old','Yaş',[],['have','fifty']],
    ['Nerelisin?','Where are you from','Nerelisin',[],['how','old']],
    ['O (erkek) Almanyalı.','He is from Germany','Nerelisin',[],['she','are']]
  ],
  exam: [
    ['On iki yaşındayım.','I am twelve years old','Yaş',[],['have','twenty']],
    ['O (kız) İngiltereli.','She is from England','Nerelisin',[],['he','am']],
    ['Sen İzmirli misin?','Are you from İzmir','Nerelisin',[],['is','where']],
    ['Arkadaşım yirmi yaşında.','My friend is twenty years old','Yaş',[],['are','twelve']]
  ],
  quiz: [
    ['w','seven + five = ?','twelve','eleven','thirteen','twenty','Sayılar','7 + 5 = 12 → twelve.'],
    ['w','ten + three = ?','thirteen','thirty','three','fourteen','Sayılar','13 → thirteen.'],
    ['w','twenty − one = ?','nineteen','ninety','nine','eighteen','Sayılar','19 → nineteen.'],
    ['w','Sıradaki sayı: fourteen, ___','fifteen','fiveteen','fifty','sixteen','Sayılar','15 → fifteen (yazılışı değişir).'],
    ['w','two × four = ?','eight','six','eighteen','ten','Sayılar','2 × 4 = 8 → eight.'],
    ['s','Doğru cümle hangisi?','I am ten years old.','I have ten years.','I am ten year.','My age ten old.','Yaş','Yaş: I am ... years old.'],
    ['s','Boşluğu doldur: How ___ are you?','old','age','year','many','Yaş','Kaç yaşındasın: How old are you?'],
    ['s','Boşluğu doldur: ___ are you from?','Where','What','How','Who','Nerelisin','Where = nere.'],
    ['s','Boşluğu doldur: I am ___ Turkey.','from','of','at','to','Nerelisin','from = -den / -li.'],
    ['s','“Where are you from?” sorusunun cevabı hangisi?','I am from Germany.','I am sixteen.','I am fine.','My name is Sam.','Nerelisin','Yer sorulunca I am from ... denir.'],
    ['s','“How old are you?” sorusunun cevabı hangisi?','I am eighteen.','I am from Turkey.','I am good.','Yes, I am.','Yaş','years old söylenmese de olur.']
  ]
},
{
  id: 3, icon: '🧩', title: 'am / is / are & Zamirler', desc: 'Cümlenin temel taşı: “olmak”',
  notes: [
    { h: 'Zamirler', p: '<b>I</b> ben · <b>you</b> sen/siz · <b>he</b> o (erkek) · <b>she</b> o (kadın) · <b>it</b> o (eşya, hayvan) · <b>we</b> biz · <b>they</b> onlar' },
    { h: 'am / is / are', p: '<b>I am</b> · <b>he, she, it is</b> · <b>you, we, they are</b>. Türkçedeki “-yım, -dır, -sın” eklerinin yerini tutar.' },
    { h: 'Olumsuz ve soru', p: 'Olumsuz için <b>not</b> eklenir: <b>He is not tired.</b> (isn’t). Soru için am/is/are başa gelir: <b>Are you happy?</b>' }
  ],
  words: [
    ['I','ay','ben'], ['you','yuu','sen / siz'], ['he','hii','o (erkek)'], ['she','şii','o (kadın)'], ['it','it','o (eşya / hayvan)'],
    ['we','vii','biz'], ['they','dey','onlar'], ['happy','hepi','mutlu'], ['sad','sed','üzgün'], ['tired','tayırd','yorgun'],
    ['hungry','hangri','aç'], ['thirsty','törsti','susamış'], ['student','styuudınt','öğrenci'], ['teacher','tiiçır','öğretmen'],
    ['doctor','daktır','doktor'], ['at home','et hom','evde'], ['at work','et vörk','işte'], ['not','nat','değil']
  ],
  dialog: [
    ['Sam','Are you a student?','Sen öğrenci misin?'],
    ['Zeynep','Yes, I am. Are you a teacher?','Evet. Sen öğretmen misin?'],
    ['Sam','No, I am not. I am a doctor.','Hayır, değilim. Ben doktorum.'],
    ['Zeynep','Is your friend at work?','Arkadaşın işte mi?'],
    ['Sam','No, she is at home. She is tired.','Hayır, o evde. Yorgun.'],
    ['Zeynep','We are hungry. Are you hungry?','Biz açız. Sen aç mısın?'],
    ['Sam','Yes! They are hungry too.','Evet! Onlar da aç.']
  ],
  practice: [
    ['O (kadın) bir öğretmen.','She is a teacher','am/is/are',[],['are','he']],
    ['Biz mutluyuz.','We are happy','am/is/are',[],['is','they']],
    ['Ben yorgun değilim.','I am not tired','Olumsuz',[],['is','no']],
    ['Aç mısın?','Are you hungry','Soru',[],['is','do']],
    ['Onlar evde.','They are at home','Zamirler',[],['is','we']]
  ],
  exam: [
    ['O (erkek) bir doktor.','He is a doctor','Zamirler',[],['she','are']],
    ['Biz öğrenci değiliz.','We are not students','Olumsuz',['We are students not'],['is','am']],
    ['O (kadın) işte mi?','Is she at work','Soru',[],['are','he']],
    ['Onlar üzgün.','They are sad','am/is/are',[],['is','happy']]
  ],
  quiz: [
    ['s','I ___ a student.','am','is','are','be','am/is/are','I → am.'],
    ['s','She ___ happy.','is','am','are','be','am/is/are','she → is.'],
    ['s','They ___ at home.','are','is','am','be','am/is/are','they → are.'],
    ['s','We ___ tired.','are','is','am','be','am/is/are','we → are.'],
    ['s','It ___ a cat.','is','are','am','be','am/is/are','it → is.'],
    ['s','___ you a teacher?','Are','Is','Am','Do','Soru','you ile soru: Are you ...?'],
    ['s','___ he a doctor?','Is','Are','Am','Does','Soru','he ile soru: Is he ...?'],
    ['s','Doğru olumsuz cümle hangisi?','He is not sad.','He not is sad.','He no sad.','He are not sad.','Olumsuz','not, is’ten sonra gelir.'],
    ['w','“Ali and I” yerine hangi zamir gelir?','we','they','you','he','Zamirler','Ali ve ben = biz.'],
    ['w','“Ayşe and Can” yerine hangi zamir gelir?','they','we','she','it','Zamirler','İki kişi (ben yokum) = onlar.'],
    ['w','“my mother” yerine hangi zamir gelir?','she','he','it','they','Zamirler','Anne → she.'],
    ['w','“the book” yerine hangi zamir gelir?','it','he','she','they','Zamirler','Tekil eşya → it.'],
    ['s','“Are you hungry?” sorusunun kısa cevabı hangisi?','Yes, I am.','Yes, you are.','Yes, I is.','Yes, I do.','Soru','Soru you ile, cevap I ile verilir.']
  ]
},
{
  id: 4, icon: '🎒', title: 'Eşyalar, a/an, this/that', desc: 'Çevrendeki nesneler',
  notes: [
    { h: 'a mı, an mı?', p: 'Tekil ve sayılabilir bir eşyadan önce <b>a</b> veya <b>an</b> gelir. Kelime sesli harf sesiyle başlıyorsa <b>an</b>: <b>an apple, an umbrella</b>. Yoksa <b>a</b>: <b>a book</b>.' },
    { h: 'this / that', p: '<b>this</b> = bu (yakındaki). <b>that</b> = şu / o (uzaktaki).' },
    { h: 'Soru sorma', p: '<b>What is this?</b> → <b>It is a pen.</b> · <b>Is that a bag?</b> → <b>Yes, it is.</b> / <b>No, it isn’t.</b>' }
  ],
  words: [
    ['book','buk','kitap'], ['pen','pen','tükenmez kalem'], ['pencil','pensıl','kurşun kalem'], ['bag','beg','çanta'],
    ['phone','fon','telefon'], ['key','kii','anahtar'], ['table','teybıl','masa'], ['chair','çeır','sandalye'],
    ['door','door','kapı'], ['window','vindov','pencere'], ['cup','kap','fincan'], ['watch','vaç','kol saati'],
    ['apple','epıl','elma'], ['egg','eg','yumurta'], ['orange','orınc','portakal'], ['umbrella','ambrela','şemsiye'],
    ['this','dis','bu'], ['that','det','şu / o'], ['What is this?','vat iz dis','Bu ne?']
  ],
  dialog: [
    ['Mia','What is this?','Bu ne?'],
    ['Can','It is a key.','O bir anahtar.'],
    ['Mia','Is that your bag?','Şu senin çantan mı?'],
    ['Can','Yes, it is. This is my phone, too.','Evet. Bu da benim telefonum.'],
    ['Mia','Is that an apple?','Şu bir elma mı?'],
    ['Can','No, it isn’t. It is an orange.','Hayır, değil. O bir portakal.']
  ],
  practice: [
    ['Bu bir kitap.','This is a book','this/that',[],['an','that']],
    ['Şu bir elma.','That is an apple','a/an',[],['a','this']],
    ['Bu ne?','What is this','this/that',[],['that','are']],
    ['Şu senin telefonun mu?','Is that your phone','this/that',[],['this','are']],
    ['O bir şemsiye.','It is an umbrella','a/an',[],['a','this']]
  ],
  exam: [
    ['Bu bir yumurta.','This is an egg','a/an',[],['a','that']],
    ['Şu bir sandalye.','That is a chair','this/that',[],['an','this']],
    ['Bu benim anahtarım.','This is my key','this/that',[],['that','your']],
    ['Şu senin çantan mı?','Is that your bag','this/that',[],['this','my']]
  ],
  quiz: [
    ['s','It is ___ apple.','an','a','are','two','a/an','apple sesli sesle başlar.'],
    ['s','It is ___ book.','a','an','are','am','a/an','book sessiz harfle başlar.'],
    ['s','This is ___ umbrella.','an','a','the two','are','a/an','umbrella → an.'],
    ['s','This is ___ pencil.','a','an','are','some','a/an','pencil → a.'],
    ['s','Hangisi doğru?','an orange','a orange','an banana','a egg','a/an','Sesli sesle başlayana an.'],
    ['w','Elindeki (yakın) kalem için hangisi?','this','that','they','what','this/that','Yakın = this.'],
    ['w','Uzaktaki pencere için hangisi?','that','this','these','it is','this/that','Uzak = that.'],
    ['s','“What is this?” sorusunun cevabı hangisi?','It is a cup.','Yes, it is.','I am a cup.','This are cup.','this/that','What sorusuna It is a ... denir.'],
    ['s','“Is that a door?” — Olumsuz kısa cevap?','No, it isn’t.','No, that not.','No, I am not.','No, it aren’t.','this/that','No, it isn’t.'],
    ['w','Kapıyı açmak için neye ihtiyacın var?','a key','a cup','an egg','a chair','Eşyalar','key = anahtar.'],
    ['w','Yağmurda ne kullanırsın?','an umbrella','a table','a pen','an apple','Eşyalar','umbrella = şemsiye.'],
    ['w','Üzerine oturduğun eşya hangisi?','a chair','a door','a watch','a phone','Eşyalar','chair = sandalye.']
  ]
},
{
  id: 5, icon: '👨‍👩‍👧', title: 'Aile, Renkler & Sıfatlar', desc: 'Aileni ve eşyaları tarif etmek',
  notes: [
    { h: 'İyelik', p: '<b>my</b> benim · <b>your</b> senin · <b>his</b> onun (erkek) · <b>her</b> onun (kadın) · <b>our</b> bizim · <b>their</b> onların' },
    { h: 'Sıfatın yeri', p: 'Sıfat isimden <em>önce</em> gelir: <b>a red car</b>. Veya am/is/are’dan sonra gelir: <b>The car is red.</b>' },
    { h: 'Sıfat çoğul olmaz', p: '<b>two big dogs</b> doğrudur; “bigs” denmez. a/an sıfatın sesine göre seçilir: <b>an old house, a big apple</b>.' }
  ],
  words: [
    ['mother','madır','anne'], ['father','faadır','baba'], ['sister','sistır','kız kardeş'], ['brother','bradır','erkek kardeş'],
    ['daughter','dootır','kız evlat'], ['son','san','oğul'], ['grandmother','grenmadır','büyükanne'], ['grandfather','grenfaadır','büyükbaba'],
    ['red','red','kırmızı'], ['blue','bluu','mavi'], ['green','griin','yeşil'], ['yellow','yelov','sarı'],
    ['black','blek','siyah'], ['white','vayt','beyaz'], ['big','big','büyük'], ['small','smool','küçük'],
    ['old','old','yaşlı / eski'], ['young','yang','genç'], ['new','nyuu','yeni'], ['tall','tool','uzun boylu'],
    ['beautiful','byuutıfıl','güzel'], ['his','hiz','onun (erkek)'], ['her','hör','onun (kadın)']
  ],
  dialog: [
    ['Lucy','Is this your family?','Bu senin ailen mi?'],
    ['Emre','Yes. This is my mother and this is my father.','Evet. Bu annem, bu da babam.'],
    ['Lucy','Who is the tall man?','Uzun boylu adam kim?'],
    ['Emre','He is my brother. His name is Mert.','O benim erkek kardeşim. Adı Mert.'],
    ['Lucy','And the young woman?','Peki genç kadın?'],
    ['Emre','She is my sister. Her car is red.','O kız kardeşim. Arabası kırmızı.'],
    ['Lucy','You have a beautiful family.','Güzel bir ailen var.']
  ],
  practice: [
    ['Annem genç.','My mother is young','Aile',[],['old','your']],
    ['Bu kırmızı bir çanta.','This is a red bag','Sıfat sırası',[],['an','blue']],
    ['Onun (erkek) adı Mert.','His name is Mert','İyelik',[],['her','he']],
    ['Babam uzun boylu.','My father is tall','Sıfatlar',[],['small','are']],
    ['Büyük, mavi bir kapı.','A big blue door','Sıfat sırası',[],['an','small']]
  ],
  exam: [
    ['Onun (kadın) arabası yeni.','Her car is new','İyelik',[],['his','she']],
    ['Büyükannem yaşlı.','My grandmother is old','Aile',[],['grandfather','young']],
    ['O küçük, beyaz bir köpek.','It is a small white dog','Sıfat sırası',[],['an','black']],
    ['Senin erkek kardeşin uzun boylu mu?','Is your brother tall','Sıfatlar',[],['sister','are']]
  ],
  quiz: [
    ['w','Annenin annesi kimdir?','grandmother','sister','daughter','grandfather','Aile','grandmother = büyükanne.'],
    ['w','Babanın oğlu (sen değilsen) kimdir?','brother','son','father','sister','Aile','brother = erkek kardeş.'],
    ['s','He is Ali. ___ car is black.','His','Her','He','Their','İyelik','Erkek → his.'],
    ['s','She is Ece. ___ bag is blue.','Her','His','She','Our','İyelik','Kadın → her.'],
    ['s','We are students. ___ teacher is young.','Our','We','Their','His','İyelik','Biz → our.'],
    ['s','Hangisi doğru sıralanmış?','a green apple','a apple green','green a apple','an apple green','Sıfat sırası','a + sıfat + isim.'],
    ['s','Hangisi doğru?','two big dogs','two bigs dogs','two dogs bigs','two bigs dog','Sıfat sırası','Sıfat çoğul eki almaz.'],
    ['s','It is ___ old house.','an','a','are','two','Sıfatlar','old sesli sesle başlar.'],
    ['w','“big” kelimesinin zıttı hangisi?','small','tall','old','new','Sıfatlar','big ↔ small.'],
    ['w','“old” kelimesinin zıttı (insan için) hangisi?','young','small','big','white','Sıfatlar','old ↔ young.'],
    ['w','Güneş genelde hangi renkle çizilir?','yellow','black','green','blue','Renkler','yellow = sarı.'],
    ['w','Süt ne renktir?','white','red','black','blue','Renkler','white = beyaz.']
  ]
},
{
  id: 6, icon: '⏰', title: 'Günlük Rutinler & Saatler', desc: 'Geniş zaman ve saat söyleme',
  notes: [
    { h: 'Geniş zaman', p: 'Her gün / genelde yaptığın işler: <b>I get up at seven.</b> <b>He, she, it</b> ile fiile <b>-s / -es</b> eklenir: <b>She works. He goes. He has.</b>' },
    { h: 'Olumsuz ve soru', p: '<b>I don’t work.</b> · <b>He doesn’t work.</b> · <b>Do you work?</b> · <b>Does she work?</b> — does / doesn’t varsa fiil <b>-s almaz</b>.' },
    { h: 'Saatler', p: '<b>What time is it?</b> → <b>It is seven o’clock.</b> (7:00) · <b>half past seven</b> (7:30) · <b>quarter past seven</b> (7:15) · <b>quarter to eight</b> (7:45)' }
  ],
  words: [
    ['get up','get ap','kalkmak'], ['wake up','veyk ap','uyanmak'], ['have breakfast','hev brekfıst','kahvaltı etmek'],
    ['go to work','gov tu vörk','işe gitmek'], ['go to school','gov tu skuul','okula gitmek'], ['study','stadi','ders çalışmak'],
    ['work','vörk','çalışmak'], ['come home','kam hom','eve gelmek'], ['cook dinner','kuk dinır','akşam yemeği pişirmek'],
    ['watch TV','vaç tii vii','televizyon izlemek'], ['read','riid','okumak'], ['sleep','sliip','uyumak'],
    ['every day','evri dey','her gün'], ['morning','morning','sabah'], ['night','nayt','gece'],
    ['What time is it?','vat taym iz it','Saat kaç?'], ['o’clock','ı klok','tam saat'],
    ['half past','haaf paast','buçuk'], ['quarter past','kvortır paast','çeyrek geçe'], ['quarter to','kvortır tu','çeyrek kala']
  ],
  dialog: [
    ['Kate','What time do you get up?','Saat kaçta kalkarsın?'],
    ['Burak','I get up at seven o’clock.','Saat yedide kalkarım.'],
    ['Kate','Do you have breakfast?','Kahvaltı yapar mısın?'],
    ['Burak','Yes, I do. Then I go to work at half past eight.','Evet. Sonra sekiz buçukta işe giderim.'],
    ['Kate','Does your sister work?','Kız kardeşin çalışıyor mu?'],
    ['Burak','No, she doesn’t. She studies every day.','Hayır. O her gün ders çalışır.'],
    ['Kate','What time is it now?','Şimdi saat kaç?'],
    ['Burak','It is quarter to nine. Goodbye!','Dokuza çeyrek var. Hoşça kal!']
  ],
  practice: [
    ['Saat yedide kalkarım.','I get up at seven','Geniş zaman',[],['gets','in']],
    ['O (kadın) her gün çalışır.','She works every day','He/She -s',[],['work','is']],
    ['Saat kaç?','What time is it','Saatler',[],['how','are']],
    ['Kahvaltı yapar mısın?','Do you have breakfast','Soru (do/does)',[],['does','are']],
    ['O (erkek) televizyon izlemez.','He doesn’t watch TV','Olumsuz',[],['don’t','watches']]
  ],
  exam: [
    ['Sekiz buçukta okula giderim.','I go to school at half past eight','Saatler',[],['goes','quarter']],
    ['O (erkek) akşam yemeği pişirir.','He cooks dinner','He/She -s',[],['cook','is']],
    ['O (kadın) geceleri okur mu?','Does she read at night','Soru (do/does)',[],['do','reads']],
    ['Biz pazar günü çalışmayız.','We don’t work on Sunday','Olumsuz',['On Sunday we don’t work'],['doesn’t','works']]
  ],
  quiz: [
    ['s','She ___ up at six.','gets','get','is get','getting','He/She -s','she → gets.'],
    ['s','I ___ to work every day.','go','goes','am go','going','Geniş zaman','I ile fiil yalın: go.'],
    ['s','He ___ TV at night.','watches','watch','watchs','is watch','He/She -s','ch ile biten fiil -es alır.'],
    ['s','My brother ___ English.','studies','study','studys','studyes','He/She -s','study → studies.'],
    ['s','___ you work on Saturday?','Do','Does','Are','Is','Soru (do/does)','you → Do.'],
    ['s','___ your mother cook?','Does','Do','Is','Are','Soru (do/does)','Anne (she) → Does.'],
    ['s','He ___ like coffee.','doesn’t','don’t','isn’t','not','Olumsuz','he → doesn’t.'],
    ['s','Doğru soru hangisi?','Does he sleep?','Does he sleeps?','Do he sleep?','Is he sleep?','Soru (do/does)','Does varsa fiil -s almaz.'],
    ['w','7:30 nasıl söylenir?','half past seven','half past eight','quarter past seven','seven o’clock','Saatler','30 geçe = half past.'],
    ['w','9:15 nasıl söylenir?','quarter past nine','quarter to nine','half past nine','quarter past eight','Saatler','15 geçe = quarter past.'],
    ['w','4:45 nasıl söylenir?','quarter to five','quarter to four','quarter past four','half past four','Saatler','Beşe çeyrek var.'],
    ['w','12:00 nasıl söylenir?','twelve o’clock','half past twelve','two o’clock','quarter to twelve','Saatler','Tam saat: o’clock.']
  ]
}
];

/* Anlatım örnekleri: her not başlığına göre */
const NOTE_EXAMPLES = {"Selam verme": [["Good morning, Anna.", "Günaydın Anna."]], "Adını söyleme": [["I am Ece.", "Ben Ece."]], "Hal hatır": [["How are you, Ali?", "Nasılsın Ali?"]], "Sayıların mantığı": [["I have fourteen books.", "On dört kitabım var."]], "Yaş söyleme": [["How old are you?", "Kaç yaşındasın?"]], "Nerelisin?": [["I am from Turkey. I am Turkish.", "Türkiyeliyim. Türküm."]], "Zamirler": [["He is Ali and she is Ece.", "O Ali, o da Ece."]], "am / is / are": [["We are students.", "Biz öğrenciyiz."]], "Olumsuz ve soru": [["Is she at home?", "O evde mi?"]], "a mı, an mı?": [["This is a book and that is an apple.", "Bu bir kitap, şu da bir elma."]], "this / that": [["This is my pen. That is your pen.", "Bu benim kalemim. Şu senin kalemin."]], "Soru sorma": [["Is this a key? Yes, it is.", "Bu bir anahtar mı? Evet."]], "İyelik": [["This is her bag.", "Bu onun çantası."]], "Sıfatın yeri": [["I have a blue pen.", "Mavi bir kalemim var."]], "Sıfat çoğul olmaz": [["They are two small dogs.", "Onlar iki küçük köpek."]], "Geniş zaman": [["He gets up at six.", "O altıda kalkar."]], "Saatler": [["It is half past nine.", "Saat dokuz buçuk."]]};
LESSONS.forEach(L => L.notes.forEach(n => { n.ex = NOTE_EXAMPLES[n.h] || []; }));
LESSONS[5].notes[1].ex = [['Does he work? No, he doesn’t.', 'O çalışıyor mu? Hayır.']];
