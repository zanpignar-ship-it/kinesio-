# IZVOR – nova smer videza: »gozdno steklo«

Datum: 6. 12. 2026. Stanje: čaka na potrditev lastnika.

## Namen in zakaj

Lastnik želi, da je IZVOR grafično lep, enostaven in »vreden svojega denarja«. Kot vzor je pokazal nadzorno ploščo, kjer je satelitski posnetek glavni junak, podatki pa lebdijo nad njim na temno zelenem steklu z rumenim poudarkom. Parcele v gozdu so srce IZVOR-ja, zato zemljevid postane glavni vizualni element programa.

Izbrana smer (potrjena ob osnutkih): **zemljevid in temno steklo tam, kjer je zemljevid vsebina; svetli, mirni zasloni tam, kjer se bere in vpisuje; rumeni poudarek povsod.**

Osnutki: `docs/design/dash-b.jpg` (nadzorna plošča), `docs/design/plot-a.jpg` (parcela), `docs/design/ship-b.jpg` (pošiljka). Osnutki določajo značaj, ne točnih mer.

## Cilji

- Prepoznaven videz: satelitski zemljevid, temno zeleno steklo, rumen poudarek.
- Berljivost in hitrost dela ostaneta vsaj tako dobri kot danes, tudi na telefonu.
- Brez novih funkcij in brez sprememb baze.

## Kaj ni cilj

- Novi podatki ali poročila, ki jih danes ni (grafi, sparkline in oznake rasti »↑ 5 ta mesec« iz osnutkov se ne gradijo).
- Prenova temnega načina (`.dark` žetoni ostanejo delujoči, ne lepšamo jih).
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

1. **A – vse temno, zemljevid čez cel zaslon povsod.** Najbolj »vau«, a pri obrazcih, seznamih in pošiljki je zemljevid le okras, branje je napornejše, ikone brez napisov so manj jasne.
2. **B – steklo samo na nadzorni plošči, drugo svetlo.** Varno, a stran parcele izgubi najmočnejši učinek.
3. **Izbrano: B + zaslon parcele iz A.** Zemljevid čez vse povsod, kjer je vsebina (nadzorna plošča, parcela, seznam parcel na zemljevidu, risanje, predogled uvoza), delovni zasloni svetli. Lastnik je to potrdil ob osnutkih.

## Zasnova

### Žetoni in gradniki

- Nov žeton `--highlight` (rumena, približno `#f2cf3c`) in `--highlight-foreground` (temno rjavo-zelena, približno `#2a2405`), v Tailwind kot `bg-highlight` / `text-highlight-foreground`.
- Gumb: nova različica `highlight` (rumena). Pravilo: **največ en rumen gumb na zaslon** – glavno dejanje (npr. »Nova pošiljka«, »Oddaj izjavo v TRACES«, »Shrani parcele«). Dosedanja zelena `default` ostane za druga potrditvena dejanja.
- Rumena pomeni samo »izbrano« ali »glavno dejanje«. Opozorila ostanejo jantarna z ikono in besedilom kot danes; rumena se nikoli ne uporabi za stanje.
- Razred `.glass`: temno zelen prosojen preliv (neprosojnost najmanj 0,72), zamegljeno ozadje, tanek svetel rob, polmer 24 px, belo besedilo. Uporablja se **samo nad zemljevidom**.
- `.glass-tile`: notranja ploščica na steklu (rahlo svetlejša).
- Oznaka parcele na zemljevidu (pill): temno steklo; izbrana je rumena. Izbran poligon: rumen rob in polnilo; ostali: bel črtkan rob. Barve stanja (veljavna/opozorilo/napaka) ostanejo vidne v seznamu in na značkah; na preglednem zemljevidu ostane obstoječe barvanje po stanju, rumena je le za izbrano parcelo.
- Stranska vrstica ostane z napisi; aktivna postavka dobi rumeno črto na levi.
- Polmeri kartic na svetlih zaslonih 20 px, sicer svetli zasloni ostanejo kot danes.

### Zasloni

