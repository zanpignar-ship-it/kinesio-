# IZVOR – podatki za objavo »Prvi vpogled v Izvor«

Stanje: 9. 12. 2026 (posnetki z novim logotipom). Posnetki so iz razvojne različice z izmišljenimi demo podatki (podjetje »Žaga Smrečje d.o.o.«, dobavitelji, kupci, parcele in količine niso resnični).

## Barve (HEX)

| Vloga | HEX | Opomba |
| --- | --- | --- |
| Ozadje | `#07180F` | temno gozdno zelena; plošče (»steklo«) `#0F2A1B` |
| Glavna (mint) | `#A4E6BB` | običajni gumbi, povezave; besedilo na njej `#031B10` |
| Poudarna (rumena) | `#F2CF3B` | izbrano in glavno dejanje; besedilo na njej `#271F00` |
| Besedilo | `#EDF4EE` | manj poudarjeno besedilo `#B1C4B4` |
| Logotip – temno zelena | `#14532D` | |
| Logotip – svetlo zelena | `#D1FAE5` | bela v znaku `#ECFDF5` |

## Pisava

- Naslovi: **Inter**, krepko (700), rahlo zožen razmik med črkami.
- Besedilo: **Inter**, navadno (400) in srednje (500).
- Inter je prosto dostopna (Google Fonts, licenca OFL).

## Logotip

- `izvor-logo-temno-ozadje.png/.svg` – za temno ozadje (svetlo zelen napis `#A4E6BB`).
- `izvor-logo-svetlo-ozadje.png/.svg` – za svetlo ozadje (temno zelen napis `#14532D`).
- `izvor-znak.png/.svg`, `izvor-znak-svetel.png/.svg` – samo znak (kvadrat).
- Napis IZVOR je v pisavi Unbounded ExtraBold (Google Fonts, licenca OFL), črka O je prerez debla z letnicami in rumeno sredico (`#F2CF3C`). Znak (kvadrat) je sama črka O.
- PNG: prozorno ozadje, napis 2500 px širok, znak 2048 × 2048 px.
- SVG: vse je pretvorjeno v krivulje, pisava ni potrebna.

## Funkcije, ki jih IZVOR že ima (preverjeno s testi)

1. Parcele na satelitski karti: risanje na telefonu ali računalniku in uvoz datotek (GeoJSON, KML, Shapefile, CSV, Excel).
2. Samodejno preverjanje geolokacije (6 decimalk, poligon nad 4 ha, samopresečišča, država, podvojene parcele).
3. Dokumenti (dovoljenja za posek, odločbe, dobavnice, certifikati), povezani s parcelami, z opozorilom pred iztekom.
4. Pošiljka v korakih: kontrolni seznam, ocena tveganja, podatki za izjavo o skrbnem pregledu (DDS) in GeoJSON za TRACES.
5. Paket za kupca (povezava ali PDF s QR kodo) in arhiv za inšpekcijo.

6. Uvoz obstoječih dobavnic iz Excela ali CSV (vrstice z isto številko dobavnice postanejo ena pošiljka).
7. Zajem meje parcele s hojo po njej (GPS telefona).

Pozor, neposredna oddaja v TRACES: povezava s testnim okoljem EU je potrjena z resničnim računom (11. 12. 2026), prva testna oddaja izjave pa še ne. Do takrat v oglasu raje »pripravi izjavo za TRACES« kot »odda v TRACES«.

Pravila pisanja: `../pravila-pisanja.md`.

## Komu je namenjen

- Žage in predelovalci lesa, izvozniki, uvozniki in trgovci z lesom (hlodovina, žagan les in drugi lesni izdelki po tarifnih oznakah EUDR).
- Jeziki vmesnika: slovenščina, hrvaščina, srbščina (latinica), bosanščina, angleščina.
- Države sedeža podjetja v aplikaciji: Slovenija, Hrvaška, Bosna in Hercegovina, Srbija, Črna gora, Severna Makedonija, Avstrija, Italija, Madžarska, Nemčija.

## Odprto – odloči lastnik

- **Naslov strani za zgodnjo prijavo:** https://izvor.zgradimostran.si/sl/early-access (začetna stran https://izvor.zgradimostran.si prav tako vodi na obrazec).
- **Kaj dobijo zgodnji prijavljeni:** 20 % popusta na prvo leto uporabe in osebna pomoč pri prvem uvozu parcel (besedilo se spremeni v `messages/*.json`, ključ `early.benefitText`).
- Roki EUDR v oglasu: velika in srednja podjetja 30. 12. 2026, mikro in mala 30. 6. 2027 (TODO: preveri pred objavo).

## Objava

- Ponudnik storitve: P & D trgovina, prevozi in druge storitve, d.o.o., Špelina ulica 1, 2000 Maribor (matična št. 1271369000, ID za DDV SI94340463), kontakt info@zgradimostran.si – enako kot na zgradimostran.si.
- Zasebnost: https://izvor.zgradimostran.si/sl/privacy (samo nujni piškotki, zato pasica za piškotke ni potrebna).
- Predogled povezave (Facebook, LinkedIn, WhatsApp): slika `public/og/izvor.png` (1200 × 630), naslov »IZVOR – Vsak hlod ima svoj gozd.«.
