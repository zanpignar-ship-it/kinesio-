# IZVOR – nova smer videza: »gozdno steklo«

Datum: 6. 12. 2026. Stanje: smer potrdil lastnik (»A povsod«).

## Namen in zakaj

Lastnik želi, da je IZVOR grafično lep, enostaven in »vreden svojega denarja«. Kot vzor je pokazal nadzorno ploščo, kjer je satelitski posnetek glavni junak, podatki pa lebdijo nad njim na temno zelenem steklu z rumenim poudarkom. Parcele v gozdu so srce IZVOR-ja, zato zemljevid postane glavni vizualni element programa.

Izbrana smer (lastnik, 6. 12. 2026: »A povsod«): **vsa aplikacija je temna; zemljevid čez cel zaslon, kjer je vsebina; vse plošče so temno zeleno steklo; meni je stolpec ikon; rumeni poudarek povsod.**

Osnutki: `docs/design/dash-a.jpg` (nadzorna plošča), `docs/design/plot-a.jpg` (parcela), `docs/design/ship-a.jpg` (pošiljka). Osnutki določajo značaj, ne točnih mer.

## Cilji

- Prepoznaven videz: satelitski zemljevid, temno zeleno steklo, rumen poudarek.
- Berljivost in hitrost dela ostaneta vsaj tako dobri kot danes, tudi na telefonu.
- Brez novih funkcij in brez sprememb baze.

## Kaj ni cilj

- Novi podatki ali poročila, ki jih danes ni (razen grafa »Pošiljke po mesecih« iz obstoječih podatkov).
- Svetli način: aplikacija je po prenovi samo temna.
- Sprememba besedil, poteka dela ali navigacijske strukture.

## Kaj bi bil neuspeh, tudi če tehnično deluje

- Besedilo neposredno na satelitski sliki ali na preveč prosojnem steklu (slabo berljivo).
- Rumena, ki jo uporabnik zamenja za opozorilo.
- Počasnejša nadzorna plošča ali padec obstoječih testov (60 e2e, a11y, mobile, perf).

## Omejitve

- Next.js 16, Tailwind v4, obstoječi žetoni v `src/app/globals.css`, MapLibre prek `PlotMapClient` / `PlotsOverviewMap` (naložena leno).
- 5 jezikov; vsako novo besedilo v vse datoteke `messages/*.json`.
- Obstoječi `data-testid` in dostopna imena, na katera se opirajo testi, ostanejo.
- Kontrast besedila najmanj 4,5 : 1 (test a11y).

## Pristopi

1. **Izbrano: A – vse temno, steklo povsod.** Najbolj prepoznavno in najbližje vzoru. Cena: več dela, obrazci in seznami na temnem zahtevajo skrbno berljivost, ikone brez napisov so manj jasne (rešeno z namigi, glej spodaj).
2. **B – steklo samo na nadzorni plošči in parcelah, drugo svetlo.** Priporočilo izvajalca zaradi berljivosti; lastnik se je po ogledu osnutkov odločil za A povsod.
3. **Samo dodelava današnjega svetlega videza.** Zavrnjeno: ni dovolj prepoznavno.

## Zasnova

### Žetoni in gradniki

- Aplikacija (`.app-shell`) vedno uporablja temne žetone (razred `dark`), preglašene na gozdno paleto: ozadje zelo temno zeleno, besedilo skoraj belo, robovi bela 10–14 %.
- Nov žeton `--highlight` (rumena, približno `#f2cf3c`) in `--highlight-foreground` (približno `#2a2405`).
- Gumb: nova različica `highlight` (rumena). **Največ en rumen gumb na zaslon** – glavno dejanje: »Nova pošiljka«, »Oddaj v TRACES«, »Shrani« pri risanju in uvozu parcel, »Uredi« na strani parcele. Drugi gumbi so stekleni (obroba) ali svetlo zeleni.
- Rumena pomeni samo »izbrano« ali »glavno dejanje«. Opozorila ostanejo jantarno-oranžna z ikono in besedilom; rumena se nikoli ne uporabi za stanje.
- **Steklo** (`.glass`): temno zelen prosojen preliv, zamegljeno ozadje, tanek svetel rob, polmer 24 px. Nad živim zemljevidom neprosojnost najmanj 0,72; **delovne plošče** (obrazci, seznami, koraki) najmanj 0,88, da je besedilo mirno berljivo. Vse obstoječe kartice v aplikaciji (`.app-surface .rounded-xl.border` …) postanejo steklo – brez urejanja vsake strani posebej.
- **Ozadje zaslonov brez zemljevida**: temno zelen preliv z nežnim vzorcem plastnic (SVG), ne satelitska fotografija. (Statična satelitska slika kot ozadje – TODO: preveri pogoje uporabe Esri World Imagery; živi zemljevid z navedbo vira je v redu kot danes.)
- Vnosna polja: temna (bela 6–8 %), svetel rob, belo besedilo, rumen obroč ob fokusu.
- **Meni**: lebdeč steklen stolpec ikon levo (namizje), aktivna ikona rumena. Vsaka ikona ima dostopno ime in namig z imenom ob prehodu z miško (imena povezav za teste ostanejo). Logotip, iskalno polje ni del te prenove (iskanja danes ni). Preklop organizacije in odjava: v stolpcu spodaj kot ikona z menijem. Telefon: spodnja vrstica z ikonami in kratkimi napisi.
- Poligoni: na strani ene parcele rumen rob in polnilo ter rumena oznaka z imenom; na preglednih zemljevidih ostanejo barve po stanju.

