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

Kvar vid förberedelsen: GitHub-release/tagg/commit, npm-version och latest,
nedladdade distributionsbytes och Node-RED Flow Library. En lyckad CLI-kvittens
ska inte ensam beskrivas som verifierad distribution. Resultaten läggs till
här efter de faktiska kontrollerna.

Förberedelsens changelog och rapporter beskriver kandidatens dåvarande lokala
status; detta dokument redovisar det senare publiceringsgodkännandet och utfallet.
