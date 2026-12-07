# SW Light 0.1.32 — API-kontroll vid provideruppdateringar

Datum: 2026-12-07. Lokalt förberedd kandidat, inte publicerad eller installerad
i den aktiva Node-RED-miljön.

## Bakgrund och mandat

Skrivskyddad diagnostik av instansen `home` visade installerad SW Light 0.1.31,
HA contrib 0.85.0, Node-RED 5.0.9 och Node.js 24.22.1. SW Light 0.1.31 har både
npm-peergräns och runtime-spärr `<0.84.0`; dess adapter avvisar därför 0.85.0.
Johan beställde kompatibilitetsuppdateringen och bad därefter att även slippa
samma versionsblockering vid varje provideruppdatering. Arbetet omfattar lokal
implementation, tester, säkerhetsgranskning och ett nytt paket. Ingen publicering,
Git-commit/tagg/push eller ändring av aktiv Node-RED, HA, flöden eller lampor ingår.

Källbas: `5d225735241142ca24d4d84a3da1910767a02a8a`, grenen `main`,
`https://github.com/johanwistbacka/node-red-contrib-sw-light.git`.
Inga spårade ändringar fanns vid start. Befintliga ospårade historikdokument och
TODO har bevarats. Inget separat projektspecifikt agentregister hittades;
befintlig Release Manager-process och rapportkonvention har använts.

## Ändrat beteende

- PeerDependency är nu **`>=0.80.3 <1.0.0`**. Normala 0.x-versioner avvisas inte
  längre enbart för att de har ett nytt minorversionsnummer. Prereleases,
  versioner före 0.80.3, felaktig metadata och 1.x omfattas inte. Normal SemVer
  build-metadata accepteras.
- Runtime kontrollerar att `getHomeAssistant` finns och att klienten har
  `getState`, `getStates`, `getServices`, `callService`, `send`, `subscribeMessage`,
  event-bussens `on`/`removeListener` samt booleska readiness-flaggor.
- API-bortfall ger en kontrollerad inkompatibilitetsdiagnos. Varje misslyckad
  klientupplösning återkallar föregående klient, städar prenumerationer/lyssnare
  och rensar gamla observationer. En bunden cleanup-funktion bevaras även om
  providern senare ändrar sin event-buss på samma objekt.
- Modul-/metadatafel kapslas utan att exponera privata loaderdetaljer.
  Providern äger fortfarande autentisering, anslutning och serverkonfiguration;
  editorrutterna kräver fortsatt `server.read`.
- Ljuskalkyler, normalisering, kommandoplanering, överstyrning och externa
  tjänsteparametrar är oförändrade. SunCalc 2.1.1 är fortfarande enda direkta
  beroendet. Utvecklingens peer-lockträd är uppdaterat till provider 0.85.2,
  SDK 9.9.0 och JSONata 2.3.0. Lockfilen ingår inte i npm-arkivet.

**Begränsning:** runtimekontrollen är strukturell. Den kan upptäcka borttagna
metoder/flaggor men bevisar inte beteendet hos en framtida release. Ändrade
event-payloads, callback-/unsubscribe-kontrakt, tidsförlopp eller tjänstesemantik
kan fortfarande kräva en SW Light-anpassning. Den syntetiska 0.100.0-fixturen
visar att versionsnumret i sig inte blockerar; den är inte ett test av en verklig
framtida provider. Det bredare intervallet är en medveten kompatibilitetspolicy,
inte certifiering av alla framtida 0.x-versioner.

## Upstream-granskning