### Zasloni

1. **Nadzorna plošča**: zemljevid organizacijskih parcel čez cel zaslon. Desno stolpec steklenih plošč: »Pregled« (4 ploščice: veljavne parcele, za pregled z značko napak, rok EUDR v dneh rumeno, pošiljke v tekočem mesecu), »Za urediti«, »Zadnje pošiljke«. Levo spodaj plošča »Pošiljke po mesecih« (tanki stolpci, zadnjih 6 mesecev, iz obstoječih pošiljk; tekoči mesec rumen). Zgoraj desno »Nova parcela« in rumena »Nova pošiljka«. `data-testid` (`plot-counts`, `todo`, `recent-shipments`, `sample`, `setup-guide`) ostanejo. **Brez parcel z geometrijo**: namesto zemljevida ozadje s plastnicami, vodič za začetek in vzorčni podatki na steklu.
2. **Parcela**: zemljevid čez cel zaslon, desno steklena plošča z vsem, kar je na strani danes (dejstva, težave, popravilo geometrije, arhiviranje/izbris, dokumenti, gumbi); plošča se po potrebi drsi. Brez geometrije: ista plošča na ozadju s plastnicami.
3. **Seznam parcel, risanje, uvoz**: zemljevid čez cel zaslon oziroma velik okvir, seznam in obrazci na delovnem steklu, steklene kontrole na zemljevidu.
4. **Pošiljka**: koraki na veliki delovni plošči, desno povzetek in majhen živi zemljevid parcel pošiljke; trenutni korak rumen.
5. **Dokumenti, šifranti, nastavitve, pomoč, obrazci**: delovno steklo na ozadju s plastnicami.
6. **Javne strani** (prva stran, prijava, pogoji, zasebnost): enaka temna paleta in steklo. **Portal dobavitelja in stran za kupca** dobita isto paleto v zadnjem koraku. PDF in izvozi se ne spreminjajo.

### Telefon

Besedilo nikoli ne lebdi čez sliko: zemljevid je zgoraj (približno 45 % višine), plošče sledijo spodaj na polnem temnem ozadju. Spodnja vrstica z ikonami.

### Hitrost

Zemljevid na nadzorni plošči se naloži leno, po besedilu; plošče se izrišejo na strežniku takoj. Uporabi se obstoječi `PlotsOverviewMap` (skupni `PlotMap`), brez nove različice zemljevida.

## Odločitve izvajalca (ne lastnika)

- Namigi in dostopna imena pri ikonah menija; spodnja vrstica z napisi na telefonu.
- Ozadje s plastnicami namesto zamegljene satelitske slike (licenca, hitrost).
- Edini graf je »Pošiljke po mesecih«; črte trenda in oznake rasti iz osnutkov se ne gradijo.
- Oznake z imeni parcel na zemljevidu nadzorne plošče se ne gradijo (na osnutku ponazoritev); klik na parcelo vodi na njeno stran kot danes.
- Skupni zemljevid drugje (izbirnik parcel, portal, stran za kupca): steklene kontrole povsod; barve izbire in stanja se ne spreminjajo.

## Vrstni red dela (vsak korak posebej objavljen)

1. Osnova: temni žetoni, steklo za vse kartice, ozadje, gumb `highlight`, polja, meni z ikonami.
2. Nadzorna plošča.
3. Stran parcele.
4. Seznam parcel, risanje, uvoz.
5. Pošiljka in preostali delovni zasloni (pregled berljivosti).
6. Javne strani, portal dobavitelja, stran za kupca.

## Prepuščeno graditelju

Točne mere, odtenki v okviru zgornjih pravil, razporeditev ploščic na vmesnih širinah, ime in postavitev datotek gradnikov.
