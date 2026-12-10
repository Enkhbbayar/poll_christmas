export const people = [
  "Zoljargal",
  "Uyanga",
  "Turmunkh",
  "Turbold",
  "Oyuntungalag",
  "Munkhtaivan",
  "Munkhbileg",
  "Munkh Erdene",
  "Lkhagvajargal",
  "Khuslen",
  "Khulan",
  "Enkhbayar",
  "Davgatseren",
  "Byambatsooj",
  "Buyantogtokh",
  "Bukhbileg",
  "Bilguunzaya",
  "Bilegt",
  "Bayartsetseg",
  "Bayartogtokh",
  "Temuujin",
  "Enkhtuwshin",
  "Mend-Amar"
];

export const personBySlug: Record<string,string> = Object.fromEntries(
  people.map(name => [name.toLowerCase().replace(/ /g, "-"), name])
);

export const nominations = [
  "Хэн хамгийн стильтэй хувцасладаг вэ?",
  "Хэн хамгийн олон crush-тэй вэ?",
  "Хэн meeting-ийн үеэр унтах магадлал хамгийн өндөр вэ?",
  "Хэн хамгийн showчин бэ?",
  "Zombie-гийн дайралт болбол хэн амьд үлдэх магадлал хамгийн өндөр вэ?",
  "Хэн бусдыг хамгийн их инээлгэдэг вэ?",
  "Хэн хамгийн нууц тэрбумтан байх магадлалтай вэ?",
  "Хэн чатанд хамгийн удаан хариу өгдөг вэ?",
  "Хэн хамгийн тагнуул байх магадлалтай вэ?",
  "Хэн хамгийн гүнжлэг вэ?",
  "Хэн хар шуурга болсон ч ажилдаа ирэх магадлалтай вэ?",
  "Хэн хамгийн намын гишүүн бэ?",
  "Хэн ширээн дээрээ нууц snack хамгийн их нуудаг вэ?",
  "Хэн банк дээрэмдэх магадлал хамгийн өндөр вэ?",
  "Хэн хамгийн Night Owl вэ?",
  "Хэн ажлын компьютероо алдах магадлалтай вэ?",
  "Хэн хамгийн муриa вэ?",
  "Хэн хамгийн Early Bird вэ?",
  "Хэн архинд орох магадлал хамгийн өндөр вэ?",
  "Хэн хамгийн драматик вэ?",
  "Хэн гэнэт ажлаасаа гараад дэлхийгээр аялах магадлал хамгийн өндөр вэ?",
  "Хэн нэг өдөр алдартан болоод биднийг танихгүй царайлах магадлалтай вэ?"
];
