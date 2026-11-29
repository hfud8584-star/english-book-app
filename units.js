// =====================================================
//  محتوى الكتاب — هذا هو الملف الوحيد الذي تعدّله لإضافة الدروس
// =====================================================
//  كل وحدة = كائن بين { } داخل القائمة UNITS.
//  لإضافة وحدة: انسخ الوحدة 1 كاملة، الصقها مكان وحدة مقفلة، وغيّر المحتوى.
//
//  الحقول:
//    number   رقم الوحدة
//    name     اسم الوحدة
//    reading  نصوص القراءة: كل نص = { title: العنوان، lesson: رقم الدرس، text: [ الفقرات ] }
//    words    الكلمات: en = الإنكليزي، ar = المعنى
//    quiz     الأسئلة: q = السؤال، options = الخيارات، answer = رقم الجواب الصحيح (يبدأ العد من 0)
//    summary  الملخص (كل نقطة سطر)
//    video    رابط فيديو الشرح (يوتيوب أو ملف mp4) — اتركه "" إذا لم يجهز بعد
//    locked   true = الوحدة مقفلة (لم تُضف بعد)
// =====================================================

const UNITS = [
  {
    "number": 1,
    "name": "Health",
    "reading": [
      {
        "title": "My toe is bleeding",
        "lesson": 1,
        "text": [
          "My shoulder hurts. I did it playing tennis.",
          "I burnt my finger on the oven.",
          "I've got a broken leg. I fractured it in a motorbike accident.",
          "I feel dizzy. I need to lie down.",
          "I've got a pain in my knee. It's really swollen.",
          "I've got a terrible headache. Can I have some painkillers?",
          "I've got a sore throat. It hurts so much that I can't swallow.",
          "I have a temperature of 39.",
          "I have a very bad cold. I can't stop sneezing.",
          "I need this bucket because I think I'm going to be sick.",
          "I've got a bad wrist. I sprained it lifting weights in the gym.",
          "I twisted my ankle playing football.",
          "My toe is bleeding. I cut it on a piece of glass on the beach.",
          "My lips are really dry and sore."
        ]
      },
      {
        "title": "I was ice skating, and I fell over",
        "lesson": 2,
        "text": [
          "Adil: I've hurt my wrist.",
          "Nurse: Sit down, please. I need to take your details.",
          "Nurse: The doctor will see you very soon, Adil.",
          "Doctor: How did you do it?",
          "Adil: I was ice skating, and I fell over.",
          "Adil: Do you think it's broken?",
          "Doctor: Probably not. But you need to have an X-ray to make sure.",
          "Adil: Is it broken?",
          "Doctor: I'm afraid so. It's fractured here.",
          "Doctor: I'm going to put your wrist in plaster.",
          "Adil: How long will I have to keep it on?",
          "Doctor: Six weeks."
        ]
      },
      {
        "title": "My friends were all watching, so I didn't want to give up",
        "lesson": 3,
        "text": [
          "When I was 16, life was great! I was finally part of the school basketball team and had loads of friends. But one day, everything changed. I was swimming in a river with my friends. It was a sunny day, and we were all having lots of fun. I decided to jump off a bridge above us. I climbed up carefully and looked down. It seemed a lot higher than when looking up from the water. It was a bit scary, but my friends were all watching, so I couldn't give up now. I closed my eyes and jumped. That was the last thing I remember.",
          "I woke up in hospital. My parents were sitting next to me. My father told me what happened: the river wasn't deep enough, and I hit the bottom when I dived.",
          "I hurt my back very seriously. Luckily, I was alive, but the doctors said I might not walk again. While my father was talking to me, I was thinking about that moment and how one decision changed my whole life. I decided then to do everything I could to walk again.",
          "After a few days, I started doing physical therapy. The days turned into weeks, the weeks into months, and I was feeling very upset because I wasn't making enough progress. I could have a regular life with my wheelchair: go to school, hang out with friends, that kind of thing. But I wanted to stand up, walk and, more than anything, go back to playing basketball.",
          "That was when the doctors told me they were trying a new technology for patients like me: an exoskeleton. It is a machine that needs to be worn and would help me to not only stand up but also to walk. I couldn't believe it! The week after, we tried it out. The feeling was absolutely amazing: after nearly six months, I was walking again!",
          "I continued my treatment, even more motivated than before. Now I'm completely recovered thanks to the amazing technology and medical professionals. They believe one day exoskeletons will replace wheelchairs completely. And yes, I'm back to playing basketball."
        ]
      },
      {
        "title": "Most smokers take it up as teenagers",
        "lesson": 4,
        "text": [
          "Every year, around 74,000 smokers in the United Kingdom die from their habit. That's about 200 people every day.",
          "Smoking in the UK is highest in the 25–34 age group.",
          "While the number of young people in the UK has been falling, the use of e-cigarettes (vaping) has increased by 50% year by year.",
          "E-cigarettes were made to help people stop smoking, but one in 9 British children have tried them. Many of these young people never smoked cigarettes. Vaping can cause serious health problems.",
          "It is illegal to sell cigarettes or e-cigarettes to children under the age of 18. Yet, around 3% of British 15 year olds are regular smokers.",
          "More than 80% of smokers take up the habit when they are teenagers.",
          "People who smoke a packet of cigarettes a day die on average 7 years earlier than people who have never smoked.",
          "In 2020, as many people in the UK died from smoking as from Covid-19."
        ]
      },
      {
        "title": "Top tips for keeping healthy",
        "lesson": 5,
        "text": [
          "1. Get enough sleep. An average of eight hours a night is about right.",
          "2. Eat a balanced diet. Make sure you eat plenty of fresh fruit and vegetables. Avoid excessive amounts of salt, sugar and animal fat.",
          "3. Never miss breakfast. It's the most important meal of the day.",
          "4. Take some exercise every day. Ideally, do sport three times a week for an hour. If you hate sport, go for a 20-minute walk every day.",
          "5. Drink plenty of water – at least a litre and a half every day. Tea, coffee and soft drinks are NOT water.",
          "6. See the dentist for regular check-ups. And brush your teeth three times a day.",
          "7. Don't drink too much coffee. Tea is better for your heart and can even lower your blood pressure.",
          "8. Don't smoke. If you do, ask a doctor for help with giving it up.",
          "9. Look after your eyes. Get them tested once a year.",
          "10. Be safe when you travel. Make sure you are up to date with vaccinations and take malaria medication if necessary."
        ]
      },
      {
        "title": "Life used to be different",
        "lesson": 6,
        "text": [
          "People used to travel by donkey cart.",
          "Students didn't use to have desks.",
          "Farmers didn't use to have tractors.",
          "Families used to be bigger.",
          "Young people used to have less freedom.",
          "The health service used to be better.",
          "There used to be more poverty.",
          "People used to die younger.",
          "People used to get a better education.",
          "There didn't use to be so much pollution in cities.",
          "Children didn't use to be so rude."
        ]
      },
      {
        "title": "Let's start with diet – People should take responsibility for their own health (by Dr Samir Ramzi)",
        "lesson": 7,
        "text": [
          "Every year, the government spends millions of pounds in healthcare on people who have brought their illnesses on themselves through bad diet, lack of exercise or smoking.",
          "Let's start with diet. In Britain, the number of diabetics goes up every year. The main reason is that people are eating food that contains too much fat, sugar and salt. As a result of this unhealthy diet, 60% of British people are overweight and, therefore, at risk of becoming diabetic.",
          "Next, we need to look at exercise. In the past, people used to walk more or use a bicycle to get around. Now, everyone gets in their car instead of walking, even if the distance is just a kilometre or two. Furthermore, children spend hours playing TV and computer games instead of running about outside. Yet we all know that regular exercise helps us to control our weight and keep our heart healthy.",
          "Finally, let's talk about smoking. There's almost nothing that's worse for your health than this habit. Smoking damages the lungs and heart, and smokers generally need more medical attention than non-smokers.",
          "In my opinion, the government should not give free healthcare to people who don't take care of themselves. People who lead unhealthy lives should pay for their own healthcare. And if they bring up their children in an unhealthy way, they should pay for their children's healthcare, too."
        ]
      },
      {
        "title": "Using your phone behind the wheel",
        "lesson": 8,
        "text": [
          "A: It could be argued that we shouldn't be allowed to use our phones under any circumstance when driving, but, in my opinion, when used correctly, they can be extremely useful and even prevent accidents from happening. Of course, we should never take our eyes off the road to text or check our emails, and people who break the law and do that should be punished, even by losing their licence. However, hands-free phones can be safely used to talk to people without them having to look at the phone. Naturally, you may get a little distracted, but surely the same can be said of someone talking to the driver in the car. In addition, map apps on mobile phones can help people drive in areas they don't know well if their cars don't have a satnav. Consequently, they are less likely to cause an accident as a result of not knowing where they are going.",
          "B: In my point of view, mobile phones and cars don't go together at all. Some people claim that hands-free phones are a good solution, but many accidents are caused by lack of attention, and even if you're not holding your phone, you're still distracted and more prone to causing an accident. Even navigation apps are risky because looking at the map could be enough to cause an accident. For many people, it is also true that, if the phone is at their reach, they might find it too difficult not to check it from time to time, and most people don't realize the risk in taking their eyes off the road even for a couple of seconds. Consequently, to my mind, drivers should definitely put their phones away before they go behind the wheel. Those who are caught texting while driving should be permanently banned from driving."
        ]
      },
      {
        "title": "Against all odds",
        "lesson": 9,
        "text": [
          "Najla Imad Lafta was a happy little Iraqi girl who waited patiently at her doorstep for her father, Mr Imad Lafta, to come home from work. One day, however, when Najla was only three years old, disaster struck: a bomb attached to her father's car went off when Najla Imad Lafta was nearby. She was rushed to hospital and survived the shameless attack, but she lost much of her right arm and both legs.",
          "With the love of her parents and siblings and the support of the Iraqi healthcare system, which provided the necessary treatments and medication to help her, Najla Imad Lafta grew up and adjusted to life in a wheelchair. She went to school and did most things other girls her age did but still longed to run around like the other children.",
          "At the age of ten, her life would change a second time: she discovered table tennis. Even though she had to train to use her left hand to hold the racket (she was born right-handed), she practised tirelessly and soon became very skilled at the sport.",
          "Najla started taking part in competitions, and with hard daily practice, she continued improving her game. She earned a place in the Iraqi Paralympic team aged only 12, when she started receiving support like a small salary and equipment, including prostheses. These proved useful for her because she was able to play standing, which made a big difference to her game. At the age of 16, Najla became the youngest table tennis player to qualify for the Tokyo 2020 Paralympics and won gold at the 2022 Asian Para Games.",
          "In 2024, at just 19 years old, she faced her biggest sporting moment: the Paris 2024 Paralympics. She played skillfully, defeating the main names in the sport and reaching the final against Tokyo 2020 champion Maryna Lytovchenko from Ukraine. In an exciting match, Najla successfully beat her opponent by three sets to one, winning the gold medal she wanted so much and writing her name in history books.",
          "In an interview before setting off to Paris, Najla said 'Never stop, nothing is impossible. With our determination and resolve, we can achieve what we want and make our dreams a reality.'"
        ]
      }
    ],
    "words": [
      {
        "en": "headache",
        "ar": "صداع"
      },
      {
        "en": "sore throat",
        "ar": "التهاب / ألم الحلق"
      },
      {
        "en": "temperature",
        "ar": "حرارة (حمّى)"
      },
      {
        "en": "cold",
        "ar": "زكام"
      },
      {
        "en": "sneeze",
        "ar": "يعطس"
      },
      {
        "en": "swallow",
        "ar": "يبلع"
      },
      {
        "en": "dizzy",
        "ar": "دائخ"
      },
      {
        "en": "swollen",
        "ar": "متورّم"
      },
      {
        "en": "bleeding",
        "ar": "ينزف"
      },
      {
        "en": "burn",
        "ar": "يحرق"
      },
      {
        "en": "sprain",
        "ar": "التواء / يلتوي (المفصل)"
      },
      {
        "en": "twist your ankle",
        "ar": "يلوي كاحله"
      },
      {
        "en": "fracture",
        "ar": "كسر / يكسر (عظم)"
      },
      {
        "en": "wrist",
        "ar": "الرسغ / المعصم"
      },
      {
        "en": "ankle",
        "ar": "الكاحل"
      },
      {
        "en": "painkiller",
        "ar": "مسكّن ألم"
      },
      {
        "en": "X-ray",
        "ar": "صورة أشعة"
      },
      {
        "en": "plaster",
        "ar": "جبس"
      },
      {
        "en": "physical therapy",
        "ar": "علاج طبيعي"
      },
      {
        "en": "wheelchair",
        "ar": "كرسي متحرّك"
      },
      {
        "en": "exoskeleton",
        "ar": "هيكل خارجي آلي (يساعد على المشي)"
      },
      {
        "en": "recover",
        "ar": "يتعافى / يُشفى"
      },
      {
        "en": "give up",
        "ar": "يستسلم / يترك"
      },
      {
        "en": "take up",
        "ar": "يبدأ (عادة أو هواية)"
      },
      {
        "en": "habit",
        "ar": "عادة"
      },
      {
        "en": "balanced diet",
        "ar": "نظام غذائي متوازن"
      },
      {
        "en": "check-up",
        "ar": "فحص دوري"
      },
      {
        "en": "blood pressure",
        "ar": "ضغط الدم"
      },
      {
        "en": "distracted",
        "ar": "مشتّت الانتباه"
      },
      {
        "en": "hands-free",
        "ar": "بدون استخدام اليدين"
      },
      {
        "en": "licence",
        "ar": "إجازة (سوق)"
      },
      {
        "en": "banned",
        "ar": "ممنوع"
      },
      {
        "en": "determination",
        "ar": "عزيمة / إصرار"
      },
      {
        "en": "prostheses",
        "ar": "أطراف صناعية"
      },
      {
        "en": "achieve",
        "ar": "يحقّق"
      },
      {
        "en": "bandage",
        "ar": "ضماد"
      },
      {
        "en": "cream",
        "ar": "مرهم / كريم"
      },
      {
        "en": "pills",
        "ar": "حبوب"
      },
      {
        "en": "medicine",
        "ar": "دواء"
      },
      {
        "en": "elbow",
        "ar": "مرفق"
      },
      {
        "en": "knee",
        "ar": "ركبة"
      },
      {
        "en": "shoulder",
        "ar": "كتف"
      },
      {
        "en": "breathe",
        "ar": "يتنفس"
      },
      {
        "en": "cough",
        "ar": "يسعل"
      },
      {
        "en": "faint",
        "ar": "يُغمى عليه"
      },
      {
        "en": "blood",
        "ar": "دم"
      },
      {
        "en": "bones",
        "ar": "عظام"
      },
      {
        "en": "stomach",
        "ar": "معدة"
      },
      {
        "en": "skin",
        "ar": "جلد"
      },
      {
        "en": "heart",
        "ar": "قلب"
      },
      {
        "en": "sore",
        "ar": "مؤلم / ملتهب"
      },
      {
        "en": "be sick",
        "ar": "يتقيأ"
      },
      {
        "en": "ice skating",
        "ar": "التزلج على الجليد"
      },
      {
        "en": "fall over",
        "ar": "يسقط / يقع أرضاً"
      },
      {
        "en": "hurt",
        "ar": "يؤذي / يؤلم"
      },
      {
        "en": "details",
        "ar": "التفاصيل / البيانات الشخصية"
      },
      {
        "en": "make sure",
        "ar": "يتأكد"
      },
      {
        "en": "I'm afraid so",
        "ar": "للأسف نعم"
      },
      {
        "en": "accident & emergency",
        "ar": "قسم الطوارئ"
      },
      {
        "en": "nurse",
        "ar": "ممرضة"
      },
      {
        "en": "e-cigarette",
        "ar": "سيجارة إلكترونية"
      },
      {
        "en": "vaping",
        "ar": "تدخين السجائر الإلكترونية"
      },
      {
        "en": "illegal",
        "ar": "غير قانوني / ممنوع قانوناً"
      },
      {
        "en": "regular",
        "ar": "منتظم / دائم"
      },
      {
        "en": "on average",
        "ar": "في المعدل"
      },
      {
        "en": "quit",
        "ar": "يترك / يقلع عن"
      },
      {
        "en": "pick up",
        "ar": "يُقِلّ شخصاً (بالسيارة) / يلتقط"
      },
      {
        "en": "turn off",
        "ar": "يطفئ"
      },
      {
        "en": "turn down",
        "ar": "يخفض (الصوت)"
      },
      {
        "en": "try on",
        "ar": "يجرّب (ملابس / حذاء)"
      },
      {
        "en": "unhealthy",
        "ar": "غير صحي"
      },
      {
        "en": "impossible",
        "ar": "مستحيل"
      },
      {
        "en": "inexpensive",
        "ar": "غير مكلف / رخيص"
      },
      {
        "en": "irregular",
        "ar": "غير منتظم"
      },
      {
        "en": "donkey cart",
        "ar": "عربة يجرّها حمار"
      },
      {
        "en": "tractor",
        "ar": "جرّار زراعي"
      },
      {
        "en": "freedom",
        "ar": "حرية"
      },
      {
        "en": "poverty",
        "ar": "فقر"
      },
      {
        "en": "pollution",
        "ar": "تلوث"
      },
      {
        "en": "rude",
        "ar": "غير مؤدب / وقح"
      },
      {
        "en": "health service",
        "ar": "الخدمات الصحية"
      },
      {
        "en": "souq",
        "ar": "سوق"
      },
      {
        "en": "responsibility",
        "ar": "مسؤولية"
      },
      {
        "en": "healthcare",
        "ar": "الرعاية الصحية"
      },
      {
        "en": "diet",
        "ar": "النظام الغذائي"
      },
      {
        "en": "diabetic",
        "ar": "مصاب بالسكري"
      },
      {
        "en": "overweight",
        "ar": "وزنه زائد"
      },
      {
        "en": "lack of",
        "ar": "قلّة / نقص"
      },
      {
        "en": "lungs",
        "ar": "الرئتان"
      },
      {
        "en": "non-smoker",
        "ar": "غير مدخّن"
      },
      {
        "en": "bring up",
        "ar": "يربّي (الأطفال)"
      },
      {
        "en": "medical attention",
        "ar": "رعاية طبية"
      },
      {
        "en": "furthermore",
        "ar": "علاوة على ذلك"
      },
      {
        "en": "consequently",
        "ar": "نتيجة لذلك"
      }
    ],
    "quiz": [
      {
        "q": "I ___ to school when a car nearly hit me.",
        "options": [
          "cycled",
          "was cycling",
          "am cycling"
        ],
        "answer": 1,
        "lesson": 2
      },
      {
        "q": "Samira got hurt because she ___ a seat belt.",
        "options": [
          "wasn't wearing",
          "doesn't wear",
          "isn't wearing"
        ],
        "answer": 0,
        "lesson": 2
      },
      {
        "q": "I was ice skating, and I ___ over.",
        "options": [
          "was falling",
          "fall",
          "fell"
        ],
        "answer": 2,
        "lesson": 2
      },
      {
        "q": "Most smokers ___ the habit when they are teenagers.",
        "options": [
          "give up",
          "take up",
          "look after"
        ],
        "answer": 1,
        "lesson": 4
      },
      {
        "q": "You should really ___ vaping. It's a terrible habit!",
        "options": [
          "give up",
          "take up",
          "pick up"
        ],
        "answer": 0,
        "lesson": 4
      },
      {
        "q": "Films ___ black and white. Now they are usually in colour.",
        "options": [
          "use to be",
          "are used to",
          "used to be"
        ],
        "answer": 2,
        "lesson": 6
      },
      {
        "q": "People ___ computers, but now everyone has them.",
        "options": [
          "didn't use to have",
          "didn't used to have",
          "don't use to have"
        ],
        "answer": 0,
        "lesson": 6
      },
      {
        "q": "Which phrase do we use to give an opinion?",
        "options": [
          "As a result",
          "In my opinion",
          "Firstly"
        ],
        "answer": 1,
        "lesson": 7
      },
      {
        "q": "Which phrase do we use to talk about results?",
        "options": [
          "Consequently",
          "Personally, I think",
          "Last but not least"
        ],
        "answer": 0,
        "lesson": 7
      },
      {
        "q": "I've got a sore throat. It hurts so much that I can't ___.",
        "options": [
          "sneeze",
          "swallow",
          "walk"
        ],
        "answer": 1,
        "lesson": 1
      },
      {
        "q": "I ___ my ankle playing football.",
        "options": [
          "twisted",
          "burnt",
          "bled"
        ],
        "answer": 0,
        "lesson": 1
      },
      {
        "q": "Why did Ammar hurt his back?",
        "options": [
          "He fell off his bike.",
          "He was playing basketball.",
          "The river wasn't deep enough."
        ],
        "answer": 2,
        "lesson": 3
      },
      {
        "q": "What helped Ammar to walk again?",
        "options": [
          "An exoskeleton",
          "A wheelchair",
          "Painkillers"
        ],
        "answer": 0,
        "lesson": 3
      },
      {
        "q": "Which sport does Najla Imad Lafta play?",
        "options": [
          "Swimming",
          "Table tennis",
          "Basketball"
        ],
        "answer": 1,
        "lesson": 9
      },
      {
        "q": "Najla won the gold medal at the ___.",
        "options": [
          "Tokyo 2020 Paralympics",
          "Paris 2024 Paralympics",
          "Olympic Games"
        ],
        "answer": 1,
        "lesson": 9
      },
      {
        "q": "Writer B thinks drivers should ___.",
        "options": [
          "use hands-free phones",
          "use navigation apps",
          "put their phones away before driving"
        ],
        "answer": 2,
        "lesson": 8
      },
      {
        "q": "Which set does 'cream' belong to?",
        "options": [
          "Treatment",
          "Joints",
          "Verbs",
          "Inside and outside the body"
        ],
        "answer": 0,
        "lesson": 1
      },
      {
        "q": "Which set does 'pills' belong to?",
        "options": [
          "Treatment",
          "Joints",
          "Verbs",
          "Inside and outside the body"
        ],
        "answer": 0,
        "lesson": 1
      },
      {
        "q": "Which set does 'plaster' belong to?",
        "options": [
          "Treatment",
          "Joints",
          "Verbs",
          "Inside and outside the body"
        ],
        "answer": 0,
        "lesson": 1
      },
      {
        "q": "Which set does 'medicine' belong to?",
        "options": [
          "Treatment",
          "Joints",
          "Verbs",
          "Inside and outside the body"
        ],
        "answer": 0,
        "lesson": 1
      },
      {
        "q": "Which set does 'wrist' belong to?",
        "options": [
          "Treatment",
          "Joints",
          "Verbs",
          "Inside and outside the body"
        ],
        "answer": 1,
        "lesson": 1
      },
      {
        "q": "Which set does 'elbow' belong to?",
        "options": [
          "Treatment",
          "Joints",
          "Verbs",
          "Inside and outside the body"
        ],
        "answer": 1,
        "lesson": 1
      },
      {
        "q": "Which set does 'knee' belong to?",
        "options": [
          "Treatment",
          "Joints",
          "Verbs",
          "Inside and outside the body"
        ],
        "answer": 1,
        "lesson": 1
      },
      {
        "q": "Which set does 'shoulder' belong to?",
        "options": [
          "Treatment",
          "Joints",
          "Verbs",
          "Inside and outside the body"
        ],
        "answer": 1,
        "lesson": 1
      },
      {
        "q": "Which set does 'cough' belong to?",
        "options": [
          "Treatment",
          "Joints",
          "Verbs",
          "Inside and outside the body"
        ],
        "answer": 2,
        "lesson": 1
      },
      {
        "q": "Which set does 'sneeze' belong to?",
        "options": [
          "Treatment",
          "Joints",
          "Verbs",
          "Inside and outside the body"
        ],
        "answer": 2,
        "lesson": 1
      },
      {
        "q": "Which set does 'swallow' belong to?",
        "options": [
          "Treatment",
          "Joints",
          "Verbs",
          "Inside and outside the body"
        ],
        "answer": 2,
        "lesson": 1
      },
      {
        "q": "Which set does 'faint' belong to?",
        "options": [
          "Treatment",
          "Joints",
          "Verbs",
          "Inside and outside the body"
        ],
        "answer": 2,
        "lesson": 1
      },
      {
        "q": "Which set does 'stomach' belong to?",
        "options": [
          "Treatment",
          "Joints",
          "Verbs",
          "Inside and outside the body"
        ],
        "answer": 3,
        "lesson": 1
      },
      {
        "q": "Which set does 'skin' belong to?",
        "options": [
          "Treatment",
          "Joints",
          "Verbs",
          "Inside and outside the body"
        ],
        "answer": 3,
        "lesson": 1
      },
      {
        "q": "Which set does 'heart' belong to?",
        "options": [
          "Treatment",
          "Joints",
          "Verbs",
          "Inside and outside the body"
        ],
        "answer": 3,
        "lesson": 1
      },
      {
        "q": "'Have you got a cold?' 'No, I always ____ when I put pepper on my food.'",
        "options": [
          "bleeding",
          "broken",
          "dizzy",
          "hurts",
          "pain",
          "sick",
          "sneeze",
          "sore"
        ],
        "answer": 6,
        "lesson": 1
      },
      {
        "q": "He was ____ three times in the night. I think the food at the restaurant where he ate wasn't very fresh.",
        "options": [
          "bleeding",
          "broken",
          "dizzy",
          "hurts",
          "pain",
          "sick",
          "sneeze",
          "sore"
        ],
        "answer": 5,
        "lesson": 1
      },
      {
        "q": "She cut her hand while she was chopping vegetables. It was a very deep cut, and it was ____ a lot, so she had to go to hospital and have it stitched.",
        "options": [
          "bleeding",
          "broken",
          "dizzy",
          "hurts",
          "pain",
          "sick",
          "sneeze",
          "sore"
        ],
        "answer": 0,
        "lesson": 1
      },
      {
        "q": "My back ____ all the time. It only feels OK when I am lying down.",
        "options": [
          "bleeding",
          "broken",
          "dizzy",
          "hurts",
          "pain",
          "sick",
          "sneeze",
          "sore"
        ],
        "answer": 3,
        "lesson": 1
      },
      {
        "q": "She can't play tennis. She has ____ her right arm.",
        "options": [
          "bleeding",
          "broken",
          "dizzy",
          "hurts",
          "pain",
          "sick",
          "sneeze",
          "sore"
        ],
        "answer": 1,
        "lesson": 1
      },
      {
        "q": "I went swimming yesterday, and now my eyes are ____ from the chemicals in the pool.",
        "options": [
          "bleeding",
          "broken",
          "dizzy",
          "hurts",
          "pain",
          "sick",
          "sneeze",
          "sore"
        ],
        "answer": 7,
        "lesson": 1
      },
      {
        "q": "Where exactly is the ____, and how long have you had it?",
        "options": [
          "bleeding",
          "broken",
          "dizzy",
          "hurts",
          "pain",
          "sick",
          "sneeze",
          "sore"
        ],
        "answer": 4,
        "lesson": 1
      },
      {
        "q": "It was a very hot day, and she hadn't eaten or drunk anything all day. That's why she suddenly went pale and felt ____ during the lesson.",
        "options": [
          "bleeding",
          "broken",
          "dizzy",
          "hurts",
          "pain",
          "sick",
          "sneeze",
          "sore"
        ],
        "answer": 2,
        "lesson": 1
      },
      {
        "q": "My knee ____ when I walk.",
        "options": [
          "hurts",
          "sore",
          "pain"
        ],
        "answer": 0,
        "lesson": 1
      },
      {
        "q": "I've got a ____ in my back.",
        "options": [
          "hurt",
          "sore",
          "pain"
        ],
        "answer": 2,
        "lesson": 1
      },
      {
        "q": "After the long walk, my feet were very ____.",
        "options": [
          "hurt",
          "sore",
          "pain"
        ],
        "answer": 1,
        "lesson": 1
      },
      {
        "q": "My arm ____ a lot yesterday.",
        "options": [
          "hurt",
          "sore",
          "pain"
        ],
        "answer": 0,
        "lesson": 1
      },
      {
        "q": "I twisted my ____ playing football.",
        "options": [
          "ankle",
          "heart",
          "skin"
        ],
        "answer": 0,
        "lesson": 1
      },
      {
        "q": "I've got a sore throat. I can't ____.",
        "options": [
          "swallow",
          "sneeze",
          "faint"
        ],
        "answer": 0,
        "lesson": 1
      },
      {
        "q": "I've got a terrible headache. Can I have some ____?",
        "options": [
          "painkillers",
          "bandages",
          "bones"
        ],
        "answer": 0,
        "lesson": 1
      },
      {
        "q": "I ____ my wrist lifting weights in the gym.",
        "options": [
          "sprained",
          "burnt",
          "sneezed"
        ],
        "answer": 0,
        "lesson": 1
      },
      {
        "q": "While Ali ___ a shower, somebody knocked at the front door.",
        "options": [
          "had",
          "was having",
          "is having"
        ],
        "answer": 1,
        "lesson": 2
      },
      {
        "q": "I was cleaning my room, and I ___ £30 under my bed.",
        "options": [
          "found",
          "was finding",
          "find"
        ],
        "answer": 0,
        "lesson": 2
      },
      {
        "q": "Luckily, Reema ___ very fast when the child ran into the road.",
        "options": [
          "didn't drive",
          "wasn't driving",
          "doesn't drive"
        ],
        "answer": 1,
        "lesson": 2
      },
      {
        "q": "A thief took our clothes while we ___.",
        "options": [
          "swam",
          "were swimming",
          "are swimming"
        ],
        "answer": 1,
        "lesson": 2
      },
      {
        "q": "My sister ___ my purse under the bed while I wasn't looking.",
        "options": [
          "hid",
          "was hiding",
          "hides"
        ],
        "answer": 0,
        "lesson": 2
      },
      {
        "q": "As she was carrying the shopping from the car, my grandmother ___ and broke her ankle.",
        "options": [
          "was slipping",
          "slipped",
          "slips"
        ],
        "answer": 1,
        "lesson": 2
      },
      {
        "q": "We use the past continuous for the ___ action.",
        "options": [
          "longer",
          "shorter",
          "future"
        ],
        "answer": 0,
        "lesson": 2
      },
      {
        "q": "You need to have an X-ray to make ___.",
        "options": [
          "sure",
          "sore",
          "well"
        ],
        "answer": 0,
        "lesson": 2
      },
      {
        "q": "About how many people in the UK die from smoking every day?",
        "options": [
          "74",
          "200",
          "2,000"
        ],
        "answer": 1,
        "lesson": 4
      },
      {
        "q": "More than ___ of smokers take up the habit when they are teenagers.",
        "options": [
          "3%",
          "50%",
          "80%"
        ],
        "answer": 2,
        "lesson": 4
      },
      {
        "q": "Smoking is terrible. You should give ___.",
        "options": [
          "up it",
          "it up",
          "it"
        ],
        "answer": 1,
        "lesson": 4
      },
      {
        "q": "I like these shoes. Can I ___?",
        "options": [
          "try them on",
          "try on them",
          "on try them"
        ],
        "answer": 0,
        "lesson": 4
      },
      {
        "q": "Which sentence is NOT correct?",
        "options": [
          "Turn off the light.",
          "Turn the light off.",
          "Turn off it."
        ],
        "answer": 2,
        "lesson": 4
      },
      {
        "q": "The opposite of 'patient' is ___.",
        "options": [
          "unpatient",
          "impatient",
          "inpatient"
        ],
        "answer": 1,
        "lesson": 4
      },
      {
        "q": "The opposite of 'legal' is ___.",
        "options": [
          "illegal",
          "unlegal",
          "irlegal"
        ],
        "answer": 0,
        "lesson": 4
      },
      {
        "q": "The opposite of 'fair' is ___.",
        "options": [
          "infair",
          "imfair",
          "unfair"
        ],
        "answer": 2,
        "lesson": 4
      },
      {
        "q": "Which TV programmes ___ when you were little, Grandma?",
        "options": [
          "did you used to watch",
          "did you use to watch",
          "you used to watch"
        ],
        "answer": 1,
        "lesson": 6
      },
      {
        "q": "We ___ around watching a box!",
        "options": [
          "didn't use to sit",
          "didn't used to sit",
          "not used to sit"
        ],
        "answer": 0,
        "lesson": 6
      },
      {
        "q": "Families ___ bigger in the past.",
        "options": [
          "use to be",
          "used to be",
          "were used to"
        ],
        "answer": 1,
        "lesson": 6
      },
      {
        "q": "Life is faster now than it ___.",
        "options": [
          "used to be",
          "use to be",
          "used to"
        ],
        "answer": 0,
        "lesson": 6
      },
      {
        "q": "Streets aren't as ___ as they used to be.",
        "options": [
          "clean",
          "cleaner",
          "cleanest"
        ],
        "answer": 0,
        "lesson": 6
      },
      {
        "q": "Life was ___ back then. We had to work harder.",
        "options": [
          "more difficult",
          "difficulter",
          "most difficult"
        ],
        "answer": 0,
        "lesson": 6
      },
      {
        "q": "'used to' talks about things that ___.",
        "options": [
          "were true in the past but are not true now",
          "are true now",
          "will happen in the future"
        ],
        "answer": 0,
        "lesson": 6
      },
      {
        "q": "___ diet. In Britain, the number of diabetics goes up every year.",
        "options": [
          "Let's start with",
          "Yet",
          "As a result of this"
        ],
        "answer": 0,
        "lesson": 7
      },
      {
        "q": "___ that people are eating food that contains too much fat, sugar and salt.",
        "options": [
          "Finally",
          "The main reason is",
          "In the past"
        ],
        "answer": 1,
        "lesson": 7
      },
      {
        "q": "___ unhealthy diet, 60% of British people are overweight.",
        "options": [
          "As a result of this",
          "Furthermore",
          "In my opinion"
        ],
        "answer": 0,
        "lesson": 7
      },
      {
        "q": "___, the government should not give free healthcare to people who don't take care of themselves.",
        "options": [
          "In my opinion",
          "Next",
          "Yet"
        ],
        "answer": 0,
        "lesson": 7
      },
      {
        "q": "Which phrase do we use for LISTING points?",
        "options": [
          "Furthermore",
          "Consequently",
          "Because of"
        ],
        "answer": 0,
        "lesson": 7
      },
      {
        "q": "Which phrase talks about CAUSES?",
        "options": [
          "This is caused by",
          "Therefore",
          "Lastly"
        ],
        "answer": 0,
        "lesson": 7
      },
      {
        "q": "Our health system is under a lot of pressure, and this is caused ___ people not caring about themselves.",
        "options": [
          "by",
          "of",
          "from"
        ],
        "answer": 0,
        "lesson": 7
      },
      {
        "q": "'bring up' (children) means ___.",
        "options": [
          "raise",
          "carry",
          "forget"
        ],
        "answer": 0,
        "lesson": 7
      }
    ],
    "summary": [
      "<div dir=\"rtl\" style=\"text-align:right;direction:rtl;line-height:1.9\"><h3>📘 الدرس 1: My toe is bleeding — وصف المشاكل الصحية</h3>\n<p><b>الفكرة:</b> نتعلم كيف نقول ما يؤلمنا وما حدث لنا.</p>\n<p><b>تراكيب مهمة:</b><br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">I've got a + noun</bdi> ← عندي … مثل: <bdi dir=\"ltr\" style=\"font-weight:bold\">I've got a headache</bdi> (عندي صداع)، <bdi dir=\"ltr\" style=\"font-weight:bold\">I've got a sore throat</bdi> (حلقي ملتهب).<br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">My + body part + hurts</bdi> ← … يؤلمني: <bdi dir=\"ltr\" style=\"font-weight:bold\">My shoulder hurts</bdi>.<br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">I + past verb + my + body part</bdi> ← لوصف الإصابة: <bdi dir=\"ltr\" style=\"font-weight:bold\">I twisted my ankle</bdi>، <bdi dir=\"ltr\" style=\"font-weight:bold\">I burnt my finger</bdi>، <bdi dir=\"ltr\" style=\"font-weight:bold\">I sprained my wrist</bdi>.</p>\n<p><b>الفرق بين hurt و sore و pain:</b><br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">hurt</bdi> فعل (وماضيه hurt أيضاً): <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">My back hurts.</div><br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">sore</bdi> صفة تأتي بعد is/are: <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">My back is sore.</div><br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">pain</bdi> اسم، ويأتي غالباً مع a أو the: <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">I have a pain in my back.</div></p>\n<p>⚠️ <b>خطأ شائع:</b> لا نقول <bdi dir=\"ltr\" style=\"font-weight:bold\">I have pain my back</bdi>، بل <bdi dir=\"ltr\" style=\"font-weight:bold\">I have a pain in my back</bdi>.</p></div>",
      "<div dir=\"rtl\" style=\"text-align:right;direction:rtl;line-height:1.9\"><h3>📘 الدرس 2: I was ice skating, and I fell over — الماضي المستمر مع الماضي البسيط</h3>\n<p><b>متى نستعملهما معاً؟</b> عندما يحدث فعل قصير في وسط فعل أطول كان مستمراً في الماضي.</p>\n<p>• الفعل <b>الطويل</b> (الخلفية) ← الماضي المستمر: <bdi dir=\"ltr\" style=\"font-weight:bold\">was / were + verb-ing</bdi><br>\n• الفعل <b>القصير</b> (الذي قطعه) ← الماضي البسيط: <bdi dir=\"ltr\" style=\"font-weight:bold\">fell, rang, found</bdi></p>\n<p>مثال: <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">I was ice skating, and I fell over.</div><br>كنت أتزلج (فعل طويل) ← فسقطت (فعل قصير قطعه).</p>\n<p><b>كلمات الربط:</b><br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">while / as</bdi> تأتي قبل الماضي المستمر: <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">While I was eating breakfast, a bird flew into the kitchen.</div><br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">when / and</bdi> تأتي قبل الماضي البسيط: <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">I was eating breakfast when a bird flew into the kitchen.</div></p>\n<p><b>تكوين الماضي المستمر:</b><br>\nI / he / she / it ← <bdi dir=\"ltr\" style=\"font-weight:bold\">was</bdi> + ing &nbsp;|&nbsp; you / we / they ← <bdi dir=\"ltr\" style=\"font-weight:bold\">were</bdi> + ing<br>\nالنفي: <bdi dir=\"ltr\" style=\"font-weight:bold\">wasn't / weren't + ing</bdi> مثل: <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Reema wasn't driving very fast.</div></p>\n<p><b>من الحوار:</b> <bdi dir=\"ltr\" style=\"font-weight:bold\">I'm afraid so</bdi> = للأسف نعم، و<bdi dir=\"ltr\" style=\"font-weight:bold\">to make sure</bdi> = لكي نتأكد، و<bdi dir=\"ltr\" style=\"font-weight:bold\">put your wrist in plaster</bdi> = نضع رسغك في الجبس.</p>\n<p>⚠️ <b>انتبه:</b> بعض الأفعال الماضية شاذة: fall ← fell، find ← found، take ← took، hide ← hid، break ← broke.</p></div>",
      "<div dir=\"rtl\" style=\"text-align:right;direction:rtl;line-height:1.9\"><h3>📘 الدرس 4: Most smokers take it up as teenagers — الأفعال المركّبة والبادئات</h3>\n<p><b>1) الأفعال المركّبة (Phrasal verbs):</b> فعل + حرف مثل up / down / off / on، فيصير له معنى جديد.<br>\n• أحياناً المعنى قريب من الفعل الأصلي: <bdi dir=\"ltr\" style=\"font-weight:bold\">pick you up</bdi> = أُقِلّك بالسيارة.<br>\n• وأحياناً مختلف تماماً: <bdi dir=\"ltr\" style=\"font-weight:bold\">give up</bdi> = يترك / يقلع عن، و<bdi dir=\"ltr\" style=\"font-weight:bold\">take up</bdi> = يبدأ عادة أو هواية.</p>\n<p><b>مكان المفعول به:</b><br>\n• إذا كان <b>اسماً</b> يجوز قبل الحرف أو بعده: <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Turn off the light.</div> = <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Turn the light off.</div><br>\n• إذا كان <b>ضميراً</b> (it / them / him …) يجب أن يأتي قبل الحرف: <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Turn it off.</div> ✅ &nbsp; <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Turn off it.</div> ❌<br>\n• لذلك نقول: <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">You should give it up.</div> و<div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Can I try them on?</div></p>\n<p><b>2) البادئات التي تعني «غير» أو «لا»:</b><br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">un-</bdi> تدخل على أي حرف: <bdi dir=\"ltr\" style=\"font-weight:bold\">unhappy, unfair, unhealthy, unusual</bdi><br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">im-</bdi> فقط قبل m أو p: <bdi dir=\"ltr\" style=\"font-weight:bold\">impossible, impatient, immoral, impolite</bdi><br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">il-</bdi> فقط قبل l: <bdi dir=\"ltr\" style=\"font-weight:bold\">illegal</bdi><br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">ir-</bdi> فقط قبل r: <bdi dir=\"ltr\" style=\"font-weight:bold\">irregular</bdi><br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">in-</bdi> مع كلمات أخرى: <bdi dir=\"ltr\" style=\"font-weight:bold\">incorrect, inexpensive, independent, inefficient</bdi></p>\n<p><b>أرقام النص:</b> 200 شخص يومياً، الفئة 25–34، زيادة 50%، واحد من كل 9 أطفال، 3% من أعمار 15 سنة، أكثر من 80% يبدؤون في المراهقة، يموتون أبكر بـ 7 سنوات.</p></div>",
      "<div dir=\"rtl\" style=\"text-align:right;direction:rtl;line-height:1.9\"><h3>📘 الدرس 6: Life used to be different — used to</h3>\n<p><b>المعنى:</b> <bdi dir=\"ltr\" style=\"font-weight:bold\">used to + verb</bdi> تعبّر عن شيء كان يحدث أو كان صحيحاً في الماضي، ولم يعد كذلك الآن. تقابلها بالعربي: «كان … يـ…».<br>\nمثال: <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">People used to travel by donkey cart.</div> = كان الناس يسافرون بعربة الحمار (والآن لا).</p>\n<p><b>الصيغ الثلاث:</b><br>\n• الإثبات: <bdi dir=\"ltr\" style=\"font-weight:bold\">used to</bdi> ← <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Families used to be bigger.</div><br>\n• النفي: <bdi dir=\"ltr\" style=\"font-weight:bold\">didn't use to</bdi> (تُحذف d) ← <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Students didn't use to have desks.</div><br>\n• السؤال: <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Did … use to …?</div> (تُحذف d أيضاً) ← <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Did you use to fight with your brother?</div>، والجواب: <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Yes, I did. / No, I didn't.</div></p>\n<p>⚠️ <b>أشهر خطأ:</b> <bdi dir=\"ltr\" style=\"font-weight:bold\">didn't used to</bdi> ❌ و <bdi dir=\"ltr\" style=\"font-weight:bold\">did you used to</bdi> ❌. بعد did / didn't نكتب <bdi dir=\"ltr\" style=\"font-weight:bold\">use</bdi> بدون d.</p>\n<p><b>المقارنة بين الماضي والحاضر:</b><br>\n• <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Life is faster now than it used to be.</div> = الحياة أسرع الآن مما كانت.<br>\n• <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Streets aren't as clean as they used to be.</div> = الشوارع ليست نظيفة كما كانت.<br>\n• صفات المقارنة: قصيرة + er (harder, bigger)، وطويلة مع more (more difficult, more active)، والشاذة: good ← better.</p></div>",
      "<div dir=\"rtl\" style=\"text-align:right;direction:rtl;line-height:1.9\"><h3>📘 الدرس 7: Let's start with diet — كلمات الربط في المقال</h3>\n<p><b>فكرة المقال:</b> يرى د. سمير رمزي أن على الناس تحمّل مسؤولية صحتهم، لأن الحكومة تنفق الملايين على أمراض سببها سوء التغذية وقلة الرياضة والتدخين.</p>\n<p><b>ترتيب المقال:</b> مقدمة ← النقطة الأولى: الغذاء ← الثانية: الرياضة ← الثالثة: التدخين ← رأي الكاتب.</p>\n<p><b>كلمات الربط حسب وظيفتها:</b><br>\n• <b>إبداء الرأي:</b> <bdi dir=\"ltr\" style=\"font-weight:bold\">In my opinion, … / I feel that … / Personally, I think … / Generally speaking, …</bdi><br>\n• <b>تعداد النقاط:</b> <bdi dir=\"ltr\" style=\"font-weight:bold\">Firstly / Let's start with / Secondly / Next / In addition / Furthermore / On top of that / Finally / Last but not least</bdi><br>\n• <b>الأسباب:</b> <bdi dir=\"ltr\" style=\"font-weight:bold\">One reason is that … / Because of … / This is caused by …</bdi><br>\n• <b>النتائج:</b> <bdi dir=\"ltr\" style=\"font-weight:bold\">As a result, … / Consequently, … / Therefore, …</bdi><br>\n• <b>المقابلة والاستدراك:</b> <bdi dir=\"ltr\" style=\"font-weight:bold\">Yet</bdi> = ومع ذلك، و<bdi dir=\"ltr\" style=\"font-weight:bold\">In the past … Now …</bdi> للمقارنة بين زمنين.</p>\n<p><b>حلول الفراغات:</b> 1 Let's start with، 2 The main reason is، 3 As a result of this، 4 Next, we need to look at، 5 In the past، 6 Now، 7 Furthermore، 8 Yet، 9 Finally, let's talk about، 10 In my opinion.</p>\n<p>💡 <b>للكتابة:</b> استعمل هذه الكلمات في الإنشاء لترتيب أفكارك: ابدأ برأيك، ثم عدّد النقاط، واذكر السبب والنتيجة، واختم بـ <bdi dir=\"ltr\" style=\"font-weight:bold\">Finally</bdi>.</p></div>",
      "Minor health problems: I've got a sore throat / a headache. I twisted my ankle. I sprained my wrist.",
      "hurt / sore / pain: hurt is a verb (My back hurts.), sore is an adjective (My back is sore.), pain is a noun (I have a pain in my back.).",
      "Past continuous + past simple: I was cycling to school when a car nearly hit me. (was/were + -ing for the long action, past simple for the short action)",
      "Phrasal verbs = verb + preposition, often with a new meaning: take up (start a habit), give up (stop), pick up.",
      "used to + verb = things that were true in the past but are not true now: Films used to be black and white.",
      "Negative: didn't use to: People didn't use to have mobile phones.",
      "Giving opinions: In my opinion, … / I feel that … / Personally, I think …",
      "Listing points: Firstly, … / Let's start with … / Next, … / Furthermore, … / Finally, … / Last but not least, …",
      "Causes: One reason is that … / Because of … / This is caused by …",
      "Results: As a result, … / Consequently, … / Therefore, …"
    ],
    "video": "",
    "explain": [
      {
        "lesson": 1,
        "title": "My toe is bleeding",
        "html": "<div dir=\"rtl\" style=\"text-align:right;direction:rtl;line-height:1.9\"><p><b>الفكرة:</b> نتعلم كيف نقول ما يؤلمنا وما حدث لنا.</p>\n<p><b>تراكيب مهمة:</b><br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">I've got a + noun</bdi> ← عندي … مثل: <bdi dir=\"ltr\" style=\"font-weight:bold\">I've got a headache</bdi> (عندي صداع)، <bdi dir=\"ltr\" style=\"font-weight:bold\">I've got a sore throat</bdi> (حلقي ملتهب).<br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">My + body part + hurts</bdi> ← … يؤلمني: <bdi dir=\"ltr\" style=\"font-weight:bold\">My shoulder hurts</bdi>.<br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">I + past verb + my + body part</bdi> ← لوصف الإصابة: <bdi dir=\"ltr\" style=\"font-weight:bold\">I twisted my ankle</bdi>، <bdi dir=\"ltr\" style=\"font-weight:bold\">I burnt my finger</bdi>، <bdi dir=\"ltr\" style=\"font-weight:bold\">I sprained my wrist</bdi>.</p>\n<p><b>الفرق بين hurt و sore و pain:</b><br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">hurt</bdi> فعل (وماضيه hurt أيضاً): <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">My back hurts.</div><br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">sore</bdi> صفة تأتي بعد is/are: <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">My back is sore.</div><br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">pain</bdi> اسم، ويأتي غالباً مع a أو the: <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">I have a pain in my back.</div></p>\n<p>⚠️ <b>خطأ شائع:</b> لا نقول <bdi dir=\"ltr\" style=\"font-weight:bold\">I have pain my back</bdi>، بل <bdi dir=\"ltr\" style=\"font-weight:bold\">I have a pain in my back</bdi>.</p></div>"
      },
      {
        "lesson": 2,
        "title": "I was ice skating, and I fell over",
        "html": "<div dir=\"rtl\" style=\"text-align:right;direction:rtl;line-height:1.9\"><p><b>متى نستعملهما معاً؟</b> عندما يحدث فعل قصير في وسط فعل أطول كان مستمراً في الماضي.</p>\n<p>• الفعل <b>الطويل</b> (الخلفية) ← الماضي المستمر: <bdi dir=\"ltr\" style=\"font-weight:bold\">was / were + verb-ing</bdi><br>\n• الفعل <b>القصير</b> (الذي قطعه) ← الماضي البسيط: <bdi dir=\"ltr\" style=\"font-weight:bold\">fell, rang, found</bdi></p>\n<p>مثال: <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">I was ice skating, and I fell over.</div><br>كنت أتزلج (فعل طويل) ← فسقطت (فعل قصير قطعه).</p>\n<p><b>كلمات الربط:</b><br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">while / as</bdi> تأتي قبل الماضي المستمر: <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">While I was eating breakfast, a bird flew into the kitchen.</div><br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">when / and</bdi> تأتي قبل الماضي البسيط: <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">I was eating breakfast when a bird flew into the kitchen.</div></p>\n<p><b>تكوين الماضي المستمر:</b><br>\nI / he / she / it ← <bdi dir=\"ltr\" style=\"font-weight:bold\">was</bdi> + ing &nbsp;|&nbsp; you / we / they ← <bdi dir=\"ltr\" style=\"font-weight:bold\">were</bdi> + ing<br>\nالنفي: <bdi dir=\"ltr\" style=\"font-weight:bold\">wasn't / weren't + ing</bdi> مثل: <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Reema wasn't driving very fast.</div></p>\n<p><b>من الحوار:</b> <bdi dir=\"ltr\" style=\"font-weight:bold\">I'm afraid so</bdi> = للأسف نعم، و<bdi dir=\"ltr\" style=\"font-weight:bold\">to make sure</bdi> = لكي نتأكد، و<bdi dir=\"ltr\" style=\"font-weight:bold\">put your wrist in plaster</bdi> = نضع رسغك في الجبس.</p>\n<p>⚠️ <b>انتبه:</b> بعض الأفعال الماضية شاذة: fall ← fell، find ← found، take ← took، hide ← hid، break ← broke.</p></div>"
      },
      {
        "lesson": 4,
        "title": "Most smokers take it up as teenagers",
        "html": "<div dir=\"rtl\" style=\"text-align:right;direction:rtl;line-height:1.9\"><p><b>1) الأفعال المركّبة (Phrasal verbs):</b> فعل + حرف مثل up / down / off / on، فيصير له معنى جديد.<br>\n• أحياناً المعنى قريب من الفعل الأصلي: <bdi dir=\"ltr\" style=\"font-weight:bold\">pick you up</bdi> = أُقِلّك بالسيارة.<br>\n• وأحياناً مختلف تماماً: <bdi dir=\"ltr\" style=\"font-weight:bold\">give up</bdi> = يترك / يقلع عن، و<bdi dir=\"ltr\" style=\"font-weight:bold\">take up</bdi> = يبدأ عادة أو هواية.</p>\n<p><b>مكان المفعول به:</b><br>\n• إذا كان <b>اسماً</b> يجوز قبل الحرف أو بعده: <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Turn off the light.</div> = <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Turn the light off.</div><br>\n• إذا كان <b>ضميراً</b> (it / them / him …) يجب أن يأتي قبل الحرف: <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Turn it off.</div> ✅ &nbsp; <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Turn off it.</div> ❌<br>\n• لذلك نقول: <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">You should give it up.</div> و<div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Can I try them on?</div></p>\n<p><b>2) البادئات التي تعني «غير» أو «لا»:</b><br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">un-</bdi> تدخل على أي حرف: <bdi dir=\"ltr\" style=\"font-weight:bold\">unhappy, unfair, unhealthy, unusual</bdi><br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">im-</bdi> فقط قبل m أو p: <bdi dir=\"ltr\" style=\"font-weight:bold\">impossible, impatient, immoral, impolite</bdi><br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">il-</bdi> فقط قبل l: <bdi dir=\"ltr\" style=\"font-weight:bold\">illegal</bdi><br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">ir-</bdi> فقط قبل r: <bdi dir=\"ltr\" style=\"font-weight:bold\">irregular</bdi><br>\n• <bdi dir=\"ltr\" style=\"font-weight:bold\">in-</bdi> مع كلمات أخرى: <bdi dir=\"ltr\" style=\"font-weight:bold\">incorrect, inexpensive, independent, inefficient</bdi></p>\n<p><b>أرقام النص:</b> 200 شخص يومياً، الفئة 25–34، زيادة 50%، واحد من كل 9 أطفال، 3% من أعمار 15 سنة، أكثر من 80% يبدؤون في المراهقة، يموتون أبكر بـ 7 سنوات.</p></div>"
      },
      {
        "lesson": 6,
        "title": "Life used to be different",
        "html": "<div dir=\"rtl\" style=\"text-align:right;direction:rtl;line-height:1.9\"><p><b>المعنى:</b> <bdi dir=\"ltr\" style=\"font-weight:bold\">used to + verb</bdi> تعبّر عن شيء كان يحدث أو كان صحيحاً في الماضي، ولم يعد كذلك الآن. تقابلها بالعربي: «كان … يـ…».<br>\nمثال: <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">People used to travel by donkey cart.</div> = كان الناس يسافرون بعربة الحمار (والآن لا).</p>\n<p><b>الصيغ الثلاث:</b><br>\n• الإثبات: <bdi dir=\"ltr\" style=\"font-weight:bold\">used to</bdi> ← <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Families used to be bigger.</div><br>\n• النفي: <bdi dir=\"ltr\" style=\"font-weight:bold\">didn't use to</bdi> (تُحذف d) ← <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Students didn't use to have desks.</div><br>\n• السؤال: <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Did … use to …?</div> (تُحذف d أيضاً) ← <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Did you use to fight with your brother?</div>، والجواب: <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Yes, I did. / No, I didn't.</div></p>\n<p>⚠️ <b>أشهر خطأ:</b> <bdi dir=\"ltr\" style=\"font-weight:bold\">didn't used to</bdi> ❌ و <bdi dir=\"ltr\" style=\"font-weight:bold\">did you used to</bdi> ❌. بعد did / didn't نكتب <bdi dir=\"ltr\" style=\"font-weight:bold\">use</bdi> بدون d.</p>\n<p><b>المقارنة بين الماضي والحاضر:</b><br>\n• <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Life is faster now than it used to be.</div> = الحياة أسرع الآن مما كانت.<br>\n• <div dir=\"ltr\" style=\"text-align:left;font-weight:bold;margin:4px 0;color:#1f4e9c\">Streets aren't as clean as they used to be.</div> = الشوارع ليست نظيفة كما كانت.<br>\n• صفات المقارنة: قصيرة + er (harder, bigger)، وطويلة مع more (more difficult, more active)، والشاذة: good ← better.</p></div>"
      },
      {
        "lesson": 7,
        "title": "Let's start with diet – People should take responsibility for their own health (by Dr Samir Ramzi)",
        "html": "<div dir=\"rtl\" style=\"text-align:right;direction:rtl;line-height:1.9\"><p><b>فكرة المقال:</b> يرى د. سمير رمزي أن على الناس تحمّل مسؤولية صحتهم، لأن الحكومة تنفق الملايين على أمراض سببها سوء التغذية وقلة الرياضة والتدخين.</p>\n<p><b>ترتيب المقال:</b> مقدمة ← النقطة الأولى: الغذاء ← الثانية: الرياضة ← الثالثة: التدخين ← رأي الكاتب.</p>\n<p><b>كلمات الربط حسب وظيفتها:</b><br>\n• <b>إبداء الرأي:</b> <bdi dir=\"ltr\" style=\"font-weight:bold\">In my opinion, … / I feel that … / Personally, I think … / Generally speaking, …</bdi><br>\n• <b>تعداد النقاط:</b> <bdi dir=\"ltr\" style=\"font-weight:bold\">Firstly / Let's start with / Secondly / Next / In addition / Furthermore / On top of that / Finally / Last but not least</bdi><br>\n• <b>الأسباب:</b> <bdi dir=\"ltr\" style=\"font-weight:bold\">One reason is that … / Because of … / This is caused by …</bdi><br>\n• <b>النتائج:</b> <bdi dir=\"ltr\" style=\"font-weight:bold\">As a result, … / Consequently, … / Therefore, …</bdi><br>\n• <b>المقابلة والاستدراك:</b> <bdi dir=\"ltr\" style=\"font-weight:bold\">Yet</bdi> = ومع ذلك، و<bdi dir=\"ltr\" style=\"font-weight:bold\">In the past … Now …</bdi> للمقارنة بين زمنين.</p>\n<p><b>حلول الفراغات:</b> 1 Let's start with، 2 The main reason is، 3 As a result of this، 4 Next, we need to look at، 5 In the past، 6 Now، 7 Furthermore، 8 Yet، 9 Finally, let's talk about، 10 In my opinion.</p>\n<p>💡 <b>للكتابة:</b> استعمل هذه الكلمات في الإنشاء لترتيب أفكارك: ابدأ برأيك، ثم عدّد النقاط، واذكر السبب والنتيجة، واختم بـ <bdi dir=\"ltr\" style=\"font-weight:bold\">Finally</bdi>.</p></div>"
      }
    ]
  },
  {
    "number": 2,
    "name": "Coming soon",
    "locked": true
  },
  {
    "number": 3,
    "name": "Coming soon",
    "locked": true
  },
  {
    "number": 4,
    "name": "Coming soon",
    "locked": true
  },
  {
    "number": 5,
    "name": "Coming soon",
    "locked": true
  },
  {
    "number": 6,
    "name": "Coming soon",
    "locked": true
  },
  {
    "number": 7,
    "name": "Coming soon",
    "locked": true
  },
  {
    "number": 8,
    "name": "Coming soon",
    "locked": true
  }
];