1. **Nadzorna plošča** (`app/page.tsx`): pod naslovom velik zemljevid organizacijskih parcel (višina približno 440 px, zaobljen 26 px). Čez desno stran steklena plošča »Pregled« s štirimi ploščicami: veljavne parcele, za pregled (opozorila + napake), rok EUDR (dni, rumeno; nadomesti današnji temni pas z rokom), pošiljke v tekočem mesecu. Levo spodaj steklen trak »N parcel · X ha · Odpri zemljevid« (povezava na `/app/plots`). Spodaj svetle kartice kot danes (za urediti, dokumenti, ki potečejo, zadnje pošiljke). `data-testid="plot-counts"` in povezave na filtrirane sezname ostanejo (ploščice so povezave). Vodič za začetek in kartica z vzorčnimi podatki ostaneta nad zemljevidom oziroma namesto njega: **brez parcel se zemljevid ne prikaže**, prikaže se vodič.
2. **Parcela** (`plots/[id]`): zemljevid zapolni celoten prostor vsebine; desno steklena plošča (ime, stanje, dejstva, dokumenti, uporaba v pošiljkah, gumbi »Uredi« rumen, »GeoJSON«). Težave parcele (opozorila/napake) so v plošči takoj pod naslovom.
3. **Seznam parcel** (`plots`): pogled zemljevida dobi enak okvir in steklene kontrole; seznam ostane svetel.
4. **Risanje in uvoz parcel**: steklene kontrole na zemljevidu (Satelit/Zemljevid/Kje sem), rumen glavni gumb; obrazci ostanejo svetli.
5. **Pošiljka** (`shipments/[id]`): svetla; trenutni korak ima rumen krog; v stranskem stolpcu majhen zemljevid parcel pošiljke s steklenim trakom »N parcel · X ha«.
6. **Javna prva stran in prijava**: v junaku prave barve in steklo; ilustrativni predogled dobi satelitsko ozadje (statična slika v `public/`, vir Esri World Imagery – TODO: preveri pogoje uporabe statične slike za trženje; do potrditve se uporabi obstoječa risana ilustracija v novih barvah).

### Telefon

Pod 1024 px steklo ne lebdi čez zemljevid: zemljevid je zgoraj (približno 45 % višine zaslona), vsebina plošče sledi spodaj na polnem temno zelenem ozadju. Navigacija ostane današnja.

### Hitrost

Zemljevid na nadzorni plošči se naloži leno, po besedilu; ploščice se izrišejo na strežniku takoj. Uporabi se obstoječi `PlotsOverviewMap` (skupni `PlotMap`), brez nove različice zemljevida.

## Odločitve po pregledu (odločil izvajalec, ne lastnik)

- **Zemljevid na nadzorni plošči** je obstoječi pregledni zemljevid z barvami po stanju; klik na parcelo vodi na njeno stran kot danes. Oznak (pill) in »izbrane« parcele tam ni – na osnutku so le ponazoritev. Rumen poligon in oznaka sta samo na strani ene parcele, kjer je prikazana le ta parcela (brez sosednjih).
- **Brez parcel z geometrijo** nadzorna plošča ostane v današnji svetli postavitvi: temni pas z rokom in tri svetle ploščice s števili (`plot-counts`). Steklena plošča »Pregled« obstaja samo skupaj z zemljevidom.
- **Ploščica »Za pregled«** kaže število opozoril in značko »N napak« iz obstoječih števcev. Ploščica pošiljk kaže samo število v tekočem mesecu.
- **Rumen gumb** dobijo samo: »Nova pošiljka« (nadzorna plošča, seznam pošiljk), »Oddaj v TRACES«, »Shrani« pri risanju in uvozu parcel, »Uredi« na strani parcele. Vsi drugi gumbi ostanejo, kot so.
- **Stran parcele**: v stekleni plošči ostane vse, kar je na strani danes (vsa dejstva, težave, popravilo geometrije, arhiviranje/izbris, dokumenti); plošča se po potrebi drsi. Parcela brez geometrije ostane v današnji svetli postavitvi.
- **Skupni zemljevid drugje** (izbirnik parcel v pošiljki, portal dobavitelja, javna stran za kupca): kontrole na zemljevidu dobijo stekleni videz povsod, ker so del istega gradnika; barve izbire in stanja se tam ne spreminjajo.

## Vrstni red dela (vsak korak posebej objavljen)

1. Žetoni, gumb `highlight`, `.glass`, stranska vrstica.
2. Nadzorna plošča.
3. Stran parcele.
4. Seznam parcel, risanje, uvoz.
5. Pošiljka (zemljevid v stolpcu, rumen korak).
6. Prva stran in prijava.

## Prepuščeno graditelju

Točne mere, odtenki v okviru zgornjih pravil, razporeditev ploščic na vmesnih širinah, ime in postavitev datotek gradnikov.