- [0.84.0](https://github.com/zachowj/node-red-contrib-home-assistant-websocket/releases/tag/v0.84.0),
  commit `2b21cd3a90131a502fe959f2d525dd2dd087b7d8`: Node-RED context ersätter
  lowdb för providerns egna data; servern initierar lagringen asynkront.
  Providerägda migreringar och val av beständig context store har inte ändrats.
  Ett nytt states_updated-event och SDK:s subscribeEntityStates tillkommer;
  SW Lights råa state_changed-prenumeration fungerar fortsatt.
- 0.84 uppdaterar JSONata till 2.3.0 i det publicerade paketet och fångar
  registry-refresh-fel medan anslutningen är frånkopplad. Uppkopplade fel kastas
  fortfarande vidare. Detta skiljer sig från den opt-in-reparation som SW Light
  erbjuder för exakta äldre providerpaket.
- [0.85.0](https://github.com/zachowj/node-red-contrib-home-assistant-websocket/releases/tag/v0.85.0),
  commit `3d1e159f10b6ca342711da476b9b6000fe6f43bd`: lagringsguide/lokaltexter
  och dokumentationsändringar; inget nytt anropskontrakt för SW Light.
- 0.85.1 (`e54f97a71844a8692ff2325a7e311632b64c3dff`) och 0.85.2
  (`9c8f8d3bac2a3a261af60ae1a5052f3039f32fdf`) ändrar i huvudsak information om
  lagring och migrering. Båda publicerade paketen har också testats.
- Den nya Websocket.send-normaliseringen av anslutningsfel behåller den
  code/message-form SW Light använder. State/service-getters, registry-listor,
  get_config, callService, råa prenumerationer och använda eventnamn är fortsatt
  kompatibla i den körda matrisen.

## Testmiljö och resultat

Lokala tester: **Node.js 26.10.0**, **npm 11.19.1**, isolerad **Node-RED 5.0.9**
och **node-red-node-test-helper 0.3.6**. Det är samma Node-RED-version som i `home`,
men inte samma operativsystem eller Node.js-version. Minsta deklarerade Node.js
har inte testats: SW Light/HA contrib 0.80.3 kräver >=18.2, övriga granskade
providers >=20, och vald Node-RED 5.0.9 har ett eget >=22.9-krav.

Alla providerpaket installerades från npm i separata temporära kataloger med
`--ignore-scripts`. Riktiga providerklasser, config-server, lagringsinitiering
och Node-RED test-helper används. HA-nätverkstransporten är simulerad; inga
aktiva HA-token eller lampor används.

| Kontroll | Resultat |
| --- | --- |
| Grundsvit före ändring | PASS: 145 godkända, 11 överhoppade |
| `npm run check` före versionsändring/arkiv och efter förberedelse | PASS: syntax, editorfält, exempel-JSON |
| `git diff --check` | PASS |
| Ren `npm ci --omit=peer --ignore-scripts`, check och grundsvit | PASS: 182 godkända, 12 överhoppade |
| Ren full `npm ci --ignore-scripts` | PASS: provider 0.85.2 och SunCalc 2.1.1 upplöses utan peer-fel |
| Installation av exakt fryst arkiv med alla åtta providers | PASS: ingen force eller legacy-peer-deps |

Ingen separat ESLint/typkontroll är konfigurerad. Inga relevanta syntax- eller
statikfel rapporterades. Installationsvarningar gäller testverktygens föråldrade
lodash.get, sinon och @sinonjs/text-encoding, som inte ingår i SW Light-arkivet.

Både källkod och installerat fryst arkiv kördes genom hela sviten:

| HA contrib | Godkända per körning | Fel | Avsiktliga överhopp |
| --- | ---: | ---: | ---: |
| 0.80.3 | 191 | 0 | 3 |
| 0.81.0 | 191 | 0 | 3 |
| 0.82.0 | 189 | 0 | 5 |
| 0.83.0 | 189 | 0 | 5 |
| 0.84.0 | 189 | 0 | 5 |
| 0.85.0 | 189 | 0 | 5 |
| 0.85.1 | 189 | 0 | 5 |
| 0.85.2 | 189 | 0 | 5 |

Varje körning omfattar 194 fall. Överhoppen är versionsspecifika registryfall:
äldre reparationsfall, vägran på nyare versioner, reproduktion av gammalt fel
eller verifiering av upstream-fixen. API-integrationstesterna körs i alla åtta
miljöer. På 0.84/0.85 verifieras samtliga fem register utan reparation: tidigare
data behålls under avbrott och nya uppdateringar kommer efter återanslutning.

Ny täckning provar också framtida versionsnummer med kompatibelt API, saknade
metoder/flags, trasig metadata/modul, null-export, misslyckade klientbyten,
borttagen event-buss, saknad server/config, kastande accessor, in-place-förändrad
cleanup samt återhämtning utan gamla klientanrop eller lyssnare.

### Testharness för context storage

Första körningen med 0.85.0 avslöjade att test-helperns standard-settings.get
delegerar till en oinitierad runtime och att det äldre minimala RED-mockobjektet
saknade settings/context-API:er. Harnessarna använder nu helperns dokumenterade
settings-gränssnitt, context get/set och inväntar riktiga StorageService.whenReady.
Ingen providerlagring ersätts med en produktionsshim.

Längre asynkron initiering gjorde även den gamla förväntningen om sex nya
lyssnare vid första input tidsberoende: startup kunde redan ha anslutit dem.
Testet mäter nu exakt sex färre vid close och att den stängda noden förblir tyst.
Dessa rättningar gäller testharnessen, inte levererad runtimekod.

## Säkerhetsgranskning och avgränsningar

- `npm audit --omit=dev` för det uppdaterade projektlockträdet: **PASS, noll
  rapporterade sårbarheter**. Inga overrides eller ändringar av aktiv provider.
- 0.84/0.85 använder rättad JSONata 2.3.0. Äldre tillåtna 0.80–0.83 använder
  fortfarande JSONata 2.1.0 med tidigare rapporterade advisories; det nya
  versionsintervallet gör inte dessa installationer säkra.
- Audit av hela de isolerade testmiljöerna för 0.85.0 och 0.85.2, inklusive
  Node-RED 5.0.9 och dess övriga träd, rapporterar **32 poster: 21 måttliga,
  11 höga, noll kritiska**. Ingen JSONata- eller HA-providerpost rapporteras där.
  Hela testmiljöns beroendeaudit är alltså inte grön. Det är inte en full audit
  av Johans aktiva `home`-installation och inga sådana beroenden har ändrats.
- Oberoende kod-/säkerhetsgranskning utförs av separat agent `review_032`;
  resultat och metodbegränsningar finns i `release-0.1.32-review.md`.
- Ingen automatisk Codex Security-scan har körts i denna förberedelse. Den
  oberoende granskningen och npm audit ska inte beskrivas som en sådan scan.

## Fryst paket och leveransstatus

- Version ändrad med npm:s versionsmekanism utan Git-tagg.
- Arkiv: `johanwistbacka-node-red-contrib-sw-light-0.1.32.tgz`, byggt en gång.
- SHA-256: `989ff3919400c1669f05639b01e48f612aa44a4f5f72861e2d498ac3377575ea`.
- npm integrity: `sha512-2iQ2DW5PbLk8M1eF6kJ7vJPlxDSHcMqRbJ5nuXM1DEpFlue9+XiGihg7JIjqtKmDTBjPxz/tE0w3fCREeJZrhg==`.
- 20 reguljära filer under en package/-rot. Inga symlänkar eller osäkra
  sökvägar. Samtliga filhashar matchar källfiler och alla åtta installationer.
- Testharness och package-lock lades separat till i testinstallationerna; de
  finns inte i npm-arkivet. Full identitet: `release-0.1.32-manifest.json`.
- Loggar, npm-metadata, auditfiler, granskad patch och isolerade miljöer:
  `/private/tmp/sw-light-032-review`.

Lokal förberedelse/API-kompatibilitet: **PASS** för den körda matrisen.
Publicerad: **NOT VERIFIED/inte utfört**. Aktiv installation och live-HA/lampor:
**NOT VERIFIED/inte utfört**. Framtida versioners beteende: **NOT VERIFIED**.
WordPress/WCAG-releasekontroll: **NOT APPLICABLE**, detta är ett Node-RED-paket.

Ingen datamigrering görs av SW Light. Inför en separat driftinstallation ska
flödesbackup och föregående paket sparas. Återgång till 0.1.31 tillsammans med
HA contrib 0.85.0 återskapar versionsblockeringen; det är därför inte en fungerande
kompatibilitetsrollback i den kombinationen. Providerns egen context-migrering
och eventuellt val av beständig lagring måste hanteras enligt dess instruktioner.
