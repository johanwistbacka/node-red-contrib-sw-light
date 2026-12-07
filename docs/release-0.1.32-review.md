# SW Light 0.1.32 — oberoende leveransgranskning

Datum: 2026-12-07. Separat granskare `review_032`. Faktiskt vald modell/nivå:
gpt-6.2-sol/high, med avgränsad brief utan historikarv för API-/säkerhetsgranskning.
Mandat: läsning av projektet och isolerade provider-/testartefakter, inga ändringar
av projektkod, Git, publicering eller aktiv HA/Node-RED. Slutrapport till huvudagenten.

**PASS för den frysta lokala kandidaten.** Inga kvarstående blockerare hittades
i ändringen av npm-kompatibilitet, klientvalidering eller städning vid klientbyte.
Detta är inte godkännande av framtida providers eller produktionsverifiering.

Bas: `5d225735241142ca24d4d84a3da1910767a02a8a`.
Arkiv: `johanwistbacka-node-red-contrib-sw-light-0.1.32.tgz`.
SHA-256: `989ff3919400c1669f05639b01e48f612aa44a4f5f72861e2d498ac3377575ea`.

## Oberoende identitetskontroll

Granskaren verifierade SHA-256 och SHA-512 SRI, granskad diffhash, samtliga 20
packade filer mot källan och manifestet samt hash för alla 16 testfiler. Alla åtta
isolerade installationer matchade packfilernas hash och hade avsedd provider.
Arkivet innehåller reguljära filer under package/, inga osäkra sökvägar eller
symlänkar. Metadata anger 0.1.32, endast SunCalc 2.1.1 som direkt beroende och
HA contrib `>=0.80.3 <1.0.0` som peer.

## Fynd och åtgärder

1. **Medel, åtgärdat:** den första diffen kunde behålla gammal klient, lyssnare
   och observationer när en ersättare saknade hela websocket/eventBus, accessor
   kastade eller serverkonfigurationen försvann. Slutversionen återkallar föregående
   klient vid varje misslyckad resolution. Cleanup-funktionen binds vid registrering
   så att den fungerar även om event-bussens metod senare försvinner.
   Oberoende in-memory-prov visade avsett fel, ingen mock-dispatch, noll gamla
   lyssnare och en avslutad prenumeration i samtliga sex provade felvägar.
2. **Låg, åtgärdat:** trasig metadata och null-export kunde ge råa laddnings-/typfel.
   Kandidaten ger kontrollerade unsupported-fel. Passerande regressioner finns
   för trasig metadata, saknad modul, null-export, saknat accessor och laddningsfel.
3. Autentisering och delad anslutning ägs fortsatt av providern. Editorrutterna
   använder fortsatt server.read. Ingen credentiallagring, separat anslutning
   eller automatisk providerreparation införs. Reparationsverktyget är fortsatt
   styrt av exakta versioner och filbytes.

## Verifiering och begränsningar

- Egen adapterkörning: **29/29 PASS**. Granskaren läste samtliga käll-/arkivloggar:
  194 testfall per provider, noll fel. 0.80.3/0.81.0: 191 godkända, tre avsiktliga
  överhopp. 0.82.0/0.83.0/0.84.0/0.85.0/0.85.1/0.85.2: 189 godkända, fem överhopp.
- Testmiljö: Node.js 26.10.0, Node-RED 5.0.9, test-helper 0.3.6. HA-transporten
  är simulerad. Befintliga integrationstester har behållits och harnessarna
  anpassats till verklig provider-context-initiering och oberoende startupordning.
- API-kontrollen är strukturell. Framtida payload-, prenumerations- eller
  servicebeteende kan ändras även om samma funktioner finns. En senare olistad
  versionsfixtur bevisar endast att numret i sig inte spärrar ett matchande API.
- Äldre granskade 0.80–0.83 behåller JSONata 2.1.0 och registry-risken. De
  granskade 0.84/0.85 använder JSONata 2.3.0 och passerar alla fem registrens
  frånkopplings-/återanslutningsfall utan reparation. Uppkopplade registryfel kan
  fortfarande kastas vidare av providern.
- Projektets nya lockträds audit: noll advisories. De separata kompletta
  Node-RED 5.0.9-testmiljöerna för 0.85.0 och 0.85.2 rapporterar vardera 11 höga
  och 21 måttliga poster. Hela testmiljöns beroendesäkerhet är inte grön.
- **NOT VERIFIED:** minsta runtime, aktiv HA/Node-RED, verkliga lampor, audit av
  aktiv installation, framtida providerbeteende. WordPress/WCAG: **NOT APPLICABLE**.
  Ingen publicering eller aktiv installation har utförts eller godkänts här.

## Metodavvikelse

En Git-sökning i den temporära upstream-klonen, som använder partial-clone/
promisor-objekt, hämtade några publika Git-objekt implicit innan den avbröts.
Det låg utanför granskarens avsedda offline-brief; granskningen ska därför inte
beskrivas som helt offline. Inga användarpayloads, autentiseringsuppgifter eller
externa webbläsare användes. Projektets filer och Git-repo ändrades inte av
granskaren. Vidare Git-sökning stoppades; slutkontrollen använde lokala artefakter.

Rekommendation: lokal kandidat kan lämnas för granskning och separat
publicerings-/installationsbeslut. Huvudagenten äger nästa steg. Full metod,
testresultat och leveransstatus finns i `release-0.1.32-verification.md`.
