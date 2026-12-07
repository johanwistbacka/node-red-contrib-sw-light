# SW Light 0.1.32 — publicering

Datum: 2026-12-07.

## Mänskligt godkännande

Efter rapporten om den granskade 0.1.32-kandidaten beställde Johan uttryckligen
publicering. Mandatet omfattar release-commit, tagg/push, GitHub-release, npm
latest och uppdatering av Node-RED-katalogen. Ingen installation eller ändring
av aktiv Node-RED/HA ingår.

## Fryst kandidat och gällande verifiering

- Paket: `@johanwistbacka/node-red-contrib-sw-light@0.1.32`.
- Arkiv: `johanwistbacka-node-red-contrib-sw-light-0.1.32.tgz`, byggt en gång.
- SHA-256: `989ff3919400c1669f05639b01e48f612aa44a4f5f72861e2d498ac3377575ea`.
- Samtliga 20 packfiler, granskad tracked diff och testharness matchade den
  frysta kandidaten omedelbart före publiceringsarbetet. Ingen ombyggnad görs.
- `npm run check` och `git diff --check`: PASS. Testmatris och oberoende granskning
  från förberedelsen gäller oförändrade paketbytes: 194 fall per provider,
  noll fel i åtta versioner. Versionsspecifika registryfall överhoppas enligt
  `release-0.1.32-verification.md`.
- Projektlockträdets audit: noll rapporterade sårbarheter. Hela isolerade
  Node-RED 5.0.9-testmiljön har kvarstående tredjepartsfynd; äldre tillåtna
  providers och framtida API-semantik har de begränsningar som redan redovisats.
- npm latest var 0.1.31 och 0.1.32 opublicerad före publiceringen.

## Efterkontroller

Efter npm:s behandlingsfördröjning verifierades **0.1.32 som latest** direkt i
registry. Publicerat arkiv laddades ned och både SHA-256 och samtliga 20 packfiler
matchar kandidaten. PeerDependency i distributionen är `>=0.80.3 <1.0.0`.
Fullständiga resultat finns i `npm-publication-0.1.32-verification.json`.

Node-RED Flow Library uppdaterades genom Add node-formuläret och bekräftade
`Updated @johanwistbacka/node-red-contrib-sw-light (0.1.32)`.
Både sidrubrik och Node Info visar 0.1.32:
https://flows.nodered.org/node/@johanwistbacka/node-red-contrib-sw-light

npm-version:
https://www.npmjs.com/package/@johanwistbacka/node-red-contrib-sw-light/v/0.1.32

Distributionskontroll: **PASS** för npm och GitHub. Kataloguppdatering: **PASS**.
Mänskligt publiceringsgodkännande: mottaget före publiceringen.
Aktiv installation och produktionsverifiering: **NOT VERIFIED/inte utfört**.
Node-RED kan hämta den nya paketversionen efter att dess paketlista uppdateras;
detta är inte bevis för att den redan installerats i den aktiva miljön.

Ingen ombyggnad eller ändring av publicerade paketbytes har gjorts.
Säkerhetsgranskningens metod och tidigare redovisade begränsningar är oförändrade.
Efter en separat installation ska Node-RED startas om och editorn laddas om.

Förberedelsens changelog och rapporter beskriver kandidatens dåvarande lokala
status; detta dokument redovisar det senare publiceringsgodkännandet och utfallet.

## Git och autentisering

- Release-commit: `00bdf15adf911259b42fab72e83b012622982edf`, `Release 0.1.32`.
- Annoterad tagg `v0.1.32` pekar på release-commiten, verifierat lokalt och remote.
  Main pushades före taggen. Befintliga ospårade historikdokument/TODO bevarades.
- GitHub-release: https://github.com/johanwistbacka/node-red-contrib-sw-light/releases/tag/v0.1.32
- Releasen är publicerad som senaste release, inte draft eller prerelease.
  Arkivet och en separat checksummefil finns som assets. Det nedladdade
  GitHub-arkivet matchar kandidatens SHA-256. Alla 20 paketfiler i taggen matchar
  det frysta manifestet.
- npm-kontot verifierades som `johanwistbacka`. Johan slutförde inloggning och
  publiceringens separata tvåfaktorsbekräftelse i den inbyggda webbläsaren.
  En separat skyddad temporär npm-konfiguration användes och togs bort efter
  avslutad publicering; den ordinarie npm-konfigurationen ändrades inte.
- npm publish avslutades med status 0 och
  `+ @johanwistbacka/node-red-contrib-sw-light@0.1.32`, men meddelade att paketet
  behandlas före tillgänglighet. Ingen ombyggnad eller ompublicering utförs.
