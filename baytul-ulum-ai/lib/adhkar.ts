export interface AdhkarItem {
  arabic: string;
  translation: string;
  transliteration?: string;
  count?: number;
  reference?: string;
}

export const morningAdhkar: AdhkarItem[] = [
  {
    arabic: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ",
    translation: "We have reached the morning and the dominion belongs to Allah. All praise is for Allah. None has the right to be worshipped except Allah, alone without partner.",
    count: 1,
    reference: "Abu Dawud 4/317",
  },
  {
    arabic: "اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ",
    translation: "O Allah, by You we have reached the morning, by You we reach the evening, by You we live, by You we die, and to You is the resurrection.",
    count: 1,
    reference: "Tirmidhi 5/466",
  },
  {
    arabic: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ",
    translation: "O Allah, You are my Lord, none has the right to be worshipped except You. You created me and I am Your servant, and I abide by Your covenant and promise as best I can.",
    count: 1,
    reference: "Bukhari 7/150",
  },
  {
    arabic: "اللَّهُمَّ إِنِّي أَصْبَحْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلَائِكَتَكَ، وَجَمِيعَ خَلْقِكَ: أَنَّكَ أَنْتَ اللَّهُ لَا إِلَهَ إِلَّا أَنْتَ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ",
    translation: "O Allah, I have reached the morning and I call You to witness, and the bearers of Your Throne, Your angels, and all of Your creation: that You are Allah, none has the right to be worshipped except You, and that Muhammad is Your servant and Messenger.",
    count: 4,
    reference: "Abu Dawud 4/317",
  },
  {
    arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    translation: "Glory and praise be to Allah.",
    count: 100,
    reference: "Muslim 4/2071",
  },
  {
    arabic: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    translation: "None has the right to be worshipped except Allah alone, without partner. To Him belongs all sovereignty and praise, and He is over all things omnipotent.",
    count: 10,
    reference: "Bukhari 7/67",
  },
  {
    arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ",
    translation: "O Allah, I ask You for forgiveness and well-being in this world and the Hereafter.",
    count: 1,
    reference: "Ibn Majah 2/332",
  },
  {
    arabic: "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا",
    translation: "I am pleased with Allah as my Lord, Islam as my religion, and Muhammad (peace be upon him) as my Prophet.",
    count: 3,
    reference: "Abu Dawud 4/318",
  },
  {
    arabic: "يَا حَيُّ يَا قَيُّومُ، بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ",
    translation: "O Ever-Living, O Self-Sustaining, by Your mercy I seek help. Rectify all my affairs and do not leave me to myself for the blink of an eye.",
    count: 1,
    reference: "Hakim 1/545",
  },
  {
    arabic: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
    translation: "I seek refuge in the perfect words of Allah from the evil of what He has created.",
    count: 3,
    reference: "Muslim 4/2078",
  },
  {
    arabic: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ",
    translation: "O Allah, send prayers and peace upon our Prophet Muhammad.",
    count: 10,
    reference: "Muslim 1/651",
  },
  {
    arabic: "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ",
    translation: "I seek forgiveness from Allah and I repent to Him.",
    count: 100,
    reference: "Muslim 4/2075",
  },
];

export const eveningAdhkar: AdhkarItem[] = [
  {
    arabic: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ",
    translation: "We have reached the evening and the dominion belongs to Allah. All praise is for Allah. None has the right to be worshipped except Allah, alone without partner.",
    count: 1,
    reference: "Abu Dawud 4/317",
  },
  {
    arabic: "اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ",
    translation: "O Allah, by You we reach the evening, by You we reach the morning, by You we live, by You we die, and to You is the final return.",
    count: 1,
    reference: "Tirmidhi 5/466",
  },
  {
    arabic: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ",
    translation: "O Allah, You are my Lord, none has the right to be worshipped except You. You created me and I am Your servant, and I abide by Your covenant and promise as best I can.",
    count: 1,
    reference: "Bukhari 7/150",
  },
  {
    arabic: "اللَّهُمَّ إِنِّي أَمْسَيْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلَائِكَتَكَ، وَجَمِيعَ خَلْقِكَ: أَنَّكَ أَنْتَ اللَّهُ لَا إِلَهَ إِلَّا أَنْتَ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ",
    translation: "O Allah, I have reached the evening and I call You to witness, and the bearers of Your Throne, Your angels, and all of Your creation: that You are Allah, none has the right to be worshipped except You, and that Muhammad is Your servant and Messenger.",
    count: 4,
    reference: "Abu Dawud 4/317",
  },
  {
    arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    translation: "Glory and praise be to Allah.",
    count: 100,
    reference: "Muslim 4/2071",
  },
  {
    arabic: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    translation: "None has the right to be worshipped except Allah alone, without partner. To Him belongs all sovereignty and praise, and He is over all things omnipotent.",
    count: 10,
    reference: "Bukhari 7/67",
  },
  {
    arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ",
    translation: "O Allah, I ask You for forgiveness and well-being in this world and the Hereafter.",
    count: 1,
    reference: "Ibn Majah 2/332",
  },
  {
    arabic: "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا",
    translation: "I am pleased with Allah as my Lord, Islam as my religion, and Muhammad (peace be upon him) as my Prophet.",
    count: 3,
    reference: "Abu Dawud 4/318",
  },
  {
    arabic: "اللَّهُمَّ بِرَحْمَتِكَ أَسْتَغِيثُ، فَأَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ",
    translation: "O Allah, by Your mercy I seek help. Rectify all my affairs and do not leave me to myself for the blink of an eye.",
    count: 1,
    reference: "Hasan: Ibn Sunni 41",
  },
  {
    arabic: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
    translation: "I seek refuge in the perfect words of Allah from the evil of what He has created.",
    count: 3,
    reference: "Muslim 4/2078",
  },
  {
    arabic: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ",
    translation: "O Allah, send prayers and peace upon our Prophet Muhammad.",
    count: 10,
    reference: "Muslim 1/651",
  },
  {
    arabic: "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ",
    translation: "I seek forgiveness from Allah and I repent to Him.",
    count: 100,
    reference: "Muslim 4/2075",
  },
];
